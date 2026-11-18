BEGIN;

CREATE TABLE destinations (
    id          SERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    country     TEXT NOT NULL,
    continent   TEXT NOT NULL,
    city        TEXT NOT NULL,
    language    TEXT NOT NULL,
    cost_of_living_eur NUMERIC(8, 2),
    capacity    INT NOT NULL CHECK (capacity > 0),
    photo_url   TEXT,
    photo_credit TEXT,
    description TEXT,
    coordinates POINT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    email       TEXT NOT NULL UNIQUE,
    password    TEXT NOT NULL,
    role        TEXT NOT NULL CHECK (role IN ('student', 'admin')),
    first_name  TEXT NOT NULL,
    last_name   TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE student_profiles (
    user_id     INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    gpa         NUMERIC(4, 2) NOT NULL CHECK (gpa BETWEEN 0 AND 4),
    english_score NUMERIC(6, 2) NOT NULL,
    english_test TEXT NOT NULL CHECK (english_test IN ('toeic', 'ielts')),
    student_life_score NUMERIC(4, 2) NOT NULL CHECK (student_life_score BETWEEN 0 AND 20)
);

-- key-value table so new criteria don't need a migration
CREATE TABLE student_criteria (
    id          SERIAL PRIMARY KEY,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    criterion   TEXT NOT NULL,
    value       NUMERIC(10, 2) NOT NULL,
    UNIQUE (user_id, criterion)
);

CREATE TABLE destination_requirements (
    id              SERIAL PRIMARY KEY,
    destination_id  INT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    criterion       TEXT NOT NULL,
    min_value       NUMERIC(10, 2) NOT NULL,
    UNIQUE (destination_id, criterion)
);

CREATE TABLE wishes (
    id              SERIAL PRIMARY KEY,
    user_id         INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    destination_id  INT NOT NULL REFERENCES destinations(id),
    rank            INT NOT NULL CHECK (rank BETWEEN 1 AND 5),
    UNIQUE (user_id, rank),
    UNIQUE (user_id, destination_id)
);

CREATE TABLE configurations (
    id          SERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    created_by  INT NOT NULL REFERENCES users(id),
    criteria    JSONB NOT NULL,
    tie_breaker TEXT NOT NULL DEFAULT 'random',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE allocation_runs (
    id              SERIAL PRIMARY KEY,
    configuration_id INT NOT NULL REFERENCES configurations(id),
    algorithm       TEXT NOT NULL CHECK (algorithm IN ('gale-shapley', 'greedy')),
    seed            TEXT NOT NULL,
    student_count   INT NOT NULL,
    started_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at     TIMESTAMPTZ,
    status          TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed'))
);

CREATE TABLE allocation_results (
    id              SERIAL PRIMARY KEY,
    run_id          INT NOT NULL REFERENCES allocation_runs(id) ON DELETE CASCADE,
    user_id         INT NOT NULL REFERENCES users(id),
    destination_id  INT REFERENCES destinations(id),
    assigned_rank   INT,
    explanation     TEXT NOT NULL,
    UNIQUE (run_id, user_id)
);

COMMIT;
