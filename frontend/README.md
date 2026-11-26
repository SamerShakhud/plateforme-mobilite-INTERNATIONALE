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
- Remix Icon, Inter (self-hosted with Fontsource)

## Structure

```
src/
  components/
    layout/   sidebar, page header, navigation config
    ui/       AlignUI components
  hooks/
  layouts/    app shell (sidebar + main content)
  pages/
  utils/      cn and tv helpers
  router.tsx  routes
```

Routes starting with `/admin` show the admin sidebar. There is no login yet, the
profile card at the bottom of the sidebar switches between the student and admin
demos.
