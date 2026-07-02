import { useCallback, useEffect, useState } from 'react';
import { ApiError, adminApi, reservationsApi } from '../../api/client';
import type { AdminReservation } from '../../api/types';
import { Badge } from '../../components/Badge';
import { formatDateTime } from '../../lib/format';

export function AdminReservationsTable() {
  const [reservations, setReservations] = useState<AdminReservation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(() => {
    adminApi
      .reservations()
      .then(setReservations)
      .catch(() => setError('Impossible de charger les réservations.'));
  }, []);

  useEffect(load, [load]);

  async function checkIn(id: string) {
    setError(null);
    setPending(id);
    try {
      await reservationsApi.checkIn(id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec du check-in.');
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      {error && <p className="alert alert--error">{error}</p>}
      {!reservations && !error && <p className="muted">Chargement…</p>}
      {reservations && (
        <table className="table">
          <thead>
            <tr>
              <th>Visiteur</th>
              <th>Événement</th>
              <th>Créneau</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((reservation) => (
              <tr key={reservation.id}>
                <td>{reservation.user?.email ?? '—'}</td>
                <td>{reservation.event?.title ?? '—'}</td>
                <td>{reservation.slot ? formatDateTime(reservation.slot.startsAt) : '—'}</td>
                <td>
                  <Badge value={reservation.status} />
                </td>
                <td>
                  {reservation.status === 'CONFIRMED' && (
                    <button
                      className="button button--ghost"
                      disabled={pending === reservation.id}
                      onClick={() => checkIn(reservation.id)}
                    >
                      Check-in
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
