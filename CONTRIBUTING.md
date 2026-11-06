# Contributing

## Workflow

1. Create an issue using a repository template. Include acceptance criteria.
2. Assign one owner, a label and a milestone or iteration. Add it to GitHub Projects.
3. Work on a short-lived branch from `main`, named `feat/<issue>-<topic>`,
   `fix/<issue>-<topic>`, `docs/<issue>-<topic>` or `chore/<issue>-<topic>`.
4. Open a pull request linked to the issue. Describe the result and actual checks.
5. Have the other contributor review it. Address feedback and pass required checks.
6. Merge, update the project board and document any user-facing change.

Protect `main` in the repository settings: require a pull request, review and the
real lint, test and build checks once those jobs exist. Do not bypass failed checks.

## Conventions

- Use Conventional Commits: `type(scope): short description`.
- Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore` and `ci`.
- Example: `docs(setup): document local prerequisites`.
- Select the stack's linter and formatter in the first setup task, then enforce
  both automatically in CI or a pre-commit hook.
- Keep documentation in English, and update it with the implementation.
- Keep dependencies locked. Exclude dependencies, builds, editor files and secrets.
- Use generated student data only. Record sources and photo licenses for real data.

## Validation

There are no application checks yet. Document the exact commands in the README
when tooling is selected. Later contributions must run the checks relevant to the
change and state their results in the pull request. Mark checks that were not run
explicitly; do not report unimplemented tests as passing.

Tests for external services must use mocks and run offline. The required rule
engine, allocation and data generation tests must run through one documented command.

## Releases

Use semantic versions (`MAJOR.MINOR.PATCH`) and create version tags at key milestones.
Maintain `CHANGELOG.md`; move completed entries from `Unreleased` into the dated
release section when a release is actually made.
