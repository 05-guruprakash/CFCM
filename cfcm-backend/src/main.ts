import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api/v1');
  app.enableCors(); // mobile apps don't need it, but it helps Expo web / browser testing
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );

  // uploaded issue photos are served from /uploads/...
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  // 0.0.0.0 so a phone on the same Wi-Fi can reach http://<your-pc-ip>:3000
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
