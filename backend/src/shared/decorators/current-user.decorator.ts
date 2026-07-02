import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../../domain/users/role';

// Utilisateur courant reconstruit depuis le JWT par le JwtAuthGuard.
export interface CurrentUserContext {
  userId: string;
  email: string;
  role: Role;
}

// @CurrentUser() : injecte l'utilisateur courant dans un handler de controller.
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserContext | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: CurrentUserContext }>();
    return request.user;
  },
);
