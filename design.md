# RentEase – Design Brief (`design.md`)

## 1. Visual Direction & Palette — *Chocolate Truffle*
Warm, tactile, high-trust interior lifestyle aesthetic (warm cream surfaces paired with rich espresso typography and burnt caramel CTAs).

| Role | Name | Hex | Usage & WCAG Contrast Pairing |
|---|---|---|---|
| **Primary Brand / Accent** | Burnt Caramel | `#C05800` | Active tenure pills, highlight borders, icons, badges (`#38240D` text on light tints; `#FFFFFF` on `#C05800` for bold/large CTAs) |
| **Primary Dark / Hover** | Deep Cocoa | `#713600` | Primary button base/hover (`#FFFFFF` text passes AAA 8.5:1), secondary headers, active nav links |
| **Warm Surface** | Vanilla Cream | `#FDFBD4` | Hero banner tint, sticky pricing summary card, promo strips, hover card surface |
| **Text Primary / Ink** | Dark Espresso | `#38240D` | Headings, body copy, prices, dark footer background (`#FDFBD4` text on `#38240D`) |
| **Canvas** | Crisp White | `#FFFFFF` | Main page background, product cards, modals |
| **Muted / Border** | Warm Slate / Taupe | `#78685A` / `#E7DFC6` | Secondary labels (`#78685A`), subtle card dividers (`#E7DFC6`) |
| **Semantic States** | Success / Warn / Error | `#15803D` / `#D97706` / `#B91C1C` | `KYC Approved` & `Free Delivery` (`#15803D`), `Pending` (`#D97706`), `Rejected` (`#B91C1C`) |

---

## 2. Typography
- **Font:** `Plus Jakarta Sans` (Google Fonts, fallback `system-ui, sans-serif`).
- **Scale:**
  - Hero Headline: `2.25rem`–`3rem`, `font-bold`, `-0.02em` tracking, `#38240D`
  - Section Title: `1.5rem`, `font-semibold`, `#38240D`
  - Product Title: `1.05rem`, `font-semibold`, `#38240D`
  - Price / Deposit: `1.25rem`–`1.5rem`, `font-bold`, `tabular-nums`, `#713600`
  - Body / Helper: `0.875rem`–`1rem`, `#38240D` / `#78685A`

---

## 3. Layout, Spacing & Accessibility
- **Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Grid:**
  - Catalog: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`
  - Product Detail: `lg:grid-cols-12` (7 cols gallery, 5 cols sticky tenure & deposit box on `#FDFBD4`)
- **Radius & Elevation:** `rounded-xl` (`12px`) cards/modals, `rounded-lg` (`8px`) buttons/inputs, subtle warm border `1px solid #E7DFC6`.
- **A11y:** Visible focus ring (`focus-visible:ring-2 focus-visible:ring-[#C05800] focus-visible:ring-offset-2`), `min-h-[44px]` touch targets on mobile, semantic `<button>`/`<label>` elements.

---

## 4. Core UI Components
1. **Navbar:** `#FFFFFF` sticky header with `#E7DFC6` bottom border, `#38240D` logo, City Selector pill (`#FDFBD4` bg, `#713600` text), Search input, Cart badge (`#C05800`), Auth menu.
2. **Product Card:** `#FFFFFF` card, 4:3 image on `#FDFBD4`/50 backdrop, delivery SLA pill (`#38240D` text on `#FDFBD4`), title, starting rent (`From ₹649/mo` in `#713600`), and `#713600` → `#C05800` CTA.
3. **Tenure Selector:** Segmented buttons (`3 mo`, `6 mo`, `12 mo`, `24 mo`) — active state uses `#713600` fill with `#FFFFFF` text (or `#FDFBD4` fill with `#C05800` border), dynamically updating Monthly Rent and Refundable Deposit.
4. **Status Badges:** Compact pills for Order, KYC, and Maintenance Ticket states.
