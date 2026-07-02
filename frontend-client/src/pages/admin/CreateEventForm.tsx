import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, eventsApi, venuesApi } from '../../api/client';
import type { EventSummary, Venue } from '../../api/types';
import { toLocalInputValue } from '../../lib/format';

function toIso(localValue: string): string {
  return new Date(localValue).toISOString();
}

export function CreateEventForm({ onCreated }: { onCreated?: (event: EventSummary) => void }) {
  // Empêche de choisir une date passée dans le calendrier.
  const nowLocal = toLocalInputValue(new Date());
  const [venues, setVenues] = useState<Venue[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venueId, setVenueId] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [minRole, setMinRole] = useState('VISITOR');
  const [status, setStatus] = useState('PUBLISHED');
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    venuesApi
      .list()
      .then((list) => {
        setVenues(list);
        if (list.length > 0) {
          setVenueId(list[0].id);
        }
      })
      .catch(() => setFeedback({ tone: 'error', text: 'Impossible de charger les lieux.' }));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFeedback(null);
    try {
      const created = await eventsApi.create({
        title,
        description,
        venueId,
        startsAt: toIso(startsAt),
        endsAt: toIso(endsAt),
        minRole,
        status,
      });
      setFeedback({ tone: 'ok', text: `Événement créé (id ${created.id}).` });
      onCreated?.(created);
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof ApiError ? err.message : "Échec de la création.",
      });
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
      <label className="field">
        <span>Lieu</span>
        <select value={venueId} onChange={(e) => setVenueId(e.target.value)} required>
          {venues.map((venue) => (
            <option key={venue.id} value={venue.id}>
              {venue.name}
            </option>
          ))}
        </select>
      </label>
      <div className="form__row">
        <label className="field">
          <span>Début</span>
          <input
            type="datetime-local"
            value={startsAt}
            min={nowLocal}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Fin</span>
          <input
            type="datetime-local"
            value={endsAt}
            min={startsAt || nowLocal}
            onChange={(e) => setEndsAt(e.target.value)}
            required
          />
        </label>
      </div>
      <div className="form__row">
        <label className="field">
          <span>Rôle minimum</span>
          <select value={minRole} onChange={(e) => setMinRole(e.target.value)}>
            <option value="VISITOR">Visiteur</option>
            <option value="ORGANIZER">Organisateur</option>
            <option value="STAFF">Personnel</option>
            <option value="ADMIN">Administrateur</option>
          </select>
        </label>
        <label className="field">
          <span>Statut</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="DRAFT">Brouillon</option>
            <option value="PUBLISHED">Publié</option>
            <option value="CANCELLED">Annulé</option>
          </select>
        </label>
      </div>
      {feedback && (
        <p className={feedback.tone === 'ok' ? 'alert alert--success' : 'alert alert--error'}>
          {feedback.text}
        </p>
      )}
      <button type="submit" className="button button--primary">
        Créer l'événement
      </button>
    </form>
  );
}
