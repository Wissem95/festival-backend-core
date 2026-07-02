import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Jeu de données de démonstration. Idempotent : on repart d'une base vide à chaque
// exécution. Les mots de passe sont hachés (bcrypt), jamais stockés en clair.
const prisma = new PrismaClient();

async function main(): Promise<void> {
  await prisma.reservation.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.event.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 10);

  await prisma.user.create({
    data: {
      email: 'admin@festival.local',
      passwordHash,
      firstName: 'Alice',
      lastName: 'Martin',
      role: 'ADMIN',
    },
  });
  const organizer = await prisma.user.create({
    data: {
      email: 'organizer@festival.local',
      passwordHash,
      firstName: 'Olivier',
      lastName: 'Nguyen',
      role: 'ORGANIZER',
    },
  });
  await prisma.user.create({
    data: {
      email: 'staff@festival.local',
      passwordHash,
      firstName: 'Sonia',
      lastName: 'Berger',
      role: 'STAFF',
    },
  });
  const visitor = await prisma.user.create({
    data: {
      email: 'visitor@festival.local',
      passwordHash,
      firstName: 'Victor',
      lastName: 'Lefèvre',
      role: 'VISITOR',
    },
  });

  // Visiteurs supplémentaires pour peupler les créneaux (démonstration de capacité).
  const [visitor2, visitor3, visitor4, visitor5] = await Promise.all(
    [
      ['claire.dubois@festival.local', 'Claire', 'Dubois'],
      ['hugo.moreau@festival.local', 'Hugo', 'Moreau'],
      ['lea.girard@festival.local', 'Léa', 'Girard'],
      ['tom.rousseau@festival.local', 'Tom', 'Rousseau'],
    ].map(([email, firstName, lastName]) =>
      prisma.user.create({
        data: { email, passwordHash, firstName, lastName, role: 'VISITOR' },
      }),
    ),
  );

  const halle = await prisma.venue.create({
    data: {
      name: 'Halle Photographique Bastille',
      address: '12 rue de Lyon, 75012 Paris',
      capacity: 150,
    },
  });
  const atelier = await prisma.venue.create({
    data: {
      name: 'Atelier Lumière Belleville',
      address: '45 rue de Belleville, 75019 Paris',
      capacity: 80,
    },
  });
  const pavillon = await prisma.venue.create({
    data: {
      name: 'Pavillon Argentique Montparnasse',
      address: '8 rue de la Gaîté, 75014 Paris',
      capacity: 100,
    },
  });

  // Cinq événements publiés, dont un réservé aux professionnels (minRole ORGANIZER).
  const event1 = await prisma.event.create({
    data: {
      title: 'Regards sur la ville : Paris argentique',
      description: 'Exposition consacrée au noir et blanc urbain des années 1980.',
      venueId: halle.id,
      organizerId: organizer.id,
      startsAt: new Date('2026-09-12T10:00:00.000Z'),
      endsAt: new Date('2026-09-12T20:00:00.000Z'),
      status: 'PUBLISHED',
      minRole: 'VISITOR',
    },
  });
  const event2 = await prisma.event.create({
    data: {
      title: 'Portraits de festivals',
      description: 'Série documentaire sur les scènes musicales européennes.',
      venueId: atelier.id,
      organizerId: organizer.id,
      startsAt: new Date('2026-09-13T10:00:00.000Z'),
      endsAt: new Date('2026-09-13T18:00:00.000Z'),
      status: 'PUBLISHED',
      minRole: 'VISITOR',
    },
  });
  const event3 = await prisma.event.create({
    data: {
      title: 'Lumières naturelles',
      description: 'Paysages et longues expositions au fil des saisons.',
      venueId: pavillon.id,
      organizerId: organizer.id,
      startsAt: new Date('2026-09-14T09:00:00.000Z'),
      endsAt: new Date('2026-09-14T17:00:00.000Z'),
      status: 'PUBLISHED',
      minRole: 'VISITOR',
    },
  });
  const event4 = await prisma.event.create({
    data: {
      title: 'Photojournalisme contemporain',
      description: 'Regards sur les grands reportages de la dernière décennie.',
      venueId: halle.id,
      organizerId: organizer.id,
      startsAt: new Date('2026-09-15T10:00:00.000Z'),
      endsAt: new Date('2026-09-15T19:00:00.000Z'),
      status: 'PUBLISHED',
      minRole: 'VISITOR',
    },
  });
  const event5 = await prisma.event.create({
    data: {
      title: 'Rencontres pro : tirage et diffusion',
      description: 'Journée réservée aux professionnels (accès organisateurs).',
      venueId: atelier.id,
      organizerId: organizer.id,
      startsAt: new Date('2026-09-16T09:00:00.000Z'),
      endsAt: new Date('2026-09-16T16:00:00.000Z'),
      status: 'PUBLISHED',
      minRole: 'ORGANIZER',
    },
  });

  // Créneau presque complet : capacité 3, déjà 2 réservations -> 1 place restante.
  const slotAlmostFull = await prisma.timeSlot.create({
    data: {
      eventId: event1.id,
      startsAt: new Date('2026-09-12T10:00:00.000Z'),
      endsAt: new Date('2026-09-12T11:30:00.000Z'),
      capacity: 3,
    },
  });
  // Créneau complet : capacité 2, déjà 2 réservations -> 0 place restante.
  const slotFull = await prisma.timeSlot.create({
    data: {
      eventId: event1.id,
      startsAt: new Date('2026-09-12T14:00:00.000Z'),
      endsAt: new Date('2026-09-12T15:30:00.000Z'),
      capacity: 2,
    },
  });
  const slotEvent2 = await prisma.timeSlot.create({
    data: {
      eventId: event2.id,
      startsAt: new Date('2026-09-13T10:00:00.000Z'),
      endsAt: new Date('2026-09-13T11:30:00.000Z'),
      capacity: 25,
    },
  });
  const slotEvent3 = await prisma.timeSlot.create({
    data: {
      eventId: event3.id,
      startsAt: new Date('2026-09-14T09:00:00.000Z'),
      endsAt: new Date('2026-09-14T10:30:00.000Z'),
      capacity: 25,
    },
  });
  const slotEvent4 = await prisma.timeSlot.create({
    data: {
      eventId: event4.id,
      startsAt: new Date('2026-09-15T10:00:00.000Z'),
      endsAt: new Date('2026-09-15T11:30:00.000Z'),
      capacity: 25,
    },
  });
  await prisma.timeSlot.create({
    data: {
      eventId: event5.id,
      startsAt: new Date('2026-09-16T09:00:00.000Z'),
      endsAt: new Date('2026-09-16T10:30:00.000Z'),
      capacity: 15,
    },
  });

  // Réservations existantes.
  // Créneau presque complet (2/3).
  await prisma.reservation.create({
    data: { userId: visitor2.id, slotId: slotAlmostFull.id, status: 'CONFIRMED' },
  });
  await prisma.reservation.create({
    data: { userId: visitor3.id, slotId: slotAlmostFull.id, status: 'CONFIRMED' },
  });
  // Créneau complet (2/2).
  await prisma.reservation.create({
    data: { userId: visitor4.id, slotId: slotFull.id, status: 'CONFIRMED' },
  });
  await prisma.reservation.create({
    data: { userId: visitor5.id, slotId: slotFull.id, status: 'CONFIRMED' },
  });

  // Le visiteur de démonstration : une réservation confirmée, une validée (check-in),
  // une annulée. Les créneaux ne se chevauchent pas et le total actif reste sous la limite.
  await prisma.reservation.create({
    data: { userId: visitor.id, slotId: slotEvent2.id, status: 'CONFIRMED' },
  });
  await prisma.reservation.create({
    data: {
      userId: visitor.id,
      slotId: slotEvent3.id,
      status: 'CHECKED_IN',
      checkedInAt: new Date('2026-09-14T09:05:00.000Z'),
    },
  });
  await prisma.reservation.create({
    data: {
      userId: visitor.id,
      slotId: slotEvent4.id,
      status: 'CANCELLED',
      cancelledAt: new Date('2026-07-02T12:00:00.000Z'),
    },
  });

  const counts = {
    users: await prisma.user.count(),
    venues: await prisma.venue.count(),
    events: await prisma.event.count(),
    slots: await prisma.timeSlot.count(),
    reservations: await prisma.reservation.count(),
  };
  // eslint-disable-next-line no-console
  console.log('Seed terminé :', counts);
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
