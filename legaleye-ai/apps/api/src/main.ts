import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { Logger, ValidationPipe, BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import helmet from 'helmet'
import * as compression from 'compression'
import { PrismaClientExceptionFilter } from './shared/filters/prisma-exception.filter'
import { HttpExceptionFilter } from './shared/filters/http-exception.filter'
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor'
import { RateLimitGuard } from './shared/guards/rate-limit.guard'
import { json, urlencoded } from 'express'

async function bootstrap() {
  const logger = new Logger('Bootstrap')
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService)
  const port = configService.get<number>('PORT', 3000)
  const nodeEnv = configService.get<string>('NODE_ENV', 'development')

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    }),
  )
  app.use(compression())
  app.use(json({ limit: '10mb' }))
  app.use(urlencoded({ extended: true, limit: '10mb' }))

  app.enableCors({
    origin:
      nodeEnv === 'production'
        ? ['https://legaleye.ai', 'https://app.legaleye.ai']
        : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  })

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const messages = errors
          .map((error) => Object.values(error.constraints || {}).join(', '))
          .join('; ')
        return new BadRequestException(messages)
      },
    }),
  )

  app.useGlobalGuards(new RateLimitGuard())
  app.useGlobalInterceptors(new LoggingInterceptor())
  app.useGlobalFilters(new HttpExceptionFilter(), new PrismaClientExceptionFilter())

  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('LegalEye AI API')
      .setDescription('AI-powered contract review system API')
      .setVersion('1.0.0')
      .addBearerAuth()
      .addTag('contracts', 'Contract management')
      .addTag('analysis', 'AI analysis endpoints')
      .addTag('payments', 'Subscription & billing')
      .build()

    const document = SwaggerModule.createDocument(app, config)
    SwaggerModule.setup('api/docs', app, document)
  }

  app.enableShutdownHooks()
  process.on('SIGTERM', async () => {
    logger.log('SIGTERM received, closing application...')
    await app.close()
    process.exit(0)
  })

  await app.listen(port)
  logger.log(`🚀 Application is running on: http://localhost:${port}`)
  logger.log(`📚 Swagger UI: http://localhost:${port}/api/docs`)
  logger.log(`🔐 Environment: ${nodeEnv}`)
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err)
  process.exit(1)
})
