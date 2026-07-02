import {
  CreateReservationData,
  ReservationRepository,
} from '../../application/ports/reservation-repository';
import { ReservationStatus } from '../../domain/reservations/reservation-status';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { PrismaModelClient } from '../prisma/prisma.service';
import { toReservation } from './mappers';

// « Active » = tout statut sauf CANCELLED (CONFIRMED ou CHECKED_IN).
const ACTIVE_FILTER = { status: { not: ReservationStatus.CANCELLED } };

export class PrismaReservationRepository implements ReservationRepository {
  constructor(private readonly prisma: PrismaModelClient) {}

  async findById(id: string): Promise<Reservation | null> {
    const row = await this.prisma.reservation.findUnique({ where: { id } });
    return row ? toReservation(row) : null;
  }

  async findAll(): Promise<Reservation[]> {
    const rows = await this.prisma.reservation.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(toReservation);
  }

  async findByUser(userId: string): Promise<Reservation[]> {
    const rows = await this.prisma.reservation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toReservation);
  }

  async findActiveByUser(userId: string): Promise<Reservation[]> {
    const rows = await this.prisma.reservation.findMany({
      where: { userId, ...ACTIVE_FILTER },
    });
    return rows.map(toReservation);
  }

  async findActiveByUserAndSlot(
    userId: string,
    slotId: string,
  ): Promise<Reservation | null> {
    const row = await this.prisma.reservation.findFirst({
      where: { userId, slotId, ...ACTIVE_FILTER },
    });
    return row ? toReservation(row) : null;
  }

  async countActiveBySlot(slotId: string): Promise<number> {
    return this.prisma.reservation.count({ where: { slotId, ...ACTIVE_FILTER } });
  }

  async create(data: CreateReservationData): Promise<Reservation> {
    const row = await this.prisma.reservation.create({
      data: { userId: data.userId, slotId: data.slotId },
    });
    return toReservation(row);
  }

  async update(reservation: Reservation): Promise<Reservation> {
    const row = await this.prisma.reservation.update({
      where: { id: reservation.id },
      data: {
        status: reservation.status,
        cancelledAt: reservation.cancelledAt,
        checkedInAt: reservation.checkedInAt,
      },
    });
    return toReservation(row);
  }
}
