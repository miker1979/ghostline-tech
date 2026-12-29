# Ghostline Official Merchandise — preview

The shop is published to a review branch first. It is a static catalog and local cart preview, not a live store.

## Current product

- Ghostline Technology – Official Logo T-Shirt
- Gildan 5000 unisex classic tee, black, front left-chest and back logo
- Printful mockups supplied by Ghostline; web-optimized copies in images/shop
- S, M, L, XL: $29.99; 2XL $31.99; 3XL $33.99; 4XL $35.99; 5XL $37.99

The catalog and per-size integer-cent prices are in js/shop.js. Shopping cart data is stored locally on the visitor's browser, not transmitted to a server. Checkout is disabled, including on the public page if this branch is deployed.

## Before accepting real orders

1. Confirm Stripe live account approval and the company’s applicable Arizona TPT requirements.
2. Establish a Ghostline-only Printful store/API credential and verify the actual Printful sync variant IDs, prices, availability, shipping and fulfillment settings.
3. Implement trusted server-side checkout (Stripe Checkout), validate variants and pricing independently of the browser, and determine shipping and tax before payment.
4. Verify signed payment events, prevent duplicate fulfillment, and send only confirmed orders to the correct Ghostline Printful store. Do not reuse BodyArtNearMe credentials.
5. Test successful/failed payments, delayed payment methods, refunds, shipping, order confirmations and fulfillment in sandbox before opening live checkout.

Run `node scripts/shop-preview-test.cjs` for the lightweight DOM simulation and cart-price regression tests. Actual browser QA remains required before merging or launching.

The Services page now lists $2,500 for the website creation package; the other fixed-price packages and their scope are unchanged.
