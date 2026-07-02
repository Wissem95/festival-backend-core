// Extrait le token d'un en-tête « Authorization: Bearer <token> ».
export function extractBearerToken(request: {
  headers?: Record<string, unknown>;
}): string | null {
  const header = request.headers?.authorization;
  if (typeof header !== 'string') {
    return null;
  }
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }
  return token;
}
