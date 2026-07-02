import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Badge } from './Badge';

const MANAGER_ROLES = ['ORGANIZER', 'STAFF', 'ADMIN'];

export function Navbar() {
  const { user, logout } = useAuth();
  const canManage = user ? MANAGER_ROLES.includes(user.role) : false;

  return (
    <header className="navbar">
      <div className="navbar__brand">Festival Backend Core</div>
      <nav className="navbar__links">
        <NavLink to="/events">Événements</NavLink>
        {user && <NavLink to="/reservations">Mes réservations</NavLink>}
        {canManage && <NavLink to="/admin">Administration</NavLink>}
      </nav>
      <div className="navbar__user">
        {user ? (
          <>
            <span className="navbar__email">{user.email}</span>
            <Badge value={user.role} />
            <button className="button button--ghost" onClick={logout}>
              Déconnexion
            </button>
          </>
        ) : (
          <NavLink to="/login" className="button button--primary">
            Connexion
          </NavLink>
        )}
      </div>
    </header>
  );
}
