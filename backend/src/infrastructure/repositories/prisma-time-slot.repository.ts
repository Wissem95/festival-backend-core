import {
  CreateTimeSlotData,
  TimeSlotRepository,
} from '../../application/ports/time-slot-repository';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { PrismaModelClient } from '../prisma/prisma.service';
import { toTimeSlot } from './mappers';

export class PrismaTimeSlotRepository implements TimeSlotRepository {
  constructor(private readonly prisma: PrismaModelClient) {}

  async findById(id: string): Promise<TimeSlot | null> {
    const row = await this.prisma.timeSlot.findUnique({ where: { id } });
    return row ? toTimeSlot(row) : null;
  }

  async findByEvent(eventId: string): Promise<TimeSlot[]> {
    const rows = await this.prisma.timeSlot.findMany({
      where: { eventId },
      orderBy: { startsAt: 'asc' },
    });
    return rows.map(toTimeSlot);
  }

  async findByIds(ids: string[]): Promise<TimeSlot[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await this.prisma.timeSlot.findMany({ where: { id: { in: ids } } });
    return rows.map(toTimeSlot);
  }

  async create(data: CreateTimeSlotData): Promise<TimeSlot> {
    const row = await this.prisma.timeSlot.create({
      data: {
        eventId: data.eventId,
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        capacity: data.capacity,
      },
    });
    return toTimeSlot(row);
  }
}
