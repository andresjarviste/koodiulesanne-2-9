# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Platform rules (UX Bolt hosting, shared database, scheduled tasks, publishing) are in [AGENTS.md](AGENTS.md) and must be followed. Architecture details (state, pricing logic, known gaps) are in [ARCHITECTURE.md](ARCHITECTURE.md). Read it before making changes, and update it when the structure changes.

## Commands

- `npm run build`: the only correctness check (Vite production build). Run it after changes.
- `npm install <package>`: add a dependency.
- Do **not** run `npm run dev`, `npm run preview` or any other server. UX Bolt already runs a hot-reloading dev server.
- There are no tests and no linter.

## Key facts

- Vite + React 19 + Tailwind CSS v4, plain JSX (no TypeScript). Entry chain: `index.html` → `src/main.jsx` → `src/App.jsx`.
- The whole app is a single-screen shopping cart ("Ostukorv", UI text in Estonian) in `src/App.jsx`. New components go in `src/components/`.
- Tailwind scanning is explicit: `src/index.css` uses `@import "tailwindcss" source(none)` with `@source` for `index.html` and `src/`. Class names outside those paths are not generated.
- Style with Tailwind classes. The current `App.jsx` uses inline styles, which goes against this rule.
- No backend. Per-visitor state goes in `localStorage`. Shared data goes in the UX Bolt database: declare tables in `db/schema.json` (not created yet) and call `/db/<project-id>/<table>`, where the project ID is this folder's name. Never remove or rename existing tables or columns.
- Work in small steps; the app must build and run after every change.
- Reply to the user in English, briefly: what changed and what is visible in the preview.
