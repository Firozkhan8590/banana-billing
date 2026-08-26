import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strips any properties not defined in the DTO
      transform: true, // converts payloads into DTO class instances - required for nested array validation (like sales invoice items) to work
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Banana billing backend running on http://localhost:${port}`);
}
bootstrap();