import { useCallback, useEffect, useState } from 'react';
import { ApiError, reservationsApi } from '../api/client';
import type { MyReservation } from '../api/types';
import { Badge } from '../components/Badge';
import { formatTimeRange } from '../lib/format';

export function MyReservationsPage() {
  const [reservations, setReservations] = useState<MyReservation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(() => {
    reservationsApi
      .mine()
      .then(setReservations)
      .catch(() => setError('Impossible de charger vos réservations.'));
  }, []);

  useEffect(load, [load]);

  async function cancel(id: string) {
    setError(null);
    setPending(id);
    try {
      await reservationsApi.cancel(id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Échec de l'annulation.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Mes réservations</h1>
      </div>

      {error && <p className="alert alert--error">{error}</p>}
      {!reservations && !error && <p className="muted">Chargement…</p>}
      {reservations && reservations.length === 0 && (
        <p className="muted">Vous n'avez aucune réservation.</p>
      )}

      {reservations && reservations.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Événement</th>
              <th>Créneau</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((reservation) => (
              <tr key={reservation.id}>
                <td>{reservation.event?.title ?? '—'}</td>
                <td>
                  {reservation.slot
                    ? formatTimeRange(reservation.slot.startsAt, reservation.slot.endsAt)
                    : '—'}
                </td>
                <td>
                  <Badge value={reservation.status} />
                </td>
                <td>
                  {reservation.status === 'CONFIRMED' && (
                    <button
                      className="button button--ghost"
                      disabled={pending === reservation.id}
                      onClick={() => cancel(reservation.id)}
                    >
                      Annuler
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
