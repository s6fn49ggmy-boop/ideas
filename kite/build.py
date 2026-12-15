#!/usr/bin/env python3
"""Builds Kite into one standalone, installable index.html.

Inlines src/style.css, the photos in assets/ (as base64), the globe's land dots
and the scripts in src/, so the app works from a single file and offline.
"""
import base64, json, pathlib

root = pathlib.Path(__file__).parent
S = root / "src"
assets = {p.stem: "data:image/jpeg;base64," + base64.b64encode(p.read_bytes()).decode()
          for p in sorted((root / "assets").glob("*.jpg"))}
dots = (root / "assets/dots.json").read_text().strip()
css = (S / "style.css").read_text()
# Display serif + mono are bundled (latin subset, SIL OFL) so the look holds offline.
FONTS = [("Instrument Serif", "InstrumentSerif-400", "normal", "400"), ("Instrument Serif", "InstrumentSerif-400i", "italic", "400"),
         ("JetBrains Mono", "JetBrainsMono", "normal", "100 800")]
fontcss = "".join(f"@font-face{{font-family:'{f}';font-style:{st};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,"
                  f"{base64.b64encode((root / 'assets/fonts' / (n + '.woff2')).read_bytes()).decode()}) format('woff2')}}\n" for f, n, st, w in FONTS)
scripts = "".join(f"<script>\n{(S / n).read_text()}\n</script>\n" for n in ["qr.js", "globe.js", "data.js", "app.js"])

html = f"""<!doctype html>
<html lang="en" data-standalone="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Kite">
<meta name="theme-color" content="#060607">
<meta name="color-scheme" content="dark">
<meta name="description" content="Kite: meet people IRL, keep them. An open-source social app front end.">
<title>Kite</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>
{fontcss}{css}
</style>
</head>
<body>
<div id="amb" aria-hidden="true"></div>
<main id="app"></main>
<div id="layer"></div>
<div id="toast" role="status" aria-live="polite"></div>
<script>window.ASSETS={json.dumps(assets)};window.LAND_DOTS={dots};</script>
{scripts}</body>
</html>
"""
(root / "index.html").write_text(html)
print(f"wrote index.html ({len(html) / 1e6:.2f} MB, {len(assets)} photos)")
