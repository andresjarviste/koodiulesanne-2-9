import { formatEuro } from '../cart/cart.js'

const stepButton =
  'flex h-8 w-8 items-center justify-center rounded-full text-lg hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-brand'

export default function CartLine({ line, onChangeQuantity, onRemove }) {
  return (
    <li className="flex gap-4 border-b border-neutral-200 py-4">
      {/* The name is right next to the image, so the image is decorative (alt=""). */}
      {line.imageUrl ? (
        <img src={line.imageUrl} alt="" className="h-24 w-24 shrink-0 rounded object-cover" />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-24 w-24 shrink-0 items-center justify-center rounded bg-neutral-100 text-3xl font-bold text-neutral-400"
        >
          {line.name.charAt(0)}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <span className="text-lg leading-snug">{line.name}</span>
          <span className="text-lg font-bold tabular-nums">{formatEuro(line.unitPriceCents)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center rounded-full border-2 border-amber-400">
            <button
              type="button"
              className={stepButton}
              onClick={() => onChangeQuantity(-1)}
              aria-label={`Vähenda kogust: ${line.name}`}
            >
              −
            </button>
            <span className="w-8 text-center font-bold tabular-nums" aria-live="polite" aria-atomic="true">
              {line.quantity}
            </span>
            <button
              type="button"
              className={stepButton}
              onClick={() => onChangeQuantity(1)}
              aria-label={`Suurenda kogust: ${line.name}`}
            >
              +
            </button>
          </div>
          <span aria-hidden="true" className="text-neutral-300">|</span>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Eemalda: ${line.name}`}
            className="text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
          >
            Eemalda
          </button>
        </div>
      </div>
    </li>
  )
}
