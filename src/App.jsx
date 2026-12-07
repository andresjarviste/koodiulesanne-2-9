import { useEffect, useReducer, useRef } from 'react'
import { cartReducer, createCart, summarizeCart } from './cart/cart.js'
import CartLine from './components/CartLine.jsx'
import CartSummary from './components/CartSummary.jsx'
import PromoCodeForm from './components/PromoCodeForm.jsx'

const INITIAL_LINES = [
  { id: 1, name: 'Raamat: Puhas kood', unitPriceCents: 3250, quantity: 1 },
  { id: 2, name: 'Märkmik', unitPriceCents: 690, quantity: 2 },
  { id: 3, name: 'Pliiats', unitPriceCents: 120, quantity: 3 },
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
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-4 font-[Arial,sans-serif]">
      <div className="w-[420px] max-w-full rounded-lg bg-white p-6 shadow-md">
        <h1 ref={headingRef} tabIndex={-1} className="mb-4 text-3xl font-bold text-brand focus:outline-none">
          Ostukorv
        </h1>

        <div role="status">{summary.isEmpty && <p>Ostukorv on tühi.</p>}</div>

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

        <PromoCodeForm
          onApply={code => dispatch({ type: 'applyPromoCode', code })}
          rejected={summary.promoCodeRejected}
        />

        <CartSummary summary={summary} />
      </div>
    </div>
  )
}
