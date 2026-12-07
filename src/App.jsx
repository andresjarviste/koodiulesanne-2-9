import { useState } from 'react'

export default function App() {
  const [items, setItems] = useState([
    { id: 1, name: 'Raamat: Puhas kood', price: 32.5, q: 1 },
    { id: 2, name: 'Märkmik', price: 6.9, q: 2 },
    { id: 3, name: 'Pliiats', price: 1.2, q: 3 },
  ])
  const [code, setCode] = useState('')
  const [d, setD] = useState(0)
  const [err, setErr] = useState(false)

  let t = 0
  for (let i = 0; i < items.length; i++) {
    t = t + items[i].price * items[i].q
  }
  let t2 = t
  if (d != 0) {
    t2 = t - t * d / 100
  }
  let s = 3.99
  if (t2 > 50) {
    s = 0
  }
  if (items.length == 0) {
    s = 0
  }
  let sum = t2 + s

  function change(id, x) {
    let arr = []
    for (let i = 0; i < items.length; i++) {
      if (items[i].id == id) {
        if (items[i].q + x != 0) {
          arr.push({ ...items[i], q: items[i].q + x })
        }
      } else {
        arr.push(items[i])
      }
    }
    setItems(arr)
  }

  function remove(id) {
    let arr = []
    for (let i = 0; i < items.length; i++) {
      if (items[i].id != id) arr.push(items[i])
    }
    setItems(arr)
  }

  function apply() {
    if (code == 'TARTU10') {
      setD(10)
      setErr(false)
    } else if (code == 'EESTIAI') {
      setD(20)
      setErr(false)
    } else {
      setD(0)
      setErr(true)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f2f2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif', padding: 16 }}>
      <div style={{ background: 'white', borderRadius: 10, padding: 24, width: 420, maxWidth: '100%', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <h1 style={{ color: '#0000F0', marginTop: 0 }}>Ostukorv</h1>

        {items.length == 0 && <p>Ostukorv on tühi.</p>}

        {items.map(it => (
          <div key={it.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee', padding: '10px 0', gap: 8 }}>
            <div>
              <div>{it.name}</div>
              <div style={{ fontSize: 13, color: '#666' }}>{it.price.toFixed(2)} € × {it.q}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={() => change(it.id, -1)}>−</button>
              <span>{it.q}</span>
              <button onClick={() => change(it.id, 1)}>+</button>
              <button onClick={() => remove(it.id)} style={{ marginLeft: 6 }}>Eemalda</button>
            </div>
          </div>
        ))}

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="Sooduskood" style={{ flex: 1, padding: 6 }} />
          <button onClick={apply}>Rakenda</button>
        </div>
        {err && <div style={{ color: 'red', fontSize: 13, marginTop: 4 }}>Vigane kood</div>}

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Vahesumma</span><span>{t.toFixed(2)} €</span></div>
          {d != 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Soodustus ({d}%)</span><span>−{(t - t2).toFixed(2)} €</span></div>}
          {items.length != 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tarne</span><span>{s == 0 ? 'Tasuta' : s.toFixed(2) + ' €'}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 'bold', marginTop: 8 }}><span>Kokku</span><span>{sum.toFixed(2)} €</span></div>
        </div>

        <p style={{ color: 'gray', fontSize: 13, marginBottom: 0 }}>Tasuta tarne alates 50 €</p>
      </div>
    </div>
  )
}
