import { formatEuro } from '../cart/cart.js'

function Row({ label, value, className = '' }) {
  return (
    <div className={`flex justify-between ${className}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

export default function CartSummary({ summary }) {
  return (
    <>
      <div className="mt-4 space-y-0.5">
        <Row label="Vahesumma" value={formatEuro(summary.subtotalCents)} />
        {summary.discountPercent > 0 && (
          <Row label={`Soodustus (${summary.discountPercent}%)`} value={`−${formatEuro(summary.discountCents)}`} />
        )}
        {!summary.isEmpty && (
          <Row label="Tarne" value={summary.isShippingFree ? 'Tasuta' : formatEuro(summary.shippingFeeCents)} />
        )}
        <Row label="Kokku" value={formatEuro(summary.totalCents)} className="mt-2 text-2xl font-bold" />
      </div>
      <p className="mt-3 text-sm text-neutral-500">
        Tasuta tarne alates {summary.freeShippingThresholdCents / 100} €
      </p>
    </>
  )
}
