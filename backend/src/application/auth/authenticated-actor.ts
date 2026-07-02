import { Role } from '../../domain/users/role';

// Représentation minimale de l'utilisateur courant, telle qu'extraite du JWT et
// transmise aux use cases par la couche HTTP. Aucun couplage au transport.
export interface AuthenticatedActor {
  userId: string;
  role: Role;
}
