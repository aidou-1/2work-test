# Données abîmées, cohérence de l'accueil, charge totale, blocs collés, et vrai mode hors ligne (service worker, deux sites sur le même domaine)
import functools, http.server, pathlib, shutil, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class Srv(http.server.ThreadingHTTPServer):
    def handle_error(self, *a): pass
tmp = pathlib.Path(tempfile.mkdtemp())
for n in ['a', 'b']: (tmp / n).mkdir(); [(tmp / n / f.name).symlink_to(f) for f in ROOT.iterdir() if f.name not in ('.git', 'sw.js')]
sw = (ROOT / 'sw.js').read_text(); (tmp / 'a' / 'sw.js').write_text(sw); (tmp / 'b' / 'sw.js').write_text(sw.replace('const V = "2work-v', 'const V = "2work-vAUTRE'))
srv = Srv(('127.0.0.1', 0), functools.partial(Muet, directory=str(tmp))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
PREP = '''() => { localStorage.clear(); stocker('langue','fr'); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  stocker('historique', JSON.stringify(Array.from({ length: 60 }, (_, i) => ({ j: decaler(jourCle(), i - 60), t: 'S' + i, m: 'seance', s: 1500, n: 8, c: 'boxe', ef: 6 })))); }'''
COLLES = '''() => { const S = [...document.querySelectorAll('.carte,.reglage,.prog-carte,.choice,.sec,.primary')].filter(e => e.offsetParent && getComputedStyle(e).position !== 'fixed');
  return S.map(e => [e, e.nextElementSibling]).filter(([e, n]) => S.includes(n)).map(([e, n]) => [e, n, n.getBoundingClientRect().top - e.getBoundingClientRect().bottom, n.getBoundingClientRect().top - e.getBoundingClientRect().top]).filter(x => x[3] > 5 && x[2] < 2).map(x => x[0].innerText.slice(0, 25) + ' / ' + x[1].innerText.slice(0, 25) + ' : ' + x[2]); }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox']); D = p.devices['Pixel 7']
    c = b.new_context(**D, service_workers='block'); pg = c.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.route('https://**', lambda r: r.abort())
    def ouvre(js=''):
        pg.goto(U + 'a/'); pg.evaluate(PREP); js and pg.evaluate(js); pg.goto(U + 'a/'); pg.wait_for_timeout(500); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(500)
    # 1. des clés d'une forme inattendue n'empêchent plus l'ouverture
    ouvre("['profil','planning','forme','activites','suiviPrevu','avatar','boutique','charges','tests','corps','objectifs','trophees','favoris'].forEach((k,i) => localStorage.setItem(k, ['5','[]','{}','\"x\"'][i % 4]))")
    for f in ['ouvrirProgres()', 'ouvrirMoi()', 'ouvrirPlanning()', "ouvrirArene('accueil')", 'ouvrirMesStats(2)', "ecran('menu')"]: pg.evaluate(f)
    assert not err, err
    # 2. jour de repos dans Ma semaine : la carte du sport ne propose pas de séance dure ; sans jours choisis, pas de faux « repos »
    ouvre("const d = jourSemaine(); spGarder('boxe', { ...spPref('boxe'), jours: [(d + 3) % 7] }); stocker('planning', JSON.stringify({ jours: [(d + 1) % 7], heure: '18:00' }))")
    if not pg.evaluate("!!semaineComplete().jours[jourSemaine()].mob"): assert 'repos' in pg.evaluate("$('semaineCarte').innerText.toLowerCase()")
    assert pg.evaluate("propositionsSp('boxe').l.every(o => !o.c || !durSp('boxe', o.c))"), 'séance dure un jour de repos'
    ouvre("spGarder('boxe', { ...spPref('boxe'), jours: [(jourSemaine() + 3) % 7] })"); assert 'fait partie du plan' not in pg.evaluate("$('semaineCarte').innerText")
    # 3. une activité hors appli compte dans la charge sur 8 semaines et coupe le rappel du jour
    a = pg.evaluate('[chargeSemaine(lundiDe()), bougeAuj()]'); pg.evaluate("stocker('activites', JSON.stringify([{ j: jourCle(), sp: 'velo', min: 60, ef: 8 }]))"); z = pg.evaluate('[chargeSemaine(lundiDe()), bougeAuj()]')
    assert z[0] == a[0] + 120 and not a[1] and z[1], (a, z)
    # 4. série et vitalité : club validé et activité notée comptent ; club seulement prévu ou « pas eu lieu » non ; ni XP, ni PR, ni badge
    ouvre("stocker('historique', JSON.stringify(lireHist().slice(-6).map((x, i) => ({ ...x, j: decaler(jourCle(), i - 9) }))))")
    E = "[series().cur, vitalite(), xpTotal(), etatJeu().cur.pr, solde(), statsGlobales().best]"
    a = pg.evaluate(E); assert a[0] == 0 and a[5] == 6, a
    pg.evaluate("spGarder('boxe', { ...spPref('boxe'), jours: [0,1,2,3,4,5,6] })"); assert pg.evaluate(E) == a, 'un club seulement prévu ne compte pas'
    pg.evaluate("stocker('clubJournal', JSON.stringify({ [decaler(jourCle(), -3)]: { boxe: { t: 'tech', ef: 6 } }, [decaler(jourCle(), -2)]: { boxe: { t: 'tech', ef: 6 } }, [decaler(jourCle(), -1)]: { boxe: { t: 'non', ef: 6 } } }))")
    pg.evaluate("stocker('activites', JSON.stringify([{ id: 'a', j: jourCle(), src: 'hors', sp: 'velo', min: 40, ef: 5 }]))"); z = pg.evaluate(E)
    assert z[0] == 9 and z[1] > a[1] and z[2:] == a[2:], (a, z)   # 6 + 2 clubs + aujourd'hui, joker sur le club qui n'a pas eu lieu
    # 5. accueil : une seule carte Aujourd'hui, un seul bouton de lancement, le reste replié ; charge en 2 graphiques
    ouvre("spGarder('boxe', { ...spPref('boxe'), jours: [(jourSemaine() + 3) % 7] })"); assert pg.evaluate("$('aujCarte').contains($('scGo')) && $('aujCarte').contains($('quickCarte')) && !$('aujCarte').querySelector('details').open")
    assert pg.evaluate("document.querySelectorAll('#aujCarte [data-jk]').length") <= 2; pg.locator('#scGo').tap(); pg.locator('#fmPasser').tap(); pg.wait_for_timeout(500); assert pg.evaluate('ecranCourant') == 'preview'
    pg.evaluate('ouvrirMesStats(2)'); assert pg.evaluate("document.querySelectorAll('#oCorps .sv-col, #oCorps .b8').length") == 2
    for f in ['ouvrirProgres()', *[f'ouvrirMesStats({i})' for i in range(6)], "$('nProgs').click()", "$('reglagesBtn').click()"]: pg.evaluate(f); pg.wait_for_timeout(250); r = pg.evaluate(COLLES); assert not r, (f, r)
    assert not err, err; c.close()
    # 6. hors ligne : le site a marche encore après l'ouverture du site b (même domaine, autre version)
    c = b.new_context(**D); pg = c.new_page()
    for s in 'ab': pg.goto(U + s + '/'); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.wait_for_timeout(2500)
    c.set_offline(True); srv.shutdown(); srv.server_close()
    for s in 'ab':
        pg.goto(U + s + '/'); pg.wait_for_timeout(600); assert pg.evaluate("typeof ouvrirProgres === 'function' && typeof ouvrirArene === 'function' && typeof ouvrirMesStats === 'function'"), 'hors ligne cassé : ' + s
    b.close()
shutil.rmtree(tmp)
