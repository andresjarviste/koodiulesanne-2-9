import { useId, useState } from 'react'
import Button from './Button.jsx'

// The typed text is view state; the Cart only learns about a code when it is applied.
export default function PromoCodeForm({ onApply, rejected }) {
  const [code, setCode] = useState('')
  const inputId = useId()
  const errorId = useId()

  function handleSubmit(event) {
    event.preventDefault()
    onApply(code)
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="mb-1 block text-sm font-bold">
        Sooduskood
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          value={code}
          onChange={e => setCode(e.target.value)}
          autoComplete="off"
          aria-invalid={rejected}
          aria-describedby={rejected ? errorId : undefined}
          className="min-w-0 flex-1 rounded border border-neutral-400 px-2 py-1.5 shadow-inner focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand aria-invalid:border-red-600"
        />
        <Button type="submit" className="rounded-lg px-3 shadow-sm">
          Rakenda
        </Button>
      </div>
      {/* The live region is always rendered so screen readers announce the message when it appears. */}
      <div id={errorId} aria-live="polite" className="mt-1 text-sm text-red-600">
        {rejected && 'Vigane kood'}
      </div>
    </form>
  )
}
