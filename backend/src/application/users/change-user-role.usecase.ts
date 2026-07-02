import { ForbiddenAccessError, NotFoundError } from '../../domain/errors/domain-error';
import { Role } from '../../domain/users/role';
import { User } from '../../domain/users/user.entity';
import { UserRepository } from '../ports/user-repository';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface ChangeUserRoleInput {
  targetUserId: string;
  role: Role;
  requester: AuthenticatedActor;
}

// Réservé à l'ADMIN (contrôlé par le guard). Un admin ne peut pas modifier son propre
// rôle, pour éviter de se retirer ses droits par accident.
export class ChangeUserRoleUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(input: ChangeUserRoleInput): Promise<User> {
    if (input.targetUserId === input.requester.userId) {
      throw new ForbiddenAccessError('Vous ne pouvez pas modifier votre propre rôle.');
    }

    const user = await this.users.findById(input.targetUserId);
    if (!user) {
      throw new NotFoundError('Utilisateur', input.targetUserId);
    }

    return this.users.updateRole(user.id, input.role);
  }
}
