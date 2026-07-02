import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, eventsApi } from '../../api/client';

function toIso(localValue: string): string {
  return new Date(localValue).toISOString();
}

export function AddSlotForm({ eventId }: { eventId: string }) {
  const [id, setId] = useState(eventId);
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [capacity, setCapacity] = useState(20);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  // Pré-remplit l'identifiant lorsqu'un événement vient d'être créé (sans écraser une saisie manuelle).
  useEffect(() => {
    if (eventId) {
      setId(eventId);
    }
  }, [eventId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFeedback(null);
    try {
      const slot = await eventsApi.addSlot(id, {
        startsAt: toIso(startsAt),
        endsAt: toIso(endsAt),
        capacity: Number(capacity),
      });
      setFeedback({ tone: 'ok', text: `Créneau créé (id ${slot.id}).` });
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof ApiError ? err.message : "Échec de la création du créneau.",
      });
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Identifiant de l'événement</span>
        <input value={id} onChange={(e) => setId(e.target.value)} required />
      </label>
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
            onChange={(e) => setEndsAt(e.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Capacité</span>
          <input
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            required
          />
        </label>
      </div>
      {feedback && (
        <p className={feedback.tone === 'ok' ? 'alert alert--success' : 'alert alert--error'}>
          {feedback.text}
        </p>
      )}
      <button type="submit" className="button button--primary">
        Ajouter le créneau
      </button>
    </form>
  );
}
