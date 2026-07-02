import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';
import type { User } from '../../api/types';
import { Badge } from '../../components/Badge';

export function UsersTable() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .users()
      .then(setUsers)
      .catch(() => setError('Impossible de charger les utilisateurs.'));
  }, []);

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
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>
                  {user.firstName} {user.lastName}
                </td>
                <td>
                  <Badge value={user.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
