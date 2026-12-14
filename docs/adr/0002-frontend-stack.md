# ADR 0002: Frontend stack

- Status: Accepted
- Recorded: 2026-11-12

## Context

The frontend needs student and administrator interfaces that communicate with the
Express API. The frontend contributor has chosen React, Vite and TypeScript.

## Decision

Use **React** for the interface, **Vite** for development and production builds,
and **TypeScript** for static type checking.

React components allow interface elements to be reused across pages. TypeScript
makes the expected shapes of student profiles, preferences and simulation results
explicit in the frontend code.

## Alternatives

Plain JavaScript would remove the TypeScript compilation step, but would lose its
static checks on component props and declared data structures.

## Consequences

- Both contributors must agree on API request and response formats.
- Navigation and API calls need to be handled in the frontend application.
- Type checking must run alongside the build: Vite transpiles TypeScript but does
  not check types. TypeScript types also do not validate API responses at runtime.

## References

- [React with a build tool](https://react.dev/learn/build-a-react-app-from-scratch)
- [Vite TypeScript support](https://vite.dev/guide/features.html#typescript)
