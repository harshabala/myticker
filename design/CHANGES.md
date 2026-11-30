# MyTicker Design Review — Proposed Changes (A4)

Audit conducted in fixed `unslop` order (spacing, color, icons, copy, type, layout, details, visuals, motion), followed by `impeccable`, `design-motion-principles`, and `fixing-accessibility` across `design/myticker.fig`, `design/tokens.json`, `design/motion.json`, and UI sources (`brand.css`, `motion.css`, `popup.html`, `options.html`, `ticker.css`).

**Proposals only** — no product code was modified. Changes are ordered most important first (accessibility/contrast and broken states first, then token parity, copy/icons, typography, and motion).

---

## 1. `--text-tertiary` Light Mode Contrast Fix
- **Token or component:** `--text-tertiary` (`html[data-theme="light"]`)
- **Old value:** `#667181` (4.36:1 on `--bg-hover: #eef1f4`; 3.64:1 on `--bg-tertiary: #d9dee5`)
- **New value:** `#535d6b` (5.92:1 on `--bg-hover: #eef1f4`; 6.72:1 on `--bg-surface: #ffffff`; 4.94:1 on `--bg-tertiary: #d9dee5`)
- **Source:** `design/tokens.json:613` (`brand.css:191`)
- **Why:** Fails WCAG AA 4.5:1 contrast ratio on light hover and tertiary surfaces. Darkening to `#535d6b` keeps the cool slate tint while meeting >=4.5:1 across all light surfaces.

## 2. `--pts-crypto-accent` Light Mode Contrast & Theme Parity
- **Token or component:** `--pts-crypto-accent` (`@media (prefers-color-scheme: light) :root` and missing `html[data-theme="light"]`)
- **Old value:** `#059669` (3.77:1 on `#ffffff`), omitted from `html[data-theme="light"]`
- **New value:** `#047857` (5.48:1 on `#ffffff`; 5.05:1 on light `--pts-bg`), defined in both `@media (prefers-color-scheme: light)` and `html[data-theme="light"]`
- **Source:** `design/tokens.json:427` (`brand.css:131`)
- **Why:** `#059669` fails WCAG AA 4.5:1 contrast on white/light ticker strip surfaces, and explicit `html[data-theme="light"]` lacks an override.

## 3. Unify `--border-focus` and `--focus-ring` on High-Contrast Gold
- **Token or component:** `--border-focus` & `--focus-ring` (keyboard focus indicators across Popup, Options, and Ticker Strip)
- **Old value:** `--border-focus`: `rgba(201, 151, 36, 0.82)` (dark) vs `rgba(66, 86, 110, 0.75)` (light); `--focus-ring`: `0 0 0 3px rgba(159, 176, 195, 0.3)` (dark) / `0 0 0 3px rgba(66, 86, 110, 0.24)` (light)
- **New value:** `--border-focus`: `#c99724` (dark) / `#825600` (light, 6.40:1); `--focus-ring`: `0 0 0 3px rgba(201, 151, 36, 0.35)` (dark) / `0 0 0 3px rgba(130, 86, 0, 0.3)` (light)
- **Source:** `design/tokens.json:164-168`, `design/tokens.json:270-274` (`brand.css:21,54,99,125`)
- **Why:** `fixing-accessibility` & `DESIGN.md` ("Rare Metal Rule"): focus styling is split between gold (`--border-focus` dark) and low-visibility slate (`--focus-ring` and light `--border-focus`). Unifying on gold makes keyboard focus unmistakable.

## 4. Align Dark `:root` Defaults with `html[data-theme="dark"]`
- **Token or component:** `--text-secondary`, `--red`, `--yellow` (`:root` vs `html[data-theme="dark"]`)
- **Old value:** `:root` has `--text-secondary: #98989d`, `--red: #ff453a`, `--yellow: #ffd60a`; `html[data-theme="dark"]` has `#a7adb7`, `#ff6259`, `#e7bd61`
- **New value:** Align `:root` defaults to `#a7adb7` (`--text-secondary`), `#ff6259` (`--red`), `#e7bd61` (`--yellow`)
- **Source:** `design/tokens.json:605`, `design/tokens.json:493`, `design/tokens.json:709` (`brand.css:24,41,42` vs `220,231,232`)
- **Why:** `unslop` Color rule: eliminates drifted dark-mode tints between system dark and explicit `data-theme="dark"` (`#ffd60a` is harsh neon yellow vs toned `#e7bd61`; `#a7adb7` improves dark surface contrast from 6.17:1 to 7.86:1).

## 5. Reduce `--weight-display` from `700` to `600`
- **Token or component:** `--weight-display` (and `.hero-value` / display headings)
- **Old value:** `700`
- **New value:** `600`
- **Source:** `design/tokens.json:681` (`brand.css:74`)
- **Why:** `unslop` Type rule: keep weights to `400` and `500` with `600` at most for rare emphasis, letting size (`1.5rem` / `24px`) and `tabular-nums` carry hierarchy instead of heavy `700` weight.

## 6. Sentence-Case Popup Kicker & Concise Watchlist Placeholder
- **Token or component:** `Screens` -> `Popup (Holdings)` (`TOTAL PORTFOLIO`) and `Popup (Watchlist)` (`Add symbol (e.g. TSLA, BTC)...`)
- **Old value:** `TOTAL PORTFOLIO` (uppercase with `0.05em`–`0.08em` tracking in `popup.html:475-477`, `options.html:980`) and `Add symbol (e.g. TSLA, BTC)...` (trailing ellipsis)
- **New value:** `Total portfolio` (sentence case, `0` tracking) and `Add symbol (e.g. TSLA, BTC)` (no trailing `...`)
- **Source:** `design/tokens.json:568-575` (`--text-label`, `brand.css:71`)
- **Why:** `unslop` Type & Copy rules ("Sentence case everywhere... no uppercase tracked labels", "Short labels") and `DESIGN.md` Don't rule ("tiny uppercase tracked kicker eyebrows").

## 7. Options Toast Icon & Theme Segmented Button Alignment
- **Token or component:** `Screens` -> `Options / Settings` (`Toast Notification` and `Theme Dark` button)
- **Old value:** Raw Unicode `✓ Preferences saved` in toast; `Dark` label left-aligned (`x: 32` in `104px` button) while `System` and `Light` sit at different offsets
- **New value:** Phosphor `check-circle` line icon + `Preferences saved` in toast; centered `Dark` label matching `System` and `Light`
- **Source:** `design/tokens.json:520-527` (`--space-4`, `brand.css:59`)
- **Why:** `unslop` Icons & Spacing rules ("Every emoji/glyph used as an icon becomes a line icon from one set", "Same thing, same size... things line up") and `DESIGN.md` ("Phosphor is the exclusive source").

## 8. Align Active Press Scale Spec (`0.96` -> `0.97`)
- **Token or component:** `States` -> `Popup Icon & Tab Button` (`ACTIVE` state)
- **Old value:** `Pressed (0.96)` in `design/myticker.fig` (`States` page) vs `transform: scale(0.97)` in `motion.css:48`
- **New value:** `Pressed (0.97)` matching `--motion-press` (`100ms`) and `--ease-press` (`cubic-bezier(0.2, 0, 0, 1)`)
- **Source:** `design/motion.json:40-47`, `design/motion.json:104-111` (`motion.css:8,18,48`)
- **Why:** Spec-to-code parity & `design-motion-principles` (Emil Kowalski): `0.97` is the implemented press scale; `0.96` in `states.png` drifted from `motion.css`.

## 9. Consolidate Easing Tokens & Fix Motion Token Pill Clipping
- **Token or component:** `--ease-spring` / `--ease-standard` / `--ease-out-quint` (`design/motion.json:24-71`) and `Motion` page token pills
- **Old value:** 6 easing tokens (including `--ease-spring` alias for `--ease-out-quint`), hardcoded `0.3s ease` / `0.15s ease` in `options.html:1048,1261`, and clipped `cubic-bezier(...)` text in `Motion` page (`--ease-out-quint`, `--ease-standard` at `278px` width)
- **New value:** Consolidate to 3 core curves (`--ease-out`, `--ease-press`, `--ease-reversible`), deprecate `--ease-spring` alias, replace hardcoded `0.3s ease` / `0.15s ease` with `var(--motion-medium) var(--ease-out)` / `var(--motion-fast) var(--ease-out)`, and widen `Motion` page easing pills so labels never clip
- **Source:** `design/motion.json:56-71` (`motion.css:15-22`)
- **Why:** `unslop` Motion rule ("One easing curve and a few durations across the screen, from the tokens") + `design-motion-principles` (Emil: consistent ease-out under 300ms) + visual text clipping in `design/screenshots/motion.png`.

## 10. Disabled Control Legibility & Font Stack Label Accuracy
- **Token or component:** `States` -> `Popup Icon & Tab Button` (`DISABLED` state) and `Tokens` -> `Type Scale` header
- **Old value:** Disabled text `#52525b` on `#18181a` (`2.1:1`, unreadable); Type Scale header reads `Type Scale (SF Pro / Inter · tabular-nums)` (`Inter` is not in `--font-sans`)
- **New value:** Disabled text `#7c7c85` (`4.1:1` with `opacity: 0.65`) for legibility; Type Scale header updated to `Type Scale (SF Pro / system-ui · tabular-nums)` matching `--font-sans`
- **Source:** `design/tokens.json:285-292` (`brand.css:64-65`)
- **Why:** `fixing-accessibility` (disabled controls must remain legible and distinguishable) + `unslop` Type (never list `Inter` when the product's `--font-sans` is `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`).
