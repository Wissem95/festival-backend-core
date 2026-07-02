import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, eventsApi, reservationsApi } from '../api/client';
import type { EventDetails } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Badge } from '../components/Badge';
import { formatTimeRange } from '../lib/format';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [details, setDetails] = useState<EventDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) {
      return;
    }
    eventsApi
      .get(id)
      .then(setDetails)
      .catch(() => setError("Impossible de charger l'événement."));
  }, [id]);

  useEffect(load, [load]);

  async function reserve(slotId: string) {
    setFeedback(null);
    setPending(slotId);
    try {
      await reservationsApi.create(slotId);
      setFeedback({ tone: 'ok', text: 'Réservation confirmée.' });
      load();
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof ApiError ? err.message : 'Échec de la réservation.',
      });
    } finally {
      setPending(null);
    }
  }

  if (error) {
    return <p className="alert alert--error">{error}</p>;
  }
  if (!details) {
    return <p className="muted">Chargement…</p>;
  }

  const { event, slots } = details;

  return (
    <section>
      <Link to="/events" className="link">
        ← Retour aux événements
      </Link>
      <div className="page-head">
        <div className="event-card__head">
          <h1>{event.title}</h1>
          <Badge value={event.status} />
          {event.minRole !== 'VISITOR' && <Badge value={event.minRole} />}
        </div>
        <p className="muted">{formatTimeRange(event.startsAt, event.endsAt)}</p>
        <p>{event.description}</p>
      </div>

      {feedback && (
        <p className={feedback.tone === 'ok' ? 'alert alert--success' : 'alert alert--error'}>
          {feedback.text}
        </p>
      )}

      <h2>Créneaux</h2>
      {slots.length === 0 && <p className="muted">Aucun créneau pour le moment.</p>}

      <table className="table">
        <thead>
          <tr>
            <th>Horaire</th>
            <th>Capacité</th>
            <th>Restant</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {slots.map((slot) => (
            <tr key={slot.id}>
              <td>{formatTimeRange(slot.startsAt, slot.endsAt)}</td>
              <td>{slot.capacity}</td>
              <td>{slot.remaining}</td>
              <td>
                {user ? (
                  <button
                    className="button button--primary"
                    disabled={slot.remaining === 0 || pending === slot.id}
                    onClick={() => reserve(slot.id)}
                  >
                    {slot.remaining === 0 ? 'Complet' : 'Réserver'}
                  </button>
                ) : (
                  <Link to="/login" className="link">
                    Se connecter pour réserver
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
