# API Contract

Base URL: `http://localhost:3000`

All responses use JSON. Errors return `{ "error": "message" }` with an appropriate HTTP status.

Authenticated routes require a session cookie. Unauthorized requests get 401. Students accessing admin routes get 403.

---

## Auth

### POST /auth/register

```json
// Request
{
  "email": "student@school.edu",
  "password": "secret123",
  "firstName": "Alice",
  "lastName": "Durand",
  "role": "student"
}

// Response 201
{ "id": 1, "email": "student@school.edu", "role": "student", "firstName": "Alice", "lastName": "Durand" }

// Response 400
{ "error": "Invalid email" }
{ "error": "Password must be at least 8 characters" }
{ "error": "First name and last name required" }

// Response 409
{ "error": "Email already in use" }
```

### POST /auth/login

```json
// Request
{ "email": "student@school.edu", "password": "secret123" }

// Response 200
{ "id": 1, "email": "student@school.edu", "role": "student", "firstName": "Alice", "lastName": "Durand" }

// Response 401
{ "error": "Invalid email or password" }
```

### POST /auth/logout

```json
// Response 200
{ "message": "Logged out" }
```

### GET /auth/me

```json
// Response 200
{ "id": 1, "email": "student@school.edu", "role": "student" }

// Response 401
{ "error": "Not authenticated" }
```

---

## Destinations (authenticated)

### GET /destinations

Returns all destinations ordered by name.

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
    "createdAt": "2025-11-01T10:00:00.000Z"
  }
]
```

### GET /destinations/:id

Returns one destination with its admission requirements.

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
  "createdAt": "2025-11-01T10:00:00.000Z",
  "requirements": [
    { "criterion": "english_score", "minValue": 785 },
    { "criterion": "gpa", "minValue": 3.0 }
  ]
}

// Response 404
{ "error": "Destination not found" }
```

---

## Students (admin or owner)

### GET /students

Admin only. Lists all students.

```json
// Response 200
[
  { "id": 1, "email": "alice@school.edu", "role": "student", "firstName": "Alice", "lastName": "Durand" }
]
```

### GET /students/:id/profile

Owner or admin. Returns student profile with criteria.

```json
// Response 200
{
  "id": 1,
  "email": "alice@school.edu",
  "firstName": "Alice",
  "lastName": "Durand",
  "profile": { "userId": 1, "gpa": 3.5, "englishScore": 850, "englishTest": "toeic", "studentLifeScore": 15 },
  "criteria": [
    { "criterion": "gpa", "value": 3.5 },
    { "criterion": "english_score", "value": 850 }
  ]
}

// Response 404
{ "error": "Student not found" }
```

### GET /students/:id/wishes

Owner or admin. Returns student wishes with destination info.

```json
// Response 200
[
  { "rank": 1, "destinationId": 3, "destination": { "name": "ETH Zurich", "country": "Switzerland" } },
  { "rank": 2, "destinationId": 7, "destination": { "name": "University of Tokyo", "country": "Japan" } }
]
```

### PUT /students/:id/wishes

Owner or admin. Replaces all wishes. Must be 1-5 items.

```json
// Request
{ "wishes": [{ "destinationId": 3, "rank": 1 }, { "destinationId": 7, "rank": 2 }] }

// Response 200
{ "message": "Wishes updated" }

// Response 400
{ "error": "Wishes must be an array of 1 to 5 items" }
{ "error": "Each wish needs a valid destinationId and rank (1-5)" }
```

### GET /students/:id/results

Owner or admin. Returns allocation results for this student.

```json
// Response 200
[
  {
    "destinationId": 3,
    "destination": { "name": "ETH Zurich", "country": "Switzerland" },
    "assignedRank": 1,
    "explanation": "Assigned to wish 1: met all requirements."
  }
]
```

---

## Configurations (admin only)

### GET /configurations

```json
// Response 200
[
  {
    "id": 1,
    "name": "Default 2025",
    "criteria": { "gpa": { "weight": 0.4, "min": 2.0 }, "english_score": { "weight": 0.35, "min": 600 } },
    "tieBreaker": "random",
    "createdAt": "2025-11-01T10:00:00.000Z"
  }
]
```

### GET /configurations/:id

Full configuration detail (same shape as list items plus `createdBy`).

### POST /configurations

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
{ "id": 2, "name": "With motivation", "criteria": {...}, "tieBreaker": "random", "createdBy": 1, "createdAt": "..." }

// Response 400
{ "error": "Name is required" }
{ "error": "Criteria object is required" }
```

### PUT /configurations/:id

Same request body as POST. Returns the updated configuration.

```json
// Response 200
{ "id": 2, "name": "Updated name", "criteria": {...}, "tieBreaker": "random", "createdBy": 1, "createdAt": "..." }

// Response 404
{ "error": "Configuration not found" }
```

---

## Allocations (admin only)

### POST /allocations

Launch an allocation run.

```json
// Request
{ "configurationId": 1, "algorithm": "gale-shapley", "seed": "abc123" }

// Response 201
{
  "runId": 12,
  "algorithm": "gale-shapley",
  "seed": "abc123",
  "studentCount": 1000,
  "durationMs": 3200,
  "results": [
    { "userId": 1, "destinationId": 3, "assignedRank": 1, "explanation": "Assigned to wish 1." },
    { "userId": 2, "destinationId": null, "assignedRank": null, "explanation": "No wishes matched." }
  ]
}

// Response 400
{ "error": "configurationId is required" }
{ "error": "algorithm must be gale-shapley or greedy" }
{ "error": "seed is required" }

// Response 404
{ "error": "Configuration not found" }
```

### GET /allocations

List all past runs.

```json
// Response 200
[
  {
    "id": 12,
    "configurationId": 1,
    "algorithm": "gale-shapley",
    "seed": "abc123",
    "studentCount": 1000,
    "startedAt": "2025-11-18T14:00:00.000Z",
    "finishedAt": "2025-11-18T14:00:03.000Z",
    "status": "completed"
  }
]
```

### GET /allocations/:id

Returns a run with its full results.

```json
// Response 200
{
  "id": 12,
  "configurationId": 1,
  "algorithm": "gale-shapley",
  "seed": "abc123",
  "studentCount": 1000,
  "startedAt": "2025-11-18T14:00:00.000Z",
  "finishedAt": "2025-11-18T14:00:03.000Z",
  "status": "completed",
  "results": [
    { "userId": 1, "destinationId": 3, "destination": { "name": "ETH Zurich" }, "assignedRank": 1, "explanation": "..." }
  ]
}

// Response 404
{ "error": "Allocation run not found" }
```

### POST /allocations/:id/replay

Replay a previous run with the same config, algorithm, and seed.

```json
// Response 201
{ "runId": 13, "algorithm": "gale-shapley", "seed": "abc123", "studentCount": 1000, "durationMs": 3100, "results": [...] }

// Response 404
{ "error": "Original run not found" }
```

---

## Health

### GET /health

```json
// Response 200
{ "status": "ok" }
```

---

## Error handling

All unmatched routes return:

```json
// Response 404
{ "error": "Route not found" }
```

Unexpected server errors return:

```json
// Response 500
{ "error": "Internal server error" }
```

---

## Shared conventions

- Dates: ISO 8601 with timezone (`2025-11-18T14:00:00.000Z`)
- IDs: integers
- Request bodies: JSON with `Content-Type: application/json`
- Pagination: not needed initially (< 1000 students, 50 destinations)
- camelCase in JSON responses (Prisma handles the mapping from snake_case DB columns)
