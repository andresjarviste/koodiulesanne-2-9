# Ostukorv

A shopping cart a visitor adjusts before checkout: change quantities, apply a promo code, see what they will pay. Terms are in English; the label the Estonian UI shows is given in parentheses.

## Cart

**Cart** (Ostukorv):
The set of **Cart lines** a visitor is about to buy, plus at most one **Applied promo code**.
_Avoid_: basket, order

**Cart line** (rida):
One product in the **Cart** with its **Unit price** and **Quantity**. A Cart line whose Quantity drops to zero leaves the Cart.
_Avoid_: item, product, row

**Quantity** (kogus):
How many of a **Cart line**'s product the visitor wants; always at least one.
_Avoid_: count, q

**Unit price**:
The price of one piece of a **Cart line**'s product, **VAT** included.
_Avoid_: price (alone)

## Promo codes

**Promo code** (Sooduskood):
A code that grants a **Discount** percentage. Matching ignores letter case and surrounding spaces.
_Avoid_: discount code, coupon, voucher

**Applied promo code**:
The one **Promo code** currently granting the **Cart** its **Discount**. A new valid Promo code replaces it; a rejected attempt leaves it in place.
_Avoid_: active code

## Totals

**Subtotal** (Vahesumma):
The sum of **Unit price** × **Quantity** over all **Cart lines**, before any **Discount**.
_Avoid_: sum, t

**Discount** (Soodustus):
The amount the **Applied promo code** takes off the **Subtotal**.
_Avoid_: reduction, d

**Discounted subtotal**:
The **Subtotal** minus the **Discount**; what the **Free-shipping threshold** is measured against.

**Shipping fee** (Tarne):
The delivery charge added to the **Discounted subtotal**; zero for an empty **Cart** or at or above the **Free-shipping threshold** (shown as "Tasuta").
_Avoid_: delivery, s

**Free-shipping threshold**:
The **Discounted subtotal** at or above which the **Shipping fee** is zero (50 €).

**Total** (Kokku):
**Discounted subtotal** plus **Shipping fee**; what the visitor pays, **VAT** included.
_Avoid_: grand total, sum

## VAT

**VAT** (Käibemaks):
The value added tax contained in the **Total**, shown separately for each **VAT rate**.
_Avoid_: tax, KM (in prose)

**VAT rate**:
The VAT percentage that applies to a **Cart line**'s product (24 % standard, 9 % for books); the **Shipping fee** uses the standard rate.

**Net total** (Summa käibemaksuta):
The **Total** minus its **VAT**.
_Avoid_: total before tax, net
