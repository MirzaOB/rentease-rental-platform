# RentEase – Design Brief (`design.md`)

## 1. Visual Direction & Palette — *Burgundy & Warm Charcoal*
Editorial, modern interior lifestyle aesthetic pairing warm off-white surfaces with deep charcoal typography and muted burgundy accents.

| Role | Hex | Usage & WCAG Contrast Pairing |
|---|---|---|
| **Primary Dark / Ink** | `#322D29` | Headings, body copy, dark footer (`#EFE9E1` text on `#322D29`), primary CTA base |
| **Primary Brand Accent** | `#72383D` | Muted burgundy — CTA hover, active badges, icons, focus rings (`#FFFFFF` text passes AAA) |
| **Warm Surface** | `#EFE9E1` | Hero banner tint, sticky pricing summary card, promo strips, card backdrops |
| **Warm Taupe** | `#AC9C8D` | Subtle decorative accents and secondary highlights |
| **Borders / Greige** | `#D1C7BD` | Card borders, input outlines, dividers |
| **Cool Gray** | `#D9D9D9` | Subtle secondary dividers and disabled surfaces |
| **Canvas** | `#FFFFFF` | Main page background, product cards, modals |
| **Muted Text** | `#6E6359` | Secondary labels and helper text (WCAG AA compliant on white & `#EFE9E1`) |
| **Semantic States** | `#15803D` / `#D97706` / `#B91C1C` | `KYC Approved` (`#15803D`), `Pending` (`#D97706`), `Rejected` (`#B91C1C`) |

---

## 2. Typography
- **Font:** `Plus Jakarta Sans` (Google Fonts, fallback `system-ui, sans-serif`).
- **Scale:**
  - Hero Headline: `2.25rem`–`3rem`, `font-bold`, `-0.02em` tracking, `#322D29`
  - Section Title: `1.5rem`, `font-semibold`, `#322D29`
  - Product Title: `1.05rem`, `font-semibold`, `#322D29`
  - Price / Deposit: `1.25rem`–`1.5rem`, `font-bold`, `tabular-nums`, `#322D29` / `#72383D`
  - Body / Helper: `0.875rem`–`1rem`, `#322D29` / `#6E6359`

---

## 3. Layout, Spacing & Accessibility
- **Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Grid:**
  - Catalog: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`
  - Product Detail: `lg:grid-cols-12` (7 cols visual/specs, 5 cols sticky tenure & deposit box on `#EFE9E1`)
- **Radius & Elevation:** `rounded-xl` (`12px`) cards/modals, `rounded-lg` (`8px`) buttons/inputs, subtle warm border `1px solid #D1C7BD`.
- **A11y:** Visible focus ring (`focus-visible:ring-2 focus-visible:ring-[#72383D] focus-visible:ring-offset-2`), `min-h-[44px]` touch targets on mobile, semantic `<button>`/`<label>` elements.
