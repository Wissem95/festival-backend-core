const dateTime = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

// Valeur pour un <input type="datetime-local"> (au format heure locale « YYYY-MM-DDTHH:mm »).
export function toLocalInputValue(date: Date): string {
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const time = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' });
  const day = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' });
  return `${day.format(new Date(startIso))} · ${time.format(new Date(startIso))} – ${time.format(
    new Date(endIso),
  )}`;
}
