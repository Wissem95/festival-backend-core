import { CreateEventData, EventRepository, UpdateEventData } from '../../src/application/ports/event-repository';
import { PasswordHasher } from '../../src/application/ports/password-hasher';
import { CreateReservationData, ReservationRepository } from '../../src/application/ports/reservation-repository';
import { CreateTimeSlotData, TimeSlotRepository } from '../../src/application/ports/time-slot-repository';
import { TokenPayload, TokenService } from '../../src/application/ports/token-service';
import { RepositoryContext, UnitOfWork } from '../../src/application/ports/unit-of-work';
import { CreateUserData, UserRepository } from '../../src/application/ports/user-repository';
import { VenueRepository } from '../../src/application/ports/venue-repository';
import { Event } from '../../src/domain/events/event.entity';
import { TimeSlot } from '../../src/domain/events/time-slot.entity';
import { ReservationStatus } from '../../src/domain/reservations/reservation-status';
import { Reservation } from '../../src/domain/reservations/reservation.entity';
import { Role } from '../../src/domain/users/role';
import { User } from '../../src/domain/users/user.entity';
import { Venue } from '../../src/domain/venues/venue.entity';

// Générateur d'identifiants déterministe pour les tests.
let counter = 0;
function nextId(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

export class InMemoryUserRepository implements UserRepository {
  constructor(public readonly users: User[] = []) {}

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((u) => u.email === email) ?? null;
  }

  async findAll(): Promise<User[]> {
    return [...this.users];
  }

  async create(data: CreateUserData): Promise<User> {
    const user = new User({
      id: nextId('user'),
      email: data.email,
      passwordHash: data.passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      createdAt: new Date(),
    });
    this.users.push(user);
    return user;
  }

  async updateRole(id: string, role: Role): Promise<User> {
    const index = this.users.findIndex((u) => u.id === id);
    const current = this.users[index];
    const updated = new User({
      id: current.id,
      email: current.email,
      passwordHash: current.passwordHash,
      firstName: current.firstName,
      lastName: current.lastName,
      role,
      createdAt: current.createdAt,
    });
    this.users[index] = updated;
    return updated;
  }
}

export class InMemoryVenueRepository implements VenueRepository {
  constructor(public readonly venues: Venue[] = []) {}

  async findById(id: string): Promise<Venue | null> {
    return this.venues.find((v) => v.id === id) ?? null;
  }

  async findAll(): Promise<Venue[]> {
    return [...this.venues];
  }
}

export class InMemoryEventRepository implements EventRepository {
  constructor(public readonly events: Event[] = []) {}

  async findById(id: string): Promise<Event | null> {
    return this.events.find((e) => e.id === id) ?? null;
  }

  async findPublished(): Promise<Event[]> {
    return this.events.filter((e) => e.isPublished());
  }

  async findAll(): Promise<Event[]> {
    return [...this.events];
  }

  async create(data: CreateEventData): Promise<Event> {
    const event = new Event({
      id: nextId('event'),
      ...data,
      createdAt: new Date(),
    });
    this.events.push(event);
    return event;
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    const index = this.events.findIndex((e) => e.id === id);
    const current = this.events[index];
    const updated = new Event({
      id: current.id,
      title: data.title ?? current.title,
      description: data.description ?? current.description,
      venueId: data.venueId ?? current.venueId,
      organizerId: current.organizerId,
      startsAt: data.startsAt ?? current.startsAt,
      endsAt: data.endsAt ?? current.endsAt,
      status: data.status ?? current.status,
      minRole: data.minRole ?? current.minRole,
      createdAt: current.createdAt,
    });
    this.events[index] = updated;
    return updated;
  }
}

export class InMemoryTimeSlotRepository implements TimeSlotRepository {
  constructor(public readonly slots: TimeSlot[] = []) {}

  async findById(id: string): Promise<TimeSlot | null> {
    return this.slots.find((s) => s.id === id) ?? null;
  }

  async findByEvent(eventId: string): Promise<TimeSlot[]> {
    return this.slots.filter((s) => s.eventId === eventId);
  }

  async findByIds(ids: string[]): Promise<TimeSlot[]> {
    return this.slots.filter((s) => ids.includes(s.id));
  }

  async create(data: CreateTimeSlotData): Promise<TimeSlot> {
    const slot = new TimeSlot({ id: nextId('slot'), ...data });
    this.slots.push(slot);
    return slot;
  }
}

export class InMemoryReservationRepository implements ReservationRepository {
  constructor(public readonly reservations: Reservation[] = []) {}

  private isActive(r: Reservation): boolean {
    return r.status !== ReservationStatus.CANCELLED;
  }

  async findById(id: string): Promise<Reservation | null> {
    return this.reservations.find((r) => r.id === id) ?? null;
  }

  async findAll(): Promise<Reservation[]> {
    return [...this.reservations];
  }

  async findByUser(userId: string): Promise<Reservation[]> {
    return this.reservations.filter((r) => r.userId === userId);
  }

  async findActiveByUser(userId: string): Promise<Reservation[]> {
    return this.reservations.filter((r) => r.userId === userId && this.isActive(r));
  }

  async findActiveByUserAndSlot(userId: string, slotId: string): Promise<Reservation | null> {
    return (
      this.reservations.find(
        (r) => r.userId === userId && r.slotId === slotId && this.isActive(r),
      ) ?? null
    );
  }

  async countActiveBySlot(slotId: string): Promise<number> {
    return this.reservations.filter((r) => r.slotId === slotId && this.isActive(r)).length;
  }

  async create(data: CreateReservationData): Promise<Reservation> {
    const reservation = new Reservation({
      id: nextId('reservation'),
      userId: data.userId,
      slotId: data.slotId,
      status: ReservationStatus.CONFIRMED,
      createdAt: new Date(),
      cancelledAt: null,
      checkedInAt: null,
    });
    this.reservations.push(reservation);
    return reservation;
  }

  async update(reservation: Reservation): Promise<Reservation> {
    const index = this.reservations.findIndex((r) => r.id === reservation.id);
    this.reservations[index] = reservation;
    return reservation;
  }
}

// UnitOfWork immédiat : exécute le travail sur les mêmes repositories en mémoire,
// sans transaction réelle. Suffisant pour tester la logique métier.
export class ImmediateUnitOfWork implements UnitOfWork {
  constructor(private readonly ctx: RepositoryContext) {}

  execute<T>(work: (ctx: RepositoryContext) => Promise<T>): Promise<T> {
    return work(this.ctx);
  }
}

// Hasher factice : préfixe le mot de passe, sans crypto, pour des tests rapides.
export class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plain}`;
  }
}

export class FakeTokenService implements TokenService {
  async sign(payload: TokenPayload): Promise<string> {
    return `token:${payload.sub}`;
  }

  async verify(token: string): Promise<TokenPayload> {
    throw new Error(`not implemented for token ${token}`);
  }
}
