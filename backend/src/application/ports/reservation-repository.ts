import { Reservation } from '../../domain/reservations/reservation.entity';

export interface CreateReservationData {
  userId: string;
  slotId: string;
}

export interface ReservationRepository {
  findById(id: string): Promise<Reservation | null>;
  findAll(): Promise<Reservation[]>;
  findByUser(userId: string): Promise<Reservation[]>;
  findActiveByUser(userId: string): Promise<Reservation[]>;
  findActiveByUserAndSlot(userId: string, slotId: string): Promise<Reservation | null>;
  countActiveBySlot(slotId: string): Promise<number>;
  create(data: CreateReservationData): Promise<Reservation>;
  update(reservation: Reservation): Promise<Reservation>;
}

export const RESERVATION_REPOSITORY = Symbol('ReservationRepository');
