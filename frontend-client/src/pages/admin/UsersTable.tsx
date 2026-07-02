import { useCallback, useEffect, useState } from 'react';
import { ApiError, adminApi } from '../../api/client';
import type { Role, User } from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { ROLE_LABELS } from '../../lib/labels';

const ROLES: Role[] = ['VISITOR', 'ORGANIZER', 'STAFF', 'ADMIN'];

export function UsersTable() {
  const { user: current } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(() => {
    adminApi
      .users()
      .then(setUsers)
      .catch(() => setError('Impossible de charger les utilisateurs.'));
  }, []);

  useEffect(load, [load]);

  async function changeRole(id: string, role: string) {
    setError(null);
    setPending(id);
    try {
      await adminApi.updateUserRole(id, role);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Échec du changement de rôle.');
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      {error && <p className="alert alert--error">{error}</p>}
      {!users && !error && <p className="muted">Chargement…</p>}
      {users && (
        <table className="table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Nom</th>
              <th>Rôle</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isSelf = current?.id === user.id;
              return (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>
                    {user.firstName} {user.lastName}
                  </td>
                  <td>
                    <select
                      value={user.role}
                      disabled={isSelf || pending === user.id}
                      title={isSelf ? 'Vous ne pouvez pas changer votre propre rôle' : undefined}
                      onChange={(e) => changeRole(user.id, e.target.value)}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
