# Recherche de séance de l'accueil : des demandes réelles (fautes comprises) donnent la bonne première réponse ; chaque résultat s'ouvre ; puces, fermeture, flèches de retour
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = '''l => { localStorage.clear(); stocker('langue', l); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); }'''
ATTENDU = {'fr': [("mal au dos", "Bas du dos"), ("entorse cheville", "Cheville"), ("dormir", "Respiration"), ("stress", "Respiration"), ("etirment dos", "Étirements"), ("echauffement foot", "Échauffement · Football"), ("boxe 50 min intense", "oxe"),
    ("maigrir", "sur mesure"), ("jambe expret", "Cuisses et fessiers"), ("j'ai 15 min pour les abdos", "15 min"), ("perdre du ventre", "Abdos"), ("courir plus vite", "course"), ("salle jambes 45 min", "Bas du corps"), ("tabta", "Tabata"), ("biscep", "Biceps"), ("pecs triceps expert", "Expert"), ("interieur des cuisses", "Adducteurs"),
    ("velo", "Cycl"), ("reprendre le sport", "Programme"), ("apres la course", "Après la course"), ("explosivité basket", "Basket"), ("xyzzy", ""),
    ("mobilité", "Mobilité · Tout le corps"), ("mobilité hanches", "Mobilité · Hanches"), ("mobilite foot", "Mobilité · Football"), ("reveiller mon corps", "Mobilité · Tout le corps"), ("cheville", "Mobilité · Chevilles"), ("echauffement tennis 5 min", "Échauffement · Tennis"), ("echauffement muscu", "Avant la musculation"), ("chauffe épaules", "Avant le haut du corps"), ("étirer mollets", "Mollets"),
    ("squat", "Squat"), ("cat cow", "Cat-cow"), ("planche laterale", "Planche latérale"), ("minuteur", "Minuteurs"), ("sauvegarde", "Sauvegarder"), ("saison", "saison"), ("ligue", "ligue"), ("club", "clubs"), ("réglages", "Réglages"), ("mode sombre", "thème"), ("favoris", "enregistrées"), ("aide", "Aide")], 'en': [("mobility", "Mobility · Full body"), ("wake up", "Mobility"), ("timer", "Timers"), ("settings", "Settings"), ("warm up tennis", "Warm-up · Tennis"), ("back pain", "Lower back"), ("glutes 30 min hard", "30 min"), ("sleep", "Breathing"), ("swimming", "wim"), ("upper body no equipment", "Upper body")]}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for lg in ['fr', 'en']:
        pg = b.new_page(**p.devices['Pixel 7'], service_workers='block'); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.dismiss()); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREP, lg); pg.reload(); pg.wait_for_timeout(500); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(700)
        for q, att in ATTENDU[lg]:
            pg.locator('#rQ').tap(); pg.locator('#rQ').fill(q); r = pg.locator('.rech-r').first.inner_text(); assert att.lower() in r.lower(), (q, att, r)
            assert pg.locator('.rech-r').first.bounding_box()['y'] < 330 and not pg.locator('#aujCarte').is_visible()
        # puces : absentes de l'accueil, elles arrivent quand on touche la barre, se combinent avec le texte, puis tout se referme
        pg.locator('#rX').tap(); assert not pg.locator('#menu.cherche').count() and pg.locator('#aujCarte').is_visible() and not pg.locator('#rP button').count()
        pg.locator('#rQ').tap(); pg.locator('.rech-ligne [data-rk=abdos]').tap(); pg.locator('[data-rg=min][data-rk="10"]').tap(); assert '10 min' in pg.locator('.rech-r').first.inner_text(); pg.locator('#rX').tap()
        # chaque séance du catalogue s'ouvre
        pg.emulate_media(reduced_motion='reduce'); n = pg.evaluate("catalogueRech().length"); ko = pg.evaluate('''async () => { const ko = []; for (const x of catalogueRech()) { ecran('menu'); try { x.go({ min: 20 }); await new Promise(r => setTimeout(r, 0)); if (ecranCourant === 'menu') ko.push(x.t + ' : reste sur l’accueil'); } catch (e) { ko.push(x.t + ' : ' + e.message); } } ecran('menu'); return ko; }''')
        assert not ko, ko[:8]; print(lg, n, 'séances ouvertes depuis la recherche')
        # chaque page proposée mène quelque part, un exercice ouvre sa fiche sans quitter la recherche, « voir tout » ouvre la bibliothèque filtrée
        ko = pg.evaluate('''async () => { const ko = []; for (const x of toutesPages()) { if (!x[7] || /lancerVisite|installee|bienvenue\\(/.test(String(x[7]))) continue; ecran('menu'); $('feuille') && fermerFeuille(); await new Promise(r => setTimeout(r, 0)); const av = $('oCorps').innerHTML; try { x[7](); await new Promise(r => setTimeout(r, 0)); if (ecranCourant === 'menu' && !$('feuille') && !['menu'].some(k => String(x[7]).includes(k))) ko.push(x[2]); } catch (e) { ko.push(x[2] + ' : ' + e.message); } } $('feuille') && fermerFeuille(); ecran('menu'); return ko; }''')
        assert not ko, ko[:8]
        pg.locator('#rQ').tap(); pg.locator('#rQ').fill('squat'); pg.locator('[data-rx]').first.tap(); assert pg.locator('#feuille #feCreer').count() == 1 and pg.evaluate('ecranCourant') == 'menu'; pg.evaluate('fermerFeuille()')
        pg.locator('[data-rt]').tap(); pg.wait_for_timeout(300); assert pg.locator('#bRecherche').input_value() == 'squat' and pg.locator('#bListe li').count() > 4; pg.evaluate("ecran('menu')"); pg.wait_for_timeout(300)
        # une flèche en haut à gauche sur chaque écran, toujours visible en bas de page
        for nom, js in [('progrès', 'ouvrirProgres()'), ('programmes', 'ouvrirProgs()'), ('outils', 'ouvrirOutils()'), ('moi', 'ouvrirMoi()'), ('réglages', "ecran('reglages')"), ('infos', 'ouvrirInfos()'), ('calme', 'vueCalme()'), ('sport', "ouvrirSport('foot')"), ('saison', 'ouvrirArene()'), ('stats', 'ouvrirMesStats(0)')]:
            pg.evaluate("ecran('menu')"); pg.evaluate(js); pg.wait_for_timeout(450); pg.evaluate("scrollTo(0, 1e6)"); pg.wait_for_timeout(150)
            f = pg.evaluate("(b=>{if(!b)return null;const r=b.getBoundingClientRect();return [r.left,r.top,r.width,document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.back')===b]})([...document.querySelectorAll('.back')].find(x=>x.getClientRects().length))")
            assert f and f[0] < 40 and 0 <= f[1] < 160 and f[2] >= 44 and f[3], (nom, f)
            pg.evaluate("[...document.querySelectorAll('.back')].find(x=>x.getClientRects().length).click()"); pg.wait_for_timeout(350); assert pg.evaluate('ecranCourant') != 'accueil', nom
        assert not err, err; pg.close()
    b.close()
srv.shutdown()
