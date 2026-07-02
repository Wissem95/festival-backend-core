// Libellés français pour l'affichage. Les valeurs techniques (VISITOR, PUBLISHED, …)
// restent celles de l'API ; seule la présentation est traduite.
export const ROLE_LABELS: Record<string, string> = {
  VISITOR: 'Visiteur',
  ORGANIZER: 'Organisateur',
  STAFF: 'Personnel',
  ADMIN: 'Administrateur',
};

export const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  PUBLISHED: 'Publié',
  CANCELLED: 'Annulée',
  CONFIRMED: 'Confirmée',
  CHECKED_IN: 'Validée',
};

export function roleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role;
}

// Libellé lisible d'un badge, qu'il porte un rôle ou un statut.
export function badgeLabel(value: string): string {
  return ROLE_LABELS[value] ?? STATUS_LABELS[value] ?? value;
}
