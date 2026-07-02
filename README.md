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

## Dépôt

URL du dépôt Git : https://github.com/Wissem95/festival-backend-core

---

## Tests

```bash
pnpm test                         # tests unitaires des use cases (repositories in-memory)
pnpm --filter backend test:e2e    # test e2e (base SQLite isolée)
```

