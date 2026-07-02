import { Fragment, useCallback, useEffect, useState } from 'react';
import { ApiError, adminApi, eventsApi, venuesApi } from '../../api/client';
import type { EventSummary, Venue } from '../../api/types';
import { Badge } from '../../components/Badge';
import { formatTimeRange } from '../../lib/format';
import { EditEventForm } from './EditEventForm';

export function AdminEventsTable() {
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(() => {
    adminApi
      .events()
      .then(setEvents)
      .catch(() => setError('Impossible de charger les événements.'));
  }, []);

  useEffect(() => {
    load();
    venuesApi.list().then(setVenues).catch(() => undefined);
  }, [load]);

  async function setStatus(id: string, status: string) {
    setError(null);
    setPending(id);
    try {
      await eventsApi.update(id, { status });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec de la mise à jour.');
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      {error && <p className="alert alert--error">{error}</p>}
      {!events && !error && <p className="muted">Chargement…</p>}
      {events && (
        <table className="table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Dates</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <Fragment key={event.id}>
                <tr>
                  <td>{event.title}</td>
                  <td>{formatTimeRange(event.startsAt, event.endsAt)}</td>
                  <td>
                    <Badge value={event.status} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {event.status !== 'CANCELLED' && (
                        <button
                          className="button button--ghost"
                          disabled={pending === event.id}
                          onClick={() => setStatus(event.id, 'CANCELLED')}
                        >
                          Annuler
                        </button>
                      )}
                      {event.status !== 'PUBLISHED' && (
                        <button
                          className="button button--ghost"
                          disabled={pending === event.id}
                          onClick={() => setStatus(event.id, 'PUBLISHED')}
                        >
                          {event.status === 'CANCELLED' ? 'Réactiver' : 'Publier'}
                        </button>
                      )}
                      <button
                        className="button button--ghost"
                        onClick={() => setEditing(editing === event.id ? null : event.id)}
                      >
                        {editing === event.id ? 'Fermer' : 'Éditer'}
                      </button>
                    </div>
                  </td>
                </tr>
                {editing === event.id && (
                  <tr>
                    <td colSpan={4}>
                      <EditEventForm
                        event={event}
                        venues={venues}
                        onSaved={() => {
                          setEditing(null);
                          load();
                        }}
                        onCancel={() => setEditing(null)}
                      />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
