import { readFileSync, readdirSync, rmSync } from 'fs';
import { join } from 'path';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

// Test e2e du parcours auth + réservation, sur une base SQLite isolée (jamais dev.db).
// Le schéma est recréé en rejouant le SQL de la migration via le client Prisma :
// instantané et déterministe, sans dépendre de la CLI « prisma db push ».
const TEST_DB_URL = 'file:./test-e2e.db';
const PRISMA_DIR = join(__dirname, '..', '..', 'prisma');
const TEST_DB_FILE = join(PRISMA_DIR, 'test-e2e.db');

function applyMigrationSql(): string[] {
  const migrationsDir = join(PRISMA_DIR, 'migrations');
  const migration = readdirSync(migrationsDir).find((d) => /^\d+_/.test(d));
  if (!migration) {
    throw new Error('Aucune migration Prisma trouvée. Lancez d\'abord prisma:migrate.');
  }
  const sql = readFileSync(join(migrationsDir, migration, 'migration.sql'), 'utf8');
  return sql
    .split(';')
    .map((chunk) =>
      chunk
        .split('\n')
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n')
        .trim(),
    )
    .filter((statement) => statement.length > 0);
}

describe('Parcours auth + réservation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let slotId: string;

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL;
    // Base de test réinitialisée à chaque exécution, schéma recréé par replay SQL.
    rmSync(TEST_DB_FILE, { force: true });
    rmSync(`${TEST_DB_FILE}-journal`, { force: true });

    // Le client de test et l'app lisent tous deux DATABASE_URL (résolu relativement au
    // dossier du schéma) : ils pointent donc le même fichier backend/prisma/test-e2e.db.
    prisma = new PrismaClient();
    for (const statement of applyMigrationSql()) {
      await prisma.$executeRawUnsafe(statement);
    }
    const passwordHash = await bcrypt.hash('Password123!', 10);
    const organizer = await prisma.user.create({
      data: {
        email: 'orga@e2e.local',
        passwordHash,
        firstName: 'Orga',
        lastName: 'E2E',
        role: 'ORGANIZER',
      },
    });
    const venue = await prisma.venue.create({
      data: { name: 'Lieu e2e', address: '1 rue test, Paris', capacity: 50 },
    });
    const event = await prisma.event.create({
      data: {
        title: 'Événement e2e',
        description: 'Publié pour le test.',
        venueId: venue.id,
        organizerId: organizer.id,
        startsAt: new Date('2026-10-01T10:00:00.000Z'),
        endsAt: new Date('2026-10-01T18:00:00.000Z'),
        status: 'PUBLISHED',
        minRole: 'VISITOR',
      },
    });
    const slot = await prisma.timeSlot.create({
      data: {
        eventId: event.id,
        startsAt: new Date('2026-10-01T10:00:00.000Z'),
        endsAt: new Date('2026-10-01T11:00:00.000Z'),
        capacity: 1,
      },
    });
    slotId = slot.id;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
  }, 120000);

  afterAll(async () => {
    await app?.close();
    await prisma?.$disconnect();
  });

  let token: string;

  it('inscrit un visiteur', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'visiteur@e2e.local',
        password: 'Password123!',
        firstName: 'Vi',
        lastName: 'Siteur',
      });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('VISITOR');
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('connecte le visiteur et renvoie un JWT', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'visiteur@e2e.local', password: 'Password123!' });
    expect(res.status).toBe(200);
    expect(typeof res.body.accessToken).toBe('string');
    token = res.body.accessToken;
  });

  it('refuse /auth/me sans token', async () => {
    const res = await request(app.getHttpServer()).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('autorise /auth/me avec token', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('visiteur@e2e.local');
  });

  it('réserve un créneau publié', async () => {
    const res = await request(app.getHttpServer())
      .post('/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ slotId });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('CONFIRMED');
  });

  it('refuse une double réservation du même créneau', async () => {
    const res = await request(app.getHttpServer())
      .post('/reservations')
      .set('Authorization', `Bearer ${token}`)
      .send({ slotId });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('DUPLICATE_RESERVATION');
  });

  it('liste mes réservations', async () => {
    const res = await request(app.getHttpServer())
      .get('/reservations/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].event.title).toBe('Événement e2e');
  });
});
