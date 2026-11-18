# API Contract

Base path: `/api`

All responses use JSON. Errors return `{ "error": "message" }` with an appropriate HTTP status.

Authenticated routes require a session cookie. Unauthorized requests get 401. Students accessing admin routes get 403.

---

## Auth

### POST /api/auth/login

```json
// Request
{ "email": "student@school.edu", "password": "secret" }

// Response 200
{ "user": { "id": 1, "email": "student@school.edu", "role": "student", "firstName": "Alice", "lastName": "Durand" } }
```

### POST /api/auth/logout

```json
// Response 200
{ "message": "logged out" }
```

---

## Destinations (public)

### GET /api/destinations

Returns all destinations. Supports query params: `continent`, `language`, `maxCost`.

```json
// Response 200
[
  {
    "id": 1,
    "name": "University of Tokyo",
    "country": "Japan",
    "continent": "Asia",
    "city": "Tokyo",
    "language": "English",
    "costOfLivingEur": 950.00,
    "capacity": 5,
    "photoUrl": "/photos/tokyo.jpg",
    "photoCredit": "Author Name, CC BY 4.0",
    "description": "...",
    "coordinates": { "lat": 35.6762, "lng": 139.6503 }
  }
]
```

### GET /api/destinations/:id

```json
// Response 200
{
  "id": 1,
  "name": "University of Tokyo",
  "country": "Japan",
  "continent": "Asia",
  "city": "Tokyo",
  "language": "English",
  "costOfLivingEur": 950.00,
  "capacity": 5,
  "photoUrl": "/photos/tokyo.jpg",
  "photoCredit": "Author Name, CC BY 4.0",
  "description": "...",
  "coordinates": { "lat": 35.6762, "lng": 139.6503 },
  "requirements": {
    "english_score": 785,
    "gpa": 3.0
  }
}
```

---

## Student wishes (student only)

### GET /api/wishes

Returns the current student's wishes.

```json
// Response 200
[
  { "rank": 1, "destinationId": 3 },
  { "rank": 2, "destinationId": 7 },
  { "rank": 3, "destinationId": 1 }
]
```

### PUT /api/wishes

Replaces all wishes at once. Must be 1-5 items, unique destinations, sequential ranks starting at 1.

```json
// Request
[
  { "rank": 1, "destinationId": 3 },
  { "rank": 2, "destinationId": 7 },
  { "rank": 3, "destinationId": 1 }
]

// Response 200
{ "message": "wishes saved", "count": 3 }

// Response 400
{ "error": "duplicate destination id" }
```

---

## Student results (student only)

### GET /api/results

Returns the student's latest allocation result if one exists.

```json
// Response 200
{
  "runId": 12,
  "algorithm": "gale-shapley",
  "destination": {
    "id": 3,
    "name": "ETH Zurich"
  },
  "assignedRank": 1,
  "explanation": "Assigned to wish 1: met all requirements, ranked 2nd of 12 applicants."
}

// Response 200 (unassigned)
{
  "runId": 12,
  "algorithm": "gale-shapley",
  "destination": null,
  "assignedRank": null,
  "explanation": "Wish 1 refused: English score 620 below minimum 785. Wish 2 refused: capacity full, ranked 8th of 5 spots. Wishes 3-5 refused: GPA 2.1 below minimum 3.0."
}

// Response 404
{ "error": "no allocation results yet" }
```

---

## Admin: configurations (admin only)

### GET /api/admin/configurations

```json
// Response 200
[
  {
    "id": 1,
    "name": "Default 2025",
    "createdBy": 2,
    "criteria": {
      "gpa": { "weight": 0.4, "min": 2.0 },
      "english_score": { "weight": 0.35, "min": 600 },
      "student_life_score": { "weight": 0.25, "min": 8 }
    },
    "tieBreaker": "random",
    "createdAt": "2025-11-01T10:00:00Z"
  }
]
```

### POST /api/admin/configurations

```json
// Request
{
  "name": "With motivation",
  "criteria": {
    "gpa": { "weight": 0.35, "min": 2.0 },
    "english_score": { "weight": 0.3, "min": 600 },
    "student_life_score": { "weight": 0.2, "min": 8 },
    "motivation_score": { "weight": 0.15, "min": 0 }
  },
  "tieBreaker": "random"
}

// Response 201
{ "id": 2, "name": "With motivation" }

// Response 400
{ "error": "weights must sum to 1" }
```

### GET /api/admin/configurations/:id

Full configuration detail (same shape as list items).

---

## Admin: criteria management (admin only)

### GET /api/admin/criteria

Lists all criterion names currently in use.

```json
// Response 200
["gpa", "english_score", "student_life_score", "motivation_score"]
```

### POST /api/admin/criteria/:name/values

Bulk-set student values for a criterion.

```json
// Request
[
  { "userId": 1, "value": 14.5 },
  { "userId": 2, "value": 17.0 }
]

// Response 200
{ "message": "2 values saved for motivation_score" }
```

---

## Admin: allocation (admin only)

### POST /api/admin/allocations

Launch a simulation run.

```json
// Request
{ "configurationId": 1, "algorithm": "gale-shapley", "seed": "abc123" }

// Response 201
{ "runId": 12, "status": "running" }
```

### GET /api/admin/allocations/:runId

```json
// Response 200
{
  "id": 12,
  "configurationId": 1,
  "algorithm": "gale-shapley",
  "seed": "abc123",
  "studentCount": 1000,
  "status": "completed",
  "startedAt": "2025-11-18T14:00:00Z",
  "finishedAt": "2025-11-18T14:00:03Z",
  "results": [
    {
      "userId": 1,
      "destinationId": 3,
      "assignedRank": 1,
      "explanation": "Assigned to wish 1: met all requirements, ranked 2nd of 12 applicants."
    },
    {
      "userId": 2,
      "destinationId": null,
      "assignedRank": null,
      "explanation": "Wish 1 refused: English score 620 below minimum 785."
    }
  ],
  "metrics": {
    "firstChoiceRate": 0.42,
    "unassignedRate": 0.08,
    "averageRank": 2.1,
    "blockingPairs": 0,
    "durationMs": 3200
  }
}
```

### GET /api/admin/allocations

List all past runs (without full results, just summary + metrics).

---

## Shared conventions

- Dates: ISO 8601 with timezone (`2025-11-18T14:00:00Z`)
- IDs: integers
- Request bodies: JSON with `Content-Type: application/json`
- Pagination: not needed initially (< 1000 students, 50 destinations)
- camelCase in JSON responses, snake_case in the database
