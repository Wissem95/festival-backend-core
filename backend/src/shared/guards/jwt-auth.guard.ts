import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { TOKEN_SERVICE, TokenService } from '../../application/ports/token-service';
import { CurrentUserContext } from '../decorators/current-user.decorator';
import { extractBearerToken } from './extract-bearer';

// Exige un JWT Bearer valide. Reconstruit l'utilisateur courant sur la requête.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ headers?: Record<string, unknown>; user?: CurrentUserContext }>();

    const token = extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException("Jeton d'authentification manquant.");
    }

    try {
      const payload = await this.tokens.verify(token);
      request.user = { userId: payload.sub, email: payload.email, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException('Jeton invalide ou expiré.');
    }
  }
}
