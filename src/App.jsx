import { useEffect, useReducer, useRef } from 'react'
import { cartReducer, createCart, formatEuro, summarizeCart } from './cart/cart.js'
import CartLine from './components/CartLine.jsx'
import CartSummary from './components/CartSummary.jsx'
import PromoCodeForm from './components/PromoCodeForm.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import bookImage from './assets/products/book.svg'
import notebookImage from './assets/products/notebook.svg'
import pencilImage from './assets/products/pencil.svg'

const INITIAL_LINES = [
  { id: 1, name: 'Raamat: Puhas kood', unitPriceCents: 3250, quantity: 1, vatRatePercent: 9, imageUrl: bookImage },
  { id: 2, name: 'Märkmik', unitPriceCents: 690, quantity: 2, vatRatePercent: 24, imageUrl: notebookImage },
  { id: 3, name: 'Pliiats', unitPriceCents: 120, quantity: 3, vatRatePercent: 24, imageUrl: pencilImage },
]

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, INITIAL_LINES, createCart)
  const summary = summarizeCart(cart)
  const headingRef = useRef(null)
  const lineCount = summary.lines.length
  const previousLineCount = useRef(lineCount)

  // When a Cart line leaves, its focused button disappears with it; move focus
  // to the heading so keyboard and screen reader users don't land on <body>.
  useEffect(() => {
    const focusLost = !document.activeElement || document.activeElement === document.body
    if (lineCount < previousLineCount.current && focusLost) headingRef.current?.focus()
    previousLineCount.current = lineCount
  }, [lineCount])

  return (
    <div className="min-h-screen bg-neutral-200 font-[Arial,sans-serif] text-neutral-900">
      <SiteHeader itemCount={summary.itemCount} />

      <main className="mx-auto grid max-w-6xl items-start gap-5 p-4 md:grid-cols-[1fr_300px]">
        <section className="bg-white p-5" aria-labelledby="cart-heading">
          <h1 id="cart-heading" ref={headingRef} tabIndex={-1} className="text-3xl focus:outline-none">
            Ostukorv
          </h1>

          <div role="status">
            {summary.isEmpty && <p className="py-6 text-neutral-600">Ostukorv on tühi.</p>}
          </div>

          {!summary.isEmpty && (
            <p aria-hidden="true" className="border-b border-neutral-200 pb-1 text-right text-sm text-neutral-500">
              Hind
            </p>
          )}

          <ul aria-label="Tooted ostukorvis">
            {summary.lines.map(line => (
              <CartLine
                key={line.id}
                line={line}
                onChangeQuantity={delta => dispatch({ type: 'changeQuantity', lineId: line.id, delta })}
                onRemove={() => dispatch({ type: 'removeLine', lineId: line.id })}
              />
            ))}
          </ul>

          {!summary.isEmpty && (
            <p className="pt-3 text-right text-lg">
              Vahesumma ({summary.itemCount} toodet):{' '}
              <span className="font-bold tabular-nums">{formatEuro(summary.subtotalCents)}</span>
            </p>
          )}
        </section>

        <aside className="space-y-5 md:sticky md:top-4" aria-label="Tellimuse kokkuvõte">
          <div className="bg-white p-5">
            <CartSummary summary={summary} />
          </div>
          <div className="bg-white p-5">
            <PromoCodeForm
              onApply={code => dispatch({ type: 'applyPromoCode', code })}
              rejected={summary.promoCodeRejected}
            />
          </div>
        </aside>
      </main>
    </div>
  )
}
