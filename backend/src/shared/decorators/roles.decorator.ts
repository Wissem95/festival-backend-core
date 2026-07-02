import { SetMetadata } from '@nestjs/common';
import { Role } from '../../domain/users/role';

export const ROLES_KEY = 'roles';

// @Roles(Role.ORGANIZER, Role.ADMIN) : restreint une route à une liste de rôles.
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
