const test = require('node:test');
const assert = require('node:assert/strict');
const { OutboxWorker } = require('../dist/outbox-worker.js');

function fakePool({ queryResult = { rows: [], rowCount: 1 } } = {}) {
  const calls = [];
  const clientCalls = [];
  const client = {
    async query(sql, params) {
      clientCalls.push({ sql: String(sql), params });
      if (String(sql).includes('RETURNING event.')) return queryResult;
      return { rows: [], rowCount: 1 };
    },
    release() {},
  };
  return {
    calls,
    clientCalls,
    async connect() { return client; },
    async query(sql, params) {
      calls.push({ sql: String(sql), params });
      return { rows: [], rowCount: 1 };
    },
  };
}

const event = {
  id: '4e0b2a10-6f8c-4f3b-9c2d-1d0c4c2aa111',
  topic: 'order.confirmed',
  aggregateType: 'Order',
  aggregateId: 'ORD-2026-000001',
  payload: { orderId: 'ORD-2026-000001' },
  attempts: 1,
  maxAttempts: 12,
};

test('worker refuses to consume events before a real handler is registered', async () => {
  const pool = fakePool();
  const worker = new OutboxWorker(pool);
  await assert.rejects(worker.run(), /No outbox topic handlers are registered/);
  assert.equal(pool.clientCalls.length, 0);
});

test('worker prevents duplicate handlers and validates topic identifiers', () => {
  const worker = new OutboxWorker(fakePool());
  const handler = async () => {};
  worker.register('order.confirmed', handler);
  assert.throws(() => worker.register('order.confirmed', handler), /already registered/);
  assert.throws(() => worker.register('Order Confirmed', handler), /Invalid outbox topic/);
});

test('worker acknowledges a completed event only for its active lease', async () => {
  const pool = fakePool();
  const worker = new OutboxWorker(pool, { workerId: 'worker-test' });
  let handled = 0;
  worker.register('order.confirmed', async () => { handled += 1; });
  await worker.process(event);
  assert.equal(handled, 1);
  assert.equal(pool.calls.length, 1);
  assert.match(pool.calls[0].sql, /SET "status" = 'COMPLETED'/);
  assert.deepEqual(pool.calls[0].params, [event.id, 'worker-test']);
});

test('worker does not persist arbitrary error messages and schedules retry', async () => {
  const pool = fakePool();
  const worker = new OutboxWorker(pool, { workerId: 'worker-test' });
  worker.register('order.confirmed', async () => { throw new Error('token=secret personal-data@example.com'); });
  await worker.process(event);
  assert.equal(pool.calls.length, 1);
  assert.match(pool.calls[0].sql, /SET "status" = \$3/);
  assert.equal(pool.calls[0].params[1], 'UNCLASSIFIED_Error');
  assert.equal(pool.calls[0].params[2], 'RETRY');
});

test('worker dead-letters an event on its final failed attempt', async () => {
  const pool = fakePool();
  const worker = new OutboxWorker(pool, { workerId: 'worker-test' });
  worker.register('order.confirmed', async () => { throw new Error('failure'); });
  await worker.process({ ...event, attempts: 12, maxAttempts: 12 });
  assert.equal(pool.calls[0].params[2], 'DEAD');
});

test('claiming is transaction-scoped and uses SKIP LOCKED', async () => {
  const pool = fakePool({ queryResult: { rows: [event], rowCount: 1 } });
  const worker = new OutboxWorker(pool, { workerId: 'worker-test' });
  const claimed = await worker.claimBatch();
  assert.equal(claimed.length, 1);
  assert.equal(pool.clientCalls[0].sql, 'BEGIN');
  assert.ok(pool.clientCalls.some((call) => call.sql.includes('FOR UPDATE SKIP LOCKED')));
  assert.equal(pool.clientCalls.at(-1).sql, 'COMMIT');
});
