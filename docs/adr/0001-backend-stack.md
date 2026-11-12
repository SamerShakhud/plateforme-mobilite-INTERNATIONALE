# ADR 0001: Backend stack

- Status: Accepted
- Recorded: 2026-11-12

## Context

The platform needs an API for students, destinations, preferences and allocation
runs, with saved rule configurations. The backend contributor is familiar with
Express, and the existing server already exposes `/health`.

## Decision

Use **Node.js and Express with JavaScript** for the API, and **PostgreSQL** for
persistent data. Keep the backend in `backend/`.

Express builds on the existing starter. PostgreSQL fits the relationships between
students, their destination preferences, configurations and allocation results.
Foreign keys can enforce those relationships.

## Alternatives

Using Node.js directly would require handling routing without Express. Storing
data in JSON files would avoid a database service but leave relationship checks
and concurrent writes to application code.

## Consequences

- The team is responsible for organizing routes, validation and database access.
- Database schema changes need migrations.
- The frontend accesses application data through the API.

## References

- [Express routing](https://expressjs.com/en/starter/basic-routing/)
- [PostgreSQL foreign keys](https://www.postgresql.org/docs/current/tutorial-fk.html)
