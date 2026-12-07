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
    ├── index.css       # Tailwind import with explicit @source paths; @theme brand colour
    ├── App.jsx         # Starting Cart lines, useReducer, page layout
    ├── assets/products/ # Product images (original SVG illustrations: book, notebook, pencil)
    ├── cart/
    │   ├── cart.js     # Cart module: state, actions and every pricing rule (no React)
    │   └── cart.test.js
    └── components/
        ├── SiteHeader.jsx    # Dark top bar with store name and item-count badge
        ├── Button.jsx        # Shared bordered button
        ├── CartLine.jsx      # One Cart line: image tile, name, Unit price, quantity pill, "Eemalda"
        ├── PromoCodeForm.jsx # Promo code input (owns the typed text) and "Vigane kood"
        └── CartSummary.jsx   # Free-shipping progress, totals, "Vormista tellimus" (prototype only)
```

## Runtime flow

```
index.html ──> src/main.jsx ──> index.css (Tailwind)
                     │
                     └──> <App/>  (src/App.jsx)
                             ├─ useReducer(cartReducer, INITIAL_LINES, createCart)
                             ├─ summarizeCart(cart) on every render
                             └─ CartLine × n, PromoCodeForm, CartSummary (render the summary, dispatch actions)
```

## The Cart module

[src/cart/cart.js](src/cart/cart.js) is plain JavaScript with no React. `App` and the tests use the same interface. All amounts are integer cents.

| Export | Purpose |
|--------|---------|
| `createCart(lines)` | Builds a Cart from starting Cart lines `{ id, name, unitPriceCents, quantity, vatRatePercent? }` (Unit prices include VAT; the rate defaults to 24 %). |
| `cartReducer(cart, action)` | Returns the next Cart. Actions: `changeQuantity { lineId, delta }` (a Quantity reaching 0 removes the line), `removeLine { lineId }`, `applyPromoCode { code }`. Unknown actions throw. |
| `summarizeCart(cart)` | Everything the view shows, already decided: `lines`, `isEmpty`, `subtotalCents`, `discountPercent`, `discountCents`, `isShippingFree`, `shippingFeeCents`, `freeShippingThresholdCents`, `totalCents`, `promoCodeRejected`, `itemCount`, `amountToFreeShippingCents`, `netTotalCents`, `vatCents`, `vatBreakdown` (`[{ ratePercent, grossCents, vatCents, netCents }]`, highest rate first). |
| `formatEuro(cents)` | Display formatting in Estonian, e.g. `"12,30 €"` (`Intl.NumberFormat('et-EE')`). |

Hidden inside: the promo code table (`TARTU10` → 10 %, `EESTIAI` → 20 %), the 3.99 € Shipping fee, the 50 € Free-shipping threshold, and Discount rounding to the nearest cent.

Rules:
- promo codes match ignoring letter case and surrounding spaces; at most one Applied promo code, a new valid code replaces it, a rejected code keeps it and sets `promoCodeRejected` until the next valid attempt;
- shipping is free when the Discounted subtotal is 50 € or more; an empty Cart has no Shipping fee;
- VAT is extracted from VAT-inclusive amounts per VAT rate (`gross × r / (100 + r)`, rounded per rate). The Discount is shared between rates in proportion to their Subtotal (rounding remainder to the largest share); the Shipping fee is taxed at the standard 24 %. Net total + VAT always equals the Total. Rates: 24 % standard (since 1 July 2025), 9 % books — set per Cart line in `App.jsx`. The shipping-rate and discount-split rules are assumptions to confirm with an accountant.

The view never computes money: components only format what `summarizeCart` returns. The only view state is the text typed into the promo code input, kept in `PromoCodeForm`.

### UI structure

A large-shop style cart layout (dark top bar, list left, summary right), with its own colours and no third-party branding:
- `SiteHeader`: store name "Pood" (placeholder) and a badge with `itemCount`.
- Left column: "Ostukorv" heading, empty-cart message, one `CartLine` per Cart line (product image from the line's optional `imageUrl`, else a letter tile; name, Unit price, −/+ quantity pill, "Eemalda" link), then "Vahesumma (N toodet)".
- Right column (sticky on wide screens): `CartSummary` (free-shipping progress or "tasuta tarne" note, Vahesumma, Soodustus, Tarne, Summa käibemaksuta, one Käibemaks row per VAT rate, Kokku, the "Vormista tellimus" button, which only says checkout is not built yet) and `PromoCodeForm`.
- Narrow screens stack the columns.

### Accessibility

- `index.html` has `lang="et"` and the title "Ostukorv".
- Cart lines are a labelled `<ul>`; the −/+/"Eemalda" buttons have `aria-label`s that name the product, and the Quantity is a live region.
- The promo code field has a visually hidden `<label>`, sits in a `<form>` (Enter applies the code), and gets `aria-invalid` plus `aria-describedby` when rejected; "Vigane kood" is in an always-present `aria-live` region.
- When a Cart line disappears and takes the focused button with it, `App` moves focus to the heading (`tabIndex=-1`).
- Buttons and the input show a brand-coloured `focus-visible` outline.

## Platform integration (UX Bolt)

- The dev server runs with hot reload outside this project's control. Do not start it.
- `npm run build` checks for errors.
- Shared data goes in `db/schema.json` through the `/db/<project-id>/<table>` REST API. Per-visitor state goes in `localStorage`.
- Recurring AI tasks are configured in `schedules.json` (not present).
- Publishing is handled by UX Bolt.

Full rules are in [AGENTS.md](AGENTS.md).

## Known gaps / technical debt

These are observations about the current code, not decisions.

1. **Promo codes are client-side**: valid codes are visible in the JS bundle. This is acceptable for a prototype only.
2. **No persistence**: the cart resets on reload. Store it in `localStorage` if the cart should survive a reload.
