# MyTicker design system (machine-readable)

Full design capture for MyTicker (`design/full`), built from code (`brand.css`, `motion.css`, `ticker.css`, `popup.html`, `options.html`, `contentScript.js`). Do not edit `tokens.json` or `motion.json` by hand: change the source, then re-extract.

- `tokens.json`: CSS custom properties in `brand.css` & `motion.css` (W3C design-token format) with `:root` values, Light/Dark mode overrides under `$extensions.modes`, and `source: "file:line"`.
- `motion.json`: duration/easing tokens, `@keyframes` (`pts-scroll`, `panelFadeIn`) with steps and source, and `prefers-reduced-motion` blocks.
- `inventory.md`: code-verified checklist of all screens, components, states, flows, and modes with `source: file:line`.
- `component-map.json`: mapping of all 23 `ComponentSet`s (48 variants), 14 `Screen / *` frames (28 Dark + Light), and 9 flows to their OpenPencil node IDs and source files.
- `fig.json`: machine-readable manifest of pages, modes, counts, and regenerate commands.
- `myticker.fig`: 6-page OpenPencil document (`Tokens`, `Motion`, `Components`, `States`, `Screens`, `Flows`).

## Coverage Table

| Category | Inventory (`design/inventory.md`) | `.fig` (`design/myticker.fig`) | Coverage | Notes |
|---|---|---|---|---|
| **Screens** | 14 | 14 (28 frames: Dark + Light) | 100% | Every Popup view, Options tab, Toast overlay, and Content Script tape state |
| **Components** | 23 | 23 (`COMPONENT_SET`s) | 100% | Every reusable UI control, card, table, banner, and Shadow DOM tape primitive |
| **States / Variants** | 48 keyframe/component variants | 48 (`COMPONENT`s, 187 instances) | 100% | Every variant/state rendered as instances on `States` and `Screens` |
| **Flows** | 9 | 9 (`13` connectors) | 100% | All user journeys from onboarding to diagnostics |

## Regenerate

1. Re-extract tokens and motion from code:

    python3 -I design/tools/extract_css_tokens.py . brand.css .

2. Rebuild `Components`, `States`, `Screens`, and `Flows` in `design/myticker.fig`:

    node design/tools/build_full_fig.mjs

3. Export PNGs and run strict lint:

    openpencil lint design/myticker.fig --preset strict
