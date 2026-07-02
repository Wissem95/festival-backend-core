import { badgeLabel } from '../lib/labels';

type Tone = 'neutral' | 'blue' | 'green' | 'amber' | 'red';

const TONE_BY_VALUE: Record<string, Tone> = {
  VISITOR: 'neutral',
  ORGANIZER: 'blue',
  STAFF: 'amber',
  ADMIN: 'red',
  DRAFT: 'neutral',
  PUBLISHED: 'green',
  CANCELLED: 'red',
  CONFIRMED: 'blue',
  CHECKED_IN: 'green',
};

export function Badge({ value }: { value: string }) {
  const tone = TONE_BY_VALUE[value] ?? 'neutral';
  return <span className={`badge badge--${tone}`}>{badgeLabel(value)}</span>;
}
