"""Compagnon et bestiaire : python3 outils/test-compagnon.py [dossier de captures]
Adoption réservée aux gardiens vaincus, croissance par jours actifs, bonus figé et plafonné, ligue et XP de niveau inchangés, changement de compagnon sans double compte,
rien de nouveau pendant la séance ni à la fin, créatures d'événement montrées seulement si leur image existe, sauvegarde."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([lang, theme, n]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme); sessionStorage.setItem('guideInstall', '1'); stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  stocker('historique', JSON.stringify([...Array(n)].map((_, i) => ({ j: decaler(jourCle(), i - n), t: 'Sport', m: 'seance', s: 1500, n: 6, c: 'foot', bx: 0 })))); }'''
with sync_playwright() as p:
    nav = p.chromium.launch(args=['--no-sandbox'])
    for lang, theme in [('fr', 'clair'), ('fr', 'sombre'), ('en', 'clair')]:
        pg = nav.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block'); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None); pg.route('https://**', lambda r: r.abort())
        def vue(n, plein=False):
            pg.wait_for_timeout(900)
            if OUT: pg.screenshot(path=str(OUT / f'{lang}-{theme}-{n}.png'), full_page=plein)
        def debut(n): pg.evaluate(PREPARE, [lang, theme, n]); pg.reload(); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(600)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/')
        # nouvel utilisateur : rien à adopter, silhouettes, pas d'erreur
        debut(1); pg.evaluate("ouvrirArene('compagnon')"); assert pg.locator('#cpOk').count() == 0 and pg.locator('.cp-choix .ombre').count() == 6; vue('vide')
        pg.evaluate("ouvrirArene('bestiaire')"); assert pg.locator('[data-btong]').count() == 2
        debut(75); A = pg.evaluate('adoptables()'); assert A, 'aucun gardien vaincu avec 75 jours de sport'; id = A[0]
        pg.evaluate("ouvrirArene('plus')"); vue('tuiles', True); pg.click('[data-arv=compagnon]'); vue('avant'); pg.click('#cpOk'); assert pg.evaluate('lireCp().id') == id and pg.evaluate(f"joursCp('{id}')") == 0
        # bonus figé, plafonné, et sans effet sur la ligue ni le niveau
        r = pg.evaluate('''id => { const jeu = () => { RGC.cle = ''; const c = etatJeu().cur; return { pr: c.pr, xp: xpTotal(), d: ennemi(c).d, sais: c.xp, or: piecesIle() }; }, R = {}, h0 = lireHist();
          for (const k of Object.keys(BOOST)) { stocker('compagnon', JSON.stringify({ id: k, de: jourCle(), j: { [k]: 12 } })); const h = h0.concat({ j: jourCle(), t: 'x', m: k === 'abysse' ? 'calme' : 'seance', ...(k === 'braise' && { ca: 1 }), s: 1500, n: 6, c: 'foot', bx: 0 }), x = h[h.length - 1];
            stocker('historique', JSON.stringify(h)); const sans = jeu(); compagnonSeance(x, h0); stocker('historique', JSON.stringify(h)); R[k] = [x.cb || 0, sans, jeu()]; }
          const y = { j: jourCle(), t: 'x', m: 'seance', s: 36000 }; stocker('compagnon', JSON.stringify({ id: 'orage', de: jourCle(), j: { orage: 40 } })); compagnonSeance(y, h0); const z = { ...y, cp: undefined, cb: undefined }; compagnonSeance(z, h0.concat(y));
          stocker('historique', JSON.stringify(h0)); stocker('compagnon', JSON.stringify({ id, de: jourCle(), j: {} })); return { R, max: y.cb, reste: z.cb || 0 }; }''', id)
        for k, (cb, a, b) in r['R'].items():
            assert a['pr'] == b['pr'] and a['xp'] == b['xp'], (k, a, b)
            if k not in ('eclipse', 'givre'): assert cb > 0, k
        assert r['R']['orage'][2]['or'] - r['R']['orage'][1]['or'] == r['R']['orage'][0] and r['R']['solstice'][2]['sais'] - r['R']['solstice'][1]['sais'] == r['R']['solstice'][0], r
        # Loup : 2 jours actifs dans la semaine, rien ; 3 jours, le bonus
        w = pg.evaluate('''() => { const l = decaler(lundiDe(), -7), J = n => ({ j: decaler(l, n), t: 'x', m: 'seance', s: 1500 }), o = lire('compagnon'); stocker('compagnon', JSON.stringify({ id: 'givre' })); const a = J(1), b = J(2); compagnonSeance(a, [J(0)]); compagnonSeance(b, [J(0), J(1)]); stocker('compagnon', o); return [a.cb || 0, b.cb || 0]; }'''); assert w[0] == 0 and w[1] > 0, w
        assert r['max'] == 15 and r['reste'] == 0, r   # 10 % de 150 XP par jour au plus
        # jours ensemble : deux séances le même jour n'en font qu'un ; changer puis revenir ne compte pas deux fois
        n = pg.evaluate('''id => { const h = lireHist(); h.push(...[1, 2].map(() => ({ j: jourCle(), t: 'x', m: 'seance', s: 1500, n: 6, c: 'foot', bx: 0 }))); stocker('historique', JSON.stringify(h)); const a = joursCp(id); choisirCp(''); choisirCp(id); return [a, joursCp(id)]; }''', id); assert n == [1, 1], n
        assert pg.evaluate("'compagnon' in donneesAppli()")
        pg.evaluate(f"stocker('compagnon', JSON.stringify({{ id: '{id}', de: jourCle(), j: {{ '{id}': 12 }} }})); cpVu = ''; ouvrirArene('compagnon')"); vue('compagnon', True); assert pg.locator('.cp-stades .ici').count() == 1
        larg = "[...document.querySelectorAll('#oCorps *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || e.closest('svg') || r.right <= innerWidth + 1; })"; assert pg.evaluate(larg)
        pg.evaluate("ouvrirArene('bestiaire')"); vue('bestiaire', True); assert pg.evaluate(larg) and pg.locator('.bt-grille button').count() == 18 and pg.locator('.bt-grille .vu').count() >= 1
        pg.locator('.bt-grille button:not(.vu)').first.click(); assert pg.locator('.bt-fiche .ombre').count() == 1
        # second gardien : une semaine sur deux, jamais pour une semaine déjà jouée avant le 4 janvier 2027
        assert pg.evaluate("[formeDe({ w: 2, l: '2026-12-07' }), formeDe({ w: 6, l: '2027-01-04' }), formeDe({ w: 5, l: '2027-02-22' }), formeDe({ w: 7, l: '2027-01-11', boss: 1 })]") == [0, 2, 0, 1]
        assert pg.evaluate("MONDES.every(M => FORMES.every(f => nomForme(M[0], f) && histoireDe(M[0], f)) && [0, 1, 2].every(s => imCp(M[0], s))) && EVENEMENTS.length === evenementsPrets().length")
        # images d'événement présentes : l'onglet apparaît
        pg.evaluate("btOng = 'ev'; ouvrirArene('bestiaire')"); vue('evenements'); assert pg.locator('.bt-grille button').count() == 6 and not pg.evaluate("/undefined|NaN|Invalid/.test($('oCorps').textContent)")
        pg.evaluate("ouvrirArene('accueil')"); assert pg.locator('.ar-cp').count() == 1; vue('ile')
        for j, n in [(0, 'petit'), (30, 'adulte')]: pg.evaluate(f"stocker('compagnon', JSON.stringify({{ id: '{id}', de: decaler(jourCle(), 1), j: {{ '{id}': {j} }} }})); ouvrirArene('compagnon')"); vue(n)
        pg.evaluate("(() => { const e = ennemi; window.formeDe0 = 1; ouvrirFeuilleInfo('x', MONDES.map(M => bossSvg(M, 2)).join('')); })()"); assert pg.locator('#feuille .bs-img').count() == 6
        # onglet Moi : à côté du personnage, déplaçable, masquable, au repos, et sur l'image à partager ; le tout sans toucher au reste du décor
        pg.evaluate("fermerFeuille && fermerFeuille()") if pg.evaluate("typeof fermerFeuille === 'function'") else None
        pg.evaluate("stocker('boutique', JSON.stringify({ a: ['o5'], obj: ['o5'], p3: { o5: [3, 4] }, pos: {} })); moiVue = 'compagnon'; ouvrirMoi()"); vue('moi', True); cp = pg.locator('.scene-devant [data-obj=cp]')
        assert cp.count() == 1 and pg.evaluate("sceneSvg().includes('data-obj=\"cp\"')") and pg.locator('.cp-rayon .article').count() == 6 and pg.locator('.cp-rayon .mis').count() == 1
        assert pg.evaluate("[...document.querySelectorAll('.moi-onglets button')].every(b => b.scrollWidth <= b.clientWidth)")
        assert pg.evaluate("[...document.querySelectorAll('.cp-boutons button')].every(b => b.scrollWidth <= b.clientWidth) && [...document.querySelectorAll('.cp-rayon img.ombre')].every(i => getComputedStyle(i).filter.startsWith('brightness(0)'))")
        pg.evaluate("scrollTo(0, 0)"); b = pg.locator('.scene-devant [data-obj=cp] image').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 60, y - 20, steps=4); pg.mouse.up()
        P = pg.evaluate("lireBoutique()"); assert P['pos']['cp'][0] > 30 and P['p3'] == {'o5': [3, 4]}, P
        pg.click('[data-raz]'); P = pg.evaluate("lireBoutique()"); assert 'cp' not in P['pos'] and P['p3'] == {'o5': [3, 4]}, P
        pg.click('[data-cpvoir]'); assert cp.count() == 0 and pg.evaluate("lireCp().id") == id; pg.click('[data-cpvoir]'); assert cp.count() == 1
        pg.click('.cp-boutons [data-cpm="0"]'); assert cp.count() == 0 and pg.evaluate("lireCp().id") == '' and pg.evaluate(f"joursCp('{id}')") == 30
        pg.click(f'[data-cpm={id}]'); assert cp.count() == 1 and not pg.evaluate("/undefined|NaN/.test($('moiCorps').textContent)")
        assert not err, err; print(lang, theme, 'ok'); pg.close()
    nav.close()
print('Compagnon et bestiaire : tout est bon')
