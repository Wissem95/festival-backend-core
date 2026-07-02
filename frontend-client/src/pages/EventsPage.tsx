import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi } from '../api/client';
import type { EventSummary } from '../api/types';
import { Badge } from '../components/Badge';
import { formatTimeRange } from '../lib/format';

export function EventsPage() {
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    eventsApi
      .list()
      .then(setEvents)
      .catch(() => setError('Impossible de charger les événements.'));
  }, []);

  return (
    <section>
      <div className="page-head">
        <h1>Événements publiés</h1>
        <p className="muted">Découvrez les expositions et réservez un créneau.</p>
      </div>

      {error && <p className="alert alert--error">{error}</p>}
      {!events && !error && <p className="muted">Chargement…</p>}

      {events && events.length === 0 && <p className="muted">Aucun événement publié.</p>}

      <div className="grid">
        {events?.map((event) => (
          <article key={event.id} className="card event-card">
            <div className="event-card__head">
              <h2>{event.title}</h2>
              {event.minRole !== 'VISITOR' && <Badge value={event.minRole} />}
            </div>
            <p className="muted">{formatTimeRange(event.startsAt, event.endsAt)}</p>
            <p>{event.description}</p>
            <Link to={`/events/${event.id}`} className="button button--primary">
              Voir les créneaux
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
