import {
  CreateEventData,
  EventRepository,
  UpdateEventData,
} from '../../application/ports/event-repository';
import { Event } from '../../domain/events/event.entity';
import { EventStatus } from '../../domain/events/event-status';
import { PrismaModelClient } from '../prisma/prisma.service';
import { toEvent } from './mappers';

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaModelClient) {}

  async findById(id: string): Promise<Event | null> {
    const row = await this.prisma.event.findUnique({ where: { id } });
    return row ? toEvent(row) : null;
  }

  async findPublished(): Promise<Event[]> {
    const rows = await this.prisma.event.findMany({
      where: { status: EventStatus.PUBLISHED },
      orderBy: { startsAt: 'asc' },
    });
    return rows.map(toEvent);
  }

  async findAll(): Promise<Event[]> {
    const rows = await this.prisma.event.findMany({ orderBy: { startsAt: 'asc' } });
    return rows.map(toEvent);
  }

  async create(data: CreateEventData): Promise<Event> {
    const row = await this.prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        venueId: data.venueId,
        organizerId: data.organizerId,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        status: data.status,
        minRole: data.minRole,
      },
    });
    return toEvent(row);
  }

  async update(id: string, data: UpdateEventData): Promise<Event> {
    const row = await this.prisma.event.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        venueId: data.venueId,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        status: data.status,
        minRole: data.minRole,
      },
    });
    return toEvent(row);
  }
}
