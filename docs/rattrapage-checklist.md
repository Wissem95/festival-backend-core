# Checklist de rattrapage

Correspondance entre les exigences du sujet et leur emplacement dans le projet.

## Contraintes de rendu

| Exigence | État | Où |
| --- | :---: | --- |
| Architecture en couches claires | ✅ | `backend/src/{domain,application,infrastructure,interfaces}` |
| Entités et use cases indépendants | ✅ | `domain/*` (pur), `application/*` (sans NestJS) |
| Authentification JWT et rôles | ✅ | `infrastructure/auth/jwt-token-service.ts`, `shared/guards/*` |
| Repositories / interfaces de stockage | ✅ | `application/ports/*`, `infrastructure/repositories/*` |
| README séparant Auth avancée et Clean Architecture | ✅ | `README.md` (deux sections dédiées) |
| README : installation, doc, emplacement dépôt | ✅ | `README.md` |
| PDF de captures/schémas (facultatif) | ⛔️ | Non réalisé (facultatif) |

## Domaine et rôles

| Élément | État | Où |
| --- | :---: | --- |
| Rôles VISITOR / ORGANIZER / STAFF / ADMIN | ✅ | `domain/users/role.ts` |
| Entités User / Venue / Event / TimeSlot / Reservation | ✅ | `domain/*` |
| Enums Role / EventStatus / ReservationStatus | ✅ | `domain/*` |

## Règles métier de réservation

| Règle | État | Où (implémentation) | Test |
| --- | :---: | --- | --- |
| Max 3 réservations actives | ✅ | `reserve-slot.usecase.ts` | `reserve-slot.usecase.spec.ts` |
| Pas deux fois le même créneau | ✅ | idem | idem |
| Créneau complet non réservable | ✅ | idem | idem |
| Pas de chevauchement horaire | ✅ | idem (+ `domain/shared/time-range.ts`) | idem |
| Uniquement événements publiés | ✅ | idem | idem |
| Rôle minimum (`minRole`) | ✅ | idem | idem |
| Annulation libère une place | ✅ | `reservation.entity.ts` (`isActive`) | `cancel-reservation.usecase.spec.ts` |
| Pas d'annulation après check-in | ✅ | `reservation.entity.ts` (`cancel`) | `cancel-reservation.usecase.spec.ts` |
| Check-in : STAFF / ORGANIZER concerné / ADMIN | ✅ | `check-in-reservation.usecase.ts` | `check-in-reservation.usecase.spec.ts` |
| Erreurs métier explicites | ✅ | `domain/errors/domain-error.ts` | — |

## Use cases obligatoires

| Use case | État | Fichier |
| --- | :---: | --- |
| RegisterUserUseCase | ✅ | `application/auth/register-user.usecase.ts` |
| LoginUseCase | ✅ | `application/auth/login.usecase.ts` |
| GetCurrentUserUseCase | ✅ | `application/auth/get-current-user.usecase.ts` |
| ListPublishedEventsUseCase | ✅ | `application/events/list-published-events.usecase.ts` |
| GetEventDetailsUseCase | ✅ | `application/events/get-event-details.usecase.ts` |
| CreateEventUseCase | ✅ | `application/events/create-event.usecase.ts` |
| CreateTimeSlotUseCase | ✅ | `application/events/create-time-slot.usecase.ts` |
| ReserveSlotUseCase | ✅ | `application/reservations/reserve-slot.usecase.ts` |
| CancelReservationUseCase | ✅ | `application/reservations/cancel-reservation.usecase.ts` |
| ListMyReservationsUseCase | ✅ | `application/reservations/list-my-reservations.usecase.ts` |
| CheckInReservationUseCase | ✅ | `application/reservations/check-in-reservation.usecase.ts` |
| AdminListReservationsUseCase | ✅ | `application/reservations/admin-list-reservations.usecase.ts` |
| (bonus) AdminListUsersUseCase, UpdateEventUseCase, ListVenuesUseCase | ✅ | `application/users`, `application/events`, `application/venues` |

## Ports / repositories obligatoires

| Port | État | Fichier |
| --- | :---: | --- |
| UserRepository | ✅ | `application/ports/user-repository.ts` |
| EventRepository | ✅ | `application/ports/event-repository.ts` |
| VenueRepository | ✅ | `application/ports/venue-repository.ts` |
| TimeSlotRepository | ✅ | `application/ports/time-slot-repository.ts` |
| ReservationRepository | ✅ | `application/ports/reservation-repository.ts` |
| PasswordHasher | ✅ | `application/ports/password-hasher.ts` |
| TokenService | ✅ | `application/ports/token-service.ts` |
| UnitOfWork (transaction) | ✅ | `application/ports/unit-of-work.ts` |

## API attendue

| Route | État | Controller |
| --- | :---: | --- |
| POST /auth/register | ✅ | `auth.controller.ts` |
| POST /auth/login | ✅ | `auth.controller.ts` |
| GET /auth/me | ✅ | `auth.controller.ts` |
| GET /events | ✅ | `events.controller.ts` |
| GET /events/:id | ✅ | `events.controller.ts` |
| POST /events | ✅ | `events.controller.ts` |
| PATCH /events/:id | ✅ | `events.controller.ts` |
| POST /events/:id/slots | ✅ | `events.controller.ts` |
| POST /reservations | ✅ | `reservations.controller.ts` |
| GET /reservations/me | ✅ | `reservations.controller.ts` |
| PATCH /reservations/:id/cancel | ✅ | `reservations.controller.ts` |
| PATCH /reservations/:id/check-in | ✅ | `reservations.controller.ts` |
| GET /admin/reservations | ✅ | `admin.controller.ts` |
| GET /admin/users | ✅ | `admin.controller.ts` |
| (bonus) GET /venues | ✅ | `venues.controller.ts` |

## Sécurité backend

| Exigence | État | Où |
| --- | :---: | --- |
| JWT Bearer sur les routes sensibles | ✅ | `shared/guards/jwt-auth.guard.ts` |
| Hash mot de passe (bcrypt) | ✅ | `infrastructure/auth/bcrypt-password-hasher.ts` |
| Validation DTO (class-validator) | ✅ | `interfaces/http/**/dto/*`, `main.ts` |
| Guard d'authentification | ✅ | `jwt-auth.guard.ts` |
| Guard de rôles | ✅ | `roles.guard.ts` |
| Décorateur @CurrentUser() | ✅ | `current-user.decorator.ts` |
| CORS pour http://localhost:5174 | ✅ | `main.ts` |
| Swagger sur /docs avec tags et schémas | ✅ | `main.ts` |
| .env.example (JWT_SECRET, DATABASE_URL, PORT) | ✅ | `backend/.env.example` |

## Frontend minimaliste

| Page | État | Fichier |
| --- | :---: | --- |
| Login / Register | ✅ | `pages/LoginPage.tsx` |
| Liste des événements publiés | ✅ | `pages/EventsPage.tsx` |
| Détail événement + réservation | ✅ | `pages/EventDetailPage.tsx` |
| Mes réservations + annulation | ✅ | `pages/MyReservationsPage.tsx` |
| Administration selon rôle | ✅ | `pages/AdminPage.tsx` (+ `pages/admin/*`) |
| Auth en localStorage | ✅ | `auth/AuthContext.tsx`, `api/client.ts` |
| Gestion claire des erreurs | ✅ | `api/client.ts` (`ApiError`) + alertes UI |

## Tests

| Test | État | Fichier |
| --- | :---: | --- |
| ReserveSlot : OK / complet / doublon / limite / chevauchement / non publié / rôle | ✅ | `test/unit/reserve-slot.usecase.spec.ts` |
| CancelReservation : OK / déjà check-in | ✅ | `test/unit/cancel-reservation.usecase.spec.ts` |
| Auth : register hache / login refuse mauvais mot de passe | ✅ | `test/unit/auth.usecase.spec.ts` |
| CheckIn : permissions par rôle | ✅ | `test/unit/check-in-reservation.usecase.spec.ts` |
| e2e NestJS auth + réservation | ✅ | `test/e2e/app.e2e-spec.ts` |

## Definition of done

| Critère | État |
| --- | :---: |
| `pnpm install` fonctionne | ✅ |
| Backend accessible sur `http://localhost:3000` | ✅ |
| Swagger sur `http://localhost:3000/docs` | ✅ |
| Frontend sur `http://localhost:5174` | ✅ |
| Seed utilisable (comptes de test) | ✅ |
| Routes protégées refusent les non-connectés | ✅ |
| Les rôles bloquent les actions interdites | ✅ |
| Règles de réservation testées | ✅ |
| README sépare Auth avancée / Clean Architecture | ✅ |
| Checklist du PDF couverte | ✅ (ce fichier) |
