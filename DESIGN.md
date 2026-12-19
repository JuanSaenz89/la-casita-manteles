---
name: LA CASITA — Cinta de Confección
description: Archival textile atelier and custom tablecloth estimator anchored by a continuous crimson silk confection ribbon.
colors:
  ribbon: "#4B5D3B"
  ribbon-deep: "#37462B"
  ribbon-tint: "#DCE3D3"
  error: "#A82026"
  ground: "#EAE3D4"
  surface: "#F7F3EA"
  surface-elevated: "#FDFBF7"
  ink: "#25211E"
  ink-muted: "#5A534A"
  rule: "#C9BFA9"
  rule-strong: "#9E927E"
  unwoven: "#8A8277"
  stamp: "#645B50"
  warn-bg: "#F6E9DC"
  warn-border: "#C47A42"
  warn-ink: "#6D320E"
typography:
  display:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "2.15rem"
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "1.32rem"
    fontWeight: 700
    lineHeight: 1.24
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Libre Baskerville, Georgia, serif"
    fontSize: "0.88rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0em"
  body:
    fontFamily: "Figtree, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.04em"
rounded:
  xs: "2px"
  sm: "4px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-ribbon:
    backgroundColor: "{colors.ribbon}"
    textColor: "{colors.surface-elevated}"
    padding: "12px 20px 12px 18px"
  button-ribbon-hover:
    backgroundColor: "{colors.ribbon-deep}"
    textColor: "{colors.surface-elevated}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "9px 16px"
  swatch-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "8px 8px 11px"
  input-field:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "10px 12px"
  category-tab:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "7px 12px"
  category-tab-active:
    backgroundColor: "{colors.ribbon}"
    textColor: "{colors.surface-elevated}"
    rounded: "{rounded.xs}"
    padding: "7px 12px"
---

# Design System: LA CASITA — Cinta de Confección

## Overview

**Creative North Star: "La Cinta de Confección"**

LA CASITA's interface draws from textile atelier ledgers and museum provenance curation: a single continuous crimson silk ribbon threads the entire experience from fabric specifications (1,50 m width, 100% stain-resistant polyester) through live table measurements and 156 archival swatch plates directly to a pre-filled WhatsApp order.

Instead of a stark white e-commerce template or confusing per-meter fabric tables, every surface sits on warm laid-paper buff with crisp ledger hairlines, subtle paper grain, faded workshop ink stamps, and quiet parchment frames that let 156 vivid floral, linen, tartan, and striped prints speak without chromatic competition.

**Key Characteristics:**
- Continuous crimson silk spine (`3px`) with circular target-ring nodes marking progress along the tablecloth journey.
- Unwoven gray dashed thread transitions to solid crimson silk once table dimensions are confirmed.
- Archival paper layering (`ground` → `surface` → `surface-elevated`) with crisp `1px` rules instead of heavy drop shadows.
- Tabular monospace numerals reserved strictly for centimeters, fabric codes (`B-21`, `L-01`), and ARS tablecloth estimates.

## Colors

A tactile archival palette where warm laid paper frames 156 saturated fabric prints and crimson silk owns state and primary conversion.

### Primary
- **Botanical Olive Ribbon** (`ribbon`): Continuous confection spine, active nodes, primary notched WhatsApp buttons, active filter tabs, and estimated tablecloth prices.
- **Deep Forest Olive** (`ribbon-deep`): Hover and pressed states on primary ribbon actions.
- **Soft Sage-Olive Wash** (`ribbon-tint`): Soft background tint for active status badges and saved bookmark controls.
- **Validation Crimson** (`error`): Reserved exclusively for inline form-validation errors.

### Neutral
- **Archival Buff** (`ground`): Main page canvas with subtle horizontal laid-paper fiber texture.
- **Warm Parchment** (`surface`): Swatch plates, measure panel wash, category tabs, and modal dialog surface.
- **Crisp Paper** (`surface-elevated`): Form inputs, quote ledger box, dialog header, and light text on crimson/ink surfaces.
- **Archival Ink** (`ink`): Primary headings, fabric names, and sticky mobile summary bar.
- **Ledger Taupe** (`ink-muted`): Secondary copy, field labels, fabric families, and care notes (all ≥ 5.5:1 contrast on buff/parchment).
- **Fine Ledger Rule** (`rule`) & **Strong Rule** (`rule-strong`): Hairline `1px` borders separating ledger rows, inputs, and swatch plates.
- **Unwoven Thread** (`unwoven`): Dashed ribbon state when table measurements are incomplete.
- **Absorbed Stamp Ink** (`stamp`): Dashed circular workshop seal (`ANCHO 1,50 M · ANTIMANCHAS`).

### Warning / Special Width
- **Warm Ochre Wash** (`warn-bg`), **Ochre Rule** (`warn-border`), and **Burnt Umber Ink** (`warn-ink`): Honest 1,50 m fabric-width advisory when table + double drop exceeds 150 cm.

### Named Rules
**The Neutral Swatch Frame Rule.** Every fabric plate sits on quiet warm parchment (`surface`) with a `1px` rule so none of the 156 prints clash with UI chrome.

**The Single Silk Accent Rule.** Crimson silk (`ribbon`) is reserved for the continuous spine, active selection/status, primary CTAs, and estimated tablecloth prices — never decorative gradients or background floods.

## Typography

**Display Font:** Libre Baskerville (with Georgia, serif fallback)
**Body Font:** Figtree (with system-ui, -apple-system, sans-serif fallback)
**Label/Data Font:** JetBrains Mono (with ui-monospace, monospace fallback)

**Character:** Editorial serif headings carry the warmth and permanence of home textiles ("Elegancia que acompaña cada momento"), paired with a crisp humanist sans for mobile readability and tabular monospace strictly for measurements, fabric codes, and prices.

### Hierarchy
- **Display** (`700`, `clamp(1.75rem, 5.2vw, 2.25rem)`, `1.16` line-height, `-0.02em` tracking): Page hero headline.
- **Headline** (`700`, `1.12rem–1.32rem`, `1.24` line-height): Section headings (`Medidas de tu mesa`, `Catálogo de telas`, modal fabric title).
- **Title** (`700`, `0.88rem`, `1.25` line-height): Individual swatch plate fabric names.
- **Body** (`400/600`, `0.88rem–1rem`, `1.5` line-height, max measure `62ch`): Descriptions, care rules, measurement guide.
- **Label / Measurement** (`500/600`, `0.72rem–0.96rem`, `tabular-nums`): Centimeter inputs, fabric codes (`L-01`), and ARS prices.

### Named Rules
**The No-Kicker Rule.** Headings carry their own hierarchy with more space above than below; never place tiny all-caps eyebrow labels above headings.

## Layout

- **Mobile-first (`< 1024px`):** Single-column flow anchored by the vertical crimson ribbon at `16px` from the left edge (`36px` left content padding). The header, compact measure summary (`Ajustar` toggle), category tabs, and top 2-column swatch row fit cleanly inside `390×844`. A sticky dark-ink bar surfaces the active table measure and price while scrolling the 156 prints.
- **Tablet (`>= 640px`):** Swatch grid expands to 3 columns; the fabric detail `<dialog>` shifts to a 2-column image-beside-quote layout.
- **Desktop Atelier (`>= 1024px`):** Two-column split (`400px` sticky left rail + fluid right catalog). The left rail keeps the ribbon, brand header, expanded table configurator, live quote ledger, and care notes visible above the fold at `1440×900`, while the right catalog scales to 3 columns (`1024px`) and 4 columns (`1320px+`).

## Elevation & Depth

Surfaces are **flat by default**, separated by crisp `1px` ledger hairlines and warm tonal steps (`ground` → `surface` → `surface-elevated`). Elevation appears only in response to interaction or top-layer promotion.

### Shadow Vocabulary
- **Paper Lift** (`box-shadow: 0 4px 14px rgba(37, 33, 30, 0.08)`): Applied on swatch plate `:hover` alongside a `-2px` translate.
- **Dialog Sheet** (`box-shadow: 0 18px 48px rgba(37, 33, 30, 0.24)`): Applied to the native `<dialog>` fabric detail modal over a `56%` archival-ink backdrop.

### Named Rules
**The Flat-By-Default Rule.** At rest, cards and panels rely on `1px` borders and paper tone shifts; shadows activate only on hover, sticky bars, or modal overlays.

## Shapes

- **Crisp archival corners:** `2px` (`xs`) on swatch plates, inputs, tabs, and secondary buttons; `4px` (`sm`) on shape selectors, quote boxes, and the modal dialog.
- **Notched ribbon CTA:** Primary WhatsApp buttons carry a subtle right-edge ribbon chevron (`clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)`) paired with a hollow/filled circular `.target-ring`.
- **Circular nodes & workshop stamp:** `50%` / `999px` reserved strictly for ribbon spine nodes, target rings, and the rotated dashed workshop seal (`-3deg`).

## Components

### Notched Ribbon Button (`button-ribbon`)
Signature primary CTA for WhatsApp inquiries. Crimson silk fill (`ribbon`), crisp paper label, right-edge notched chevron, and a `14px` circular target ring whose center dot fills on hover.

### Archival Swatch Plate (`swatch-card`)
Square `1:1` real fabric WebP photo (`400×400`) framed on warm parchment (`surface`) with a `1px` rule, top-left dark-ink specimen code (`B-21`), `Libre Baskerville` fabric name, family label, and live estimated tablecloth price (or `Medida especial` when > 1,50 m).

### Table Measure Panel (`#cotizador`)
Anchored to the ribbon's second node. Displays quick table presets (`4 pers.`, `6 pers.`, `8 pers.`, `Cuadrada`, `Redonda`), 3-way shape radio cards with authored SVG outlines, numeric cm inputs, drop slider (`15–40 cm`), and an inline quote ledger with honest `> 1,50 m` width recovery. Collapses to a compact summary bar on mobile (`Ajustar` / `Listo`) and stays open on desktop.

### Native Fabric Detail Dialog (`#fabric-dialog`)
Uses native `<dialog>` (`showModal()`, `closedby="any"` with Safari pointer fallback, `overscroll-behavior: contain`). Displays the full swatch image, care note, live table dimensions + estimated price, an `Ajustar medidas` shortcut, and the pre-filled WhatsApp CTA.

## Do's and Don'ts

### Do:
- **Do** keep every swatch plate framed on quiet parchment (`#F7F3EA`) with a uniform `1px` rule (`#C9BFA9`).
- **Do** theme native browser surfaces (`::selection`, `caret-color`, `accent-color`, `scrollbar-color`, `:focus-visible`, `tabular-nums`) from the archival palette.
- **Do** always display the estimated **finished tablecloth price** (and honest `> 1,50 m` guidance) rather than raw per-meter fabric prices.
- **Do** keep the continuous crimson ribbon anchored to real workflow states (dashed unwoven thread when pending, solid silk when quoted).

### Don't:
- **Don't** add kickers/eyebrow labels above headings or colored `border-left` / `border-right` strips thicker than `1px` on cards or callouts.
- **Don't** nest cards inside cards or add fake cart/checkout chrome.
- **Don't** substitute bare emojis or unicode glyphs for authored `1.5px`-stroke SVG icons.
