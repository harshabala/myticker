# MyTicker Design Drift Report — 2026-11-30

Target: `.` (branch `design/2026-11-30`)
Sources checked against: `brand.css`, `motion.css`, `ticker.css`, `popup.html`, `options.html`, `design/tokens.json`, `design/motion.json`.

## DESIGN.md

- **Missing light-theme & explicit theme modes**: `DESIGN.md` only documents dark `:root` colors (`#0c0c0d`, `#18181a`, `#f5f5f7`, `#98989d`, `#c99724`, `#e0ae36`, `#34d399`, `#ff453a`), omitting `@media (prefers-color-scheme: light)` (`--bg: #f5f5f7`, `--bg-surface: #ffffff`, `--text-primary: #1d1d1f`, `--text-secondary: #58585c`, `--brand-gold: #825600`, `--brand-gold-hover: #875b00`, `--green: #237f3a`, `--red: #d70015`) and `html[data-theme="light"]` / `html[data-theme="dark"]` overrides in `brand.css:89-239` and `design/tokens.json`.
- **Incomplete typography tokens**: Frontmatter `typography` lists `fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, system-ui, sans-serif"`, omitting `"SF Pro Display"` from `--font-sans` (`brand.css:64`), omitting `--font-mono` (`ui-monospace, "SF Mono", Menlo, monospace`, `brand.css:66`), and omitting `--text-title` (`1.25rem`), `--text-title-sm` (`0.9375rem`), and `--text-meta` (`0.6875rem`) (`brand.css:67-72`).
- **Incomplete spacing scale**: Frontmatter `spacing` lists only `xs: 4px`, `sm: 8px`, `md: 16px`, `lg: 24px`, omitting `--space-3` (`12px`), `--space-6` (`32px`), and `--space-7` (`48px`) in `brand.css:56-62`.
- **Iconography implementation divergence**: `DESIGN.md` specifies Phosphor as the exclusive icon source at `20px` default / `16px` compact. `popup.html:607` embeds an inline `<svg data-icon="phosphor-gear-six" viewBox="0 0 256 256">` instead of referencing `icons/phosphor-symbols.svg`, and `options.html:2545` sets `width="15" height="15"` on `#ph-eye`.
- **Missing motion & tape specifications**: `DESIGN.md` omits all motion tokens (`--motion-instant` through `--motion-bar-enter`, `--ease-standard` through `--ease-spring` in `motion.css:7-22` / `design/motion.json`), `@keyframes` (`panelFadeIn` in `popup.html:155`, `pts-scroll` in `ticker.css:263`), and the Shadow DOM ticker tape palette (`ticker.css:19-51`, e.g. `--pts-bg: #17191d`, `--green: #50c878`, `--red: #f07870`, `--yellow: #e7bd61`).

## brand.md

- **Stale dark `bg` hex**: `brand.md:17` lists `#000000`, whereas `brand.css:13` (`--bg`) and `design/tokens.json` use `#0c0c0d` (`#000000` is only used for `--pts-bg` under `@media (prefers-reduced-transparency: reduce)` in `brand.css:140,152`).
- **Stale dark `surface` hex**: `brand.md:18` lists `#1C1C1E`, whereas `brand.css:14` (`--bg-surface`) and `design/tokens.json` use `#18181a` (`#1c1c1e` only appears as `--material-fill` under `prefers-reduced-transparency: reduce` in `brand.css:154` / `motion.css:28`).
- **Stale `gold` hexes**: `brand.md:20` lists `#D4C08A` (Dark) and `#9A8550` (Light), whereas `brand.css:35,110,196,226` (`--brand-gold`) and `design/tokens.json` use `#c99724` (Dark) and `#825600` (Light), and `ticker.css:29-32,46-49` uses `#e7bd61` (Dark) / `#825600` (Light).
- **Stale `up / down` hexes**: `brand.md:21` lists `#30D158` / `#FF453A` (Dark) and `#248A3D` / `#D70015` (Light), whereas `brand.css:40-41,115-116,200-201,230-231` and `design/tokens.json` use `--green: #34d399` / `--red: #ff453a` (`:root`) and `#ff6259` (`html[data-theme="dark"]`), and in Light use `#237f3a` / `#d70015` (`prefers-color-scheme: light`) and `#087b58` / `#bc464d` (`html[data-theme="light"]`). `ticker.css:27-28,44-45,90-91,105-106` uses `#50c878` / `#f07870` (Dark) and `#167a43` / `#b54944` or `#067e59` / `#bc464d` (Light).
- **Missing explicit `html[data-theme]` palette**: `brand.md:13-21` documents only `@media (prefers-color-scheme: light|dark)`, omitting `html[data-theme="light"]` (`--bg: #f6f7f9`, `--text-primary: #172033`, `brand.css:181-209`) and `html[data-theme="dark"]` (`brand.css:211-239`).
- **Outdated strip blur claim**: `brand.md:31` states "Strip may use translucent near-black + blur with solid fallback", whereas `brand.css:53` sets `--material-blur: none` and `ticker.css:53-74` applies no `backdrop-filter` blur on `.pts-ticker-bar`.
- **Incomplete motion summary**: `brand.md:35` says "Ease-out only (100–280ms)", omitting `--motion-instant: 0ms` (`motion.css:7`), `--ease-press`, `--ease-standard`, `--ease-reversible`, and `@keyframes` (`pts-scroll`, `panelFadeIn`).

## design/README.md

- **Mode context count mismatch**: `design/README.md:5` states `11 contexts` under `$extensions.modes`, whereas `design/tokens.json` contains `10` distinct mode keys.

## docs/information-architecture.md

No drift detected.

## docs/content-inventory.md

- **Popup gear accessible label**: `docs/content-inventory.md:10` lists `Settings` for the popup header gear button label/title, whereas `popup.html:606` uses `aria-label="MyTicker settings" title="MyTicker settings"`.
- **Appearance save button label**: `options.html:2804` renders `Save changes` on `#saveAppearanceButton`, which is not listed in `docs/content-inventory.md` (lines 93-101 only list `Appearance saved`).

## docs/superpowers/specs/2026-07-16-myticker-gold-popup-surface-refinement.md

- **Popup gear label**: Lines 19 and 59 specify a gear icon labelled `Settings`, whereas `popup.html:606` uses `aria-label="MyTicker settings"`.

## docs/superpowers/specs/2026-07-16-myticker-settings-form-cadence.md

- **Popup gear label**: Line 53 specifies the accessible button name `Settings`, whereas `popup.html:606` uses `aria-label="MyTicker settings"`.
