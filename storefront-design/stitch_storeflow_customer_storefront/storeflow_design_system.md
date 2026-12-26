---
name: "StoreFlow Storefront"
description: "Clean, contemporary enterprise e-commerce design system built on Slate neutrals, Indigo-600 primary actions, and crisp semantic stock/order status indicators."
---

## Overview

StoreFlow Storefront is the public-facing e-commerce experience for an enterprise-grade ERP and POS ecosystem. Designed for clarity, speed, and commercial trust, the interface pairs Apple Store minimalism with modern Shopify-grade product merchandising. Generous whitespace, crisp 1px slate hairlines, tabular pricing, and unmistakable stock and order status indicators guide shoppers from catalog discovery through checkout and post-purchase tracking in "Mis Pedidos".

## Colors

The palette anchors on **Indigo 600** (`#4F46E5`) for primary commerce actions and active states, grounded by **Slate 900** (`#0F172A`) for high-contrast typography and **Slate 50** (`#F8FAFC`) for airy light-mode backgrounds. Semantic status hues—**Emerald** (`#10B981`), **Amber** (`#F59E0B`), and **Rose** (`#EF4444`)—are reserved strictly for inventory availability, payment confirmation, and order status badges.

- **Primary (`#4F46E5`):** Primary CTAs ("Agregar al Carrito", "Proceder al Pago"), active navigation links, and focus rings.
- **Neutral Light (`#F8FAFC`) & Surfaces (`#FFFFFF`, `#F1F5F9`):** Clean canvas and tiered card/drawer surfaces.
- **Neutral Dark (`#0F172A`):** Primary headings, dark-mode ground, and high-contrast ink.
- **Status Tokens:** Emerald for in-stock/delivered/paid, Amber for low-stock/pending, Rose for out-of-stock/cancelled/errors.

```yaml
colors:
  brand-indigo: "#4F46E5"
  slate-dark: "#0F172A"
  slate-light: "#F8FAFC"
  status-emerald: "#10B981"
  status-amber: "#F59E0B"
  status-rose: "#EF4444"
  success: "#047857"
  on-success: "#FFFFFF"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFFBEB"
  on-warning-container: "#92400E"
  light:
    primary: "#4F46E5"
    on-primary: "#FFFFFF"
    primary-container: "#EEF2FF"
    on-primary-container: "#312E81"
    secondary: "#334155"
    on-secondary: "#FFFFFF"
    secondary-container: "#F1F5F9"
    on-secondary-container: "#0F172A"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#991B1B"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#F1F5F9"
    surface-container-high: "#E2E8F0"
    surface-container-highest: "#CBD5E1"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#E2E8F0"
    inverse-surface: "#0F172A"
    inverse-on-surface: "#F8FAFC"
  dark:
    primary: "#818CF8"
    on-primary: "#1E1B4B"
    primary-container: "#3730A3"
    on-primary-container: "#E0E7FF"
    secondary: "#94A3B8"
    on-secondary: "#0F172A"
    secondary-container: "#1E293B"
    on-secondary-container: "#E2E8F0"
    error: "#F87171"
    on-error: "#450A0A"
    error-container: "#7F1D1D"
    on-error-container: "#FEE2E2"
    background: "#0F172A"
    on-background: "#F8FAFC"
    surface: "#0F172A"
    surface-container-lowest: "#090E1A"
    surface-container-low: "#131C31"
    surface-container: "#1E293B"
    surface-container-high: "#283548"
    surface-container-highest: "#334155"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    outline: "#64748B"
    outline-variant: "#334155"
    inverse-surface: "#F8FAFC"
    inverse-on-surface: "#0F172A"
```

## Typography

StoreFlow pairs **Outfit** for geometric, modern display and section headings with **Inter** for ultra-legible UI controls, product descriptions, and tabular pricing. **Red Hat Mono** is used for SKUs, order numbers (`#SF-2026-1042`), promo codes, and test card digits. All numeric prices, quantities, and totals use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Outfit"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a centered 12-column grid (`max-w-7xl`, 1280px) with `24px` horizontal page padding and `24px` grid gutters. Mobile screens (`390px`) collapse to single-column or 2-column product grids with `16px` page margins and `12px`–`16px` gutters. Spacing follows a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  gutter-2xl: 32px
  section: 48px
  page-desktop: 24px
  page-mobile: 16px
```

## Elevation & Depth

Hierarchy is established through clean surface stepping (`surface` `#F8FAFC` → `surface-container-lowest` `#FFFFFF` for product cards and panels) paired with crisp `1px` `outline-variant` (`#E2E8F0`) hairline borders. Interactive overlays (slide-over cart drawer, Stripe/MercadoPago payment modal, and split-screen auth modal) use subtle ambient shadows and a dark scrim (`#0F172A` at 50% opacity) without heavy blur or neon glows.

## Shapes

StoreFlow uses a refined, approachable geometric radius scale: `8px` (`DEFAULT`) for buttons, inputs, and interactive controls; `12px` (`md`) for product cards and order summary containers; `16px` (`lg`) for modals, hero banners, and drawers; and `9999px` (`full`) for stock/status pills and avatar badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and responsive: hover states and button presses resolve in `120ms`, while slide-over cart drawers and payment modals enter smoothly over `240ms` using an ease-out deceleration curve. Only `transform`, `opacity`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, trustworthy, and commercial—clear product specs, transparent stock counts, and unambiguous checkout steps.
- **Capitalization:** Sentence case for headings and descriptions; clear action-verb CTAs (`Agregar al Carrito`, `Proceder al Pago`, `Confirm Payment`).
- **Numbers & Dates:** Currency formatted with `$` and two decimals (`$1,249.00`), tabular numerals everywhere, and ISO/readable dates (`Dec 20, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Drawer** → `@components/drawer.html` — `drawer-left`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
