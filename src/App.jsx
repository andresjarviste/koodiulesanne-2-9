import { useReducer, useState } from 'react'
import { cartReducer, createCart, formatEuro, summarizeCart } from './cart/cart.js'

const INITIAL_LINES = [
  { id: 1, name: 'Raamat: Puhas kood', unitPriceCents: 3250, quantity: 1 },
  { id: 2, name: 'Märkmik', unitPriceCents: 690, quantity: 2 },
  { id: 3, name: 'Pliiats', unitPriceCents: 120, quantity: 3 },
]

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, INITIAL_LINES, createCart)
  const [code, setCode] = useState('')
  const summary = summarizeCart(cart)

  const changeQuantity = (lineId, delta) => dispatch({ type: 'changeQuantity', lineId, delta })
  const removeLine = lineId => dispatch({ type: 'removeLine', lineId })
  const applyPromoCode = () => dispatch({ type: 'applyPromoCode', code })

  return (
    <div style={{ minHeight: '100vh', background: '#f2f2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif', padding: 16 }}>
      <div style={{ background: 'white', borderRadius: 10, padding: 24, width: 420, maxWidth: '100%', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <h1 style={{ color: '#0000F0', marginTop: 0 }}>Ostukorv</h1>

        {summary.isEmpty && <p>Ostukorv on tühi.</p>}

        {summary.lines.map(line => (
          <div key={line.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee', padding: '10px 0', gap: 8 }}>
            <div>
              <div>{line.name}</div>
              <div style={{ fontSize: 13, color: '#666' }}>{formatEuro(line.unitPriceCents)} × {line.quantity}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={() => changeQuantity(line.id, -1)}>−</button>
              <span>{line.quantity}</span>
              <button onClick={() => changeQuantity(line.id, 1)}>+</button>
              <button onClick={() => removeLine(line.id)} style={{ marginLeft: 6 }}>Eemalda</button>
            </div>
          </div>
        ))}

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="Sooduskood" style={{ flex: 1, padding: 6 }} />
          <button onClick={applyPromoCode}>Rakenda</button>
        </div>
        {summary.promoCodeRejected && <div style={{ color: 'red', fontSize: 13, marginTop: 4 }}>Vigane kood</div>}

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Vahesumma</span><span>{formatEuro(summary.subtotalCents)}</span></div>
          {summary.discountPercent > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Soodustus ({summary.discountPercent}%)</span><span>−{formatEuro(summary.discountCents)}</span></div>}
          {!summary.isEmpty && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tarne</span><span>{summary.isShippingFree ? 'Tasuta' : formatEuro(summary.shippingFeeCents)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 'bold', marginTop: 8 }}><span>Kokku</span><span>{formatEuro(summary.totalCents)}</span></div>
        </div>

        <p style={{ color: 'gray', fontSize: 13, marginBottom: 0 }}>Tasuta tarne alates {summary.freeShippingThresholdCents / 100} €</p>
      </div>
    </div>
  )
}
