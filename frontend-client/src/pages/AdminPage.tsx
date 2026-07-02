import { useState } from 'react';
import type { EventSummary } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { roleLabel } from '../lib/labels';
import { CreateEventForm } from './admin/CreateEventForm';
import { AddSlotForm } from './admin/AddSlotForm';
import { AdminEventsTable } from './admin/AdminEventsTable';
import { CheckInForm } from './admin/CheckInForm';
import { AdminReservationsTable } from './admin/AdminReservationsTable';
import { UsersTable } from './admin/UsersTable';

export function AdminPage() {
  const { user } = useAuth();
  const [lastEvent, setLastEvent] = useState<EventSummary | null>(null);

  if (!user) {
    return null;
  }

  const canManageEvents = user.role === 'ORGANIZER' || user.role === 'ADMIN';
  const canCheckIn =
    user.role === 'STAFF' || user.role === 'ORGANIZER' || user.role === 'ADMIN';
  const isAdmin = user.role === 'ADMIN';

  return (
    <section className="admin">
      <div className="page-head">
        <h1>Administration</h1>
        <p className="muted">Actions disponibles selon votre rôle : {roleLabel(user.role)}.</p>
      </div>

      {canManageEvents && (
        <>
          <div className="card">
            <h2>Créer un événement</h2>
            <CreateEventForm onCreated={setLastEvent} />
          </div>
          <div className="card">
            <h2>Ajouter un créneau</h2>
            <AddSlotForm
              eventId={lastEvent?.id ?? ''}
              eventStartsAt={lastEvent?.startsAt}
              eventEndsAt={lastEvent?.endsAt}
            />
          </div>
        </>
      )}

      {/* Formulaire par identifiant réservé au STAFF/ORGANIZER : l'ADMIN valide
          directement depuis le tableau des réservations ci-dessous. */}
      {canCheckIn && !isAdmin && (
        <div className="card">
          <h2>Validation d'une réservation</h2>
          <p className="muted">
            Saisissez l'identifiant de la réservation présentée à l'entrée (billet / QR).
          </p>
          <CheckInForm />
        </div>
      )}

      {isAdmin && (
        <>
          <div className="card">
            <h2>Tous les événements</h2>
            <AdminEventsTable />
          </div>
          <div className="card">
            <h2>Toutes les réservations</h2>
            <AdminReservationsTable />
          </div>
          <div className="card">
            <h2>Utilisateurs</h2>
            <UsersTable />
          </div>
        </>
      )}
    </section>
  );
}
