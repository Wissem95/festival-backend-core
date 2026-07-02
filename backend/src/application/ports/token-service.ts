import { Role } from '../../domain/users/role';

export interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
}

export interface TokenService {
  sign(payload: TokenPayload): Promise<string>;
  verify(token: string): Promise<TokenPayload>;
}

export const TOKEN_SERVICE = Symbol('TokenService');
