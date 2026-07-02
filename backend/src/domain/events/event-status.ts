export enum EventStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED',
}

export function isEventStatus(value: string): value is EventStatus {
  return (Object.values(EventStatus) as string[]).includes(value);
}
