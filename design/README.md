# MyTicker design system (machine-readable)

Generated from code for Narada workstream 3d. Do not edit `tokens.json` or `motion.json` by hand: change the source CSS (`brand.css`, `motion.css`) and re-extract.

- `tokens.json`: every CSS custom property in `brand.css` and `motion.css` (69 tokens) in W3C design-token format. Each one has a type, its `:root` value, theme and reduced-transparency overrides under `$extensions.modes` (10 contexts), and `source: "file:line"`.
- `motion.json`: the duration and easing tokens (12), every `@keyframes` across CSS and extension HTML (`pts-scroll`, `panelFadeIn`) with steps and source, and every `prefers-reduced-motion` block (7 sources).
- `tools/extract_css_tokens.py`: the reference extractor (supports comma-separated token files and HTML `<style>` blocks).

Regenerate:

    python3 -I design/tools/extract_css_tokens.py . brand.css,motion.css .

OpenPencil document: `design/myticker.fig`, with `Tokens`, `Motion`, `States`, and `Screens` pages.
