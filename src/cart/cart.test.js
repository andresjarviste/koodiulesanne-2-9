import { describe, expect, test } from 'vitest'
import { cartReducer, createCart, formatEuro, summarizeCart } from './cart.js'

const book = { id: 1, name: 'Raamat: Puhas kood', unitPriceCents: 3250, quantity: 1 }
const notebook = { id: 2, name: 'Märkmik', unitPriceCents: 690, quantity: 2 }
const pencil = { id: 3, name: 'Pliiats', unitPriceCents: 120, quantity: 3 }

function run(lines, ...actions) {
  return summarizeCart(actions.reduce(cartReducer, createCart(lines)))
}

describe('Cart lines', () => {
  test('Subtotal sums Unit price × Quantity', () => {
    expect(run([book, notebook, pencil]).subtotalCents).toBe(3250 + 1380 + 360)
  })

  test('changing Quantity adds and subtracts', () => {
    const summary = run([notebook], { type: 'changeQuantity', lineId: 2, delta: 1 })
    expect(summary.lines[0].quantity).toBe(3)
    expect(summary.subtotalCents).toBe(2070)
  })

  test('a Quantity reaching zero removes the Cart line', () => {
    const summary = run([book, pencil], { type: 'changeQuantity', lineId: 1, delta: -1 })
    expect(summary.lines.map(line => line.id)).toEqual([3])
  })

  test('itemCount sums the Quantities', () => {
    expect(run([book, notebook, pencil]).itemCount).toBe(6)
  })

  test('removing a Cart line', () => {
    const summary = run([book, notebook], { type: 'removeLine', lineId: 2 })
    expect(summary.lines.map(line => line.id)).toEqual([1])
  })

  test('createCart does not share Cart lines with its caller', () => {
    const lines = [{ ...book }]
    run(lines, { type: 'changeQuantity', lineId: 1, delta: 1 })
    expect(lines[0].quantity).toBe(1)
  })
})

describe('Promo codes', () => {
  test('TARTU10 gives 10 %', () => {
    const summary = run([book], { type: 'applyPromoCode', code: 'TARTU10' })
    expect(summary.discountPercent).toBe(10)
    expect(summary.discountCents).toBe(325)
    expect(summary.promoCodeRejected).toBe(false)
  })

  test('EESTIAI gives 20 %', () => {
    expect(run([book], { type: 'applyPromoCode', code: 'EESTIAI' }).discountPercent).toBe(20)
  })

  test('a new valid Promo code replaces the Applied promo code', () => {
    const summary = run(
      [book],
      { type: 'applyPromoCode', code: 'EESTIAI' },
      { type: 'applyPromoCode', code: 'TARTU10' },
    )
    expect(summary.discountPercent).toBe(10)
  })

  test('an unknown code is rejected', () => {
    const summary = run([book], { type: 'applyPromoCode', code: 'NOPE' })
    expect(summary.promoCodeRejected).toBe(true)
    expect(summary.discountPercent).toBe(0)
  })

  test('a rejected attempt keeps the Applied promo code', () => {
    const summary = run(
      [book],
      { type: 'applyPromoCode', code: 'TARTU10' },
      { type: 'applyPromoCode', code: 'EESTAI' },
    )
    expect(summary.promoCodeRejected).toBe(true)
    expect(summary.discountPercent).toBe(10)
  })

  test('matching ignores letter case and surrounding spaces', () => {
    const summary = run([book], { type: 'applyPromoCode', code: '  tartu10 ' })
    expect(summary.promoCodeRejected).toBe(false)
    expect(summary.discountPercent).toBe(10)
  })

  test('spaces inside a code are not ignored', () => {
    expect(run([book], { type: 'applyPromoCode', code: 'TARTU 10' }).promoCodeRejected).toBe(true)
  })

  test('an empty code is rejected', () => {
    expect(run([book], { type: 'applyPromoCode', code: '   ' }).promoCodeRejected).toBe(true)
  })

  test('the next valid attempt clears the rejection', () => {
    const summary = run(
      [book],
      { type: 'applyPromoCode', code: 'NOPE' },
      { type: 'applyPromoCode', code: 'TARTU10' },
    )
    expect(summary.promoCodeRejected).toBe(false)
  })

  test('Discount rounds to the nearest cent', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 1005, quantity: 1 }
    expect(run([line], { type: 'applyPromoCode', code: 'TARTU10' }).discountCents).toBe(101)
  })
})

describe('Shipping fee and Total', () => {
  test('below the Free-shipping threshold the Shipping fee is charged', () => {
    const summary = run([book])
    expect(summary.isShippingFree).toBe(false)
    expect(summary.shippingFeeCents).toBe(399)
    expect(summary.totalCents).toBe(3250 + 399)
  })

  test('above the Free-shipping threshold shipping is free', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 5001, quantity: 1 }
    const summary = run([line])
    expect(summary.isShippingFree).toBe(true)
    expect(summary.totalCents).toBe(5001)
  })

  test('exactly at the Free-shipping threshold shipping is free', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 5000, quantity: 1 }
    const summary = run([line])
    expect(summary.isShippingFree).toBe(true)
    expect(summary.totalCents).toBe(5000)
  })

  test('one cent below the Free-shipping threshold the fee is charged', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 4999, quantity: 1 }
    expect(run([line]).shippingFeeCents).toBe(399)
  })

  test('the threshold is measured on the Discounted subtotal', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 5500, quantity: 1 }
    const summary = run([line], { type: 'applyPromoCode', code: 'EESTIAI' })
    expect(summary.shippingFeeCents).toBe(399)
    expect(summary.totalCents).toBe(4400 + 399)
  })

  test('an empty Cart has no Shipping fee and is not "free shipping"', () => {
    const summary = run([book], { type: 'removeLine', lineId: 1 })
    expect(summary.isEmpty).toBe(true)
    expect(summary.shippingFeeCents).toBe(0)
    expect(summary.isShippingFree).toBe(false)
    expect(summary.totalCents).toBe(0)
  })

  test('amount still needed for free shipping uses the Discounted subtotal', () => {
    expect(run([book]).amountToFreeShippingCents).toBe(5000 - 3250)
    const line = { id: 9, name: 'X', unitPriceCents: 5500, quantity: 1 }
    expect(run([line]).amountToFreeShippingCents).toBe(0)
    expect(run([line], { type: 'applyPromoCode', code: 'EESTIAI' }).amountToFreeShippingCents).toBe(600)
  })

  test('the summary exposes the Free-shipping threshold', () => {
    expect(run([book]).freeShippingThresholdCents).toBe(5000)
  })
})

describe('VAT', () => {
  const book9 = { id: 1, name: 'Raamat', unitPriceCents: 10900, quantity: 1, vatRatePercent: 9 }
  const pencil24 = { id: 2, name: 'Pliiats', unitPriceCents: 1240, quantity: 1, vatRatePercent: 24 }

  test('Cart lines without a rate use the standard 24 %', () => {
    const line = { id: 9, name: 'X', unitPriceCents: 6200, quantity: 1 }
    const summary = run([line])
    expect(summary.vatBreakdown).toEqual([{ ratePercent: 24, grossCents: 6200, vatCents: 1200, netCents: 5000 }])
    expect(summary.netTotalCents).toBe(5000)
  })

  test('VAT is shown per rate, highest rate first', () => {
    const summary = run([book9, pencil24])
    expect(summary.vatBreakdown.map(g => [g.ratePercent, g.vatCents])).toEqual([
      [24, 240],
      [9, 900],
    ])
    expect(summary.vatCents).toBe(1140)
    expect(summary.netTotalCents).toBe(12140 - 1140)
  })

  test('the Discount is shared between rates in proportion to their Subtotal', () => {
    const summary = run([book9, pencil24], { type: 'applyPromoCode', code: 'TARTU10' })
    expect(summary.discountCents).toBe(1214)
    expect(summary.vatBreakdown.map(g => [g.ratePercent, g.grossCents, g.vatCents])).toEqual([
      [24, 1116, 216],
      [9, 9810, 810],
    ])
  })

  test('the Shipping fee is taxed at the standard rate', () => {
    const book = { id: 1, name: 'Raamat', unitPriceCents: 1090, quantity: 1, vatRatePercent: 9 }
    const summary = run([book])
    expect(summary.vatBreakdown.map(g => [g.ratePercent, g.grossCents, g.vatCents])).toEqual([
      [24, 399, 77],
      [9, 1090, 90],
    ])
  })

  test('net plus VAT always equals the Total', () => {
    const carts = [
      run([book, notebook, pencil]),
      run([book, notebook, pencil], { type: 'applyPromoCode', code: 'EESTIAI' }),
      run([book9, pencil24, notebook], { type: 'applyPromoCode', code: 'TARTU10' }),
    ]
    for (const summary of carts) {
      const parts = summary.vatBreakdown.reduce((sum, g) => sum + g.netCents + g.vatCents, 0)
      expect(parts).toBe(summary.totalCents)
      expect(summary.netTotalCents + summary.vatCents).toBe(summary.totalCents)
    }
  })

  test('an empty Cart has no VAT', () => {
    const summary = run([book], { type: 'removeLine', lineId: 1 })
    expect(summary.vatBreakdown).toEqual([])
    expect(summary.vatCents).toBe(0)
  })
})

test('unknown actions throw', () => {
  expect(() => cartReducer(createCart([]), { type: 'nope' })).toThrow('Unknown cart action')
})

test('formatEuro uses the Estonian format', () => {
  const plain = cents => formatEuro(cents).replace(/\s/g, ' ')
  expect(plain(1230)).toBe('12,30 €')
  expect(plain(0)).toBe('0,00 €')
  expect(plain(5)).toBe('0,05 €')
})
