import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import type { Role } from '../api/types';
import type { ReactNode } from 'react';

// Protège une route côté client : redirige les anonymes vers /login et affiche un
// message si le rôle est insuffisant. La sécurité réelle reste côté API.
export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: Role[];
}) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card">
        <h2>Accès refusé</h2>
        <p>Votre rôle ({user.role}) ne permet pas d'accéder à cette page.</p>
      </div>
    );
  }
  return <>{children}</>;
}
