import { useState, type FormEvent } from 'react';
import { ApiError, reservationsApi } from '../../api/client';

// Validation d'une réservation par identifiant (utile pour le STAFF et les organisateurs).
export function CheckInForm() {
  const [reservationId, setReservationId] = useState('');
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFeedback(null);
    try {
      const result = await reservationsApi.checkIn(reservationId.trim());
      setFeedback({ tone: 'ok', text: `Réservation validée : statut ${result.status}.` });
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof ApiError ? err.message : 'Échec du check-in.',
      });
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span>Identifiant de la réservation</span>
        <input
          value={reservationId}
          onChange={(e) => setReservationId(e.target.value)}
          placeholder="ex. cmr1..."
          required
        />
      </label>
      {feedback && (
        <p className={feedback.tone === 'ok' ? 'alert alert--success' : 'alert alert--error'}>
          {feedback.text}
        </p>
      )}
      <button type="submit" className="button button--primary">
        Valider (check-in)
      </button>
    </form>
  );
}
