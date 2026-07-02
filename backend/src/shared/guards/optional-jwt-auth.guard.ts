import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { TOKEN_SERVICE, TokenService } from '../../application/ports/token-service';
import { CurrentUserContext } from '../decorators/current-user.decorator';
import { extractBearerToken } from './extract-bearer';

// Authentification facultative : renseigne l'utilisateur si un token valide est
// présent, mais laisse toujours passer la requête (jamais d'exception). Utilisé pour
// GET /events/:id où un organisateur/ADMIN peut voir un brouillon.
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ headers?: Record<string, unknown>; user?: CurrentUserContext }>();

    const token = extractBearerToken(request);
    if (!token) {
      return true;
    }

    try {
      const payload = await this.tokens.verify(token);
      request.user = { userId: payload.sub, email: payload.email, role: payload.role };
    } catch {
      // Token invalide : on reste anonyme, sans bloquer l'accès public.
    }
    return true;
  }
}
