import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger setup for API documentation
  const config = new DocumentBuilder()
    .setTitle('Done API')
    .setDescription('API for Done mobile application')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  const customOptions = {
    swaggerOptions: {
      persistAuthorization: true,
    },
  };
  SwaggerModule.setup('api/docs', app, document, customOptions);

  // Enable CORS for mobile app
  app.enableCors();

  // Synchronize indexes
  const connection = app.get<Connection>(getConnectionToken());
  await connection.syncIndexes();

  // Démarrage du serveur
  const port = process.env.PORT || 3000;

  try {
    await app.listen(port);

    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(
      `📚 Documentation is available at: http://localhost:${port}/api/docs`,
    );
  } catch (error) {
    Logger.error(
      "❌ Erreur lors du démarrage de l'application",
      error.stack || error,
    );
    process.exit(1);
  }
}
bootstrap();
