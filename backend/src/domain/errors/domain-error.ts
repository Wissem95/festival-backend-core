// Erreurs métier explicites. Elles restent pures : aucune référence à HTTP ou NestJS.
// Le mapping vers un code HTTP est fait dans la couche interfaces (DomainExceptionFilter),
// à partir du champ `code`.

export abstract class DomainError extends Error {
  abstract readonly code: string;

  protected constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  readonly code = 'VALIDATION_ERROR';
  constructor(message: string) {
    super(message);
  }
}

export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND';
  constructor(entity: string, id?: string) {
    super(id ? `${entity} introuvable (${id}).` : `${entity} introuvable.`);
  }
}

export class EmailAlreadyUsedError extends DomainError {
  readonly code = 'EMAIL_ALREADY_USED';
  constructor(email: string) {
    super(`L'adresse email ${email} est déjà utilisée.`);
  }
}

export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';
  constructor() {
    super('Email ou mot de passe invalide.');
  }
}

export class ForbiddenAccessError extends DomainError {
  readonly code = 'FORBIDDEN';
  constructor(message = 'Accès refusé.') {
    super(message);
  }
}

export class EventNotPublishedError extends DomainError {
  readonly code = 'EVENT_NOT_PUBLISHED';
  constructor() {
    super("Cet événement n'est pas publié : la réservation est impossible.");
  }
}

export class SlotFullError extends DomainError {
  readonly code = 'SLOT_FULL';
  constructor() {
    super('Ce créneau est complet.');
  }
}

export class DuplicateReservationError extends DomainError {
  readonly code = 'DUPLICATE_RESERVATION';
  constructor() {
    super('Une réservation active existe déjà pour ce créneau.');
  }
}

export class ReservationLimitReachedError extends DomainError {
  readonly code = 'RESERVATION_LIMIT_REACHED';
  constructor(limit: number) {
    super(`Limite de ${limit} réservations actives atteinte.`);
  }
}

export class OverlappingReservationError extends DomainError {
  readonly code = 'OVERLAPPING_RESERVATION';
  constructor() {
    super('Ce créneau chevauche une autre de vos réservations actives.');
  }
}

export class AlreadyCheckedInError extends DomainError {
  readonly code = 'ALREADY_CHECKED_IN';
  constructor() {
    super('Cette réservation a déjà été validée (check-in) et ne peut plus être modifiée.');
  }
}

export class ReservationNotActiveError extends DomainError {
  readonly code = 'RESERVATION_NOT_ACTIVE';
  constructor() {
    super("Cette réservation n'est plus active.");
  }
}
