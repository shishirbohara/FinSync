import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { GlobalValidationPipe } from './common/pipes/validation.pipe';
import * as express from 'express';

const server = express();

export const createApp = async () => {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));

  app.enableCors({
    origin: 'https://finsync-fe-two.vercel.app',
    credentials: true,
  });

  app.useGlobalPipes(GlobalValidationPipe);
  await app.init();
  return server;
};

export default async function handler(req: any, res: any) {
  const app = await createApp();
  app(req, res);
}
