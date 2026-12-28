"""Classement de club : python3 outils/test-classement.py [dossier de captures]
Faux serveur (aucun appel à Firebase) : accord décoché, moins de 15 ans, calcul des points et des ex aequo, cadre du podium, fiche piégée,
score jamais baissé par un second téléphone, retrait, éditeur de carte, clair et sombre, français et anglais."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([lang, theme]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme); sessionStorage.setItem('guideInstall', '1'); stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  const l = lundiDe(); stocker('historique', JSON.stringify([...Array(40)].map((_, i) => ({ j: decaler(l, i - 40), t: 'Sport', m: 'seance', s: 1500, n: 6, c: 'foot' })).concat([0, 0, 0].map(() => ({ j: l, t: 'Sport', m: 'seance', s: 1500, n: 6, c: 'boxe' }))))); }'''
SERVEUR = '''nais => { const l = lundiDe(), av = decaler(l, -7), k = etatJeu().cur.k, F = (id, pseudo, w, pw, sa, r, car) => ({ id, pseudo, s: l, w, pw, k, sa, r, car });
  window.BASE = [F('u1', 'Lina_boxe', 860, 700, 3120, 12, 'f|3|0|0|1|0|t8|b4|c1|a8|victoire|S1_mur|u1|n5|4'), F('u2', 'Karim', 745, 900, 2890, 10, 'g|3|0|4|0|0|t4|b2|c3|a6|garde|m4|u0|M_boxe_20|3'), F('u3', 'Ines69', 610, 0, 2710, 9, 'f|1|4|0|1|0|t9|b4|c4|a5|debout|m3|u0|n3|3'),
    F('u4', 'Tom', 610, 300, 1480, 7, 'g|0|3|2|0|0|t6|b0|c1|a1|debout|L5m|u0|n2|2'), F('u5', 'Sarah', 80, 0, 1320, 6, 'f|4|0|3|1|0|t3|b1|c2||debout|m5|u0|n4|2'), F('u6', 'Repos', 0, 0, 90, 1, ''),
    F('u7', '<img src=x onerror="window.PIEGE=1">', 40, 0, 40, 99, 'x|9|9|9|9|9|<b>|constructor|__proto__|a1,"><script>|toString|m0);x|u0|<i>|8'), { ...F('u8', 'Ancien', 999, 0, 0, 3, ''), s: av }];
  window.JOURNAL = []; const note = (n, f) => async (...a) => { JOURNAL.push([n, ...a]); return f(...a); }, moi = () => BASE.find(d => d.id === 'moi') || null;
  SV = { lireClassement: async () => BASE.map(d => ({ ...d })), monClassement: async () => moi() && { ...moi() }, entrerClassement: note('entrer', (c, p, v) => { BASE.push({ id: 'moi', pseudo: p, ...v }); }), majClassement: note('maj', (c, p, v) => { Object.assign(moi(), v); }),
    sortirClassement: note('sortir', () => { BASE = BASE.filter(d => d.id !== 'moi'); }), reglerClassement: note('regler', () => {}),
    ...Object.fromEntries(['ecouterSeances', 'ecouterDemandes', 'ecouterMembres', 'ecouterPrevSem', 'ecouterMineurs'].map(n => [n, () => () => {}])), purgerAnciens: async () => {}, maPrev: async () => null };
  Object.assign(CL, { u: { uid: 'moi', pseudo: 'Aidou_test' }, nais, clubs: [{ id: 'c1', nom: 'Boxing Test', sport: 'Boxe', role: 'membre', clst: true }], vue: 'club', c: 'c1', onglet: 'classement' }); clsMode = 'w'; ecran('clubs', rendu); }'''
with sync_playwright() as p:
    nav = p.chromium.launch(args=['--no-sandbox'])
    for lang, theme in [('fr', 'clair'), ('fr', 'sombre'), ('en', 'clair')]:
        pg = nav.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block'); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREPARE, [lang, theme]); pg.reload(); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(700)
        vue = lambda n, plein=False: (pg.wait_for_timeout(1100), OUT and pg.screenshot(path=str(OUT / f'{lang}-{theme}-{n}.png'), full_page=plein))
        pg.evaluate(SERVEUR, '2015-01-01'); pg.wait_for_selector('.ct-podium'); vue('invite')
        # moins de 15 ans : deux cases, décochées ; rien n'est envoyé sans elles
        pg.click('#ctEntrer'); assert pg.locator('#feuille input:checked').count() == 0 and pg.locator('#cpParent').count() == 1
        pg.check('#cpOk'); pg.click('#cpGo'); assert pg.evaluate('JOURNAL.length') == 0 and pg.locator('#cpErr').inner_text(); pg.click('#fsFermer')
        pg.evaluate(SERVEUR, '1999-01-01'); pg.wait_for_selector('#ctEntrer'); pg.click('#ctEntrer'); assert pg.locator('#cpParent').count() == 0; vue('accord')
        pg.check('#cpOk'); pg.click('#cpGo'); pg.wait_for_selector('.ct-moi')
        e = pg.evaluate('JOURNAL[0]'); assert e[0] == 'entrer' and sorted(e[3]) == ['car', 'k', 'pw', 'r', 's', 'sa', 'w'] and e[4] is False, e   # rien d'autre que les points, la ligue et la carte
        assert 150 <= e[3]['w'] <= 150 + 120, e   # trois séances le même jour : plafond de 150 PR (+ défis)
        assert pg.evaluate("/^[A-Za-z0-9_,|]{0,300}$/.test(maCarte())")   # même format que firestore.rules
        T = {m['id']: m for m in pg.evaluate("clsCalcul().map(({ id, rang, val, place, r }) => ({ id, rang, val, place, r }))")}
        assert T['u3']['rang'] == T['u4']['rang'] == 3 and 'u6' not in T and 'u8' not in T and T['u7']['r'] == 18, T   # ex aequo ; sans point ou semaine passée : pas montré
        assert pg.evaluate("clsListe.length") == 9 and T['u1']['place'] == 3 and T['u2']['place'] == 2, T   # podium de la semaine passée : Ancien 999, Karim 900, Lina 700… et moi (1050 au plus)
        assert pg.evaluate("window.PIEGE") is None and pg.locator('.ct-liste script, .ct-liste button img').count() == 0
        vue('classement', True); assert pg.evaluate("[...document.querySelectorAll('#clOng *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || e.closest('svg') || r.right <= innerWidth + 1; })")
        petits = pg.evaluate("[...document.querySelectorAll('#clOng button')].filter(b => b.offsetHeight && b.offsetHeight < 44 && !b.classList.contains('lien')).map(b => b.textContent)"); assert not petits, petits
        pg.locator('.ct-marche').nth(1).click(); vue('carte-membre'); pg.click('#fsFermer')
        pg.locator('.ct-modes button').nth(1).click(); assert pg.evaluate("clsCalcul()[0].id") in ('u1', 'moi')
        pg.locator('.ct-modes button').nth(0).click()
        # second téléphone : un score plus haut déjà en ligne n'est jamais baissé, et rien n'est renvoyé si rien ne change
        r = pg.evaluate("(async () => { BASE.find(d => d.id === 'moi').w = 500; JOURNAL = []; const d = await clsSync('c1'); return [d.w, JOURNAL.length]; })()"); assert r == [500, 0], r
        # éditeur : article verrouillé essayable mais pas enregistrable, puis décor gratuit enregistré sans perdre la boutique
        pg.evaluate("stocker('boutique', JSON.stringify({ ...lireBoutique(), a: ['m1', 'a1'], obj: ['o1'] }))")
        pg.click('#ctCarte'); vue('editeur'); pg.click('[data-ong=cadre]'); pg.click('[data-cadre="6"]'); assert pg.locator('#ceOk').is_disabled(); vue('verrou'); pg.click('[data-cadre="0"]')
        pg.click('[data-ong=decor]'); vue('decor'); pg.click('[data-art=m1]'); assert pg.locator('#ceOk').is_enabled(); pg.click('#ceOk'); pg.wait_for_selector('#feuille', state='detached')
        b = pg.evaluate('lireBoutique()'); assert b['a'] == ['m1', 'a1'] and b['obj'] == ['o1'] and b['mur'] == 'm1' and b['cadre'] == 0, b
        assert pg.evaluate("lireCarte(BASE.find(d => d.id === 'moi').car).mur") == 'm1'
        # égalités : personne devancé, pas de cadre ; à égalité en tête, pas d'avance annoncée ; membre déjà passé au lundi suivant (autre fuseau) toujours classé
        x = pg.evaluate("(() => { const g = clsListe, l = lundiDe(), F = (id, w, pw, s = l) => ({ id, pseudo: id, s, w, pw, k: 1, sa: 0, r: 0, car: '' }); clsListe = [F('a', 90, 50), F('b', 90, 50), F('c', 0, 70, decaler(l, 7))]; const t = clsCalcul(); clsListe = g; return t.map(m => [m.id, m.rang, m.place]); })()"); assert x == [['a', 1, 0], ['b', 1, 0], ['c', 3, 0]], x
        # cadre de la meilleure ligue : suit les prochaines ligues
        assert pg.evaluate("cadreDe({ cadre: 9 }) === cadreMax()")
        # nouveau téléphone : la fiche en ligne garde sa carte et ce téléphone prend le relais
        y = pg.evaluate("(async () => { clsGarder('c1', null); const av = BASE.find(d => d.id === 'moi').car = 'g|2|2|0|0|0|t1|b0|c0||debout|m0|u0|n0|0'; const d = await clsSync('c1'); return [d.car === av, 'c1' in clsOn()]; })()"); assert y == [True, True], y
        # fin de séance : la fiche suit ; retrait : tout est effacé et plus rien ne part
        pg.evaluate("window.serveurPret = async () => true; stocker('clubCompte', '1'); BASE.find(d => d.id === 'moi').w = 0; JOURNAL = []"); pg.evaluate("clsSyncTout()"); assert pg.evaluate("JOURNAL.length") == 1
        pg.click('#ctSortir'); pg.click('#ctSortir'); pg.wait_for_selector('#ctEntrer'); assert pg.evaluate("[BASE.some(d => d.id === 'moi'), Object.keys(clsOn()).length]") == [False, 0]
        pg.evaluate("JOURNAL = []; clsSyncTout()"); assert pg.evaluate("JOURNAL.length") == 0
        # classement fermé : onglet invisible pour un membre, proposé au coach
        pg.evaluate("CL.clubs[0].clst = false; rendu()"); assert pg.locator('[data-ong=classement]').count() == 0
        pg.evaluate("CL.clubs[0].role = 'coach'; CL.onglet = 'classement'; rendu()"); pg.wait_for_selector('#ctOn'); vue('coach')
        assert not err, err; print(lang, theme, 'ok'); pg.close()
    nav.close()
print('Classement : tout est bon')
