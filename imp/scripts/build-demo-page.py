# Turns a demo web export (EXPO_PUBLIC_DEMO=1 expo export --platform web) into one self-contained
# index.html: the app script, the fonts it uses and its icons are inlined. Used by `npm run demo:build`.
import base64, glob, os, re, sys
D, out = sys.argv[1], sys.argv[2]
js_path = glob.glob(os.path.join(D, '_expo/static/js/web/entry-*.js'))[0]
js = open(js_path, encoding='utf-8').read()
USED = ('400Regular', '500Medium', '600SemiBold', '700Bold', '800ExtraBold')
def repl(m):
    p = m.group(1)
    f = os.path.join(D, p.lstrip('/'))
    if p.endswith('.ttf'):
        if not any('/%s/' % w in p for w in USED): return '""'
        mime = 'font/ttf'
    elif p.endswith('.png'): mime = 'image/png'
    else: return m.group(0)
    if not os.path.exists(f): return m.group(0)
    return '"data:%s;base64,%s"' % (mime, base64.b64encode(open(f, 'rb').read()).decode())
js, n = re.subn(r'"(/assets/[^"]+)"', repl, js)
js = js.replace('</script', '<\\/script')
html = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Imp demo</title>
<meta name="claude:search" content="A clickable demo of Imp, a social app for young people building side hustles, brands and creative projects. Sign up, go through onboarding, edit your profile and browse sample people. Dark, minimal design with frosted glass panels, big bold type and a floating dock.">
<meta name="theme-color" content="#000000">
<style>
html,body{height:100%;margin:0;background:#000;color:#f3f3f4}
body{overflow:hidden}
#root{display:flex;height:100%;flex:1}
#boot{position:fixed;inset:0;display:grid;place-items:center;font:600 15px/1.4 system-ui,sans-serif;color:#8b8b93}
@media (min-width:600px){body{background:#0b0b0d}#root{max-width:430px;margin:0 auto;box-shadow:0 0 0 1px #1c1c20}}
</style>
</head>
<body>
<div id="boot">Loading Imp…</div>
<div id="root"></div>
<script>
// The app routes on the page path. Inside the viewer the path is the artifact's own,
// so start it at "/" (keeping any #hash).
try { if (location.pathname !== '/') history.replaceState(null, '', '/' + location.hash); } catch (e) { window.__impPathError = String(e); }
</script>
<script>
''' + js + '''
</script>
<script>{const b=document.getElementById('boot');const t=setInterval(()=>{if(document.getElementById('root').childElementCount){b.remove();clearInterval(t)}},100)}</script>
</body>
</html>
'''
open(out, 'w', encoding='utf-8').write(html)
print('replaced', n, 'size', os.path.getsize(out))
