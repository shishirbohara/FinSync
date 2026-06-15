import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from '../src/app.module';
import { GlobalValidationPipe } from '../src/common/pipes/validation.pipe';
import express from 'express';

const server = express();

let cachedServer: any;

async function bootstrap() {
  if (cachedServer) {
    return cachedServer;
  }

  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(server),
  );

  app.enableCors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  });

  app.useGlobalPipes(GlobalValidationPipe);

  await app.init();

  cachedServer = server;
  return cachedServer;
}

export default async function handler(req: any, res: any) {
  const app = await bootstrap();
  return app(req, res);
}