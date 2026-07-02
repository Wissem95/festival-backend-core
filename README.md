# Festival Backend Core — Rattrapage Web3 HETIC

API de gestion d'un festival de photographie à Paris : événements, lieux, créneaux,
réservations et validation des accès (check-in). Le backend NestJS est structuré en
**Clean Architecture**, avec une **authentification JWT et des rôles**. Un frontend
React/Vite minimaliste accompagne l'API pour la démontrer.

## Stack

NestJS 10 · TypeScript · Prisma 5 + SQLite · JWT · bcrypt · class-validator · Swagger ·
Jest — en monorepo pnpm. Frontend : Vite + React 18.

SQLite permet un rendu installable sans Docker. Comme les *repositories* isolent la
persistance derrière des interfaces, passer à PostgreSQL ne toucherait ni le domaine ni
les use cases.

## Architecture (Clean Architecture)

Les dépendances pointent vers l'intérieur : `interfaces → application → domain`,
l'`infrastructure` implémentant les ports définis par l'`application`.

```
backend/src/
├── domain/          entités, enums et règles métier — sans NestJS ni Prisma
├── application/     use cases + ports (interfaces de repositories / services)
├── infrastructure/  implémentations Prisma, bcrypt, JWT, composition DI
├── interfaces/http/ controllers, DTO, mapping HTTP
└── shared/          guards, décorateurs, filtre d'exceptions
```

- **domain** — entités pures (`Reservation.cancel()`, hiérarchie des rôles…), aucune
  dépendance framework.
- **application** — un use case par action, dépendant uniquement du domaine et des ports
  (`UserRepository`, `TokenService`, `UnitOfWork`…).
- **infrastructure** — implémente les ports (Prisma / bcrypt / JWT) ; les use cases sont
  câblés par injection, sans décorateur Nest.
- **interfaces/http** — controllers « fins » qui délèguent aux use cases.

Les règles de réservation (disponibilité, doublon, chevauchement, limite de 3, `minRole`,
check-in) sont testées avec des repositories in-memory, **sans lancer NestJS ni Prisma**.

## Authentification

- **JWT Bearer** émis à la connexion, exigé sur les routes sensibles par un guard.
- **Mots de passe hachés (bcrypt)**, jamais stockés en clair.
- **Rôles** VISITOR / ORGANIZER / STAFF / ADMIN via un guard de rôles et le décorateur
  `@CurrentUser()`.
- **Validation** des entrées (class-validator + `ValidationPipe` global).
- Routes protégées : `401` sans token, `403` si le rôle est insuffisant.

## Démarrer le projet

Prérequis : Node.js ≥ 20 et pnpm ≥ 9.

```bash
pnpm install
pnpm --filter backend prisma:migrate   # crée la base SQLite + la migration
pnpm --filter backend prisma:seed      # données de démonstration
pnpm dev                                # backend :3000 + frontend :5174
```

Les `.env` par défaut fonctionnent ; au besoin `cp backend/.env.example backend/.env`.

| Service | URL |
| --- | --- |
| API | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |
| Frontend | http://localhost:5174 |

## Comptes de test

Mot de passe commun : `Password123!`

| Email | Rôle |
| --- | --- |
| admin@festival.local | ADMIN |
| organizer@festival.local | ORGANIZER |
| staff@festival.local | STAFF |
| visitor@festival.local | VISITOR |

## Tests

```bash
pnpm test                        # tests unitaires des use cases (repositories in-memory)
pnpm --filter backend test:e2e   # test e2e API (auth + réservation)
```

## Documentation & dépôt

- Détails d'architecture, scénarios d'API et checklist : dossier [`docs/`](docs/).
- Dépôt : https://github.com/Wissem95/festival-backend-core
