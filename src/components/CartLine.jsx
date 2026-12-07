import { formatEuro } from '../cart/cart.js'
import Button from './Button.jsx'

export default function CartLine({ line, onChangeQuantity, onRemove }) {
  return (
    <li className="flex items-center justify-between gap-2 border-b border-neutral-200 py-2.5">
      <div>
        <div>{line.name}</div>
        <div className="text-sm text-neutral-500">
          {formatEuro(line.unitPriceCents)} × {line.quantity}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Button onClick={() => onChangeQuantity(-1)} aria-label={`Vähenda kogust: ${line.name}`}>
          −
        </Button>
        <span className="w-6 text-center tabular-nums" aria-live="polite" aria-atomic="true">
          {line.quantity}
        </span>
        <Button onClick={() => onChangeQuantity(1)} aria-label={`Suurenda kogust: ${line.name}`}>
          +
        </Button>
        <Button onClick={onRemove} aria-label={`Eemalda: ${line.name}`} className="ml-1.5">
          Eemalda
        </Button>
      </div>
    </li>
  )
}
