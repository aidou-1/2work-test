#!/usr/bin/env python3
"""Versions A/B/C, annonce du matériel, avis de fin de séance (ressenti qui adapte, exercice remplacé, favori) : Pixel 7, FR/EN, clair/sombre.
Captures d'écran dans /tmp/2work-avis (FR clair) pour validation visuelle."""
import functools, http.server, pathlib, threading, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/2work-avis'); OUT.mkdir(exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ETAPE1 = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  spGarder('boxe', { ...spPref('boxe'), disc: 'anglaise', dur: 35, mat: ['elastique'] });
  ok(spSeance('boxe', 'forceA').v === 0, 'version A proposée d’abord');
  ok(new Set([0, 1, 2].map(v => spSeance('boxe', 'forceA', { v }).plan.map(q => q.id).join())).size === 3, '3 versions différentes');
  lancerSp('boxe', 'forceA', 1, 1); ok(routine.v === 1 && /· B/.test($('pTitle').textContent), 'version B ouverte');
  ok($('pList').querySelectorAll('[data-var]').length === 3, 'choix des versions'); ok(/À préparer|Get ready/.test($('pList').textContent), 'matériel affiché');
  document.querySelector('[data-var="2"]').click(); ok(routine.v === 2, 'version C choisie');
  document.querySelector('[data-var="1"]').click(); ok(routine.v === 1, 'retour en B');
  return 1; }'''
ETAPE2 = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  ok(ecranCourant === 'pret' && attenteMat && /lastique|band/i.test($('pretDesc').textContent), 'attente du matériel');
  $('pretGo').click(); ok(!attenteMat && /^\d$/.test($('pretTime').textContent), 'compte à rebours après « J’ai tout »');
  clearInterval(tPret); return 1; }'''
ETAPE3 = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  // séance faite en entier : fin de séance
  debutSeance = Date.now() - totalPrevu * 1000; terminer();
  ok($('avBloc') && $('prBloc'), 'avis et prochaine fois'); ok(lireHist().pop().v === 1, 'version notée dans l’historique');
  return 1; }'''
ETAPE4 = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  // exercices faits : case « exercices » de la fin, Mes progrès, historique complet
  document.querySelector('.bilan-ex').click(); ok(document.querySelectorAll('#feuille [data-fiche]').length >= 5, 'exercices faits en fin de séance');
  document.querySelector('#feuille [data-fiche]').click(); ok(document.querySelector('#feuille') && !document.querySelector('#feuille [data-fiche]'), 'fiche d’un exercice'); fermerFeuille();
  const hs = lireHist(); for (let i = 0; i < 7; i++) hs.unshift({ ...hs[hs.length - 1], j: '2026-11-0' + (i + 1) }); stocker('historique', JSON.stringify(hs));
  ouvrirProgres(); document.querySelector('.historique [data-hist]').click(); ok(document.querySelectorAll('#feuille [data-fiche]').length >= 5, 'exercices dans Mes progrès'); fermerFeuille();
  $('histTout').click(); ok(document.querySelectorAll('#feuille [data-hist]').length === 8, 'historique complet'); document.querySelector('#feuille [data-hist]').click(); ok(document.querySelectorAll('#feuille [data-fiche]').length >= 5, 'exercices depuis l’historique'); fermerFeuille();
  terminer();
  // trop dur : un tour de moins (ou plus simple), annulable ; juste bien : rien
  document.querySelector('[data-rs="3"]').click(); const c = ajustDe(); ok(Object.keys(c).length, 'trop dur adapte ' + JSON.stringify(c));
  document.querySelector('[data-rs="2"]').click(); ok(!Object.keys(ajustDe()).length, 'juste bien remet la séance');
  // un exercice à changer
  document.querySelector('[data-av="ex"]').click(); const li = document.querySelector('[data-avex]'); ok(li, 'liste des exercices');
  const id = li.dataset.avex; li.click(); const r = document.querySelector('[data-rem]'); ok(r, 'remplaçants proposés pour ' + id);
  const n = r.dataset.rem; r.click(); ok(ajustDe()._rem[id] === n, 'remplacement gardé'); ok(/Prochaine fois|Next time/.test($('avRes').textContent), 'message');
  // favori
  $('avFav').click(); const f = lireFav().pop(); ok(f.sp === 'boxe' && f.code === 'forceA' && f.v === 1, 'favori');
  window._t = { id, n }; return 1; }'''
ETAPE5 = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); };
  // prochaine fois : version C proposée ; en rouvrant la B, l'exercice remplacé est là
  ok(spSeance('boxe', 'forceA').v === 2, 'version suivante proposée');
  lancerSp('boxe', 'forceA', 1, 1); ok(liste.some(e => e.id === _t.n) && !liste.some(e => e.id === _t.id), 'remplacement appliqué');
  ok(/→/.test($('ajustInfo').textContent), 'Modifier montre le remplacement');
  vueFavoris(); ok([...$('choicesF').querySelectorAll('.choice')].some(b => /(Force|Strength) A/.test(b.textContent)), 'favori listé');
  // repos réglable bloc par bloc dans Modifier, gardé pour la prochaine fois
  const r0 = liste.reduce((t, e) => t + e.r, 0); $('ajustBtn').click(); const p = document.querySelector('[data-rp][data-d="15"]:not([disabled])'); ok(p, 'réglage du repos');
  p.click(); ok(liste.reduce((t, e) => t + e.r, 0) > r0 && Object.keys(ajustDe()._r || {}).length === 1, 'repos allongé');
  ok(/repos|rest/.test($('ajustInfo').textContent), 'résumé du repos');
  // réglage général dans l'aperçu : repos entre exercices et récupération entre tours
  ok($('reposPlan').querySelectorAll('[data-rpg]').length === 4, 'deux réglages de repos visibles');
  const r1 = liste.reduce((t, e) => t + e.r, 0); document.querySelector('[data-rpg="_rt"][data-d="15"]').click(); document.querySelector('[data-rpg="_re"][data-d="5"]').click();
  ok(liste.reduce((t, e) => t + e.r, 0) > r1 && ajustDe()._rt === 15 && ajustDe()._re === 5, 'repos généraux appliqués');
  const b0 = planAjuste(routine.plan, { ...ajustDe(), _re: 0, _rt: 0 }); const a1 = planAjuste(routine.plan, ajustDe()); ok(b0.length === a1.length && a1.every((e, i) => b0[i].tr !== 0 || e.r === b0[i].r) && a1.some((e, i) => e.r > b0[i].r), 'échauffement et retour au calme inchangés');
  // puissance : sauts et lancers gardent leur repos complet (pas de circuit à 15 s)
  ok(spSeance('boxe', 'puissance').plan.filter(q => /Sauts|Jumps|Lancers|Throws/.test(q.bn)).every(q => q.r >= 40 || q.t === q.tt), 'repos complet en puissance');
  // échauffement de boxe : 3 versions, fil conducteur
  const e = [0, 1, 2].map(v => seanceEch('boxe', 'standard', v)); ok(new Set(e.map(s => s.exercices.join())).size === 3, 'échauffements différents');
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
            cap = lang == 'fr' and theme == 'light'
            page.evaluate(ETAPE1); cap and page.screenshot(path=str(OUT / '1-apercu.png'))
            page.evaluate("() => $('start').click()"); page.wait_for_timeout(150); cap and page.screenshot(path=str(OUT / '2-materiel.png'))
            page.evaluate(ETAPE2); page.evaluate(ETAPE3); page.evaluate(ETAPE4)
            if cap:
                page.evaluate("() => document.querySelector('#avBloc').scrollIntoView()"); page.wait_for_timeout(200); page.screenshot(path=str(OUT / '3-avis.png'))
            page.evaluate(ETAPE5)
            assert not errors, errors
            print(f'✓ {lang} {theme}')
            c.close()
    b.close()
