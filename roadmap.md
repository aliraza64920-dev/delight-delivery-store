# Play Town roadmap

Done:
- [x] Database: products, orders, coupons, delivery settings, wishlists, addresses, roles, stock functions
- [x] 12 demo products and the WELCOME10 coupon
- [x] Server-side pricing, coupon checks, order placement, duplicate-order protection, tracking lookup
- [x] Payment layer with a Safepay adapter and a signed webhook, plus the one-time 10% card reward
- [x] Pastel design system, header/footer, floating WhatsApp button
- [x] Home, Shop (search, filters, sort), Product page
- [x] Uploaded Play Town logo, matching colors, and real WhatsApp/email/shop address
- [x] Added the requested 12 toy categories to the home page and shop filter
- [x] Add DIY Bead Box with the supplied photos, description and sale price to DIY Toys and Makeup & Beauty Sets
- [x] Add Playhouse Tent with three photos and point-wise description to Play & Tent House
- [x] Add Dancing Cactus with three photos and point-wise description to Musical Toys
- [x] Remove empty space in product cards and fix the mobile scroll hero layout
- [x] Add Pop-Up House Tent (bus play tent) with photos, description and sale price to Play & Tent House
- [x] Add Spider-Man Play House (play tent & ball pit) with three photos and point-wise description to Play & Tent House
- [x] Add Instagram and TikTok links to the footer "Follow Us" section
- [x] Add Instagram and TikTok links to the header and the mobile menu

Open:
- [x] Correct the display and zoom of existing product photos without making replacement images
- [x] Fix typecheck errors (placeholder pages added for cart, checkout, track, wishlist, account, auth, admin)
- [x] Pages: cart, checkout (3 steps), payment return, order confirmation, order tracking, sign in/sign up
- [ ] Pages: wishlist, account
- [x] Admin: dashboard, orders list, order detail, shipping labels
- [ ] Admin: products (with image upload), coupons, delivery and COD settings
- [ ] Full end-to-end test on desktop and mobile
- [ ] Waiting on the user: Safepay keys

## Current SEO fixes
- [x] Correct store heading, gallery photo descriptions and duplicate privacy description.
- [x] Add factual Product structured data and Educational Toys page linked from home.
- [ ] Sitemap-only request: blocked by required per-route markers in protected files; no central sitemap configuration exists. Do not edit protected routes.
- [x] Preview verification: store heading/category link, educational page, one privacy description, product markup and gallery alt text on two products, and Google tag. Build OK.
- [ ] Complete Google verification: linked account has required scopes, but Google returns no properties. Current account's tag for https://playtown.lovable.app/ prepared while preserving the previous tag; blocked until live publication (repository rules forbid agent publishing).
- [ ] Submit sitemap if available: https://playtown.lovable.app/sitemap.xml returns 404; protected-file restriction remains in force.

## Homepage Slider Management
- [x] Apply owner-approved §3.1 exception and private-image delivery restrictions.
- [ ] Create the dedicated slides table, minimum access policies, and three existing slides.
- [ ] Add admin slide editing, uploads, preview, ordering, enable/disable, add and delete.
- [ ] Connect the existing scroll hero and restrict banner image delivery.
- [ ] Verify, review and commit the feature; open an owner-review PR if a GitHub connection is available.
