import { useState } from 'react'
import { formatEuro } from '../cart/cart.js'

function Row({ label, value, className = '' }) {
  return (
    <div className={`flex justify-between gap-4 ${className}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

function FreeShippingNote({ summary }) {
  if (summary.isEmpty) return null
  if (summary.isShippingFree) {
    return <p className="text-sm font-bold text-green-700">✓ Sinu tellimusele kehtib tasuta tarne.</p>
  }
  const progress = 100 - (summary.amountToFreeShippingCents / summary.freeShippingThresholdCents) * 100
  return (
    <div className="space-y-1.5">
      <p className="text-sm">
        Lisa veel <span className="font-bold">{formatEuro(summary.amountToFreeShippingCents)}</span> ja saad tasuta
        tarne.
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-200" aria-hidden="true">
        <div className="h-full rounded-full bg-green-600" style={{ width: `${progress}%` }} />
      </div>
    </div>
  )
}

export default function CartSummary({ summary }) {
  const [checkoutClicked, setCheckoutClicked] = useState(false)

  return (
    <div className="space-y-4">
      <FreeShippingNote summary={summary} />

      <dl className="space-y-1 text-sm">
        <Row label={`Vahesumma (${summary.itemCount} toodet)`} value={formatEuro(summary.subtotalCents)} />
        {summary.discountPercent > 0 && (
          <Row
            label={`Soodustus (${summary.discountPercent}%)`}
            value={`−${formatEuro(summary.discountCents)}`}
            className="text-green-700"
          />
        )}
        {!summary.isEmpty && (
          <Row label="Tarne" value={summary.isShippingFree ? 'Tasuta' : formatEuro(summary.shippingFeeCents)} />
        )}
        <Row
          label="Summa käibemaksuta"
          value={formatEuro(summary.netTotalCents)}
          className="border-t border-neutral-200 pt-2 text-neutral-600"
        />
        {summary.vatBreakdown.map(group => (
          <Row
            key={group.ratePercent}
            label={`Käibemaks ${group.ratePercent}%`}
            value={formatEuro(group.vatCents)}
            className="text-neutral-600"
          />
        ))}
        <Row
          label="Kokku"
          value={formatEuro(summary.totalCents)}
          className="border-t border-neutral-200 pt-2 text-xl font-bold"
        />
      </dl>

      <button
        type="button"
        disabled={summary.isEmpty}
        onClick={() => setCheckoutClicked(true)}
        className="w-full rounded-full bg-amber-400 py-2 text-sm shadow-sm hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50"
      >
        Vormista tellimus
      </button>
      <p role="status" className="text-xs text-neutral-500">
        {checkoutClicked && 'See on prototüüp: tellimuse vormistamine pole veel valmis.'}
      </p>

      <p className="text-xs text-neutral-500">
        Tasuta tarne alates {summary.freeShippingThresholdCents / 100} €
      </p>
    </div>
  )
}
