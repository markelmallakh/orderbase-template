# OrderBase Storefront — generic template

A brand-free e-commerce storefront distilled from the OrderBase builds
(Exception, Sale Sucre, Percaal). Plain **HTML + CSS + vanilla JS**: no build
step, no framework, no Tailwind CDN. Every image is a theme-tinted placeholder
and every colour is a token, so one click re-skins the whole site.

```bash
node serve.js          # → http://127.0.0.1:8899  (any static server works)
```

Start at `index.html`, or open `pages.html` for a map of every page.

## What's included (31 pages)

| Area | Pages |
|---|---|
| Shopping cycle | `index` · `shop` (filters, sort, `?cat=`) · `product` (`?id=`) · `cart` + cart drawer · `checkout` · `payment` (card) · `thank-you` |
| My account | `my-account` (dashboard) · `-orders` · `-order` (`?id=`, live tracking) · `-addresses` · `-favorites` · `-wallet` · `-points` · `-vouchers` · `-profile` |
| Auth | `login` · `register` (+ OTP) · `forgot-password` (+ OTP) · `reset-password` |
| Content | `about` · `branches` · `blog` · `blog-post` · `contact` · `faqs` · `terms` · `privacy` · `returns` · `404` · `pages` |

## The theme customizer (the feature you sell)

The floating **Customize** button opens a panel with:

- **Brand** and **accent** colour pickers (hex input too); every tint, hover and surface is derived from these two
- **Light / Dark** mode

### Layout styles (for client demos)

The same panel has a **Layout styles** section. Each area switches live, and “View” jumps to the page where it shows:

| Area | Styles |
|---|---|
| Navigation | Classic (with dropdown tabs) · All-products mega menu with sub-categories (Abu Auf) · Inline categories + quick-links menu (Sale Sucre) · Centered logo |
| Hero banner | Full width · Center + peek · 3D product · Banner + 2 side · Full + 2 below (Percaal) |
| Home categories | Circles · Card grid · Compact slider · Tiles |
| Product card | Classic · Boxed button · Hover bar · Minimal |
| Shop filters | Sidebar · Top bar dropdowns · Drawer · Quick chips |
| Nutrition facts | Classic label · Macro cards · Daily-value bars · Per 100 g table |
| About page | Story · Alternating · Timeline · Magazine |
| Flash sale | Toggle: countdown in the top bar and on product pages |
| Header over hero | Toggle (under Hero banner): transparent header on the Full width / Full + 2 below banner, white once you scroll |

Each choice is stored with the theme and set on `<html>` as `data-ly-<area>` before first paint; CSS shows the matching variant. **To ship one layout:** set the values in `DEFAULT` in `assets/theme.js`, then delete the unused variants' markup/CSS if you want a lean build.

The choice is saved per visitor in `localStorage` (`ob-theme`) and applied by
`assets/theme.js` before first paint, so there's no flash.
Text colour on brand buttons is picked automatically for contrast.

**To ship one fixed brand:** set `DEFAULT` in `assets/theme.js` (or edit the
TOKENS block of `styles.css`) and remove the
`initThemePanel()` call in `app.js`.

## Design system

- **Type:** Fraunces (headings, optical sizes) + Figtree (UI and body). Prices and numbers use Figtree, tabular.
- **Colour:** warm neutrals; the default is *Ink & Amber* (`#1C1917` / `#B45309`).
- **Contrast engine** (`theme.js → scheme()`): every time a colour or the mode changes it computes WCAG 2.x ratios and sets `--on-brand` / `--on-accent` (light or dark text, whichever reads better), `--brand-text` / `--accent-text` (the colour nudged just enough to reach 4.5:1 for links, prices and badges), `--accent-on-ink` (the dark top bar) and `--brand-hover`. In dark mode a brand that would vanish into the page is lifted to 3:1. Use `--brand-text` / `--accent-text` whenever the colour is text; `--brand` / `--accent` stay for fills. Customize shows the live ratios with AA/AAA grades.
- **Cart:** a filled brand button with a hot-red count (`--hot`, 4.8:1 with white). On desktop a floating cart with the count and subtotal docks under the sticky category row once the header scrolls away.
- **Spacing:** one 4-based scale (`--s-1` … `--s-9`) and a fluid page rhythm: `--gutter`, `--gap`, `--section-y`, `--section-y-tight`, `--head-gap`. Use these instead of raw pixel values.
- **Icons:** the OrderBase line kit in `app.js` (`ICONS`): 24 px grid, 1.5 px rounded stroke, and one tinted shape per icon (`class="t"`) drawn at low opacity in the current colour. Use `<span data-i="name">` or `icon("name")`.
- **Motion:** the hero enters once on load; every section rises in once as it scrolls into view (`.rv`); placeholders shimmer until they're in view, then settle. Hover: cards lift 2 px, photos zoom 1.03, buttons press. Everything rests under reduced motion and nothing is hidden without JavaScript.
- **Real photos, lazy-loaded:** `<div data-ph="Label" data-ar="4 / 3" data-src="photo.jpg" data-alt="…"></div>` becomes a placeholder holding a `loading="lazy"` image that fades in once it loads.

## Files

```
assets/theme.js    presets + token application (loaded in <head>)
assets/styles.css  TOKENS block on top; every rule below uses tokens only
assets/app.js      CONFIG + DATA → STORE → UI helpers → SHELL → PAGES
serve.js           zero-dependency static server
```

Header, footer, cart drawer, search, location picker and toasts are injected by
`app.js` into `#site-header` / `#site-footer`, so the shell is written once.
Each page runs its init function from `<body data-page="…">`. Account pages
add `data-account="…"`, which builds the sidebar and mobile tabs.

## Customising the store

Everything store-specific lives at the top of `assets/app.js`:

- `CONFIG`: brand name, `logo` / `logoDark` (image paths that replace the text logo), currency, delivery fee, free-delivery threshold, phone, announcement bar
- `PROMO_CODES`: `WELCOME10` (10%), `SAVE50` (50 off), `VIP20` (20%). Keep these in sync with the announcement.
- `WALLET_VOUCHERS`: `GIFT100` / `GIFT250` / `GIFT500` top-ups on the wallet page
- `CATEGORIES` (each with `subs`, its sub-categories; `menu: true` gives it a dropdown tab in the classic navigation), `PRODUCTS`, `STORE_TREE` (pickup branches), `GEO` (City → Area → District), `GEO_POINTS` + `SERVICE_RADIUS_KM` (district centres used by "Use my current location", which snaps to the nearest area without any map API), `SLOTS`, `ORDERS`, `VOUCHERS`, `TIERS`
- `pointsPerCurrency`: the redeem rate (default 10 points = 1 EGP, redeemed in steps of 100 from the points page)

**Images:** each placeholder is a `.ph` box that owns the aspect ratio. Put an
`<img>` inside it (it's absolutely positioned with `object-fit: cover`), or
replace `ph()` calls in `cardHTML()` with real image URLs.

## Checkout (OrderBase blueprint)

One page (contact, gift, shipping, date and payment method) with a sticky summary. The button follows the payment method:

- **Cash on delivery / bank transfer** (or a total fully covered by the wallet): "Place order" finishes right there.
- **Credit / debit card**: "Continue to payment" saves the order as pending and opens `payment.html` (card form with a live card preview, "Pay EGP …"). Paying completes the order; nothing is charged or cleared until then, so "Back to checkout" leaves the cart as it was.

- Option rows (`data-optgroup` / `data-opt` / `data-opens` / `data-opt-meta`) for shipping type, date and payment
- **Pickup** opens the store picker (City → Area → branch; empty areas say so)
- **Schedule for later** opens a 7-day strip plus time slots (past and full slots are disabled)
- **Gift order**: recipient fields become required; pickup and COD are dimmed with the reason shown in red, and the selection auto-switches. Everything is restored when gifting is turned off.
- **Promo**: an invalid code shakes and suggests a valid one; a valid code shows confetti and a discount row
- **Order note** and **wallet toggle**
- `syncSummary()` is the **only** place totals are calculated:
  `afterPromo = max(0, sub + delivery − promo)`, `wallet = min(balance, afterPromo)`
- Every visible field is validated before the button does anything; pickup needs a store and "Schedule for later" needs a slot.
- `completeOrder()` is the one place an order is finalised (used by both pages): it deducts the wallet, adds points and stores the order for the thank-you page.

Demo-only spots to wire to a backend: form submits (`data-demo-form`), card
fields, promo validation, store and slot availability, auth/OTP.

## House rules

1. Every colour is a token. Never hard-code a hex below the TOKENS block.
2. Selected state = ink border, not the brand colour.
3. The brand colour means action. Success and error colours never re-theme.
4. Unavailable ≠ hidden: dim it and say why.
5. Sticky elements need `overflow: clip` on ancestors, never `hidden`.
