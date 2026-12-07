# Project instructions

This is a UX course team prototype (Vite + React + Tailwind CSS v4).

- The dev server is already running with hot reload. **Do NOT run `npm run dev`** or any other server process.
- Work only inside this folder. Do not read or modify files outside it.
- Code lives under `src/`; put components in `src/components/`.
- Use Tailwind classes for styling (Tailwind v4; `src/index.css` contains `@import "tailwindcss";`).
- To add a package use `npm install <package>`. To check for errors use `npm run build`. Use shell commands to inspect this project and apply_patch to edit files.
- There is no custom backend. Keep per-visitor state in `localStorage`; use the shared project database (below) for data other people must see.
- Work in small steps – the app must always work after every change.
- Reply in English, briefly: what you changed and what can be seen in the preview.
- UX Bolt publishes the project itself (automatically after each Build turn, or via the **Publish** and **Public link** buttons). Do not suggest Netlify, Vercel or other external hosting unless the user explicitly asks for it.

## Shared database

UX Bolt gives every project a SQLite database. Declare tables in `db/schema.json`; they are created automatically. Never remove or rename existing tables or columns.

```json
{
  "version": 1,
  "tables": {
    "signups": { "public": "insert", "columns": {
      "name": { "type": "text", "required": true },
      "email": { "type": "text", "required": true } } },
    "menu": { "public": "read", "columns": {
      "title": { "type": "text", "required": true, "public": true },
      "price": { "type": "real", "public": true } } }
  }
}
```

- Types: `text`, `integer`, `real`, `boolean`. `id` and `created_at` are added automatically.
- Table `public`: `private` (default), `read`, `insert` (forms) or `insert+read` (guestbook). Visitors only see columns with `"public": true` and can never update or delete. The team manages all data in the **Data** tab.
- From code (project ID = this folder's name): `GET /db/<project-id>/<table>?limit=50&offset=0&order=-created_at&<column>=<value>&fields=<col1>,<col2>` → `{rows,total}` (`fields` is optional and returns only those columns plus `id` – use it for lists of long rows); `GET /db/<project-id>/<table>/count` → `{count}`; `POST /db/<project-id>/<table>` with JSON → new row. Errors return `{error}`; show a friendly message.
- Limits: 20 MB per project, 5000 rows per table, 10 KB per row for public inserts (256 KB and 200,000 characters per text field when the team edits in the Data tab), 20 public writes per minute per visitor. No SQL access.
- Sign-up/login is built in: a table with `"public":"own"` or `"public":"members"` turns on visitor accounts (see the system instructions for the `/db/<project-id>/_auth/...` API). Never store passwords yourself, nor payment details or secrets, and never make emails or phone numbers public. Tell visitors what a form stores.
- Do not recommend or add Supabase, Firebase, Auth0, Clerk or any other third-party backend, database or auth service, and do not say sign-in or data storage needs one: UX Bolt's shared project database and built-in visitor accounts cover these. Only use an external service if the project's AGENTS.md already uses it or the user explicitly asks for that service by name.

## Scheduled AI tasks

Users can ask for recurring AI work in ordinary language, e.g. “update the homepage every Monday”. In Build mode configure `schedules.json` yourself; the UX Bolt server executes it while browsers are closed. In Plan mode only discuss the plan.

```json
{
  "version": 1,
  "tasks": [{
    "id": "weekly-update",
    "title": "Weekly website update",
    "prompt": "Update this website's weekly offers from the project data, check the build, and summarize changes.",
    "cron": "0 9 * * 1",
    "timezone": "Europe/Tallinn",
    "enabled": true,
    "mode": "build"
  }]
}
```

Keep stable IDs and preserve other tasks. Use five-field cron with numbers, wildcards, ranges, lists or steps; max 20 tasks. If unspecified, propose/state 09:00 Europe/Tallinn. Never ask designers to configure cron themselves. Keep the task prompt self-contained and save valid JSON atomically. Tasks can use `mode: "plan"` for read-only analysis. The Tasks tab shows validation, next run, execution history and pause/resume/run-now controls. Results appear in chat. Runs wait for an idle project, are limited to 15 minutes, and survive browser closure. A server restart does not replay an uncertain run; missed occurrences are combined into one catch-up run.

This is AI prompt execution, not a notification delivery API. External messages require a working integration; never claim delivery without evidence or put credentials in task files. Do not modify host cron/systemd or start daemons. A scheduled execution should perform its task, not schedule itself again.
