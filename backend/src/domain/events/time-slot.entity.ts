export interface TimeSlotProps {
  id: string;
  eventId: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
}

export class TimeSlot {
  readonly id: string;
  readonly eventId: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly capacity: number;

  constructor(props: TimeSlotProps) {
    this.id = props.id;
    this.eventId = props.eventId;
    this.startsAt = props.startsAt;
    this.endsAt = props.endsAt;
    this.capacity = props.capacity;
  }
}
