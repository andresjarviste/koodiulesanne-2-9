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
| Tests      | Vitest (`npm test`), Cart module only    | [src/cart/cart.test.js](src/cart/cart.test.js) |
| Lint       | None configured                          | —                                      |

## Directory layout

```
.
├── index.html          # HTML shell, <div id="root">, loads /src/main.jsx
├── vite.config.js      # react() + tailwindcss() plugins; server open to any host (UX Bolt preview)
├── package.json        # scripts: dev, build, preview, test
├── AGENTS.md           # Rules for AI agents / UX Bolt platform (DB, schedules, publishing)
├── GLOSSARY.md         # Domain terms (Cart, Cart line, Promo code, Free-shipping threshold, ...)
└── src/
    ├── main.jsx        # Entry: createRoot → <StrictMode><App/></StrictMode>, imports index.css
    ├── index.css       # Tailwind import with explicit @source paths
    ├── App.jsx         # UI only: starting Cart lines, useReducer, promo code input text, JSX
    ├── cart/
    │   ├── cart.js     # Cart module: state, actions and every pricing rule (no React)
    │   └── cart.test.js
    └── components/     # Empty (.gitkeep) — intended home for extracted components
```

## Runtime flow

```
index.html ──> src/main.jsx ──> index.css (Tailwind)
                     │
                     └──> <App/>  (src/App.jsx)
                             ├─ useReducer(cartReducer, INITIAL_LINES, createCart)
                             ├─ summarizeCart(cart) on every render
                             └─ JSX renders the summary, dispatches actions
```

## The Cart module

[src/cart/cart.js](src/cart/cart.js) is plain JavaScript with no React. `App` and the tests use the same interface. All amounts are integer cents.

| Export | Purpose |
|--------|---------|
| `createCart(lines)` | Builds a Cart from starting Cart lines `{ id, name, unitPriceCents, quantity }`. |
| `cartReducer(cart, action)` | Returns the next Cart. Actions: `changeQuantity { lineId, delta }` (a Quantity reaching 0 removes the line), `removeLine { lineId }`, `applyPromoCode { code }`. Unknown actions throw. |
| `summarizeCart(cart)` | Everything the view shows, already decided: `lines`, `isEmpty`, `subtotalCents`, `discountPercent`, `discountCents`, `isShippingFree`, `shippingFeeCents`, `freeShippingThresholdCents`, `totalCents`, `promoCodeRejected`. |
| `formatEuro(cents)` | Display formatting, e.g. `"12.30 €"`. |

Hidden inside: the promo code table (`TARTU10` → 10 %, `EESTIAI` → 20 %), the 3.99 € Shipping fee, the 50 € Free-shipping threshold, and Discount rounding to the nearest cent.

Current rules (kept from the original code; changes are planned, see gap 3):
- a rejected promo code also removes the Applied promo code, and matching is case-sensitive;
- shipping is free only when the Discounted subtotal is strictly above 50 €.

`App` keeps only view state: the text typed into the promo code input.

### UI structure

Card titled "Ostukorv" containing: empty-cart message, one row per Cart line (name, Unit price × Quantity, −/+ buttons, "Eemalda"), promo code input with "Rakenda" button, and a summary (Vahesumma, Soodustus, Tarne, Kokku) followed by the hint "Tasuta tarne alates 50 €" (built from the threshold).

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
2. **Markup in one component**: the logic is in the Cart module, but all markup is still in `App.jsx` and `src/components/` is empty. Possible view pieces: `CartLine`, `PromoCodeForm`, `CartSummary`.
3. **Planned rule changes** (agreed, not yet done): free shipping at a Discounted subtotal of 50 € *or more* (today strictly above, while the copy says "alates 50 €"); a rejected promo code keeps the Applied promo code; codes match ignoring case and surrounding spaces; prices shown in Estonian format ("12,30 €").
4. **Promo codes are client-side**: valid codes are visible in the JS bundle. This is acceptable for a prototype only.
5. **No persistence**: the cart resets on reload. Store it in `localStorage` if the cart should survive a reload.
6. **Accessibility**: the −/+ buttons have no accessible labels, the promo input has only a placeholder (no `<label>`), and the error message is not announced (`aria-live`).
7. **Locale**: `index.html` has `lang="en"` and title "My prototype", while the UI is Estonian (`lang="et"` would be correct).
