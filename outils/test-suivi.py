#!/usr/bin/env python3
"""Suivi sportif : carte « à valider » (club d'hier, séance perso), ressenti, activité hors appli, GPX, charge, Mon suivi, sortie des stats après 7 jours.
Pixel 7, FR/EN, clair/sombre. Avec un dossier en argument : captures d'écran. Usage : python3 outils/test-suivi.py [dossier]"""
import functools, http.server, pathlib, threading, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = r'''() => { const auj = jourCle(), wd = j => (new Date(j + "T12:00").getDay() + 6) % 7, hier = decaler(auj, -1), t = Object.keys(typesClub('boxe'));
  marquerVus([...GUIDE, [VERSION_NOUV]]);
  spGarder('boxe', { ...spPref('boxe'), jours: [wd(hier), wd(decaler(auj, -9))], types: { [wd(hier)]: t[t.length - 1] }, clubMin: 90 });
  // séance perso prévue avant-hier, dans la semaine en cours si possible
  stocker('planning', JSON.stringify({ jours: [wd(decaler(auj, -2))], heure: '18:00', clubs: [], prog: '', types: [], choix: {} }));
  // historique ancien : le ratio de charge a 4 semaines de recul
  stocker('historique', JSON.stringify(Array.from({ length: 12 }, (_, i) => ({ j: decaler(auj, -30 + i * 2), t: 'Test', m: 'seance', s: 1800, ef: 6 }))));
  majForme(); return 'ok'; }'''
VERIF = r'''async () => { const ok = (x, m) => { if (!x) throw Error(m); }, auj = jourCle(), hier = decaler(auj, -1), clic = s => document.querySelector(s).click();
  ok($('validCarte').textContent.match(/valider|confirm/i), 'carte à valider affichée');
  const l0 = aValider(); ok(l0[0].type === 'club' && l0[0].j === hier, 'club d’hier en premier ' + JSON.stringify(l0.map(x => x.type + x.j)));
  // faite comme prévu → ressenti : effort 8, plaisir, gêne au genou, 75 min
  clic('[data-sv="ok"]'); ok($('svOk'), 'feuille de ressenti');
  ok(noteClub(lireClubs(), hier, 'boxe'), 'club noté dès « Faite »');
  clic('#svEf [data-v="8"]'); clic('#svPl [data-v="4"]'); clic('#svDl [data-v="1"]'); document.querySelector('#svZ [data-zone="genou"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  $('svMin').value = '75'; $('svNo').value = 'Sparring dur'; clic('#svOk');
  const n = noteClub(lireClubs(), hier, 'boxe'); ok(n.ef === 8 && n.min === 75, 'journal : effort et durée ' + JSON.stringify(n));
  const a = lireActs().find(x => x.src === 'club'); ok(a && a.dl === 1 && a.z[0] === 'genou' && a.pl === 4 && a.no === 'Sparring dur' && chargeAct(a) === 0, 'ressenti du club ' + JSON.stringify(a));
  ok(clubJour('boxe', hier).min === 75, 'durée réelle reprise par le club');
  ok(douleurRessenti().dl === 1 && zonesDouleur().includes('genou'), 'gêne du ressenti prise en compte');
  // modifier le ressenti du club depuis Mon suivi : le journal suit, pas de champ date ni de sport
  feuilleValid({ type: 'club', j: hier, sp: 'boxe', act: a }, 'edit', () => 0); ok(!$('svJ') && !$('svSp'), 'édition club sans date ni sport');
  $('svMin').value = '100'; clic('#svOk'); ok(noteClub(lireClubs(), hier, 'boxe').min === 100, 'journal mis à jour à l’édition');
  // club à venir : l'ancienne feuille (type ou « pas eu lieu »)
  feuilleClub(decaler(auj, 1), 'boxe', () => 0); ok($('fmClOk') && !$('svOk'), 'club futur : ancienne feuille'); fermerFeuille();
  // « Aucune » répondu le matin l'emporte sur la gêne du ressenti
  const F = lireForme(); F[auj] = { h: 8, q: 4, e: 4, c: 1, st: 1, dl: 0, z: [] }; stockerForme(F); ok(!zonesDouleur().length && !(optionRecommandee() || {}).douleur, 'matin sans douleur prioritaire');
  delete F[auj]; stockerForme(F);
  ok(!aValider().some(x => x.type === 'club' && x.j === hier), 'club d’hier sorti de la liste');
  // un club prévu sans réponse depuis plus de 7 jours reste dans la charge (effort habituel) mais n'est plus à valider
  const vieux = decaler(auj, -9); ok(clubsDu(vieux).length && clubsEntre(vieux, vieux).length, 'club prévu gardé dans la charge');
  ok(!aValider().some(x => x.j < decaler(auj, -7)), 'rien de plus de 7 jours à valider');
  // séance perso : « Pas faite » puis vérification
  const p = aValider().find(x => x.type === 'plan');
  if (p) { ok(p.j === decaler(auj, -2), 'séance perso prévue'); repondre(p, 'non'); ok(lirePrevu()[p.j].st === 'non', 'perso : pas faite'); }
  // activité hors appli : course 40 min, 8 km, effort 6
  const c0 = chargeEntre(lireHist(), auj, auj); feuilleValid({ type: 'hors', j: auj }, 'hors', () => 0);
  ok(!$('svDist').hidden === false, 'distance masquée sans sport'); $('svSp').value = 'course'; $('svSp').dispatchEvent(new Event('change')); ok(!$('svDist').hidden, 'distance pour la course');
  clic('#svOk'); ok(/durée|duration/i.test($('svErr').textContent), 'durée obligatoire');
  $('svMin').value = '40'; $('svKm').value = '8.2'; clic('#svEf [data-v="6"]'); clic('#svOk');
  const h = lireActs().find(x => x.src === 'hors'); ok(h && h.km === 8.2 && h.min === 40 && h.sp === 'course', 'activité enregistrée ' + JSON.stringify(h));
  ok(chargeEntre(lireHist(), auj, auj) === c0 + 60, 'charge : 40 × 6 / 4');
  // GPX : 2 points à ~1,11 km, montée de 20 m, 6 min, FC 150
  const G = lireGpx('<gpx xmlns:t="x"><trk><trkseg><trkpt lat="45" lon="4"><ele>100</ele><time>2026-12-19T10:00:00Z</time><extensions><t:hr>140</t:hr></extensions></trkpt><trkpt lat="45.01" lon="4"><ele>120</ele><time>2026-12-19T10:06:00Z</time><extensions><t:hr>160</t:hr></extensions></trkpt></trkseg></trk></gpx>');
  ok(G && Math.abs(G.km - 1.11) < .02 && G.dp === 20 && G.min === 6 && G.fc === 150, 'GPX ' + JSON.stringify(G)); ok(lireGpx('<gpx></gpx>') === null, 'GPX vide');
  // édition puis suppression d'une activité
  feuilleSuivi(); ok(document.querySelectorAll('[data-act]').length === 2, 'liste des activités');
  ok(document.querySelectorAll('.sv-col').length === 1 && document.querySelector('.b8') && document.querySelector('.fm-barres'), 'graphiques');
  // les activités sont hors sauvegarde en ligne
  ok(!JSON.parse(fichierSuivi()).donnees.activites && CLE_APPLI.test('activites'), 'hors sauvegarde en ligne, dans le fichier');
  fermerFeuille(); return 'ok'; }'''
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--no-sandbox'])
    for lang in ['fr', 'en']:
        for theme in ['light', 'dark']:
            c = browser.new_context(**p.devices['Pixel 7'], color_scheme=theme, reduced_motion='reduce', service_workers='block')
            page = c.new_page(); errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/javascript', body='') if any(x in r.request.url for x in ['googleapis.com', 'gstatic.com']) else r.continue_())
            page.goto(f'http://127.0.0.1:{srv.server_port}/')
            page.evaluate('''([lang,theme]) => { localStorage.clear(); stocker('langue',lang); stocker('theme',theme==='dark'?'sombre':'clair'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); }''', [lang, theme])
            page.reload(); page.wait_for_timeout(600)
            page.evaluate(PREP); page.add_style_tag(content='#rgFete, .rg-fete { display: none !important; }'); page.wait_for_timeout(300)
            shot = len(sys.argv) > 1 and (lang == 'fr' or theme == 'light')
            n = f'{lang}-{theme}'
            if shot:
                page.evaluate("ecran('menu')"); page.wait_for_timeout(800); page.evaluate("document.getElementById('rgFete')?.remove(); fermerFeuille(); scrollTo(0,0)"); page.wait_for_timeout(300); page.screenshot(path=f'{sys.argv[1]}/1-accueil-{n}.png')
                page.evaluate("s => document.querySelector(s).click()", '[data-sv="ok"]'); page.wait_for_timeout(300); page.evaluate("s => document.querySelector(s).click()", '#svDl [data-v="1"]'); page.wait_for_timeout(200); page.screenshot(path=f'{sys.argv[1]}/2-ressenti-{n}.png', full_page=False)
                page.evaluate("fermerFeuille(); localStorage.removeItem('activites'); const C = lireClubs(); delete C[decaler(jourCle(), -1)]; stocker('clubJournal', JSON.stringify(C)); majForme();")
                page.evaluate("s => document.querySelector(s).click()", '[data-sv="mod"]'); page.wait_for_timeout(300); page.screenshot(path=f'{sys.argv[1]}/3-modifiee-{n}.png')
                page.evaluate("fermerFeuille()")
            page.evaluate(VERIF)
            if shot:
                page.evaluate("feuilleSuivi()"); page.wait_for_timeout(300); page.screenshot(path=f'{sys.argv[1]}/4-mon-suivi-{n}.png')
                page.evaluate("document.querySelector('.feuille').scrollTop = 900"); page.wait_for_timeout(200); page.screenshot(path=f'{sys.argv[1]}/5-mon-suivi-bas-{n}.png')
                page.evaluate("fermerFeuille(); feuilleValid({ type: 'hors', j: jourCle() }, 'hors', () => 0); $('svSp').value = 'trail'; $('svSp').dispatchEvent(new Event('change'))"); page.wait_for_timeout(200); page.screenshot(path=f'{sys.argv[1]}/6-ajout-{n}.png')
                page.evaluate("fermerFeuille(); ouvrirPlanning('menu')"); page.wait_for_timeout(500); page.locator('#msAct').scroll_into_view_if_needed(); page.wait_for_timeout(200); page.screenshot(path=f'{sys.argv[1]}/7-ma-semaine-{n}.png')
            assert not errors, (n, errors)
            print('ok', n)
    browser.close()
srv.shutdown()
