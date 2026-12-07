import { useReducer } from 'react'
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-4 font-[Arial,sans-serif]">
      <div className="w-[420px] max-w-full rounded-lg bg-white p-6 shadow-md">
        <h1 className="mb-4 text-3xl font-bold text-brand">Ostukorv</h1>

        {summary.isEmpty && <p>Ostukorv on tühi.</p>}

        {summary.lines.map(line => (
          <CartLine
            key={line.id}
            line={line}
            onChangeQuantity={delta => dispatch({ type: 'changeQuantity', lineId: line.id, delta })}
            onRemove={() => dispatch({ type: 'removeLine', lineId: line.id })}
          />
        ))}

        <PromoCodeForm
          onApply={code => dispatch({ type: 'applyPromoCode', code })}
          rejected={summary.promoCodeRejected}
        />

        <CartSummary summary={summary} />
      </div>
    </div>
  )
}
