# Festival Backend Core — Rattrapage Web3 HETIC

Backend d'une plateforme de gestion d'un festival international de photographie à Paris :
découverte des expositions, gestion des lieux, réservation de créneaux, suivi de
l'affluence et validation des accès (check-in). Le projet est structuré selon la
**Clean Architecture** et met l'accent sur une **authentification avancée** (JWT + rôles).

Un frontend client minimaliste (React + Vite) accompagne l'API pour prouver son bon
fonctionnement.

---

## Stack technique

| Couche | Technologies |
| --- | --- |
| Backend | NestJS 10, TypeScript, Prisma 5, SQLite, JWT (`@nestjs/jwt`), bcrypt (`bcryptjs`), class-validator, Swagger |
| Tests | Jest, ts-jest, Supertest (e2e) |
| Frontend | Vite, React 18, TypeScript, React Router, CSS simple |
| Monorepo | pnpm workspaces |

**Pourquoi SQLite via Prisma ?** L'objectif est un rendu installable et testable sans
Docker. Les *repositories* isolent totalement la persistance derrière des interfaces
(ports) : passer à PostgreSQL revient à changer le `provider` Prisma et l'implémentation
des repositories, sans toucher au domaine ni aux use cases.

---

## Structure du monorepo

```
.
├── backend/            API NestJS (port 3000) — Clean Architecture
│   ├── prisma/         schéma, migrations, seed
│   └── src/
│       ├── domain/         entités, enums, règles et erreurs métier (aucune dépendance framework)
│       ├── application/    use cases + ports (interfaces de repositories/services)
│       ├── infrastructure/ implémentations Prisma, bcrypt, JWT, composition DI
│       ├── interfaces/http/ controllers, DTO, mapping HTTP
│       └── shared/         guards, décorateurs, filtre d'exceptions
├── frontend-client/    application React (port 5174)
└── docs/               architecture, scénarios d'API, checklist de rattrapage
```

---

## Installation

Prérequis : Node.js ≥ 20 et pnpm ≥ 9.

```bash
pnpm install

# Backend : générer le client, créer la base et la migration, insérer les données de démo
pnpm --filter backend prisma:migrate      # crée backend/prisma/dev.db + migration
pnpm --filter backend prisma:seed         # comptes de test, lieux, événements, créneaux, réservations
```

Copier les fichiers d'environnement si besoin (des valeurs par défaut fonctionnent déjà) :

```bash
cp backend/.env.example backend/.env
cp frontend-client/.env.example frontend-client/.env
```

Démarrer les deux applications :

```bash
pnpm dev            # lance backend (3000) + frontend (5174) en parallèle
```

Ou séparément :

```bash
pnpm --filter backend dev
pnpm --filter frontend-client dev
```

---

## Variables d'environnement

`backend/.env` :

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `PORT` | port d'écoute de l'API | `3000` |
| `DATABASE_URL` | base SQLite gérée par Prisma | `file:./dev.db` |
| `JWT_SECRET` | secret de signature des JWT | `change-me-in-production` |
| `JWT_EXPIRES_IN` | durée de validité des tokens | `1d` |
| `CORS_ORIGIN` (optionnel) | origine autorisée | `http://localhost:5174` |

`frontend-client/.env` :

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `VITE_API_URL` | URL de base de l'API | `http://localhost:3000` |

---

## Commandes utiles

```bash
pnpm install                              # installer les dépendances
pnpm dev                                  # backend + frontend en parallèle
pnpm --filter backend prisma:migrate      # migration Prisma
pnpm --filter backend prisma:seed         # données de démonstration
pnpm --filter backend prisma:reset        # réinitialiser + reseeder la base
pnpm test                                 # tests unitaires (use cases métier)
pnpm --filter backend test:e2e            # test e2e API (auth + réservation)
pnpm build                                # build backend + frontend
```

---

## Comptes de test

Tous avec le mot de passe **`Password123!`**.

| Email | Rôle |
| --- | --- |
| `admin@festival.local` | ADMIN |
| `organizer@festival.local` | ORGANIZER |
| `staff@festival.local` | STAFF |
| `visitor@festival.local` | VISITOR |

Le seed crée également plusieurs visiteurs supplémentaires pour peupler des créneaux
(dont un **presque complet** et un **complet**), 3 lieux parisiens et 5 événements publiés.

---

## URLs

| Service | URL |
| --- | --- |
| API backend | http://localhost:3000 |
| Documentation Swagger | http://localhost:3000/docs |
| Frontend client | http://localhost:5174 |

---

## Bloc « Authentification avancée »

Preuves concrètes, avec les fichiers correspondants.

- **JWT (Bearer).** Émis à la connexion, exigé sur les routes sensibles via un guard.
  - Port : `backend/src/application/ports/token-service.ts`
  - Implémentation : `backend/src/infrastructure/auth/jwt-token-service.ts`
  - Émission : `backend/src/application/auth/login.usecase.ts`
- **Hachage du mot de passe (bcrypt).** Jamais stocké en clair.
  - Port : `backend/src/application/ports/password-hasher.ts`
  - Implémentation : `backend/src/infrastructure/auth/bcrypt-password-hasher.ts`
  - Vérifié par le test `backend/test/unit/auth.usecase.spec.ts` (le hash commence par `$2`, ne contient pas le clair).
- **Guard d'authentification.** `backend/src/shared/guards/jwt-auth.guard.ts`
  (+ `optional-jwt-auth.guard.ts` pour l'accès facultatif au détail d'un événement).
- **Guard de rôles.** `backend/src/shared/guards/roles.guard.ts` + décorateur
  `backend/src/shared/decorators/roles.decorator.ts`.
- **Décorateur `@CurrentUser()`.** `backend/src/shared/decorators/current-user.decorator.ts`.
- **Routes protégées.** `GET /auth/me`, toutes les routes `/reservations`, toutes les
  routes `/admin`, la création/modification d'événements et de créneaux. Un appel sans
  token renvoie `401`, un rôle insuffisant renvoie `403`.
- **Validation des entrées.** DTO `class-validator` + `ValidationPipe` global
  (`whitelist`, `forbidNonWhitelisted`, `transform`) — voir `backend/src/main.ts`.
- **Sécurité complémentaire.** L'inscription publique force le rôle `VISITOR`
  (`register-user.usecase.ts`) ; un email inconnu et un mauvais mot de passe renvoient
  la même erreur générique pour ne pas divulguer l'existence d'un compte.

Fichiers principaux : `main.ts`, `shared/guards/*`, `shared/decorators/*`,
`infrastructure/auth/*`, `application/auth/*`.

---

## Bloc « Clean Architecture »

Les dépendances pointent toujours vers l'intérieur : `interfaces → application → domain`,
`infrastructure` implémentant les ports de `application`.

- **Domain** — entités et règles pures, **sans** NestJS ni Prisma.
  `backend/src/domain/` : `users/`, `venues/`, `events/`, `reservations/`, `errors/`,
  `shared/time-range.ts`. Exemples : `Reservation.cancel()` / `Reservation.checkIn()`
  encapsulent les transitions d'état ; `role.ts` porte la hiérarchie des rôles.
- **Application (use cases + ports)** — dépend uniquement du domaine et des ports.
  `backend/src/application/` : un fichier par use case
  (`reserve-slot.usecase.ts`, `cancel-reservation.usecase.ts`, …) ; les interfaces de
  persistance/services dans `application/ports/`.
- **Ports / repositories** — `application/ports/` :
  `UserRepository`, `EventRepository`, `VenueRepository`, `TimeSlotRepository`,
  `ReservationRepository`, `PasswordHasher`, `TokenService`, `UnitOfWork`.
- **Infrastructure** — implémente les ports avec Prisma / bcrypt / JWT.
  `backend/src/infrastructure/` : `repositories/prisma-*.repository.ts`,
  `prisma/prisma.service.ts`, `auth/*`, et la composition DI dans
  `infrastructure.module.ts` (les use cases sont instanciés via `useFactory`, sans
  décorateur Nest — ils restent agnostiques du framework).
- **Interfaces HTTP** — controllers « fins » : ils valident, appellent un use case, puis
  mappent le résultat. `backend/src/interfaces/http/` (`auth`, `events`, `venues`,
  `reservations`, `admin`). Le mapping erreurs métier → HTTP est isolé dans
  `backend/src/shared/errors/domain-exception.filter.ts`.
- **Tests métier sans framework** — les use cases sont testés avec des repositories
  **in-memory** (aucun NestJS, aucune base). Voir `backend/test/support/` et
  `backend/test/unit/*.spec.ts`.

Preuve d'indépendance : les règles de réservation sont exécutées et testées sans lancer
NestJS ni Prisma (l'`UnitOfWork` in-memory exécute le travail directement).

---

## Matrice des rôles et permissions

Rôles (valeur technique = libellé affiché dans l'interface) :
`VISITOR` = Visiteur · `ORGANIZER` = Organisateur · `STAFF` = Personnel · `ADMIN` = Administrateur.

| Action | VISITOR | ORGANIZER | STAFF | ADMIN |
| --- | :---: | :---: | :---: | :---: |
| Consulter les événements publiés | ✅ | ✅ | ✅ | ✅ |
| Réserver / annuler ses créneaux | ✅ | ✅ | ✅ | ✅ |
| Voir son profil et ses réservations | ✅ | ✅ | ✅ | ✅ |
| Créer / modifier **ses** événements et créneaux | ❌ | ✅ | ❌ | ✅ |
| Valider une réservation (check-in) | ❌ | ✅ *(ses événements)* | ✅ | ✅ |
| Lister toutes les réservations / utilisateurs | ❌ | ❌ | ❌ | ✅ |

La hiérarchie des rôles (`VISITOR < ORGANIZER < STAFF < ADMIN`) sert aussi au `minRole`
d'un événement : un événement peut exiger un rôle minimum pour être réservé.

---

## Règles métier de réservation

Implémentées et testées dans `ReserveSlotUseCase` / `CancelReservationUseCase` /
`CheckInReservationUseCase` :

1. Un utilisateur ne peut pas avoir plus de **3 réservations actives**.
2. Il ne peut pas réserver **deux fois le même créneau**.
3. Un **créneau complet** ne peut plus être réservé (capacité relue en transaction).
4. Il ne peut pas réserver **deux créneaux qui se chevauchent**.
5. Seuls les **événements publiés** sont réservables.
6. Un événement peut exiger un **rôle minimum** (`minRole`).
7. Une **annulation libère une place** (statut `CANCELLED`).
8. On ne peut **pas annuler** une réservation déjà **check-in**.
9. Peuvent valider (check-in) : **STAFF**, l'**ORGANIZER** de l'événement, ou un **ADMIN**.

Erreurs métier explicites : `SlotFullError`, `DuplicateReservationError`,
`ReservationLimitReachedError`, `OverlappingReservationError`, `ForbiddenAccessError`,
`EventNotPublishedError`, `AlreadyCheckedInError` (voir `domain/errors/domain-error.ts`).

---

## Scénarios de démonstration (devant le correcteur)

1. **Auth.** Se connecter en `visitor@festival.local` → récupérer le JWT. Appeler
   `GET /auth/me` sans token (`401`) puis avec token (`200`, sans `passwordHash`).
2. **Rôles.** Avec le token visiteur, `GET /admin/users` renvoie `403`. Se connecter en
   `admin@festival.local` → `200`.
3. **Réservation & capacité.** Sur le 1er événement, réserver le créneau presque complet
   (1 place restante) → `201`. Réserver le créneau complet → `409 SLOT_FULL`.
4. **Doublon.** Re-réserver le même créneau → `409 DUPLICATE_RESERVATION`.
5. **minRole.** Réserver l'événement « Rencontres pro » (minRole `ORGANIZER`) en tant que
   visiteur → `403 FORBIDDEN`.
6. **Check-in.** Se connecter en `staff@festival.local`, valider une réservation
   confirmée → `200 CHECKED_IN`. Tenter de l'annuler ensuite → `409 ALREADY_CHECKED_IN`.
7. **Frontend.** Rejouer les mêmes parcours depuis http://localhost:5174.

Le fichier `docs/api-scenarios.md` détaille les requêtes/réponses.

---

## Dépôt

URL du dépôt Git : https://github.com/Wissem95/festival-backend-core

---

## Tests

```bash
pnpm test                         # tests unitaires des use cases (repositories in-memory)
pnpm --filter backend test:e2e    # test e2e (base SQLite isolée)
```

Couverture des tests unitaires : réservation (succès + 6 refus), annulation, check-in
(permissions), inscription (hachage), connexion (mauvais identifiants).
