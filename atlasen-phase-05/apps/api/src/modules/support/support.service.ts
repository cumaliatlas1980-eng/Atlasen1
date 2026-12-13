import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import { normalizeSupportCreate, normalizeSupportReply, MAX_OPEN_SUPPORT_TICKETS } from './support.policy';

const OPEN_STATUSES = ['OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER'] as const;
const MAX_TRANSACTION_ATTEMPTS = 3;

type SupportTicketSummaryRecord = {
  id: string; subject: string; status: string; priority: number; createdAt: Date; updatedAt: Date;
  messages: Array<{ body: string; authorType: string; createdAt: Date }>;
};
type SupportTicketDetailRecord = {
  id: string; subject: string; status: string; priority: number; createdAt: Date; updatedAt: Date;
  messages: Array<{ id: string; authorType: string; body: string; createdAt: Date }>;
};

@Injectable()
export class SupportService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isPrismaCode(error: unknown, code: 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async transaction<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, {
          isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000,
        });
      } catch (error) {
        if (this.isPrismaCode(error, 'P2034')) {
          if (attempt < MAX_TRANSACTION_ATTEMPTS) continue;
          throw new ServiceUnavailableException('Support transaction could not be serialized; retry the request');
        }
        throw error;
      }
    }
    throw new ServiceUnavailableException('Support transaction could not be serialized; retry the request');
  }

  async list(customerId: string) {
    const tickets: SupportTicketSummaryRecord[] = await this.database.supportTicket.findMany({
      where: { customerId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      take: 50,
      select: {
        id: true, subject: true, status: true, priority: true, createdAt: true, updatedAt: true,
        messages: { orderBy: { createdAt: 'desc' }, take: 1, select: { body: true, authorType: true, createdAt: true } },
      },
    });
    return tickets.map((ticket) => ({
      id: ticket.id, subject: ticket.subject, status: ticket.status, priority: ticket.priority,
      createdAt: ticket.createdAt.toISOString(), updatedAt: ticket.updatedAt.toISOString(),
      latestMessage: ticket.messages[0] ? {
        body: ticket.messages[0].body,
        authorType: ticket.messages[0].authorType,
        createdAt: ticket.messages[0].createdAt.toISOString(),
      } : null,
    }));
  }

  async get(customerId: string, ticketId: string) {
    const ticket: SupportTicketDetailRecord | null = await this.database.supportTicket.findFirst({
      where: { id: ticketId, customerId },
      select: {
        id: true, subject: true, status: true, priority: true, createdAt: true, updatedAt: true,
        messages: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 100, select: { id: true, authorType: true, body: true, createdAt: true } },
      },
    });
    if (!ticket) throw new NotFoundException('Support ticket not found');
    return {
      ...ticket,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
      messages: [...ticket.messages].reverse().map((message) => ({ ...message, createdAt: message.createdAt.toISOString() })),
    };
  }

  async create(customerId: string, userId: string, input: unknown) {
    let normalized: ReturnType<typeof normalizeSupportCreate>;
    try { normalized = normalizeSupportCreate(input); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Support request is invalid'); }

    return this.transaction(async (tx) => {
      const openCount = await tx.supportTicket.count({ where: { customerId, status: { in: [...OPEN_STATUSES] } } });
      if (openCount >= MAX_OPEN_SUPPORT_TICKETS) throw new ConflictException('Open support ticket limit reached');
      const ticket = await tx.supportTicket.create({
        data: {
          customerId,
          subject: normalized.subject,
          status: 'OPEN',
          priority: 3,
          messages: { create: { authorType: 'CUSTOMER', body: normalized.body } },
        },
        select: { id: true, subject: true, status: true, priority: true, createdAt: true },
      });
      await tx.auditEvent.create({
        data: { actorId: userId, action: 'CUSTOMER_SUPPORT_TICKET_CREATED', resource: 'SupportTicket', resourceId: ticket.id, metadata: { messageCount: 1 } },
      });
      return { ...ticket, createdAt: ticket.createdAt.toISOString() };
    });
  }

  async reply(customerId: string, userId: string, ticketId: string, input: unknown) {
    let body: string;
    try { body = normalizeSupportReply(input); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : 'Support message is invalid'); }

    return this.transaction(async (tx) => {
      const ticket = await tx.supportTicket.findFirst({
        where: { id: ticketId, customerId },
        select: { id: true, status: true },
      });
      if (!ticket) throw new NotFoundException('Support ticket not found');
      if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
        throw new ConflictException('This support ticket is closed');
      }
      const message = await tx.supportMessage.create({
        data: { ticketId: ticket.id, authorType: 'CUSTOMER', body },
        select: { id: true, authorType: true, body: true, createdAt: true },
      });
      await tx.supportTicket.update({ where: { id: ticket.id }, data: { status: 'OPEN' } });
      await tx.auditEvent.create({
        data: { actorId: userId, action: 'CUSTOMER_SUPPORT_MESSAGE_CREATED', resource: 'SupportTicket', resourceId: ticket.id, metadata: { messageId: message.id } },
      });
      return { ...message, createdAt: message.createdAt.toISOString() };
    });
  }
}
