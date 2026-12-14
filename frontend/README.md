# Frontend

Student and admin interface of the mobility platform, built with React, Vite and
TypeScript ([ADR 0002](../docs/adr/0002-frontend-stack.md)).

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:5173.

## API

The frontend calls the backend under `/api`, following
[docs/api-contract.md](../docs/api-contract.md). The types are in
`src/api/types.ts` and the fetch helper in `src/api/client.ts`.

- In development, Vite forwards `/api` to the backend on http://localhost:3000.
  Start it with `npm run dev` in `backend/`.
- In production, the host has to forward `/api` to the deployed backend in the
  same way, so the session cookie stays on one domain.

When a page fails to load its data, the error page replaces it and offers to
try again. A thin bar at the top of the window shows while a page is loading.

## Signing in

`/login` sends the email and password to `POST /api/auth/login`. The backend
answers with the user and sets the session cookie. The user is kept in
`localStorage` to know the role and show the name in the sidebar; the cookie is
what actually grants access.

- Every page except `/login` needs a signed in user, otherwise it redirects to
  `/login` and comes back after signing in.
- Students only see student pages and admins only see `/admin` pages. Opening the
  other side's page redirects to their own home page.
- If the backend answers 401, the session has ended: the stored user is cleared
  and the page offers to sign in again.
- The sign out button in the sidebar calls `POST /api/auth/logout`.

## Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the dev server                     |
| `npm run build`     | Type check and build into `dist/`        |
| `npm run typecheck` | Type check only                          |
| `npm run lint`      | Lint with oxlint                         |
| `npm run preview`   | Serve the production build locally       |

## Stack

- React Router for routing
- Tailwind CSS v4 with the AlignUI tokens (`src/index.css`)
- AlignUI components in `src/components/ui` (see the README there)
- Remix Icon, Inter (self-hosted with Fontsource), country-flag-icons

## Structure

```
src/
  components/
    catalogue/  world map, destinations table, filters
    layout/     sidebar, page header, navigation config
    ui/         AlignUI components
  api/          API types, fetch helper and endpoint calls
  auth/         stored user, route guards, login and logout actions
  context/      wishes state
  data/         sample data, replaced by the API later
  hooks/
  layouts/      app shell (sidebar + main content)
  pages/        one file per screen, admin screens in pages/admin
  utils/        cn and tv helpers
  router.tsx    routes, each page is lazy loaded
```

The screens read sample data from `src/data`. Every file there says which values
are real and which are placeholders. Wishes are kept in memory, they reset on
reload.

The world map is `src/assets/world-map.svg`, an equirectangular projection, so a
destination's pin is placed from its longitude and latitude. Catalogue filters
and the map or list view are stored in the URL.
