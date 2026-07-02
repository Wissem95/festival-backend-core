# Scénarios d'API

Exemples de parcours (requêtes/réponses simplifiées). Base : `http://localhost:3000`.
Les corps de réponse sont abrégés. Le token obtenu à la connexion est à placer dans
l'en-tête `Authorization: Bearer <token>`.

## 1. Authentification

### Inscription (crée un VISITOR)

```http
POST /auth/register
Content-Type: application/json

{ "email": "camille@festival.local", "password": "Password123!", "firstName": "Camille", "lastName": "Durand" }
```

```json
201 Created
{ "id": "ckx...", "email": "camille@festival.local", "role": "VISITOR", "createdAt": "..." }
```

### Connexion

```http
POST /auth/login
Content-Type: application/json

{ "email": "visitor@festival.local", "password": "Password123!" }
```

```json
200 OK
{ "accessToken": "eyJhbGciOi...", "user": { "id": "...", "email": "visitor@festival.local", "role": "VISITOR" } }
```

### Profil courant

```http
GET /auth/me
Authorization: Bearer <token>
```

```json
200 OK
{ "id": "...", "email": "visitor@festival.local", "role": "VISITOR" }
```

Sans token : `401 Unauthorized`.

## 2. Événements

### Liste publique

```http
GET /events
```

```json
200 OK
[ { "id": "...", "title": "Regards sur la ville : Paris argentique", "status": "PUBLISHED", "minRole": "VISITOR" }, ... ]
```

### Détail avec disponibilité des créneaux

```http
GET /events/{id}
```

```json
200 OK
{
  "event": { "id": "...", "title": "...", "status": "PUBLISHED" },
  "slots": [ { "id": "...", "startsAt": "...", "endsAt": "...", "capacity": 3, "reserved": 2, "remaining": 1 } ]
}
```

### Création (ORGANIZER ou ADMIN)

```http
POST /events
Authorization: Bearer <token-organizer>
Content-Type: application/json

{ "title": "Nuit argentique", "description": "...", "venueId": "...", "startsAt": "2026-09-12T18:00:00.000Z", "endsAt": "2026-09-12T22:00:00.000Z", "status": "PUBLISHED" }
```

```json
201 Created
{ "id": "...", "title": "Nuit argentique", "status": "PUBLISHED", "organizerId": "..." }
```

### Ajout d'un créneau

```http
POST /events/{id}/slots
Authorization: Bearer <token-organizer>
Content-Type: application/json

{ "startsAt": "2026-09-12T18:00:00.000Z", "endsAt": "2026-09-12T19:30:00.000Z", "capacity": 20 }
```

## 3. Réservations

### Réserver un créneau

```http
POST /reservations
Authorization: Bearer <token>
Content-Type: application/json

{ "slotId": "..." }
```

```json
201 Created
{ "id": "...", "slotId": "...", "status": "CONFIRMED" }
```

Erreurs possibles (statut `409` sauf mention contraire) :

| Situation | error |
| --- | --- |
| Créneau complet | `SLOT_FULL` |
| Déjà réservé | `DUPLICATE_RESERVATION` |
| Plus de 3 réservations actives | `RESERVATION_LIMIT_REACHED` |
| Chevauchement horaire | `OVERLAPPING_RESERVATION` |
| Événement non publié | `EVENT_NOT_PUBLISHED` |
| Rôle insuffisant (`minRole`) | `FORBIDDEN` (403) |

### Mes réservations

```http
GET /reservations/me
Authorization: Bearer <token>
```

```json
200 OK
[ { "id": "...", "status": "CONFIRMED", "slot": { "startsAt": "..." }, "event": { "id": "...", "title": "..." } } ]
```

### Annuler

```http
PATCH /reservations/{id}/cancel
Authorization: Bearer <token>
```

```json
200 OK
{ "id": "...", "status": "CANCELLED", "cancelledAt": "..." }
```

Sur une réservation déjà check-in : `409 ALREADY_CHECKED_IN`.

### Check-in (STAFF, ORGANIZER concerné ou ADMIN)

```http
PATCH /reservations/{id}/check-in
Authorization: Bearer <token-staff>
```

```json
200 OK
{ "id": "...", "status": "CHECKED_IN", "checkedInAt": "..." }
```

Par un VISITOR : `403 FORBIDDEN`.

## 4. Administration (ADMIN)

```http
GET /admin/reservations
Authorization: Bearer <token-admin>
```

```json
200 OK
[ { "id": "...", "status": "CONFIRMED", "user": { "email": "..." }, "event": { "title": "..." } } ]
```

```http
GET /admin/users
Authorization: Bearer <token-admin>
```

```json
200 OK
[ { "id": "...", "email": "admin@festival.local", "role": "ADMIN" }, ... ]
```

Par un non-admin : `403 FORBIDDEN`.
