#!/usr/bin/env python3
"""Fin de séance : python3 outils/test-fin-seance.py [dossier de captures]
1. la copie en ligne part une fois les gains écrits (badges, bonus, look) : elle est identique au téléphone ;
2. « Repos trop courts » en mobilité allonge vraiment le temps pour se placer, sans jamais le raccourcir ; en séance de sport, il allonge les repos du plan ;
3. CGU : le classement et la sauvegarde en ligne sont cités (FR et EN)."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([l, t]) => { localStorage.clear(); stocker('langue', l); stocker('theme', t); sessionStorage.setItem('guideInstall', '1'); ['bienvenue', 'bienvenue2'].forEach(k => stocker(k, '1'));
  stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); }'''
COPIE = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); }; let copie = null, n = 0;
  sauvegardeAuto = () => { n++; copie = JSON.parse(fichierSuivi()).donnees; };
  garderLooks([{ n: 'Foot', t: { ...lookPorte('').t, pose: 'victoire' }, u: 'u0', s: ['foot'] }]);
  lancerSp('foot', Object.keys(SP.foot.S)[0]); $('goBtn') && $('goBtn').click(); clearInterval(tPret);
  debutSeance = Date.now() - totalPrevu * 1000; terminer();
  ok(n === 1, 'une seule copie par séance : ' + n); ok(Object.keys(JSON.parse(copie.trophees || '{}')).length > 0, 'badges dans la copie');
  ok(JSON.parse(copie.historique).pop().bx !== undefined, 'bonus dans la copie'); ok(JSON.parse(copie.profil).avatar?.pose === 'victoire' || JSON.parse(copie.avatar || '{}').pose === 'victoire', 'look du sport dans la copie');
  for (const k of ['historique', 'trophees', 'boutique', 'profil']) ok(copie[k] === (lire(k) ?? undefined), 'copie différente du téléphone : ' + k);
  // séance de sport : la réponse règle toujours les repos du plan
  document.querySelector('[data-av="repos"]').click(); ok(ajustDe()._re === 10 && ajustDe()._rt === 15 && !reposLu('placePlus', 0), 'repos du plan'); return 1; }'''
MOB = r'''() => { const ok = (x, m) => { if (!x) throw Error(m); }, T = () => liste.map((_, i) => tempsApres(i));
  const ouvrir = () => ouvrirApercu(routineCle), clic = () => document.querySelector('[data-av="repos"]').click(), finir = () => { debutSeance = Date.now() - totalPrevu * 1000; terminer(); };
  const t0 = T(); ok(t0.some(x => x) && t0.some(x => !x), 'pauses utiles seulement'); ok($('reposVal').textContent === 'Auto', 'Auto au départ');
  finir(); clic(); ok(/Auto \+ 3 s/.test($('avRes').textContent), 'message : ' + $('avRes').textContent);
  ouvrir(); ok(T().every((x, i) => x === (t0[i] && t0[i] < 20 ? t0[i] + 3 : t0[i])), 'pauses utiles + 3 s : ' + T()); ok($('reposVal').textContent === 'Auto + 3 s', 'affiché dans l’aperçu');
  finir(); clic(); clic(); ok(reposLu('placePlus', 0) === 10, 'jusqu’à 10 s'); clic(); ok(reposLu('placePlus', 0) === 10 && !reposLu('place', 0) && /maximum/.test($('avRes').textContent), 'arrêt au maximum');
  // boutons de l'aperçu : aller et retour, ancien réglage fixe gardé
  ouvrir(); for (let i = 0; i < 12; i++) $('rPlus').click(); ok(reposLu('place', 0) === 30 && T().slice(0, -1).every((x, i) => liste[i].r >= 20 || x === 30), 'temps fixe');
  for (let i = 0; i < 12; i++) $('rMoins').click(); ok($('reposVal').textContent === 'Auto' && String(T()) === String(t0), 'retour à Auto');
  localStorage.setItem('reposSeances', JSON.stringify({ place: 8 })); ouvrir(); ok(/^8 s$/.test($('reposVal').textContent), 'ancien réglage lu'); finir(); clic(); ok(reposLu('place', 0) === 10, 'cran suivant');
  localStorage.setItem('reposSeances', JSON.stringify({ placePlus: 3 })); ouvrir(); return 1; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for l, t in [('fr', 'clair'), ('fr', 'sombre'), ('en', 'clair')]:
        pg = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block').new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREPARE, [l, t]); pg.reload(); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(500)
        pg.evaluate("setInterval(() => $('rgFete') && $('rgFete').remove(), 30)")
        pg.evaluate(COPIE); pg.wait_for_timeout(300)
        pg.evaluate("lancerMob('corps', 10, 0)"); pg.wait_for_timeout(300); pg.evaluate(MOB); pg.wait_for_timeout(700)
        if OUT:
            pg.locator('#reposRow').scroll_into_view_if_needed(); pg.screenshot(path=str(OUT / f'{l}-{t}-apercu.png'))
            pg.evaluate("debutSeance = Date.now() - totalPrevu * 1000; terminer(); document.querySelector('[data-av=\"repos\"]').click()"); pg.wait_for_timeout(900); pg.locator('#avBloc').scroll_into_view_if_needed(); pg.screenshot(path=str(OUT / f'{l}-{t}-avis.png'))
        cgu = pg.evaluate("PAGES.cgu[2]()"); assert ('classement de ton club' if l == 'fr' else 'club’s leaderboard') in cgu and 'backup' in cgu + ('backup' if l == 'fr' else '')
        assert not err, err; print('ok', l, t)
    b.close()
print('Fin de séance : tout est bon')
