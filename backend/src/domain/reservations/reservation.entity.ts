import { AlreadyCheckedInError, ReservationNotActiveError } from '../errors/domain-error';
import { ReservationStatus } from './reservation-status';

export interface ReservationProps {
  id: string;
  userId: string;
  slotId: string;
  status: ReservationStatus;
  createdAt: Date;
  cancelledAt: Date | null;
  checkedInAt: Date | null;
}

export class Reservation {
  readonly id: string;
  readonly userId: string;
  readonly slotId: string;
  readonly status: ReservationStatus;
  readonly createdAt: Date;
  readonly cancelledAt: Date | null;
  readonly checkedInAt: Date | null;

  constructor(props: ReservationProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.slotId = props.slotId;
    this.status = props.status;
    this.createdAt = props.createdAt;
    this.cancelledAt = props.cancelledAt;
    this.checkedInAt = props.checkedInAt;
  }

  // Une réservation « active » occupe une place et un créneau : tout sauf CANCELLED.
  isActive(): boolean {
    return this.status !== ReservationStatus.CANCELLED;
  }

  isCheckedIn(): boolean {
    return this.status === ReservationStatus.CHECKED_IN;
  }

  // Transition d'annulation : interdite après un check-in.
  cancel(at: Date): Reservation {
    if (this.isCheckedIn()) {
      throw new AlreadyCheckedInError();
    }
    return new Reservation({
      ...this.toProps(),
      status: ReservationStatus.CANCELLED,
      cancelledAt: at,
    });
  }

  // Transition de check-in : uniquement depuis une réservation active non annulée.
  checkIn(at: Date): Reservation {
    if (this.status === ReservationStatus.CANCELLED) {
      throw new ReservationNotActiveError();
    }
    if (this.isCheckedIn()) {
      return this;
    }
    return new Reservation({
      ...this.toProps(),
      status: ReservationStatus.CHECKED_IN,
      checkedInAt: at,
    });
  }

  private toProps(): ReservationProps {
    return {
      id: this.id,
      userId: this.userId,
      slotId: this.slotId,
      status: this.status,
      createdAt: this.createdAt,
      cancelledAt: this.cancelledAt,
      checkedInAt: this.checkedInAt,
    };
  }
}
