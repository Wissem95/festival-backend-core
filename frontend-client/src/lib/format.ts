const dateTime = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const time = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' });
  const day = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });
  return `${day.format(new Date(startIso))} · ${time.format(new Date(startIso))} – ${time.format(
    new Date(endIso),
  )}`;
}
