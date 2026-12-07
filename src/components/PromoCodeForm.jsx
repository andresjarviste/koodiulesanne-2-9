import { useState } from 'react'
import Button from './Button.jsx'

// The typed text is view state; the Cart only learns about a code when it is applied.
export default function PromoCodeForm({ onApply, rejected }) {
  const [code, setCode] = useState('')

  return (
    <div className="mt-4">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="Sooduskood"
          className="flex-1 rounded border border-neutral-300 px-2 py-1.5"
        />
        <Button onClick={() => onApply(code)}>Rakenda</Button>
      </div>
      {rejected && <div className="mt-1 text-sm text-red-600">Vigane kood</div>}
    </div>
  )
}
