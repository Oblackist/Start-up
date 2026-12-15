---
name: "Career Arena — Interview Arena"
description: "Premium minimalist SaaS design system for Career Arena and Interview Arena, pairing deep forest green (#2F5D50) and warm gold (#CFAA5B) on crisp white and light gray surfaces."
---

## Overview

Career Arena (and its flagship **Interview Arena** workspace) is an AI-powered career development platform built for ambitious professionals and graduates in Azerbaijan. The interface communicates quiet authority, clarity, and momentum: a calm editorial workspace where users track their readiness, sharpen their CV, practice speaking and video interviews, and follow a structured career roadmap without visual noise.

The visual direction is **Premium Minimalism** with **Corporate / Modern** precision: generous whitespace, crisp white cards resting on a soft light-gray canvas, refined typographic hierarchy, subtle 1px borders paired with whisper-soft ambient elevation, and disciplined use of deep forest green and warm gold.

## Colors

The palette anchors on **Forest Green** (`#2F5D50`) for primary actions, active navigation, and progress indicators, paired with **Gold Accent** (`#CFAA5B`) used sparingly for achievement highlights, readiness milestones, and premium badges. Surfaces stay bright and airy with pure white cards over a neutral light-gray page ground.

- **Forest Green (`#2F5D50`):** Primary brand color for CTAs, active sidebar state, and core progress meters.
- **Gold Accent (`#CFAA5B`):** Secondary brand accent for milestone badges, AI insights, and subtle highlights.
- **Surfaces & Neutrals:** Pure white (`#FFFFFF`) elevated cards over `#F7F8F7` light-gray canvas with `#161D1B` deep charcoal-green ink for high-legibility reading.

```yaml
colors:
  primary: "#2F5D50"
  on-primary: "#FFFFFF"
  forest-green: "#2F5D50"
  on-forest-green: "#FFFFFF"
  forest-green-hover: "#204F42"
  gold-accent: "#CFAA5B"
  on-gold-accent: "#261A00"
  gold-text: "#775A11"
  gold-container: "#FFEFD4"
  on-gold-container: "#261A00"
  primary-tint: "#ECF2EE"
  primary-container: "#BCEDDC"
  on-primary-container: "#002019"
  surface: "#FFFFFF"
  on-surface: "#161D1B"
  surface-page: "#F7F8F7"
  surface-subtle: "#ECF2EE"
  surface-muted: "#DDE4E0"
  on-surface-muted: "#414846"
  outline: "#727876"
  outline-subtle: "#DDE4E0"
  success: "#204F42"
  on-success: "#FFFFFF"
  success-container: "#CAFBEA"
  on-success-container: "#002019"
  warning: "#775A11"
  on-warning: "#FFFFFF"
  warning-container: "#FFEFD4"
  on-warning-container: "#261A00"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD5"
  on-error-container: "#410002"
```

## Typography

A clean, geometric-meets-humanist pairing with full Azerbaijani Latin Extended glyph support (`ə`, `ğ`, `ı`, `ö`, `ş`, `ü`, `ç`). **Red Hat Display** brings structured confidence to headings and greeting titles, while **Radio Canada Big** keeps dense dashboard metrics, labels, and Azerbaijani body copy crisp and effortless to scan. **Source Code Pro** is reserved for numerical badges or technical tags where needed.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a `1440px` desktop workspace with a persistent `264px` left navigation rail, a `72px` top utility bar, and a fluid 12-column content grid inside the main stage. On tablet and mobile breakpoints (`< 1024px`), the sidebar collapses into a slide-over drawer triggered from the top bar, and multi-column card grids stack cleanly to 2 or 1 columns. A strict `4px`/`8px` spatial scale ensures consistent rhythm across cards, headers, and gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on tonal contrast and subtle framing rather than heavy drop shadows:
- **Canvas (`#F7F8F7`)** sits behind all content.
- **Primary Cards (`#FFFFFF`)** use a crisp `1px` `outline-subtle` (`#DDE4E0`) border paired with a whisper-soft shadow (`0 1px 2px rgba(22, 29, 27, 0.04), 0 6px 20px -4px rgba(22, 29, 27, 0.03)`).
- **Nested Elements** inside cards use `surface-page` or `surface-subtle` (`#ECF2EE`) fills without extra borders or shadows, keeping nesting shallow and scannable.
- No backdrop blur or glassmorphism.

## Shapes

Refined, approachable geometry with consistent corner radii across cards, inputs, and buttons. When nesting a pill or inner block inside a padded card, step the inner radius down so corners remain concentric.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Hover and focus transitions respond within `120ms` on buttons and sidebar items, while progress bars and drawer transitions ease smoothly over `240ms`. Nothing loops or pulses decoratively.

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

- **Language:** 100% Azerbaijani across all visible UI labels, headings, navigation, metrics, and microcopy.
- **Tone:** Encouraging, clear, and executive — respectful of the user's career goals without hype or buzzwords.
- **Capitalisation:** Sentence case across headings, navigation links, buttons, and badges.
- **Action Labels:** Clear verb phrases in Azerbaijani (e.g., *“İnkişafa davam et”*, *“Məşqə başla”*, *“CV-ni yenilə”*).
- **Numbers & Metrics:** Always use `tabular-nums` for percentages, scores, counts, and durations.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
