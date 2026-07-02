import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../domain/users/role';
import { CurrentUserContext } from '../decorators/current-user.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Vérifie le rôle de l'utilisateur courant contre les rôles exigés par @Roles.
// Un ADMIN passe toujours (« ADMIN gère tout »). À utiliser après JwtAuthGuard.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required || required.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: CurrentUserContext }>();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Utilisateur non authentifié.');
    }

    if (user.role === Role.ADMIN || required.includes(user.role)) {
      return true;
    }

    throw new ForbiddenException("Votre rôle ne permet pas d'accéder à cette ressource.");
  }
}
