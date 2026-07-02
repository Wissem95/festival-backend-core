export enum Role {
  VISITOR = 'VISITOR',
  ORGANIZER = 'ORGANIZER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
}

// Ordre hiérarchique utilisé pour la règle minRole d'un événement.
// Un rôle « supérieur » satisfait toujours l'exigence d'un rôle « inférieur ».
const ROLE_RANK: Record<Role, number> = {
  [Role.VISITOR]: 0,
  [Role.ORGANIZER]: 1,
  [Role.STAFF]: 2,
  [Role.ADMIN]: 3,
};

export function roleRank(role: Role): number {
  return ROLE_RANK[role];
}

export function hasAtLeastRole(role: Role, required: Role): boolean {
  return roleRank(role) >= roleRank(required);
}

export function isRole(value: string): value is Role {
  return (Object.values(Role) as string[]).includes(value);
}
