import 'reflect-metadata';
import helmet from 'helmet';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded, type Request } from 'express';
import { AppModule } from './app.module';
import { parseTrustedProxyHops } from './modules/auth/proxy-policy';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true, bodyParser: false });
  const trustedProxyHops = parseTrustedProxyHops(process.env['TRUST_PROXY_HOPS']);
  app.getHttpAdapter().getInstance().set('trust proxy', trustedProxyHops);
  const allowedOrigins = (process.env['CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:3000,http://localhost:3001')
    .split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(helmet({
    // The API does not render HTML; CSP belongs to the separately hosted Next.js apps.
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    hsts: process.env['NODE_ENV'] === 'production' ? { maxAge: 63_072_000, includeSubDomains: true } : false,
    referrerPolicy: { policy: 'no-referrer' },
    frameguard: { action: 'deny' },
    noSniff: true,
  }));
  app.use(json({
    limit: '256kb',
    strict: true,
    verify: (request, _response, buffer) => {
      (request as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buffer);
    },
  }));
  app.use(urlencoded({ extended: false, limit: '32kb', parameterLimit: 100 }));
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin is not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Request-Id'],
    maxAge: 600,
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    forbidUnknownValues: true,
    transformOptions: { enableImplicitConversion: false },
  }));
  app.enableShutdownHooks();

  if (process.env['NODE_ENV'] !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('ATLASEN Commerce API')
      .setDescription('Development API reference. Administrative operations are not exposed until authentication and authorization are complete.')
      .setVersion('1.0.0')
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));
  }

  const port = Number(process.env['PORT'] ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid TCP port');
  await app.listen(port, '0.0.0.0');
}

function safeStartupError(error: unknown): string {
  const raw = error instanceof Error
    ? `${error.name}: ${error.message}${String.fromCharCode(10)}${error.stack ?? ''}`
    : String(error);
  let sanitized = raw;
  for (const scheme of ['postgres://', 'postgresql://']) {
    let searchFrom = 0;
    while (true) {
      const schemeAt = sanitized.toLowerCase().indexOf(scheme, searchFrom);
      if (schemeAt < 0) break;
      const credentialsStart = schemeAt + scheme.length;
      const atSign = sanitized.indexOf('@', credentialsStart);
      const whitespace = sanitized.slice(credentialsStart).search(/\\s/);
      const credentialsEnd = atSign >= 0 && (whitespace < 0 || atSign - credentialsStart < whitespace)
        ? atSign
        : -1;
      if (credentialsEnd < 0) { searchFrom = credentialsStart; continue; }
      sanitized = sanitized.slice(0, credentialsStart) + '[redacted]:[redacted]@' + sanitized.slice(credentialsEnd + 1);
      searchFrom = credentialsStart + '[redacted]:[redacted]@'.length;
    }
  }
  const lower = sanitized.toLowerCase();
  let bearerAt = lower.indexOf('bearer ');
  while (bearerAt >= 0) {
    const tokenStart = bearerAt + 7;
    let tokenEnd = tokenStart;
    while (tokenEnd < sanitized.length && !' \\t\\r\\n\\\"\\\' ,;'.includes(sanitized[tokenEnd])) tokenEnd += 1;
    sanitized = sanitized.slice(0, tokenStart) + '[redacted]' + sanitized.slice(tokenEnd);
    bearerAt = sanitized.toLowerCase().indexOf('bearer ', tokenStart + 10);
  }
  return sanitized.slice(0, 12_000);
}

bootstrap().catch((error: unknown) => {
  const startupContext = {
    service: 'atlasen-api',
    nodeEnv: process.env['NODE_ENV'] ?? 'unset',
    portConfigured: Boolean(process.env['PORT']),
    databaseUrlConfigured: Boolean(process.env['DATABASE_URL']),
    sessionSecretConfigured: Boolean(process.env['SESSION_SECRET']),
    corsOriginsConfigured: Boolean(process.env['CORS_ALLOWED_ORIGINS']),
  };
  process.stderr.write(`ATLASEN_API_BOOT_FAILURE ${JSON.stringify(startupContext)}\\n`);
  process.stderr.write(`${safeStartupError(error)}\\n`);
  process.exitCode = 1;
});
