"""Personnage vivant, looks et couleurs : python3 outils/test-looks.py [dossier de captures]
Looks gardés, portés, liés à un sport (un seul look par sport), appliqués une fois par séance ; pièces non possédées écartées ; réactions, record fêté une fois,
animations coupées si demandé, couleurs relues dans la carte de club, sauvegarde."""
import pathlib, sys, threading, functools, http.server
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([lang, theme]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme); sessionStorage.setItem('guideInstall', '1'); stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0])])); stocker('nouvVu', VERSION_NOUV);
  stocker('historique', JSON.stringify([...Array(40)].map((_, i) => ({ j: decaler(jourCle(), i - 40), t: 'Sport', m: 'seance', s: 1500, n: 6, c: 'foot', bx: 0 }))));
  stocker('boutique', JSON.stringify({ a: ['t4', 'b2', 'c3', 'a1', 'u2', 't5', 'b3'], obj: [], mur: 'm0', sol: 's0', aura: 'u0', titre: 'n0' })); }'''
with sync_playwright() as p:
    nav = p.chromium.launch(args=['--no-sandbox'])
    for lang, theme, calme in [('fr', 'clair', 0), ('fr', 'sombre', 0), ('en', 'clair', 1)]:
        ctx = nav.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='block', reduced_motion='reduce' if calme else 'no-preference'); pg = ctx.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.route('https://**', lambda r: r.abort())
        def vue(n, plein=False):
            pg.wait_for_timeout(1300)
            if OUT: pg.screenshot(path=str(OUT / f'{lang}-{theme}-{n}.png'), full_page=plein)
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREPARE, [lang, theme]); pg.reload(); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(500)
        pg.evaluate("setInterval(() => $('rgFete') && $('rgFete').remove(), 30)")   # fêtes de ligue : hors sujet ici
        pg.evaluate("moiVue = 'tenue'; ouvrirMoi()"); assert pg.locator('.look:not(.look-plus)').count() == 0 and pg.locator('.moi-record').count() == 0
        # garder la tenue de départ, puis une tenue de boxe
        pg.click('[data-lookplus]'); pg.evaluate("ecrireProfil('avatar', { ...lireAvatar(), tee: 't4', bas: 'b2', chaus: 'c3', acc: ['a1'], pose: 'garde' }); stocker('boutique', JSON.stringify({ ...lireBoutique(), aura: 'u2' })); ouvrirMoi()")
        pg.click('[data-lookplus]'); assert pg.locator('.look:not(.look-plus)').count() == 2 and pg.locator('.look.mis').count() == 1
        pg.click('[data-look="0"]'); a = pg.evaluate('lireAvatar()'); assert not a['tee'] and a['acc'] == [] and pg.evaluate('lireBoutique().aura') == 'u0', a
        # liaison à un sport : un sport n'a qu'un look ; nom nettoyé
        pg.click('[data-lookregl="0"]'); pg.click('[data-lks=boxe]'); pg.click('#lkOk'); pg.click('[data-lookregl="1"]'); pg.fill('#lkNom', 'Ring "<b>'); pg.click('[data-lks=boxe]'); vue('regler'); pg.click('#lkOk')
        l = pg.evaluate('lireLooks()'); assert l[0]['s'] == [] and l[1]['s'] == ['boxe'] and l[1]['n'].startswith('Ring') and not set('<>"') & set(l[1]['n']), l
        # fin de séance : la tenue change une seule fois, et seulement pour le sport lié
        fin = "c => { const h = lireHist(); h.push({ j: jourCle(), t: 'x', m: 'seance', s: 1500, n: 6, c }); stocker('historique', JSON.stringify(h)); blocGain(); return lireAvatar().tee; }"
        assert not pg.evaluate(fin, 'foot') and pg.evaluate(fin, 'boxe') == 't4'
        assert pg.evaluate("(() => { ecrireProfil('avatar', { ...lireAvatar(), tee: 't5' }); blocGain(); return lireAvatar().tee; })()") == 't5'
        # pièce non possédée : remplacée ; 5 looks au plus ; sauvegarde
        assert pg.evaluate("tenueLook({ t: { tee: 't8', bas: 'zz', chaus: 'c0', acc: ['a7', 'a1'], pose: 'x' } })") == {'tee': 't0', 'bas': 'b0', 'chaus': 'c0', 'acc': ['a1'], 'pose': 'auto'}
        assert pg.evaluate("'looks' in donneesAppli()")
        # couleurs : nommées, relues dans la carte de club
        r = pg.evaluate("(() => { moiVue = 'apparence'; ouvrirMoi(); const n = s => [...document.querySelectorAll(s)].map(b => b.getAttribute('aria-label')); const c = lireCarte(maCarte({ ...lireAvatar(), chev: 9, yeux: 7 })); return [n('[data-ac]'), n('[data-ay]'), c.a.chev, c.a.yeux]; })()")
        assert len(r[0]) == 10 and len(r[1]) == 8 and 'undefined' not in str(r) and r[2:] == [9, 7], r
        # coiffures, barbe, taches, silhouette et poses : chaque combinaison a ses calques ; carte de club aller-retour ; pose du dernier sport
        r = pg.evaluate('''() => { const T = ARTICLES.filter(x => x[1] === 'tee').map(x => x[0]).filter(calque3d), m = [];
          for (const g of ['g', 'f']) for (let c = 0; c < COUPES.length; c++) { const h = coiffure3d({ g, coupe: c }); if (h !== (g === 'f' ? 'milongs' : 'courts') && !IM3.calques['h_' + (g === 'f' ? 'fille' : 'garcon') + '_' + h]) m.push(g + c); }
          for (const p of NOMS_POSES.slice(2).map(n => n[0])) { if (!IM3.perso.sf[p]) m.push('sf ' + p); for (const t of T) if (!piecesPortees({ g: 'g', tee: t, _p: p }).some(i => i === 'P_' + p + '_' + calque3d(t))) m.push(p + t); }
          const a = lireCarte(maCarte({ ...lireAvatar(), g: 'g', coupe: 8, barbe: 2, rouss: 1, pose: 'ballon' })), vieux = lireCarte(maCarte().split('|').slice(0, 15).join('|'));
          const h0 = lire('historique'), po = (x, acc = []) => { stocker('historique', JSON.stringify([{ j: jourCle(), t: 'x', s: 600, ...x }])); return posePerso({ acc }); }, poses = [po({ m: 'seance', c: 'foot' }), po({ m: 'salle', c: '' }), po({ m: 'seance', c: 'boxe' }), po({ m: 'seance', c: 'foot' }, ['a10'])]; stocker('historique', h0);
          return [m, a.a.coupe, a.a.barbe, a.a.rouss, a.pose, vieux.a.barbe, vieux.a.rouss, poses]; }''')
        assert r[:7] == [[], 8, 2, 1, 'ballon', 0, 0] and r[7][:3] == ['ballon', 'halteres', 'garde'] and r[7][3] != 'ballon', r
        pg.evaluate("ecrireProfil('avatar', { ...lireAvatar(), g: 'f', lon: 1, lonV: 1 }); moiVue = 'apparence'; ouvrirMoi()"); assert pg.locator('[data-ab]').count() == 0; pg.click('[data-ak="6"]'); pg.click('[data-at="1"]'); vue('apparence', True)
        assert pg.evaluate("document.querySelector('#moiFig image').getAttribute('href').startsWith('blob:')") and pg.locator('[data-al]').count() == 0
        pg.evaluate("ecrireProfil('avatar', { ...lireAvatar(), g: 'g', coupe: 0, rouss: 0, lon: 0 }); ouvrirMoi()"); pg.click('[data-ab="1"]'); assert pg.evaluate('lireAvatar().barbe') == 1
        # menu de niveau : depuis Moi (carte de niveau) et depuis Saison ; le retour ramène d'où l'on vient
        pg.evaluate("moiVue = 'tenue'; ouvrirMoi(); scrollTo(0, 0)"); vue('moi'); pg.click('.moi-fiche'); pg.wait_for_timeout(900); assert pg.evaluate('ecranCourant') == 'outil' and pg.locator('.niv-carte').count() > 0; vue('niveau'); pg.click('#outilRetour'); pg.wait_for_timeout(900); assert pg.evaluate('ecranCourant') == 'moi'
        pg.evaluate("ouvrirArene('plus')"); pg.wait_for_timeout(900); vue('saison'); pg.click('#arNivPlus'); pg.wait_for_timeout(900); assert pg.locator('.niv-carte').count() > 0; pg.click('#outilRetour'); pg.wait_for_timeout(900); assert pg.evaluate("[ecranCourant, arVue].join()").endswith(',plus') and pg.evaluate('ecranCourant') != 'menu'
        pg.evaluate("ouvrirMoi()")
        # pose jamais chargée (hors ligne) : la même tenue debout, jamais l'image de base ; restauration : pas de faux record
        assert pg.evaluate('''async () => { const k = IM3.calques.P_ballon, m = k.p; k.p = 'img/absente.webp'; const a = { g: 'f', lon: 2 }, u = await persoPret({ ...a, _p: 'ballon' }), v = await persoPret(a); k.p = m; return u === v && u !== reglages3d(a).base; }''')
        assert pg.evaluate("(() => { const r = lire('recMoi'); ecrireDonnees(donneesAppli()); const ok = r && lire('recMoi') === null; stocker('recMoi', r); return !!ok; })()")
        # réaction au toucher ; un glissement n'en est pas une
        pg.evaluate("moiVue = 'tenue'; stocker('compagnon', JSON.stringify({ id: 'givre', de: jourCle(), j: { givre: 12 } })); ouvrirMoi(); scrollTo(0, 0)"); pg.wait_for_timeout(900); b = pg.locator('#moiFig').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 50, y, steps=4); pg.mouse.up(); assert 'r-' not in pg.get_attribute('#moiFig', 'class')
        avant = pg.evaluate("document.querySelector('#moiFig image').getAttribute('href')"); pg.mouse.click(x, y); pg.wait_for_timeout(1000)
        assert 'r-saut' in pg.get_attribute('#moiFig', 'class') and pg.evaluate("document.querySelector('#moiFig image').getAttribute('href')") != avant
        if OUT: pg.screenshot(path=str(OUT / f'{lang}-{theme}-saut.png'))
        assert (pg.evaluate("getComputedStyle($('moiFig')).animationName") == 'none') == bool(calme)
        pg.wait_for_timeout(1900); assert pg.evaluate("document.querySelector('#moiFig image').getAttribute('href')") == avant
        # record : fêté une fois à la visite suivante
        pg.evaluate("ecran('menu')"); pg.wait_for_timeout(700); pg.evaluate("(() => { const h = lireHist(); h.push({ j: jourCle(), t: 'x', m: 'seance', s: 5400, n: 6, c: 'foot', bx: 0 }); stocker('historique', JSON.stringify(h)); ouvrirMoi(); })()"); assert pg.locator('.moi-record').count() == 1; vue('looks', True)
        pg.evaluate("ecran('menu')"); pg.wait_for_timeout(700); pg.evaluate("ouvrirMoi()"); assert pg.locator('.moi-record').count() == 0
        for i in range(3): pg.click('[data-lookplus]')
        assert pg.locator('.look').count() == 5 and pg.locator('[data-lookplus]').count() == 0
        pg.click('[data-lookregl="4"]'); pg.click('#lkSup'); pg.click('#lkSup'); assert pg.locator('.look:not(.look-plus)').count() == 4
        assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth") and not err, err; print(lang, theme, 'ok'); ctx.close()
    nav.close()
print('Personnage et looks : tout est bon')
