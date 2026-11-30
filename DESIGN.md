---
name: MyTicker
description: A precise, local-first market companion that stays quiet while you browse.
colors:
  obsidian: "#0c0c0d"
  surface: "#18181a"
  ink: "#f5f5f7"
  muted-ink: "#98989d"
  gold: "#c99724"
  gold-hover: "#e0ae36"
  gain: "#34d399"
  loss: "#ff453a"
  light:
    bg: "#f5f5f7"
    surface: "#ffffff"
    ink: "#1d1d1f"
    muted-ink: "#58585c"
    gold: "#825600"
    gold-hover: "#875b00"
    gain: "#237f3a"
    loss: "#d70015"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro Display\", system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro Display\", system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"SF Pro Display\", system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
  mono:
    fontFamily: "ui-monospace, \"SF Mono\", Menlo, monospace"
rounded:
  sm: "8px"
  md: "12px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  space-6: "32px"
  space-7: "48px"
motion:
  durations:
    instant: "0ms"
    press: "100ms"
    fast: "150ms"
    medium: "220ms"
    bar-enter: "250ms"
    slow: "280ms"
  easings:
    standard: "cubic-bezier(0.25, 0.1, 0.25, 1)"
    out: "cubic-bezier(0.16, 1, 0.3, 1)"
    out-quint: "cubic-bezier(0.22, 1, 0.36, 1)"
    press: "cubic-bezier(0.2, 0, 0, 1)"
    reversible: "cubic-bezier(0.4, 0, 0.2, 1)"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "#17120a"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.muted-ink}"
    rounded: "{rounded.sm}"
    size: "32px"
---

# Design System: MyTicker

Machine-readable source of truth: [`design/tokens.json`](design/tokens.json) and [`design/motion.json`](design/motion.json) (extracted from `brand.css` and `motion.css`).

## Overview

**Creative North Star: "Obsidian Gold Instrument Panel"**

MyTicker is a precise, local-first market companion. It uses calm obsidian surfaces, thin separators, tabular data, and a rare gold signal for deliberate action. The popup should feel like browser chrome with market intelligence, never like a miniature trading terminal.

Gold is a scarce interaction metal; green and red remain market semantics. The system rejects purple gradients, blue grid meshes, hero-metric billboards, generic card grids, and TV-news ticker energy.

## Colors

Obsidian carries the canvas; gold is reserved for action, focus, and current selection. System light/dark is the default; explicit `html[data-theme="light"]` and `html[data-theme="dark"]` override it.

### Primary
- **Rare Metal Gold** (`--brand-gold`): `#c99724` (Dark) / `#825600` (Light) — primary actions, focused controls, and selected tab underlines only.

### Neutral (Dark `:root` / Light `prefers-color-scheme: light`)
- **Obsidian** (`--bg`): `#0c0c0d` / `#f5f5f7` (`#f6f7f9` in `data-theme="light"`).
- **Instrument Surface** (`--bg-surface`): `#18181a` / `#ffffff`.
- **Precision Ink** (`--text-primary`): `#f5f5f7` / `#1d1d1f` (`#172033` in `data-theme="light"`).
- **Quiet Ink** (`--text-secondary`): `#98989d` / `#58585c` (`#5f6b7a` in `data-theme="light"`).

### Semantic & Tape
- **Gain / Loss** (`--green` / `--red`): `#34d399` / `#ff453a` (Dark `:root`), `#237f3a` / `#d70015` (Light).
- **Shadow DOM Strip** (`ticker.css`): uses `--pts-bg` (`#17191d` Dark / `#f3f4f2` Light), `--green: #50c878`, `--red: #f07870`, `--yellow: #e7bd61`.

### Named Rules
**The Rare Metal Rule.** Gold does not decorate containers, headings, or passive status; it communicates action, focus, and selection.

## Typography

- **Sans Stack** (`--font-sans`): `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`.
- **Mono Stack** (`--font-mono`): `ui-monospace, "SF Mono", Menlo, monospace`.
- **Scale:** `--text-display` (`1.5rem`), `--text-title` (`1.25rem`), `--text-title-sm` (`0.9375rem`), `--text-body` (`0.8125rem`), `--text-label` (`0.75rem`), `--text-meta` (`0.6875rem`). Use tabular numerals for all market values.

The hierarchy is compact and utility-led: 700 (`--weight-display`) for one primary value or title, 600 (`--weight-section`) for sections, 500 (`--weight-label`) for labels, and 400 (`--weight-body`) for supporting copy.

## Elevation & Motion

- **Flat by default:** Depth comes from tonal layering, thin borders (`--border`), and restrained inset highlights (`--material-elevated-shadow`), with `--material-blur: none`.
- **Durations & Easings (`motion.css`):** `0ms` (`--motion-instant`), `100ms` (`--motion-press`), `150ms` (`--motion-fast`), `220ms` (`--motion-medium`), `250ms` (`--motion-bar-enter`), `280ms` (`--motion-slow`); ease-out curves only (`--ease-standard`, `--ease-out`, `--ease-out-quint`, `--ease-press`, `--ease-reversible`, `--ease-spring`).
- **Keyframes (`design/motion.json`):** `pts-scroll` (`ticker.css:263`) and `panelFadeIn` (`popup.html:155`), both disabled/static under `@media (prefers-reduced-motion: reduce)`.

## Components

### Buttons
- **Shape:** `8px` (`--radius-sm`) radius; `32px` minimum target for icon-only controls.
- **Primary:** rare-metal gold (`--brand-gold`) with `--brand-gold-ink`; `10px 16px` padding.
- **Quiet:** transparent surface with border, quiet ink, and gold hover/focus treatment.
- **Iconography:** Phosphor (`icons/phosphor-symbols.svg`) is the icon family (`16px` in compact contexts, `20px` default; `popup.html:607` embeds `phosphor-gear-six` inline). Every icon-only control has an accessible label and tooltip.

### Cards / Containers
- **Corner Style:** `12px` (`--radius`) for grouped content, never oversized.
- **Background:** tonal surface (`--bg-surface`) with a thin border; no decorative shadow.
- **Internal Padding:** `16px` (`--space-4`) standard, `24px` (`--space-5`) for settings forms.

### Navigation
- Tabs use quiet ink by default, precision ink when selected, and one gold hairline as the selection cue. Icons never replace clear labels in the popup’s two-tab navigation.

## Do's and Don'ts

### Do:
- **Do** use Phosphor icons as the single icon family and align them to the 4px spacing system (`--space-1`..`--space-7`).
- **Do** use gold for CTAs, focus rings, and selected states; use green and red only for market direction.
- **Do** keep popup controls browser-native in scale and density.
- **Do** make reduced-motion changes immediate where movement is not necessary.

### Don't:
- **Don't** use AI-purple gradient glows or blue grid meshes.
- **Don't** use centered layout hero blocks in settings or popup.
- **Don't** use tiny uppercase tracked kicker eyebrows, identical card grids, or TV-news marquee energy.
- **Don't** use gold section titles, multi-stop chrome gradients, or full-saturation inactive controls.
- **Don't** mix Lucide, Heroicons, Font Awesome, emoji, or hand-drawn icons with Phosphor.
