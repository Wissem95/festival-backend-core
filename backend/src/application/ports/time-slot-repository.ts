import { TimeSlot } from '../../domain/events/time-slot.entity';

export interface CreateTimeSlotData {
  eventId: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
}

export interface TimeSlotRepository {
  findById(id: string): Promise<TimeSlot | null>;
  findByEvent(eventId: string): Promise<TimeSlot[]>;
  findByIds(ids: string[]): Promise<TimeSlot[]>;
  create(data: CreateTimeSlotData): Promise<TimeSlot>;
}

export const TIME_SLOT_REPOSITORY = Symbol('TimeSlotRepository');
