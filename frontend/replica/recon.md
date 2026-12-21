# Recon map: SPAR India (responsive web)

Scope: Clean-room, original grocery storefront covering the core loop: choose fulfilment, browse/search, product detail, cart, phone login, checkout, order history and returns. Responsive web first.
For: An original grocery brand/storefront (working name to be chosen; no SPAR or Landmark branding).
Date: 2026-10-23

> Evidence is from public pages, public sitemaps, app-store listings, help/policy pages and browser captures at human pace. No login, no private API calls, no JavaScript bundle reading, no bulk crawling. Product-listing, search, deal and PDP data were unavailable because the site's catalogue API fails with a CORS redirect; those areas are marked **inferred**, not observed.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | Marketing home | https://www.sparindia.com/ | Header, location gate, hero, four category rails, Brand Spotlight, footer, app badges |
| 2 | Category index | https://www.sparindia.com/categories | Full department/subcategory tree; many legacy ERP categories |
| 3 | Category listing | https://www.sparindia.com/categories/grocery/rice-rice-products | Breadcrumb, loading state, Sort modal; product grid never loaded (API error) |
| 4 | Search | https://www.sparindia.com/product-search?name=milk | Search field, 0 Products Found, recommendation rails, category sidebar |
| 5 | Deals | https://www.sparindia.com/deals | "No Products Found" state |
| 6 | Cart | https://www.sparindia.com/cart | Empty desktop/mobile cart; checkout redirects here when empty |
| 7 | Store locator | https://www.sparindia.com/store-locator | 25 stores, addresses, "View Direction" |
| 8 | Help / account menu | https://www.sparindia.com/my-account/get-help | Account menu, support channels, FAQ preview |
| 9 | FAQ | https://www.sparindia.com/faq | 7 groups, 17 Q&As; payment, delivery, returns, loyalty detail |
| 10 | About | https://www.sparindia.com/about-us | Positioning, mission, store/city counts |
| 11 | Terms | https://www.sparindia.com/terms | Checkout, coupons, slots, cancellation, refunds |
| 12 | Privacy | https://www.sparindia.com/privacy-policy | Data categories and consent |
| 13 | Returns | https://www.sparindia.com/return-policy | Online/store return rules and exclusions |
| 14 | Recipe Box | https://www.sparindia.com/millets%7D | Millet campaign page with tabs and nutrition content |
| 15 | Product sitemaps | https://mcprod.sparindia.com/media/sitemap/10004/sitemap.xml | 3 files, 64,607 product URLs; `/product/<slug>` pattern |
| 16 | App Store | https://apps.apple.com/in/app/spar-india-online-shopping-app/id1336384894 | Feature/pitch evidence: 20,000+ products, 9 cities, 25 stores, COD, loyalty |
| 17 | Google Play | https://play.google.com/store/apps/details?id=com.spar.india | Same positioning/features |
| 18 | Browser captures | `replica/screens/` | Desktop 1440px and mobile 390px screenshots; JSON DOM/text dumps in `replica/` |

## Core loop

Choose home delivery or store pickup and a store, then browse/search groceries, add items to a persistent cart, sign in by phone, choose address and slot, pay, and track/reorder the order.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home | `/` | Merchandising and entry into departments | Location row, logo, search, nav, hero carousel, four category rails (8 tiles + See all), Brand Spotlight, Recipe Box promo, app badges, footer | Desktop, mobile, geolocation off, pickup store selected |
| S02 | Category index | `/categories` | Exhaustive department browse | Department sections, subcategory links, View all | Default; long list with legacy and duplicate categories |
| S03 | Category listing (PLP) | `/categories/:department/:category` | Browse a category | Breadcrumb, count, Sort, filters (inferred), product grid | Loading ("Loading ... ... products"), no products, desktop/mobile |
| S04 | Search results | `/product-search?name=...` | Keyword search | Search input, category sidebar, result count, recommendation rails | Empty query, 0 Products Found, recommendation rails; results blocked by API |
| S05 | Deals | `/deals` | Promotional listing | Same listing shell | No Products Found |
| S06 | Product detail | `/product/:slug` | Inspect and add one product | Gallery, brand/name/pack, price/MRP/discount, veg marker, quantity, add-to-cart, delivery/pickup availability, description, related products | "No product found" for every tested URL; layout not observable |
| S07 | Cart | `/cart` | Review cart | Line items (inferred), quantity stepper, remove, summary, coupon, checkout CTA | Empty desktop/mobile ("Empty Cart", "Don't Let Your Cart Go Bare", Shop Now); mobile "0 items / Add More" |
| S08 | Checkout | `/checkout` | Complete purchase | Address, slot, payment, order review | Redirects to `/cart` when empty; full checkout not reached |
| S09 | Login modal | Header "Login" or home-delivery gate | Phone-first sign in | Phone input with +91, Continue, terms sentence | Default; OTP step inferred, not observed |
| S10 | Delivery-mode modal | Click "Current Location" | Choose fulfilment | Home Delivery / Store Pickup radio cards, Confirm | Default; Store Pickup selected |
| S11 | Store picker modal | Delivery mode -> Store Pickup -> Confirm | Choose pickup store | "Select Store", Search Stores, Nearby Stores list, address, View Direction | Full list, filtered list, selected store; header changes to "Pick Up <store>" |
| S12 | Store locator | `/store-locator` | Find physical stores | Store list, address, View Direction | 25 stores across 9 cities |
| S13 | Account dashboard | `/my-account/account-settings` | Account hub | Sidebar: Personal Details, My Orders, Addresses, Favourites, Landmark Rewards, Saved Recipes, SPAR Stores, Share App, FAQs, Get Help, Terms, Privacy, Logout | Logged-out shell + Personal Details form visible |
| S14 | Personal details | `/my-account/account-settings` | Edit profile | Full name, email, date of birth, gender; DOB/gender locked; Cancel/Update | Default form |
| S15 | Orders | `/my-account/orders` | Order history | Tabs/segments for live, past and cancelled (from menu copy); list | No Orders Found |
| S16 | Addresses | `/my-account/addresses` | Manage delivery addresses | Address cards, add/edit/default (inferred) | Error page while unauthenticated; form not observed |
| S17 | Favourites | `/my-account/favourites` | Saved products | Product list, move to cart (inferred) | Error page while unauthenticated |
| S18 | Rewards | `/my-account/rewards` | Loyalty points | Points balance, earn/spend info (inferred) | Error page while unauthenticated |
| S19 | Help & support | `/my-account/get-help` | Support hub | Chat with Us, Email Us, Call us, FAQ preview, account menu | Default |
| S20 | FAQ | `/faq` | Self-service answers | 7 accordion groups, 17 questions | Collapsed and expanded |
| S21 | About | `/about-us` | Brand/positioning | Rich text, mission | Default |
| S22 | Terms | `/terms` | Legal | Long rich text | Default |
| S23 | Privacy | `/privacy-policy` | Legal | Long rich text | Default |
| S24 | Returns | `/return-policy` | Return/refund policy | Long rich text | Default |
| S25 | Recipe Box | `/millets%7D` | Content/merchandising | Millet tabs (Sorghum, Pearl, Proso, Little, Kodo, Barnyard, Foxtail, Finger, Mixed), nutrition blocks, shop link | Default |
| S26 | Order detail / tracking | `/my-account/orders/:id` (inferred) | Track and inspect an order | Status timeline, items, totals, invoice, cancel/return actions | Not observed |
| S27 | Address form | Modal or `/my-account/addresses` (inferred) | Add/edit address | Recipient, phone, line 1/2, city, state, pincode, label, default | Not observed |
| S28 | Order confirmation | After payment (inferred) | Confirm success and next steps | Order number, ETA/slot, summary, track CTA | Not observed |
| S29 | Error page | Invalid/unavailable route | Recover gracefully | "This page is currently unavailable", Back to Home | Seen on guarded account routes |

Screen count: **29** (26 observed, 3 inferred).

## Flows

```
F01 Guest chooses fulfilment and store
    S01 -> S10 delivery mode -> S11 store picker -> S01 with store context
    happy path clicks: 5 (location, mode, confirm, store)
    edge: geolocation blocked; store search returns nothing; modal dismissed; store later closed

F02 Home delivery is gated by login
    S01 -> S10 -> Home Delivery -> Confirm -> S09 login
    happy path clicks: 4
    edge: user cancels login and keeps browsing; no serviceable address

F03 Phone login and OTP
    S09 phone (+91) -> Continue -> OTP -> account/session
    happy path clicks: 3+ (phone, continue, verify)
    edge: invalid phone, OTP expired, resend throttled, terms not accepted; OTP screen not observed

F04 Browse category to product
    S01 category rail/See all -> S03 PLP -> sort/filter -> S06 PDP -> add to cart
    happy path clicks: 3-5
    edge: empty category, API failure, product unavailable at chosen store, out of stock

F05 Search to product
    S01 header search -> S04 results -> filter/sort -> S06 PDP -> add
    happy path clicks: 3-4
    edge: no results, typo, empty query, suggestion click, results limited by store

F06 Cart management
    S06 add -> S07 cart -> change quantity/remove -> checkout
    happy path clicks: 3-6
    edge: empty cart, stock changed, max quantity, coupon invalid, price changed, store switched

F07 Checkout
    S07 Proceed -> S08 -> address -> delivery date/slot -> payment -> review -> place order -> S28
    happy path clicks: 6-8
    edge: no address, unserviceable pincode, slot full, COD limit, payment failure, session expiry, duplicate submit

F08 Account and order history
    S01 Login -> S09 -> S13 account -> S15 orders -> S26 detail
    happy path clicks: 3-5
    edge: no orders, live/past/cancelled tabs, logged-out redirect, expired session

F09 Cancel or return
    S15/S26 -> cancel or return request -> refund/return instructions
    happy path clicks: 3-6
    edge: cancellation window passed, non-returnable category, partial return, refund tender rules

F10 Store locator
    S01 or S13 -> S12 -> View Direction
    happy path clicks: 2
    edge: no stores in city, geolocation denied, map/directions unavailable

F11 Support and FAQ
    S01 footer/account -> S19 -> S20 or chat/email/call
    happy path clicks: 2-3
    edge: outside support hours, order-specific help, chat unavailable

F12 Recipe content
    S01 nav/recipe promo -> S25 -> millet tab -> shop link
    happy path clicks: 2-3
    edge: missing content, outbound shop link

F13 Deals browse
    S01 Deals -> S05 -> product (inferred)
    happy path clicks: 2
    edge: no active deals, expired campaign
```

Flow count: **13**. Most flows are not fully traversable on the reference site because catalogue/PDP data and authenticated checkout are unavailable.

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Desktop header | white sticky, 64px inner / 80px shell | default, scrolled shadow, store selected, logged in | All desktop screens |
| Mobile header | compact, fixed | default, search mode | All mobile screens |
| Bottom navigation | 4 items: Home, Category, Recipes, Cart | active, badge | All mobile screens |
| Location button | geolocation on/off, pickup store set | default, denied, selected | Header |
| Search box | header, search page | empty, focused, query, loading, no results | Header, S04 |
| Category mega-menu | department columns | closed, open | Header |
| Hero carousel | image slide, dots/arrows | auto-play, paused, mobile crop | S01 |
| Section header | title + See all | default | S01 |
| Category tile | circular image + label | default, hover/focus | S01, S02 |
| Category rail | 8 tiles, horizontal on mobile | default | S01 |
| Brand rail | logo cards | default | S01 |
| Recipe promo | image + CTA | default | S01 |
| App-store badges | iOS, Android | default | Footer |
| Footer | 3 link groups + about + social + legal | default, mobile accordion (inferred) | All |
| Breadcrumb | Home / Department / Category | default, truncated mobile | S03, S06 |
| Product card | grid, rail | default, hover, out of stock, offer, add/stepper | S03-S05, rails |
| Price block | price, MRP, discount | default, offer, unavailable | Cards, S06, S07 |
| Quantity stepper | - / value / + | default, min, max, loading | Cards, S06, S07 |
| Add-to-cart button | primary green, compact card | default, adding, added, disabled | Cards, S06 |
| Filter panel | desktop sidebar, mobile sheet (inferred) | closed, open, applied, clear | S03-S05 |
| Sort sheet | bottom sheet/modal | closed, option selected | S03 |
| Modal | centered desktop, bottom sheet mobile | open, closing, scroll lock | S09-S11 |
| Radio card | delivery mode | unselected, selected | S10 |
| Store list item | name, address, directions | default, selected, filtered | S11, S12 |
| Cart line item | image, name, pack, price, stepper, remove | default, updating, unavailable | S07 |
| Order summary | subtotal, discount, delivery, handling, total | default, coupon applied | S07, S08 |
| Empty state | icon/illustration, heading, body, CTA | cart, orders, search, deals | S04, S05, S07, S15 |
| Loading state | skeleton/spinner, product-count skeleton | initial, pagination | S03-S06 |
| Error state | message, retry/back CTA | API failure, route unavailable | S03, S16-S18, S29 |
| Accordion | FAQ group | collapsed, expanded | S19, S20 |
| Account menu | sidebar desktop, list mobile | default, active, logged out | S13-S20 |
| Form field | text, email, date, select, radio, phone | default, focus, error, disabled, helper | S09, S14, S27 |
| OTP input | 4-6 digits, resend | default, error, expired (inferred) | S09 |
| Address form | add/edit, default toggle | default, validation errors | S27 |
| Slot picker | date chips, time slots | available, selected, full | S08 |
| Payment method | radio/accordion | selected, unavailable, COD limit | S08 |
| Status badge | live, delivered, cancelled, returned | color variants | S15, S26 |
| Order timeline | placed, packed, out for delivery, delivered | current step, cancelled | S26 |
| Toast | success, error | auto-dismiss | Cart, forms (inferred) |

## Inferred data model

```
User            id, phone, email, full_name, dob, gender, terms_accepted_at, created_at
                evidence: S09, S13, S14; confidence: high
OtpChallenge    id, phone, code_hash, expires_at, attempts, consumed_at
                evidence: S09; confidence: high (screen not observed)
Session         id, user_id, token_hash, expires_at, device
                evidence: account persistence; confidence: high
Address         id, user_id, label, recipient, phone, line1, line2, city, state, pincode,
                lat, lng, is_default
                evidence: S13 menu, FAQ address help; confidence: high
Store           id, name, address, city, state, pincode, lat, lng, opening_hours,
                pickup_enabled, delivery_enabled
                evidence: S11, S12; confidence: high
FulfilmentCtx   mode (delivery|pickup), store_id, address_id, geolocation, serviceable
                evidence: header, S10, S11; confidence: high
Category        id, parent_id, name, slug, image_url, sort_order, is_active
                evidence: S02, S03; confidence: high
Brand           id, name, slug, logo_url, is_active
                evidence: Brand Spotlight, brand routes; confidence: high
Product         id, sku, name, slug, brand_id, category_id, pack_size, unit, description,
                image_urls, mrp, price, tax_rate, veg_marker, status
                evidence: sitemap slugs, cards/rails; confidence: high for fields, contents unobserved
ProductVariant  id, product_id, pack_size, price, sku, barcode
                evidence: pack-size slugs; confidence: guess (may be separate SKUs)
StoreInventory  store_id, product_id, stock_qty, price_override, availability
                evidence: store-scoped browsing, empty catalogue states; confidence: high
Cart            id, user_id/guest_id, store_id, mode, coupon_id, subtotal, discount,
                delivery_fee, handling_fee, total, updated_at
                evidence: S07, S08; confidence: high
CartItem        id, cart_id, product_id, qty, unit_price, line_total, substitution_allowed
                evidence: S07; confidence: high
Coupon          code, type, value, min_order, max_discount, starts_at, ends_at, store_scope
                evidence: terms, checkout copy; confidence: medium
DeliverySlot    id, store_id, date, start_time, end_time, capacity, booked, fee, status
                evidence: FAQ/terms, S08; confidence: high
Order           id, user_id, mode, store_id, address_id, slot_id, status, subtotal, discount,
                delivery_fee, handling_fee, tax, total, payment_status, placed_at
                evidence: S15, FAQ, terms; confidence: high
OrderItem       id, order_id, product_id, name_snapshot, pack_size, qty, unit_price,
                discount, line_total, item_status
                evidence: S15/S26; confidence: high
Payment         id, order_id, method (cod|card|upi|netbanking|wallet|gift_card|points),
                provider, amount, status, transaction_ref, refunded_amount
                evidence: FAQ payment modes, terms; confidence: high
ReturnRequest   id, order_id, order_item_ids, reason, condition, resolution, status, created_at
                evidence: S24, FAQ; confidence: high
WishlistItem    id, user_id, product_id, created_at
                evidence: S13 Favourites; confidence: high
LoyaltyAccount  id, user_id, points_balance, tier, updated_at
                evidence: S13 Rewards, FAQ; confidence: medium
Recipe          id, title, slug, image_url, ingredients, steps, tags, product_links
                evidence: S25; confidence: guess (page is campaign content, not a recipe list)
ContentPage     slug, title, body, seo_title, seo_description, updated_at
                evidence: S21-S24; confidence: high
Faq             id, category, question, answer, sort_order, is_active
                evidence: S20; confidence: high
Banner          id, placement, image_url, alt, link_url, sort_order, starts_at, ends_at, active
                evidence: S01 hero/rails; confidence: high
SupportTicket   id, user_id, order_id, topic, message, channel, status, created_at
                evidence: S19; confidence: medium
```

Relationships: User 1-n Address, Order, WishlistItem, ReturnRequest; Store 1-n StoreInventory, DeliverySlot; Category 1-n Category, Product; Brand 1-n Product; Product 1-n StoreInventory, CartItem, OrderItem; Cart 1-n CartItem; Order 1-n OrderItem, Payment, ReturnRequest; User 1-1 LoyaltyAccount.

Entity count: **26** (24 high/medium confidence, 2 guesses).

## Feature matrix

See `features.csv`. Must: 49, should: 31, could: 15, skip: 10.

The matrix separates observed behaviour from inferred behaviour. `original` is `yes` only when the screen/state was actually seen, `inferred` when the flow logically requires it but could not be observed, and `skip` when the feature depends on assets, partners, operations or data the original owns.

## Design system (reference, not for copying)

- **Palette:** brand green `#007A33`, alert/accent red `#E50005`, ink `#000F08`, body gray `#595959`, muted gray `#6E7672`, surface `#F5F5F5`, pale blue `#E7F2F9`, white. Use a distinct palette and original brand marks in the clone.
- **Type:** Manrope (open-source) with 400/600/700/800 weights; body 16/24; UI labels 12-15; section titles 20/28; heavy use of bold small labels.
- **Layout:** desktop content width 1280 inside a 1440 viewport (max 1920 shell), 80px side gutters; sticky 80px header with 64px inner bar; category grid 8 columns (16% width, 120px circular images); mobile 4 columns, 16px gutters, 56px fixed bottom nav.
- **Shape:** radii 5/6/8/12/20px; header shadow `0 2px 3px rgba(0,0,0,.08)`; light borders; dense, utilitarian spacing rather than luxury whitespace.
- **Density:** homepage ~3,700px tall at 1440px; long category lists; many small labels; imagery carries merchandising while text stays compact.
- **Motion:** not formally measured; carousel auto-play and hover transitions observed. Keep clone motion subtle and respect reduced-motion.
- **Responsive:** desktop mega-menu/sidebar; mobile bottom nav, stacked account menu, bottom-sheet modals, horizontal tiles. Same content set, not a cut-down app.

## Content and catalogue evidence

- 64,607 product URLs in the public sitemap; app listing claims 20,000+ products.
- Catalogue spans groceries, fresh produce, meat/fish, dairy, frozen, bakery, household, personal care, baby, pet, toys, stationery, luggage, small appliances and general merchandise.
- 25 stores across 9 cities (Bengaluru, Chennai, Coimbatore, Delhi, Ghaziabad, Gurugram, Hyderabad, Mangalore, Shimoga, Thanjavur, Udupi, Noida in the observed list).
- Fulfilment: home delivery and store pickup; delivery slots; click-and-collect; serviceability by locality; pickup store shown in header.
- Payments referenced: COD/card on delivery, credit/debit cards, net banking, UPI, wallets, gift card, reward points, food coupons.
- Fees/rules referenced: handling fee, rain fee, maximum cart value, coupon rules, cancellation up to 4 hours before slot, refunds to original tender/store wallet.
- Loyalty: Landmark Rewards points can be earned/spent; membership is lifetime; mobile number is the identifier.
- Returns: online quality/freshness return at delivery; store exchange within 14 days with invoice; category exclusions; refund timelines.
- Support: chat, email, phone (11am-8pm), FAQ, feedback form.
- Content: About, Terms, Privacy, Returns, FAQ, Recipe Box/millet campaign.
- The site shows legacy taxonomy artifacts (`NULL`, `Offline`, `PF-Culinary`, duplicate departments) and typos. Do not reproduce these; curate a clean taxonomy.

## What is observed vs inferred

Observed: shell/navigation, location and fulfilment gate, store picker/search, store locator, homepage merchandising, category tree, PLP loading/sort/empty, search empty/no-results/recommendations, deals empty, cart empty, login phone modal, account menu, personal details form, orders empty, guarded account errors, help, FAQ, policies, about, recipe page, app badges, error page.

Inferred (not observed): PDP content and add-to-cart, product cards, filters that return results, filled cart, OTP entry, checkout steps, order confirmation, order detail/tracking, address form, payment selection, coupons, returns request, rewards balance, favourites interactions, notification behaviour.

Blocked by the reference site: catalogue/search/deals/PDP data (CORS redirect on `https://sparindia.com/api/search.json`), authenticated checkout, order data. No attempt was made to bypass these.

## Out of scope (cannot or should not be cloned)

- SPAR/Landmark names, logos, wordmarks, trade dress, proprietary photography, product images, editorial copy and policies.
- The real 64k-product catalogue, live prices, offers, stock, store inventory, POS integration and 25-store network.
- Landmark Rewards partner network and real loyalty balances.
- Production payment gateway credentials, UPI/wallet integrations, SMS/OTP provider and delivery fleet/logistics tracking.
- Real customer accounts, order history, reviews and support conversations.
- The iOS/Android apps, app-store listings and downloaded binaries.
- Operational/regulatory requirements (FSSAI/food retail licences, delivery operations, customer-support staffing). Software can support these but cannot supply them.
- Real-time slot capacity across stores, courier tracking and last-mile routing.

## Size

Screens **29**, flows **13**, entities **26**. Hard parts: catalogue/search relevance at grocery scale, store-scoped stock and slot capacity, checkout/payment/order state machine with refunds, phone OTP and guest-cart merge, and keeping a dense responsive UI fast and accessible. Size: **L** for a credible MVP with mock catalogue/payments/OTP; **XL** for operational parity with real inventory, delivery and payments.

## Build direction for the original

1. Original brand, palette, wordmark, icon set and copy; keep only the functional patterns (location context, fulfilment modes, rails, dense category grid, phone auth, slot checkout).
2. Responsive web first: home, category index/PLP, search, PDP, cart, auth, checkout, orders, account, help/FAQ/policies.
3. Seed a clean, smaller catalogue (e.g. 120-200 SKUs across 8-10 departments) with original names, descriptions and generated/local images. Do not reuse SPAR product assets.
4. Model store-scoped availability and delivery/pickup slots from day one; even a mock store picker should affect prices/availability.
5. Simulate phone OTP and payments explicitly in the UI (dev code shown, no real SMS or charge), with clear "demo" labelling.
6. Persist cart, session, addresses and orders locally for the demo, behind a repository layer that can later be swapped for a real API/database.
7. Build the state matrix as first-class screens: loading, empty, error, unserviceable, out-of-stock, slot-full, payment-failed, cancelled, returned.
8. Accessibility and performance budgets: keyboard/focus traps in modals, labelled inputs, contrast, reduced motion, image sizing, no layout shift.
9. Write original policy/FAQ copy; do not reproduce the reference text.
10. Add a small admin/seed workflow only if needed to manage the demo catalogue and orders; real operations are out of scope.
