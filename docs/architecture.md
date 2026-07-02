# Architecture

Le backend suit la **Clean Architecture** : quatre couches concentriques où les
dépendances pointent uniquement vers l'intérieur. Le domaine ne connaît ni le
framework, ni la base de données, ni HTTP.

## Vue en couches

```mermaid
flowchart TD
    subgraph Interfaces["interfaces/http — controllers, DTO, guards"]
        C[Controllers NestJS]
    end
    subgraph Application["application — use cases + ports"]
        UC[Use cases]
        P[(Ports: repositories, hasher, token, unit of work)]
    end
    subgraph Domain["domain — entités & règles pures"]
        E[Entities / Value objects / Erreurs métier]
    end
    subgraph Infrastructure["infrastructure — implémentations"]
        R[Prisma repositories]
        H[Bcrypt hasher]
        T[JWT token service]
        U[Prisma unit of work]
    end

    C --> UC
    UC --> P
    UC --> E
    R -.implémente.-> P
    H -.implémente.-> P
    T -.implémente.-> P
    U -.implémente.-> P
    R --> E
```

Règle d'or : `interfaces → application → domain`. `infrastructure` dépend aussi de
`application` (elle implémente ses ports) et du `domain`, mais **jamais** l'inverse.

## Règles de dépendance appliquées

| Couche | Peut importer | Ne doit pas importer |
| --- | --- | --- |
| `domain` | lui-même | NestJS, Prisma, HTTP, autres couches |
| `application` | `domain`, `application/ports` | NestJS, Prisma, `infrastructure`, `interfaces` |
| `infrastructure` | `domain`, `application` | `interfaces` |
| `interfaces/http` | `domain`, `application` (+ NestJS) | `infrastructure` (sauf composition dans les modules) |

Les use cases sont des classes **sans décorateur** : l'injection de dépendances est
faite dans `infrastructure/infrastructure.module.ts` via `useFactory`, en injectant les
implémentations concrètes derrière les tokens de ports. Cela garantit qu'ils restent
testables sans NestJS.

## Injection de dépendances (composition root)

```mermaid
flowchart LR
    Token[USER_REPOSITORY / TOKEN_SERVICE / ...] --> Impl[PrismaUserRepository / JwtTokenService]
    Impl --> UseCase[LoginUseCase, ReserveSlotUseCase, ...]
    UseCase --> Controller[AuthController, ReservationsController, ...]
```

- Les **ports** sont des `Symbol` d'injection déclarés à côté de leur interface
  (`application/ports/*`).
- `InfrastructureModule` lie chaque token à son implémentation et instancie les use
  cases.
- `SecurityModule` fournit les guards (qui dépendent du port `TOKEN_SERVICE`).
- Chaque module HTTP (`AuthModule`, `EventsModule`, …) importe ces deux modules et
  déclare ses controllers.

## Transaction de réservation

La réservation d'un créneau doit être atomique (relire la capacité puis insérer). Le
port `UnitOfWork` expose `execute(work)` :

- en production, `PrismaUnitOfWork` ouvre une transaction interactive Prisma et fournit
  des repositories liés au client transactionnel ;
- en test, un `ImmediateUnitOfWork` exécute le même travail sur des repositories
  in-memory.

Le `ReserveSlotUseCase` place **toutes** ses vérifications et la création dans
`uow.execute(...)`, ce qui évite qu'un créneau soit sur-réservé en cas d'accès
concurrents.

## Mapping des erreurs

Les erreurs métier (`domain/errors/domain-error.ts`) portent un `code` stable, sans
référence à HTTP. Le `DomainExceptionFilter` (couche `shared`, côté NestJS) traduit ce
code en statut HTTP (`SLOT_FULL → 409`, `FORBIDDEN → 403`, `NOT_FOUND → 404`, …). Le
domaine reste ainsi indépendant du transport.
