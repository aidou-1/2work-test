#!/usr/bin/env python3
"""Invitation à donner son avis en fin de séance : après la 3e séance, un seul rappel 7 séances plus tard (10e au plus tôt), jamais après un avis envoyé.
Pixel 7, FR/EN, clair/sombre. Captures dans /tmp/2work-invitation-avis (FR) pour validation visuelle."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/2work-invitation-avis'); OUT.mkdir(exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
# fin(n) : historique ramené à n séances, puis une séance terminée en entier (la n+1-ième) ; renvoie si l'invitation est affichée
OUTILS = r'''window.fin = n => { const h = lireHist(), e = h[h.length - 1] || {}; stocker('historique', JSON.stringify(Array.from({ length: n }, () => e).filter(x => x.j)));
  if (!h.length && n) throw Error('historique vide');
  lancerSp('boxe', 'forceA', 1, 1); debutSeance = Date.now() - totalPrevu * 1000; terminer(); return !!$('finAvis'); };'''
ETAPES = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  lancerSp('boxe', 'forceA', 1, 1); debutSeance = Date.now() - totalPrevu * 1000; terminer();
  ok(!$('finAvis'), '1re séance : pas d’invitation');
  ok(!fin(1), '2e séance : pas d’invitation');
  ok(fin(2) && lire('avisInvite') === '3', '3e séance : invitation');
  $('finAvisPlus').click(); ok(!$('finAvis'), '« Plus tard » la ferme');
  ok(!fin(3) && !fin(8), 'pas de nouvelle invitation avant la 10e');
  ok(fin(9) && lire('avisInvite') === '-1', 'rappel à la 10e');
  ok(!fin(10) && !fin(29), 'plus jamais ensuite');
  // personne qui a déjà beaucoup de séances : une fois maintenant, le rappel 7 séances plus tard
  stocker('avisInvite', ''); ok(fin(13) && lire('avisInvite') === '14', 'utilisateur ancien : invitation');
  ok(!fin(14) && !fin(19) && fin(20), 'rappel 7 séances plus tard');
  // avis déjà envoyé : jamais d'invitation
  stocker('avisInvite', ''); stocker('avisDonnes', '1'); ok(!fin(5), 'pas d’invitation après un avis');
  stocker('avisDonnes', ''); ok(fin(5), 'invitation à nouveau possible');
  $('finAvisOk').click(); ok(!$('finAvis') && $('avisOk'), '« Donner mon avis » ouvre le formulaire');
  return 1; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for lang in ['fr', 'en']:
        for theme in ['light', 'dark']:
            c = b.new_context(**p.devices['Pixel 7'], color_scheme=theme, reduced_motion='reduce', service_workers='block')
            page = c.new_page(); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/javascript', body='') if any(x in r.request.url for x in ['googleapis.com', 'gstatic.com']) else r.continue_())
            page.goto(f'http://127.0.0.1:{srv.server_port}/')
            page.evaluate('''([lang,theme]) => { localStorage.clear(); stocker('langue',lang); stocker('theme',theme==='dark'?'sombre':'clair'); sessionStorage.setItem('guideInstall','1'); }''', [lang, theme])
            page.reload(); page.wait_for_timeout(700)
            page.evaluate(OUTILS); page.evaluate(ETAPES)
            if lang == 'fr':
                page.evaluate("() => { fermerFeuille(); stocker('avisInvite', ''); fin(2); $('finAvis').scrollIntoView({ block: 'center' }); }"); page.wait_for_timeout(300)
                page.screenshot(path=str(OUT / f'fin-{theme}.png'))
            assert not errors, errors
            print(f'✓ {lang} {theme}')
            c.close()
    b.close()
