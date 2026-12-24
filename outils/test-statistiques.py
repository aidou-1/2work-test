import functools, http.server, pathlib, re, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/2work-audit'); OUT.mkdir(exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([lang, theme]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme === 'dark' ? 'sombre' : 'clair'); sessionStorage.setItem('guideInstall', '1');
  stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  stocker('historique', JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ j: decaler(jourCle(), i - 21), t: 'Étirements ' + i, m: 'seance', s: 1500, n: 8, c: 'complet', ef: 5 })))); }'''
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    for lang in ['fr','en']:
      for theme in ['light','dark']:
        page=browser.new_page(**p.devices['Pixel 7'],color_scheme=theme,reduced_motion="reduce",service_workers='block')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('https://**',lambda route:route.abort())
        page.goto(f'http://127.0.0.1:{srv.server_port}/')
        page.evaluate("l=>stocker('langue',l)",lang)
        page.reload()
        for rempli in [False,True]:
            if rempli:
                page.evaluate(PREPARE,[lang,theme])
                page.reload()
            page.evaluate("ouvrirProgres();ouvrirMoi();ouvrirMesStats()")
            for i in range(6):
                page.evaluate("i=>ouvrirMesStats(i)",i)
                assert page.locator('[data-rub]').count()==6
                assert page.locator('[data-exp]').count()
                page.evaluate("""() => {
                  for (const b of document.querySelectorAll('[data-exp]')) {
                    b.click();
                    if(document.querySelectorAll('#feuille h3 + p').length!==4) throw Error(b.textContent);
                    fermerFeuille();
                  }
                }""")
                if rempli:
                    page.wait_for_timeout(500)
                    page.screenshot(scale="css",path=f'/tmp/stats-{lang}-{theme}-{i}.png')
                    if i in [1,2]:
                        page.evaluate("document.querySelector('[data-exp]').click()")
                        page.wait_for_timeout(300)
                        page.screenshot(scale="css",path=f'/tmp/stats-{lang}-{theme}-info{i}.png')
                        page.evaluate('fermerFeuille()')
        assert not errors,errors
        page.close()
    browser.close()
