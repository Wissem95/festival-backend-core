import { CreateTimeSlotUseCase } from '../../src/application/events/create-time-slot.usecase';
import { ForbiddenAccessError, ValidationError } from '../../src/domain/errors/domain-error';
import { Role } from '../../src/domain/users/role';
import { makeEvent } from '../support/builders';
import {
  InMemoryEventRepository,
  InMemoryTimeSlotRepository,
} from '../support/in-memory-repositories';

// Événement de référence : 12/09/2026 de 10:00 à 20:00 (UTC), organisé par organizer-1.
function setup() {
  const events = new InMemoryEventRepository([
    makeEvent({
      id: 'event-1',
      organizerId: 'organizer-1',
      startsAt: new Date('2026-09-12T10:00:00.000Z'),
      endsAt: new Date('2026-09-12T20:00:00.000Z'),
    }),
  ]);
  const slots = new InMemoryTimeSlotRepository();
  return { slots, useCase: new CreateTimeSlotUseCase(events, slots) };
}

const owner = { userId: 'organizer-1', role: Role.ORGANIZER };

describe('CreateTimeSlotUseCase', () => {
  it('crée un créneau situé dans la fenêtre de l\'événement', async () => {
    const { useCase, slots } = setup();
    const slot = await useCase.execute({
      eventId: 'event-1',
      requester: owner,
      startsAt: new Date('2026-09-12T10:00:00.000Z'),
      endsAt: new Date('2026-09-12T11:30:00.000Z'),
      capacity: 20,
    });
    expect(slot.eventId).toBe('event-1');
    expect(slots.slots).toHaveLength(1);
  });

  it('refuse un créneau qui commence avant l\'événement', async () => {
    const { useCase } = setup();
    await expect(
      useCase.execute({
        eventId: 'event-1',
        requester: owner,
        startsAt: new Date('2026-09-12T08:00:00.000Z'),
        endsAt: new Date('2026-09-12T09:00:00.000Z'),
        capacity: 20,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('refuse un créneau qui se termine après l\'événement', async () => {
    const { useCase } = setup();
    await expect(
      useCase.execute({
        eventId: 'event-1',
        requester: owner,
        startsAt: new Date('2026-09-12T19:00:00.000Z'),
        endsAt: new Date('2026-09-12T21:00:00.000Z'),
        capacity: 20,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('refuse un organisateur qui n\'est pas propriétaire', async () => {
    const { useCase } = setup();
    await expect(
      useCase.execute({
        eventId: 'event-1',
        requester: { userId: 'organizer-2', role: Role.ORGANIZER },
        startsAt: new Date('2026-09-12T10:00:00.000Z'),
        endsAt: new Date('2026-09-12T11:00:00.000Z'),
        capacity: 20,
      }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });
});
