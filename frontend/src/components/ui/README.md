# AlignUI components

Copied from the AlignUI starter
(https://github.com/alignui/alignui-nextjs-typescript-starter, MIT license) and
kept in sync with the v1.2 docs (https://www.alignui.com/docs/v1.2). Add new ones
from the docs when a screen needs them.

Changes from upstream:

- removed the Next.js `'use client'` lines
- `utils/cn.ts` is the Tailwind v4 version from the docs
- `badge` (lighter) and `status-badge` (light) use the `-dark` text colour,
  the `-base` one fails AA contrast

The design tokens in `src/index.css` come from `npx @alignui/cli tailwind`
(blue primary, gray neutral, hex colours, no config file).
