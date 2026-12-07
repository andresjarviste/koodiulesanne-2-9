# Architecture

A UX course team prototype: a single-page **shopping cart** ("Ostukorv") built with Vite, React 19 and Tailwind CSS v4. The UI is in Estonian. It is published by UX Bolt (see [AGENTS.md](AGENTS.md)).

## Tech stack

| Layer      | Choice                                   | Where                                  |
|------------|------------------------------------------|----------------------------------------|
| Build/dev  | Vite 8 (`vite`, `vite build`)            | [vite.config.js](vite.config.js)       |
| UI         | React 19 (`StrictMode`, function components, hooks) | [src/](src/)                 |
| Styling    | Tailwind CSS v4 via `@tailwindcss/vite`  | [src/index.css](src/index.css)         |
| Language   | Plain JavaScript (JSX), ES modules — no TypeScript | —                            |
| Backend    | None. UX Bolt shared SQLite DB available via `/db/<project-id>/...` but **not used yet** (no `db/schema.json`) | [AGENTS.md](AGENTS.md) |
| Tests/lint | None configured                          | —                                      |

## Directory layout

```
.
├── index.html          # HTML shell, <div id="root">, loads /src/main.jsx
├── vite.config.js      # react() + tailwindcss() plugins; server open to any host (UX Bolt preview)
├── package.json        # scripts: dev, build, preview
├── AGENTS.md           # Rules for AI agents / UX Bolt platform (DB, schedules, publishing)
└── src/
    ├── main.jsx        # Entry: createRoot → <StrictMode><App/></StrictMode>, imports index.css
    ├── index.css       # Tailwind import with explicit @source paths
    ├── App.jsx         # The whole app: cart state, pricing logic and UI
    └── components/     # Empty (.gitkeep) — intended home for extracted components
```

## Runtime flow

```
index.html ──> src/main.jsx ──> index.css (Tailwind)
                     │
                     └──> <App/>  (src/App.jsx)
                             ├─ state (useState)
                             ├─ derived totals (computed on every render)
                             └─ JSX (cart rows, promo code form, summary)
```

## The `App` component

Everything lives in one component, [src/App.jsx](src/App.jsx).

### State

| State   | Meaning                                    | Initial value |
|---------|--------------------------------------------|---------------|
| `items` | Cart lines `{ id, name, price, q }`        | 3 hard-coded products |
| `code`  | Promo code input text                       | `''`          |
| `d`     | Active discount percent                     | `0`           |
| `err`   | Whether the last promo code was invalid     | `false`       |

State is in memory only: a page reload resets the cart. Nothing is saved to `localStorage` or the database.

### Derived values (recomputed each render)

| Variable | Meaning |
|----------|---------|
| `t`      | Subtotal = Σ `price × q` |
| `t2`     | Subtotal after discount = `t − t·d/100` |
| `s`      | Shipping: `3.99 €`, free when `t2 > 50` or cart empty |
| `sum`    | Grand total = `t2 + s` |

### Actions

- `change(id, x)`: changes the quantity by ±1. A line whose quantity would reach 0 is removed.
- `remove(id)`: removes a line.
- `apply()`: checks the promo code against hard-coded codes (`TARTU10` → 10 %, `EESTIAI` → 20 %). Any other code resets the discount and shows "Vigane kood".

### UI structure

Card titled "Ostukorv" containing: empty-cart message, one row per item (name, unit price × qty, −/+ buttons, "Eemalda"), promo code input with "Rakenda" button, and a summary (Vahesumma, Soodustus, Tarne, Kokku) followed by the hint "Tasuta tarne alates 50 €".

## Platform integration (UX Bolt)

- The dev server runs with hot reload outside this project's control. Do not start it.
- `npm run build` checks for errors.
- Shared data goes in `db/schema.json` through the `/db/<project-id>/<table>` REST API. Per-visitor state goes in `localStorage`.
- Recurring AI tasks are configured in `schedules.json` (not present).
- Publishing is handled by UX Bolt.

Full rules are in [AGENTS.md](AGENTS.md).

## Known gaps / technical debt

These are observations about the current code, not decisions.

1. **Styling convention mismatch**: the project rules call for Tailwind classes, but `App.jsx` uses inline `style={{...}}` objects throughout. Tailwind is set up but unused.
2. **Monolithic component**: state, business logic and markup all sit in `App.jsx`, and `src/components/` is empty. Natural pieces to extract: `CartItem`, `PromoCodeForm`, `CartSummary`, plus a pure pricing helper (e.g. `src/lib/pricing.js`) that can be tested on its own.
3. **Free-shipping rule vs. copy**: the code makes shipping free when `t2 > 50` (strictly greater), but the text says "alates 50 €" ("from 50 €"). A total of exactly 50 € is charged shipping. The threshold also uses the *discounted* subtotal.
4. **Promo codes are client-side**: valid codes are visible in the JS bundle. This is acceptable for a prototype only.
5. **No persistence**: the cart resets on reload. Store it in `localStorage` if the cart should survive a reload.
6. **Code quality**: loose equality (`==`, `!=`), cryptic names (`t`, `t2`, `s`, `d`, `q`), manual `for` loops where `map`/`filter`/`reduce` would be clearer, and money computed in floating point (rounded only at display).
7. **Accessibility**: the −/+ buttons have no accessible labels, the promo input has only a placeholder (no `<label>`), and the error message is not announced (`aria-live`).
8. **Locale**: `index.html` has `lang="en"` and title "My prototype", while the UI is Estonian (`lang="et"` would be correct).
