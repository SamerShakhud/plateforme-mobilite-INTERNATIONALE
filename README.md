# International Mobility Platform

## Deployment

The backend is hosted on [Railway](https://railway.app). Railway auto-deploys on every merge to `main` after CI passes.

**Setup steps:**

1. Create a Railway project and add a PostgreSQL database.
2. Connect the GitHub repo, set the deploy branch to `main`.
3. Set the root directory to `backend`.
4. Enable "Wait for CI" in service settings so deploys wait for the `lint-and-test` check.
5. Add environment variables in Railway: `DATABASE_URL` (auto-set by Railway's PostgreSQL), `PORT` (Railway sets this).
6. Add `RAILWAY_TOKEN` to GitHub Secrets if using the CLI.

**Health check:** `GET /health` returns `{ "status": "ok" }`.

## Links

- [Project brief](project/Project.pdf)
- [Architecture decisions](docs/adr/)
- [Contribution guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [MIT license](LICENSE)
