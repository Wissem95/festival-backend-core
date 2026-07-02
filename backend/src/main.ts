import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Validation stricte des DTO entrants.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Autorise uniquement le frontend client local.
  app.enableCors({
    origin: config.get<string>('CORS_ORIGIN') ?? 'http://localhost:5174',
    credentials: true,
  });

  // Documentation OpenAPI sur /docs.
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Festival Backend Core')
    .setDescription(
      'API de gestion d\'un festival de photographie : événements, créneaux, réservations, accès.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('auth', 'Inscription, connexion, profil')
    .addTag('events', 'Événements, créneaux et disponibilité')
    .addTag('reservations', 'Réservations, annulation, check-in')
    .addTag('admin', 'Supervision (réservations, utilisateurs)')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = Number(config.get<string>('PORT') ?? 3000);
  await app.listen(port);
}

void bootstrap();
