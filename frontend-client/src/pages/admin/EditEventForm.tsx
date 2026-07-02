import { useState, type FormEvent } from 'react';
import { ApiError, eventsApi } from '../../api/client';
import type { EventSummary, Venue } from '../../api/types';
import { toLocalInputValue } from '../../lib/format';
import { ROLE_LABELS } from '../../lib/labels';

const ROLES = ['VISITOR', 'ORGANIZER', 'STAFF', 'ADMIN'];

function toIso(localValue: string): string {
  return new Date(localValue).toISOString();
}

interface EditEventFormProps {
  event: EventSummary;
  venues: Venue[];
  onSaved: () => void;
  onCancel: () => void;
}

export function EditEventForm({ event, venues, onSaved, onCancel }: EditEventFormProps) {
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [venueId, setVenueId] = useState(event.venueId);
  const [startsAt, setStartsAt] = useState(toLocalInputValue(new Date(event.startsAt)));
  const [endsAt, setEndsAt] = useState(toLocalInputValue(new Date(event.endsAt)));
  const [minRole, setMinRole] = useState(event.minRole as string);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await eventsApi.update(event.id, {
        title,
        description,
        venueId,
        startsAt: toIso(startsAt),
        endsAt: toIso(endsAt),
        minRole,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec de la modification.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Titre</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required />
      </label>
      <div className="form__row">
        <label className="field">
          <span>Lieu</span>
          <select value={venueId} onChange={(e) => setVenueId(e.target.value)}>
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Rôle minimum</span>
          <select value={minRole} onChange={(e) => setMinRole(e.target.value)}>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="form__row">
        <label className="field">
          <span>Début</span>
          <input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Fin</span>
          <input
            type="datetime-local"
            value={endsAt}
            min={startsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            required
          />
        </label>
      </div>
      {error && <p className="alert alert--error">{error}</p>}
      <div className="form__row">
        <button type="submit" className="button button--primary" disabled={busy}>
          Enregistrer
        </button>
        <button type="button" className="button button--ghost" onClick={onCancel}>
          Fermer
        </button>
      </div>
    </form>
  );
}
