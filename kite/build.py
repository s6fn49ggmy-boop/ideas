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
{css}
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
