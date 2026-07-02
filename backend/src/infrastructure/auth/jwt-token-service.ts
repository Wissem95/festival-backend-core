import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload, TokenService } from '../../application/ports/token-service';

// Implémente le port TokenService avec @nestjs/jwt (signature/vérification HMAC).
@Injectable()
export class JwtTokenService implements TokenService {
  constructor(private readonly jwt: JwtService) {}

  async sign(payload: TokenPayload): Promise<string> {
    return this.jwt.signAsync({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    });
  }

  async verify(token: string): Promise<TokenPayload> {
    const decoded = await this.jwt.verifyAsync<TokenPayload & { iat: number; exp: number }>(
      token,
    );
    return { sub: decoded.sub, email: decoded.email, role: decoded.role };
  }
}
