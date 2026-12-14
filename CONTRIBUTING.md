# Contributing

## Workflow

1. Create an issue using a repository template. Include acceptance criteria.
2. Assign one owner, a label and a milestone or iteration. Add it to GitHub Projects.
3. Work on a short-lived branch from `dev`, named `<type>/<issue>-<topic>`
   (e.g. `feat/5-student-generator`, `ci/2-backend-checks`).
4. Open a pull request into `dev`. Describe the result and actual checks.
5. Have the other contributor review it. Address feedback and pass required checks.
6. Merge into `dev`. Only `dev` merges into `main` after review.

`main` is protected: requires passing `lint-and-test` (backend) and
`lint-and-build` (frontend) CI checks, at least one approving review, and no
direct pushes.

## Conventions

- Use Conventional Commits: `type(scope): short description`.
- Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore` and `ci`.
- Example: `docs(setup): document local prerequisites`.
- Select the stack's linter and formatter in the first setup task, then enforce
  both automatically in CI or a pre-commit hook.
- Keep documentation in English, and update it with the implementation.
- Keep dependencies locked. Exclude dependencies, builds, editor files and secrets.
- Use generated student data only. Record sources and photo licenses for real data.

## Setup

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## Running locally

```bash
cd backend
npm run dev
```

Server starts on `http://localhost:3000`.

```bash
cd frontend
npm run dev
```

The app starts on `http://localhost:5173` and forwards `/api` to the backend.

## Checks

Run before pushing, in the folder you changed.

Backend:

```bash
cd backend
npm run lint          # ESLint
npm run format:check  # Prettier
npm test              # Jest
```

To auto-fix formatting:

```bash
npx prettier --write .
```

Frontend:

```bash
cd frontend
npm run lint       # oxlint
npm run typecheck  # TypeScript
npm run build      # Vite
```

CI runs the backend checks on PRs to `dev` and `main` when backend files change,
and the frontend checks on every PR to `dev` and `main`.

State check results in the pull request. Mark checks that were not run explicitly;
do not report unimplemented tests as passing.

Tests for external services must use mocks and run offline. The required rule
engine, allocation and data generation tests must run through one documented command.

## Releases

Use semantic versions (`MAJOR.MINOR.PATCH`) and create version tags at key milestones.
Maintain `CHANGELOG.md`; move completed entries from `Unreleased` into the dated
release section when a release is actually made.
