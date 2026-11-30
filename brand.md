# Brand — MyTicker

Live stock & crypto ticker strip with portfolio P&L on every browser tab.

## Identity

**Quiet finance utility.** Ambient companion under the browser chrome — not a dashboard, not a memecoin toy.

**Personality:** Precise · high-utility · restrained · Obsidian Gold

## Palette — Obsidian Gold

Tokens are defined in `brand.css` and extracted to `design/tokens.json`. System preference (`@media (prefers-color-scheme: light|dark)`) is the default; explicit `html[data-theme="light"]` and `html[data-theme="dark"]` override it.

| Role | Dark (`:root`) | Light (`prefers-color-scheme: light`) | Light (`data-theme="light"`) |
|------|----------------|---------------------------------------|------------------------------|
| `--bg` | `#0c0c0d` | `#f5f5f7` | `#f6f7f9` |
| `--bg-surface` | `#18181a` | `#ffffff` | `#ffffff` |
| `--text-primary` | `#f5f5f7` | `#1d1d1f` | `#172033` |
| `--text-secondary` | `#98989d` (`#a7adb7` in `data-theme="dark"`) | `#58585c` | `#5f6b7a` |
| `--brand-gold` | `#c99724` | `#825600` | `#825600` |
| `--brand-gold-hover` | `#e0ae36` | `#875b00` | `#875b00` |
| `--green` / `--red` | `#34d399` / `#ff453a` (`#ff6259` in `data-theme="dark"`) | `#237f3a` / `#d70015` | `#087b58` / `#bc464d` |

The closed Shadow DOM strip (`ticker.css`) uses `--pts-bg: #17191d` / `--green: #50c878` / `--red: #f07870` / `--yellow: #e7bd61` in dark mode, and `#f3f4f2` / `#167a43` / `#b54944` / `#825600` in light mode (`#f6f7f9` / `#067e59` / `#bc464d` / `#825600` for `data-theme="light"`).

**Do not** paint section titles gold. **Do not** use multi-stop gradients on chrome.

## Typography

- `--font-sans`: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`
- `--font-mono`: `ui-monospace, "SF Mono", Menlo, monospace`
- Rem ladder in `brand.css`: `--text-display` (`1.5rem`), `--text-title` (`1.25rem`), `--text-title-sm` (`0.9375rem`), `--text-body` (`0.8125rem`), `--text-label` (`0.75rem`), `--text-meta` (`0.6875rem`).
- Tabular nums for money; 11.5px floor on the ticker strip (`ticker.css`).

## Surfaces

Hairline borders + inset catch-light (`--material-elevated-shadow`) only; `--material-blur: none`. No soft floating drop shadows. Reduced-transparency (`@media (prefers-reduced-transparency: reduce)`) forces solid `#000000` / `#ffffff` strip backgrounds and `#1c1c1e` / `#ffffff` material fills.

## Motion

Tokens are defined in `motion.css` and extracted to `design/motion.json`.

- **Durations:** `--motion-instant` (`0ms`), `--motion-press` (`100ms`), `--motion-fast` (`150ms`), `--motion-medium` (`220ms`), `--motion-bar-enter` (`250ms`), `--motion-slow` (`280ms`).
- **Easings (no overshoot):** `--ease-standard` (`cubic-bezier(0.25, 0.1, 0.25, 1)`), `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`), `--ease-out-quint` / `--ease-spring` (`cubic-bezier(0.22, 1, 0.36, 1)`), `--ease-press` (`cubic-bezier(0.2, 0, 0, 1)`), `--ease-reversible` (`cubic-bezier(0.4, 0, 0.2, 1)`).
- **Keyframes:** `pts-scroll` (`ticker.css:263`, marquee `translateX(0)` → `translateX(-50%)`) and `panelFadeIn` (`popup.html:155`, `opacity: 0; translateY(2px)` → `opacity: 1; translateY(0)`). Both respect `@media (prefers-reduced-motion: reduce)`.

## Files

| File | Role |
|------|------|
| `brand.css` | Tokens |
| `motion.css` | Motion |
| `ticker.css` | Injected strip |
| `popup.html` / `options.html` | Surfaces |
| `design/tokens.json` / `design/motion.json` | Extracted machine-readable tokens |
| `icons/` | Extension icons (16/32/48/128) & `phosphor-symbols.svg` |
