// Cart module: owns the Cart's state and every rule about it.
// Plain JavaScript, no React. App connects it with useReducer; tests call it directly.
// Terms follow GLOSSARY.md. All amounts are integer cents. Unit prices include VAT.

const PROMO_CODES = { TARTU10: 10, EESTIAI: 20 }
const SHIPPING_FEE_CENTS = 399
const FREE_SHIPPING_THRESHOLD_CENTS = 5000
// Estonian standard VAT rate since 1 July 2025. Cart lines without their own
// vatRatePercent use it; the Shipping fee is taxed at it too (an assumption).
const STANDARD_VAT_RATE_PERCENT = 24
const euroFormat = new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' })

/**
 * Creates a Cart from its starting Cart lines.
 * @param {{ id: number|string, name: string, unitPriceCents: number, quantity: number, vatRatePercent?: number }[]} lines
 */
export function createCart(lines) {
  return {
    lines: lines.map(line => ({ vatRatePercent: STANDARD_VAT_RATE_PERCENT, ...line })),
    appliedPromoCode: null,
    promoCodeRejected: false,
  }
}

/**
 * Applies one action and returns the next Cart. Never mutates its input.
 * Actions:
 *   { type: 'changeQuantity', lineId, delta }  a Quantity reaching 0 removes the Cart line
 *   { type: 'removeLine', lineId }
 *   { type: 'applyPromoCode', code }  matched ignoring case and surrounding spaces;
 *                                     a rejected code keeps the Applied promo code
 */
export function cartReducer(cart, action) {
  switch (action.type) {
    case 'changeQuantity':
      return {
        ...cart,
        lines: cart.lines
          .map(line =>
            line.id === action.lineId ? { ...line, quantity: line.quantity + action.delta } : line,
          )
          .filter(line => line.quantity > 0),
      }
    case 'removeLine':
      return { ...cart, lines: cart.lines.filter(line => line.id !== action.lineId) }
    case 'applyPromoCode': {
      const code = String(action.code).trim().toUpperCase()
      if (!Object.hasOwn(PROMO_CODES, code)) return { ...cart, promoCodeRejected: true }
      return { ...cart, appliedPromoCode: code, promoCodeRejected: false }
    }
    default:
      throw new Error(`Unknown cart action: ${action.type}`)
  }
}

/**
 * Everything the view shows, already decided. The view only formats.
 */
export function summarizeCart(cart) {
  const isEmpty = cart.lines.length === 0
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotalCents = cart.lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0)
  const discountPercent = cart.appliedPromoCode ? PROMO_CODES[cart.appliedPromoCode] : 0
  const discountCents = Math.round((subtotalCents * discountPercent) / 100)
  const discountedSubtotalCents = subtotalCents - discountCents
  const isShippingFree = !isEmpty && discountedSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
  const shippingFeeCents = isEmpty || isShippingFree ? 0 : SHIPPING_FEE_CENTS
  const vatBreakdown = calculateVat(cart.lines, subtotalCents, discountCents, shippingFeeCents)
  const totalCents = discountedSubtotalCents + shippingFeeCents
  const vatCents = vatBreakdown.reduce((sum, group) => sum + group.vatCents, 0)

  return {
    lines: cart.lines,
    isEmpty,
    itemCount,
    subtotalCents,
    discountPercent,
    discountCents,
    isShippingFree,
    shippingFeeCents,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
    amountToFreeShippingCents: Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - discountedSubtotalCents),
    totalCents,
    netTotalCents: totalCents - vatCents,
    vatCents,
    vatBreakdown,
    promoCodeRejected: cart.promoCodeRejected,
  }
}

/**
 * VAT contained in the Total, per VAT rate, highest rate first.
 * The Discount is shared between rates in proportion to their Subtotal; the
 * rounding remainder goes to the largest share so the shares add up exactly.
 */
function calculateVat(lines, subtotalCents, discountCents, shippingFeeCents) {
  const grossByRate = new Map()
  const add = (rate, cents) => grossByRate.set(rate, (grossByRate.get(rate) ?? 0) + cents)
  for (const line of lines) add(line.vatRatePercent, line.unitPriceCents * line.quantity)

  const rates = [...grossByRate.keys()].sort((a, b) => grossByRate.get(b) - grossByRate.get(a))
  let discountLeft = discountCents
  for (const rate of rates.slice(1)) {
    const share = Math.round((discountCents * grossByRate.get(rate)) / subtotalCents)
    grossByRate.set(rate, grossByRate.get(rate) - share)
    discountLeft -= share
  }
  if (rates.length > 0) grossByRate.set(rates[0], grossByRate.get(rates[0]) - discountLeft)

  if (shippingFeeCents > 0) add(STANDARD_VAT_RATE_PERCENT, shippingFeeCents)

  return [...grossByRate.entries()]
    .filter(([, gross]) => gross > 0)
    .sort(([a], [b]) => b - a)
    .map(([ratePercent, grossCents]) => {
      const vatCents = Math.round((grossCents * ratePercent) / (100 + ratePercent))
      return { ratePercent, grossCents, vatCents, netCents: grossCents - vatCents }
    })
}

/** Formats cents as euros in Estonian, e.g. 1230 → "12,30 €". */
export function formatEuro(cents) {
  return euroFormat.format(cents / 100)
}
