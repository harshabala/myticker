# MyTicker UI Inventory (`design/inventory.md`)

Code-verified inventory of `/Users/harshabalakrishnan/Developer/myticker`.

---

## 1. Screens (14)

| # | Surface | Screen / View / Overlay | Purpose | Source (`file:line`) |
|---|---------|-------------------------|---------|----------------------|
| 1 | Popup | Loading State (`VIEW_LOADING`) | Initial transient `"Loading…"` state before storage resolves | `popup.html:619-620`, `popup.js:153-159` |
| 2 | Popup | Setup Checklist (`VIEW_CHECKLIST`) | First-run / incomplete setup view with ambient tape preview, step checklist, and primary CTA | `popup.html:620`, `popup.js:175-176`, `popup.js:382-455` |
| 3 | Popup | Empty / Waiting View (`VIEW_EMPTY`) | Shown when setup is complete but `positions` is empty (`"No holdings yet"` or `"Waiting for prices"`) | `popup.html:620`, `popup.js:177-178`, `popup.js:457-487` |
| 4 | Popup | Holdings Tab (`VIEW_PNL`, `#panelHoldings`) | Day P&L hero card, freshness pill, 5-min change & holdings count, `"How P&L is calculated"` link, top 3 movers | `popup.html:615,620`, `popup.js:236-240,515-636` |
| 5 | Popup | Watchlist Tab (`VIEW_PNL`, `#panelWatchlist`) | List of watched symbols with asset class label, quote price, % change / stale / unavailable, remove button, or empty message | `popup.html:616,621`, `popup.js:236-237,638-700` |
| 6 | Popup | Per-Site Escape Hatch Footer (`#siteActions`) | `"Hide on this site"` / `"Show on this site"` toggle, `"Report a layout problem"` button, status text, readonly diagnostic textarea | `popup.html:623-630`, `popup.js:743-800` |
| 7 | Options | Portfolio Tab (`#tab-portfolio`) | Portfolio summary strip (count, broker, exchange, local storage), CSV import card (Zerodha/Groww/Upstox/Generic, demo sample, drop zone, Finder picker, clear all, local stats), scrollable holdings preview table | `options.html:2396-2480`, `options.js:153-160,846-1017,1477-1576` |
| 8 | Options | Watchlist Tab (`#tab-watchlist`) | Add-a-ticker form (market select, NSE/BSE exchange select, symbol input, validation alert, add button, configured symbols list) | `options.html:2362-2380`, `options.js:335-377` |
| 9 | Options | Crypto Tab (`#tab-crypto`) | Crypto list mode (`off` / `top5` / `manual`), catalog search + selected chips, wallet CSV import (Merge/Replace + drop zone + Finder picker), guidance list, Save button | `options.html:2626-2701`, `options.js:759-807,1346-1444` |
| 10 | Options | Data & Diagnostics Tab (`#tab-data`) | Consolidated workspace: Setup Status & Quick Actions Wizard (`#section-setup`), Market Data Providers (`#section-market` — India Yahoo & US Finnhub Encrypted Vault + Change Unlock Code), Crypto prices note, Refresh & Storage Settings (`#section-data-settings`), Operational Logs (`#section-diagnostics`), Setup Error Log (`#section-error-log`), Quick Help / Tips (`#tab-tips`) | `options.html:2307-2360,2382-2394,2483-2623,2812-2900`, `options.js:394-430,508-687,1023-1207,1578-1638` |
| 11 | Options | Appearance Tab (`#tab-appearance`) | Ticker Tape visibility toggles, Hidden sites domain exclusion manager, Theme selector, Ticker Tape speed control, Ticker Tape size selector, Save changes bar | `options.html:2704-2809`, `options.js:1269-1344` |
| 12 | Options | Toast Notification Overlay (`#toast`) | Fixed bottom pill notification (`role="status"`) for save/import/vault/copy feedback | `options.html:2907`, `options.js:1640-1657` |
| 13 | Content Script | Injected Live Ticker Strip (`#pts-ticker-container > .pts-ticker-bar`) | Closed Shadow DOM fixed top strip with optional Stale indicator, Aggregate P&L, and scrolling/static market tape (Holdings, Watchlist, Crypto) | `contentScript.js:498-555,612-867`, `ticker.css:53-270` |
| 14 | Content Script | Suspended / Hidden-Site / Print State | Unmounted when globally disabled or host is in `excludedSites`; `display: none !important` + layout reservation restored during fullscreen or `@media print` | `contentScript.js:117-129,204-235,533-534`, `ticker.css:306-308` |

---

## 2. Components (23 components, 144 variants/states)

| # | Component | Variants | Supported States | Source (`file:line`) |
|---|-----------|----------|------------------|----------------------|
| 1 | **Action Button** | `btn-primary` (gold), `btn-secondary` (inset/outline), `btn-setup` (full-width popup CTA), `link-quiet` (text CTA), `btn-pressable` (press scale modifier) | `default`, `hover`, `active` (scale 0.97), `focus-visible`, `disabled` (opacity 0.38), `saved` (`.is-saved` `"Saved ✓"`) | `options.html:902-944,1267-1271`, `options.js:1215-1222`, `popup.html:294-312,535-553`, `motion.css:33-57` |
| 2 | **Icon / Utility Button** | `icon-btn` (popup gear), `input-eye-btn` (API key visibility), `watch-remove` (watchlist `×`), `crypto-chip-remove` (`×`), `excluded-site-remove` (`Remove`), `btn-copy-entry` (`Copy`) | `default`, `hover`, `active` (scale 0.96 on `.icon-btn`), `focus-visible` | `popup.html:48-85,391-407`, `options.html:720-739,824-839,1248-1264,1313-1329` |
| 3 | **Site Action Button** | `site-btn` (`Hide/Show on this site`, `Report a layout problem`) | `default`, `hover`, `active` (scale 0.97), `focus-visible`, `disabled` (opacity 0.5 when not on web page) | `popup.html:90-109,625-626`, `popup.js:764-776` |
| 4 | **Tab Bar & Tab Item** | Popup `.tabs` / `.tab` (2 tabs); Options `.settings-tabs` / `.settings-tab` (5 sticky tabs) | `default`, `hover`, `active` (scale 0.98 on `.tab`), `selected` (`aria-selected="true"` + gold underline), `focus-visible` | `popup.html:112-149,614-617`, `options.html:40-115,1448-1468,2298-2304` |
| 5 | **Text / Password / Number / Textarea Input** | `text` (watchlist, crypto search, excluded site), `password` (API key, vault codes), `number` (refresh minutes, ticker speed), `textarea.site-report` (readonly layout report), `pre#diagnosticsOutput` | `default`, `focus` (gold border + ring), `readonly`, `masked/unmasked` (password/text toggle) | `options.html:269-297,313-318,2181-2193`, `options.js:250-256`, `popup.html:111,629` |
| 6 | **Select Dropdown** | `select` (full-width), `select-inline` (broker preset), `select-inline-wide` (crypto mode) | `default`, `focus` (gold border + ring) | `options.html:274-311,1024-1031,2371-2372,2431,2642` |
| 7 | **Toggle Switch** | `toggle-switch` + `toggle-slider` (Show Ticker Tape, Show stocks, Show crypto) | `unchecked`, `checked` (gold track + translated thumb), `focus-visible` | `options.html:454-458,852-899,2715-2736` |
| 8 | **Radio Option Group** | `.tape-size-options` (Theme 3-up cards, Tape Scale 3-up cards), `.crypto-import-mode` (Merge / Replace inline radios) | `unchecked`, `hover`, `checked` (gold border + muted fill), `focus-visible` | `options.html:359-374,759-775,1650-1696,2665-2669,2762-2797` |
| 9 | **Speed Range + Numeric Control** | `.speed-control` (`input[type="range"]` + `.speed-value-wrap` numeric input `5–300s`) | `default`, `focus-visible` (gold outline) | `options.html:1697-1733,2777-2783`, `options.js:1229-1251` |
| 10 | **Drag-and-Drop File Zone** | `.drop-zone` (Portfolio CSV), `.crypto-drop-zone` (Crypto CSV) | `default`, `hover / dragover` (solid gold border + gold muted bg), `focus-visible` | `options.html:776-779,953-1003,2440-2447,2670-2677`, `options.js:902-917` |
| 11 | **Card / Surface Container** | `.hero-card` (Popup), `.movers-section` (Popup), `.card`, `.settings-card`, `.data-surface` | `default`, `highlighted` (`.section-highlight` 2s gold outline on wizard jump) | `popup.html:161-168,314-321`, `options.html:186-196,626-631,1833-1838` |
| 12 | **Disclosure / Accordion** | `details.settings-disclosure`, `details.import-formats`, `details.provider-key-disclosure` | `collapsed`, `open` (`[open]` rotates chevron / updates summary bg), `focus-visible` | `options.html:554-572,1609-1646,2084-2130,2424,2534,2566,2707-2852` |
| 13 | **Status Pill / Badge / Card** | `.live-pill` (Popup), `.status-badge` (inline feedback), `.provider-badge` (`auto`/`optional`), `.data-page-health` (header pill), `.status-card` (4-up setup grid) | `live/ok/auto` (green), `stale` (`.is-stale` yellow), `pending/optional` (neutral), `error` (red), `loading` (`.skeleton-inline-loader`), `healthy` (`.is-healthy`) | `popup.html:180-196`, `options.html:383-418,1044-1053,1222-1239,1789-1814,1870-1910` |
| 14 | **Warning / Info Banner** | `.warn-banner` (Finnhub 40+ holdings rate-limit warning), `.setup-welcome` (first-install banner) | `hidden`, `visible` (`.visible` / `.is-visible`) | `options.html:420-430,614-624,2323-2334`, `options.js:603-607,638-641` |
| 15 | **Setup Checklist & Wizard Stepper** | `.setup-checklist` / `.checklist-item` (Popup), `.wizard-steps` / `.wizard-step` (Options) | `default`, `hover`, `active` (`.active`), `next` (`.is-next`), `done` (`.done` green `✓`) | `popup.html:417-534`, `popup.js:276-285,382-433`, `options.html:436-497,1948-1974,2337-2354` |
| 16 | **Holdings Preview Table** | `.preview-container` + sticky `.preview-head` + scrollable `.preview-body` + `.preview-table` | `populated` (holdings + optional crypto rows), `updating` (`.preview-updating` opacity 0.55), `empty` (`.preview-empty`) | `options.html:1056-1126,2475-2477`, `options.js:1477-1576` |
| 17 | **Chip / Tag** | `.crypto-selected-chip`, `.crypto-result-action`, `.excluded-site-chip`, `.provider-chip` | `default`, `hover` (`.crypto-result-action`), `focus-visible` | `options.html:682-739,809-839,2005-2022` |
| 18 | **Toast Notification** | `.toast` (fixed bottom pill) | `hidden` (opacity 0, translated down), `show success` (green), `show error` (red) | `options.html:1129-1185,2907`, `options.js:1640-1657` |
| 19 | **Error Log Panel & Entry** | `#section-error-log` + `.error-log-entry` (timestamp, monospace message, copy button) | `hidden` (0 errors), `visible` (1+ errors) | `options.html:1274-1387,2382-2394`, `options.js:1578-1638` |
| 20 | **Ambient Tape Preview Mock** | `.ambient-tape-preview` (mini browser chrome + sample strip + skeleton lines in Popup checklist) | `static decorative` (`aria-hidden="true"`) | `popup.html:439-494`, `popup.js:386-405` |
| 21 | **Shadow DOM Ticker Strip** | `.pts-ticker-bar` (`.pts-stale-indicator`, `.pts-aggregate`, `.pts-scroll-wrapper`, `.pts-scroll-inner`) | `entering/visible` (`.pts-ticker-visible`), `exiting` (`.pts-ticker-exiting`), `marquee` (animated), `static` (`.pts-scroll-static`), `paused` (`:hover` / `:focus-within` / `.pts-tape-paused`), `reduced-motion` (`.pts-reduced-motion`), `stale` / `empty` / `updating` | `ticker.css:53-173,229-297`, `contentScript.js:510-649,658-718,788-867` |
| 22 | **Shadow DOM Ticker Item** | `.pts-item` (Holdings, Watchlist, `.pts-crypto` Crypto) | `up` (`.pts-up`), `down` (`.pts-down`), `flat` (`.pts-flat`), `hover`, `stale` (`.pts-item-stale`) | `ticker.css:174-227`, `contentScript.js:720-786` |
| 23 | **Mover & Watchlist Row** | `.mover-item` (Popup Holdings), `.watchlist-item` (Popup Watchlist) | `positive` (`.pnl-positive`), `negative` (`.pnl-negative`), `flat` (`.pnl-flat`), `stale` (`"Stale"`), `unavailable` (`"—"` / `"Unavailable"`) | `popup.html:322-390`, `popup.js:489-513,650-697` |

---

## 3. Flows (9)

1. **First-Run Onboarding -> Setup Wizard -> Live P&L**:
   `background.js:338-347` → Popup Setup Checklist (`popup.js:382-455`) → Options Setup Wizard (`options.html:2335-2358`, `options.js:560-588`) → Portfolio CSV Import (`options.html:2403-2460`) → Popup Holdings Tab (`popup.js:515-636`) + Live Ticker Strip (`contentScript.js:475-555`).
2. **Broker CSV / Demo Sample Import & Portfolio Preview**:
   Options Portfolio Tab (`options.html:2396-2480`) → Select preset (`options.js:809-818`) → Demo sample / Drop zone / File picker → Holdings Preview Table (`options.js:1477-1576`) + Toast (`options.js:1640-1657`).
3. **US Equity Finnhub Key & Encrypted Vault Setup / Unlock / Code Change**:
   Options Data & Diagnostics Tab (`options.html:2518-2584`) → `"Manage Finnhub key"` → Enter API key + Unlock code (`options.js:1039-1082`) → Change unlock code (`options.js:1104-1136`) → Test connection (`options.js:1144-1169`).
4. **India Automatic Pricing Verification**:
   Options Data & Diagnostics Tab → India (Automatic) card (`options.html:2490-2516`) → `"Test connection"` (`options.js:1171-1207`) → `#indiaStatus` badge + Toast.
5. **Watchlist Management (Add & Remove)**:
   Options Watchlist Tab (`options.html:2362-2380`) → Add symbol (`options.js:346-370`) → View/remove (`×`) in Popup Watchlist Tab (`popup.js:638-700`).
6. **Crypto Mode & Wallet CSV Import**:
   Options Crypto Tab (`options.html:2626-2701`) → Select Mode (`off` / `top5` / `manual`) → Search & chips / Wallet CSV import (`options.js:1346-1444`) → Save.
7. **Live Ticker Strip -> Pause -> Per-Site Hide -> Report Layout Problem**:
   Injected Live Ticker Strip (`contentScript.js:475-555`) → Hover / Spacebar pause (`ticker.css:229-237`) → Popup Per-Site Escape Hatch Footer (`popup.html:623-630`, `popup.js:743-800`) → Suspended / Hidden-Site state (`contentScript.js:261-268`).
8. **Appearance, Theme, Speed & Tape Scale Customization**:
   Options Appearance Tab (`options.html:2704-2809`) → Toggles, Hidden sites, Theme, Speed (`5–300s`), Tape Scale → Save (`options.js:1269-1344`) → Syncs to Popup, Options, and Live Ticker Strip.
9. **Diagnostics, Copy-Safe Logs & Setup Error Inspection**:
   Options Data & Diagnostics Tab (`options.html:2812-2853`) → Operational Logs (`options.js:508-544`) → Setup Error Log (`options.js:1578-1638`).

---

## 4. Modes

| Mode Category | Mode / Token / Breakpoint | Behavior | Source (`file:line`) |
|---------------|---------------------------|----------|----------------------|
| **Color Theme** | Dark (default) & `html[data-theme="dark"]` | `--bg: #0c0c0d`, `--bg-surface: #18181a`, gold `#c99724` | `brand.css:12-86,211-239`, `ticker.css:19-33,98-108` |
| **Color Theme** | Light (`@media (prefers-color-scheme: light)` & `html[data-theme="light"]`) | `--bg: #f5f5f7`, `--bg-surface: #ffffff`, darkened gold `#825600` | `brand.css:89-134,181-209`, `ticker.css:35-51,82-96` |
| **Accessibility** | `prefers-reduced-motion: reduce` | Disables press scale, transitions, and ticker marquee | `motion.css:51-58`, `options.html:1160-1177`, `ticker.css:244-297` |
| **Accessibility** | `prefers-reduced-transparency: reduce` & `prefers-contrast: more` | Solid surfaces, strengthened borders | `brand.css:136-178,241-259`, `ticker.css:299-303` |
| **Viewport / Layout** | Popup `340px`; Options `max-width: 980px` (`760px`, `680px`, `480px`) | Fixed popup width; responsive stacked options layout | `popup.html:10-19`, `options.html:1428-1431,2218-2278` |
| **Shadow DOM Tape** | `compact` (`0.92×`), `comfortable` (`1.08×`), `large` (`1.20×`), Fullscreen/Print hide | Scales `34px` strip; hides during fullscreen & print | `ticker.css:54-78,306-308`, `contentScript.js:204-235,886-905` |

---

## 5. Summary Counts

`14 screens, 23 components, 144 variants/states, 9 flows`
