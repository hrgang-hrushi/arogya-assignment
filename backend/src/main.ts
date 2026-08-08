import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('ArogyaBootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for Next.js frontend
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Enable global validation pipe for DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = process.env.PORT || 4000;
  await app.listen(port);

  logger.log(`=======================================================`);
  logger.log(`🚀 Arogya Spam Platform Backend listening on port ${port}`);
  logger.log(`=======================================================`);
  logger.log(`Registered API Routes:`);
  logger.log(`  [POST]  /api/auth/register    - User registration`);
  logger.log(`  [POST]  /api/auth/login       - JWT authentication`);
  logger.log(`  [GET]   /api/auth/me          - Authenticated profile info`);
  logger.log(`  [POST]  /api/reports          - Submit spam call report (All roles)`);
  logger.log(`  [GET]   /api/reports          - View reports (Filtered by RBAC)`);
  logger.log(`  [GET]   /api/reports/:id      - Get single report`);
  logger.log(`  [PATCH] /api/reports/:id      - Reclassify category / invalidate (Moderator, Admin)`);
  logger.log(`  [GET]   /api/numbers/top      - Top offending numbers (All roles)`);
  logger.log(`  [GET]   /api/numbers/:num/stats - Number rollups (All roles)`);
  logger.log(`  [GET]   /api/categories/stats - Category rollups (Analyst, Moderator, Admin)`);
  logger.log(`  [GET]   /api/admin/users      - Manage system users (Admin only)`);
  logger.log(`  [PATCH] /api/admin/users/:id/role - Modify user role (Admin only)`);
  logger.log(`=======================================================`);
}

bootstrap();
