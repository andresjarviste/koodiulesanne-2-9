// Cart module: owns the Cart's state and every rule about it.
// Plain JavaScript, no React. App connects it with useReducer; tests call it directly.
// Terms follow GLOSSARY.md. All amounts are integer cents.

const PROMO_CODES = { TARTU10: 10, EESTIAI: 20 }
const SHIPPING_FEE_CENTS = 399
const FREE_SHIPPING_THRESHOLD_CENTS = 5000
const euroFormat = new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' })

/**
 * Creates a Cart from its starting Cart lines.
 * @param {{ id: number|string, name: string, unitPriceCents: number, quantity: number }[]} lines
 */
export function createCart(lines) {
  return {
    lines: lines.map(line => ({ ...line })),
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
    totalCents: discountedSubtotalCents + shippingFeeCents,
    promoCodeRejected: cart.promoCodeRejected,
  }
}

/** Formats cents as euros in Estonian, e.g. 1230 → "12,30 €". */
export function formatEuro(cents) {
  return euroFormat.format(cents / 100)
}
