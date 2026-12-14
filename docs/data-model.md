# Data Model

## Tables

### destinations

Partner universities available for student mobility.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| name | text | University name |
| country | text | |
| continent | text | One of the six inhabited continents |
| city | text | |
| language | text | Teaching language |
| cost_of_living_eur | numeric | Monthly estimate in EUR |
| capacity | int | Max students accepted (>0) |
| photo_url | text | Freely licensed image |
| photo_credit | text | Author, license |
| description | text | |
| coordinates | point | Latitude/longitude for the map |
| created_at | timestamptz | |

### users

Both students and admins. The `role` column controls access.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| email | text | Unique |
| password | text | bcrypt hash, never plaintext |
| role | text | `student` or `admin` |
| first_name | text | |
| last_name | text | |
| created_at | timestamptz | |

### student_profiles

Fixed scores attached to each student user.

| Column | Type | Notes |
|--------|------|-------|
| user_id | int | PK, FK to users |
| gpa | numeric | 0.00 - 4.00 |
| english_score | numeric | Raw test score |
| english_test | text | `toeic` or `ielts` |
| student_life_score | numeric | 0.00 - 20.00 |

### student_criteria

Dynamic criteria values. When an admin creates a new criterion (e.g. "motivation_score"), a row per student is added here. The engine reads all criteria from this table at runtime -- no schema change needed.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| user_id | int | FK to users |
| criterion | text | Criterion name |
| value | numeric | Student's value for this criterion |

Unique on (user_id, criterion).

### destination_requirements

Per-destination minimums for any criterion. If a destination requires TOEIC >= 785, there's a row with criterion = "english_score" and min_value = 785.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| destination_id | int | FK to destinations |
| criterion | text | Must match a criterion name |
| min_value | numeric | Student must meet or exceed this |

Unique on (destination_id, criterion).

### wishes

Each student submits up to 5 ranked destination choices.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| user_id | int | FK to users |
| destination_id | int | FK to destinations |
| rank | int | 1-5, 1 = top choice |

Unique on (user_id, rank) and (user_id, destination_id) -- no duplicate ranks or destinations.

### configurations

A saved set of scoring rules. Stored as JSON so the exact configuration can be replayed.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| name | text | Human label |
| created_by | int | FK to users (admin) |
| criteria | jsonb | Weights, thresholds, scoring params |
| tie_breaker | text | Default `random` |
| created_at | timestamptz | |

The `criteria` JSONB looks like:

```json
{
  "gpa": { "weight": 0.4, "min": 2.0 },
  "english_score": { "weight": 0.35, "min": 600 },
  "student_life_score": { "weight": 0.25, "min": 8 },
  "motivation_score": { "weight": 0.1, "min": 0 }
}
```

Adding a new criterion means adding an entry here and populating `student_criteria`. No code changes.

### allocation_runs

Tracks each simulation run for auditability and replay.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| configuration_id | int | FK to configurations |
| algorithm | text | `gale-shapley` or `greedy` |
| seed | text | For deterministic replay |
| student_count | int | Snapshot of how many students |
| started_at | timestamptz | |
| finished_at | timestamptz | Null while running |
| status | text | `running`, `completed`, `failed` |

### allocation_results

One row per student per run. `destination_id` is null if unassigned.

| Column | Type | Notes |
|--------|------|-------|
| id | serial | PK |
| run_id | int | FK to allocation_runs |
| user_id | int | FK to users |
| destination_id | int | FK to destinations, nullable |
| assigned_rank | int | Which wish rank was matched, nullable |
| explanation | text | Human-readable reason |

Unique on (run_id, user_id).

## How extensible criteria work

The system avoids hardcoding criteria names in the schema or application code:

1. Admin adds a criterion name + weight + threshold in a configuration (the `criteria` JSONB).
2. Student values for that criterion go into `student_criteria` rows.
3. Destination minimums for it go into `destination_requirements` rows.
4. The engine iterates over whatever keys exist in the configuration's `criteria` JSON, pulls matching values from `student_criteria`, checks against `destination_requirements`, and computes the weighted score.

A new criterion only requires data -- never a migration or code deploy.
