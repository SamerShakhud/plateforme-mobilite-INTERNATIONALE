# International Mobility Platform

## Continuous integration

Every pull request into `dev` or `main` runs the checks below in GitHub Actions.
A pull request into `main` can only be merged once they pass.

| Workflow | File | Job | Steps |
| --- | --- | --- | --- |
| Backend CI | [backend-ci.yml](.github/workflows/backend-ci.yml) | `lint-and-test` | ESLint, Prettier check, Jest |
| Frontend CI | [frontend-ci.yml](.github/workflows/frontend-ci.yml) | `lint-and-build` | oxlint, TypeScript check, Vite build |

Backend CI only runs when files in `backend/` change. Frontend CI runs on every
pull request, so it can be a required check without blocking backend-only
changes.

## Deployment

Each part deploys on its own host when `main` changes. Nothing is deployed from
`dev` or from feature branches.

### Frontend: Vercel

Vercel builds `frontend/` and deploys it on every merge to `main`.

**Setup steps:**

1. Import the GitHub repo in Vercel.
2. Set the root directory to `frontend`. Vercel detects Vite and uses
   `npm run build` with the `dist` output folder.
3. Set the Node.js version to 22.x in the project settings.
4. Keep `main` as the production branch.

[frontend/vercel.json](frontend/vercel.json) sends every path to `index.html`,
so opening or refreshing a page such as `/catalogue` works.

The frontend calls the backend under `/api` on its own domain. Once the backend
has a public URL, add a rewrite before the existing one in `vercel.json` so
Vercel forwards those requests:

```json
{ "source": "/api/(.*)", "destination": "https://<backend-url>/api/$1" }
```

### Backend: Railway

The backend is hosted on [Railway](https://railway.app). Railway auto-deploys on every merge to `main` after CI passes.

**Setup steps:**

1. Create a Railway project and add a PostgreSQL database.
2. Connect the GitHub repo, set the deploy branch to `main`.
3. Set the root directory to `backend`.
4. Enable "Wait for CI" in service settings so deploys wait for the `lint-and-test` check.
5. Add environment variables in Railway: `DATABASE_URL` (auto-set by Railway's PostgreSQL), `PORT` (Railway sets this).
6. Add `RAILWAY_TOKEN` to GitHub Secrets if using the CLI.

**Health check:** `GET /health` returns `{ "status": "ok" }`.

## Live deployment

- **Frontend:** https://plateforme-mobilite-internationale.vercel.app/

## Links

- [Project brief](project/Project.pdf)
- [Architecture decisions](docs/adr/)
- [Frontend](frontend/README.md)
- [Contribution guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [MIT license](LICENSE)
