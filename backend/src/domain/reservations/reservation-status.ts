export enum ReservationStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  CHECKED_IN = 'CHECKED_IN',
}

export function isReservationStatus(value: string): value is ReservationStatus {
  return (Object.values(ReservationStatus) as string[]).includes(value);
}
