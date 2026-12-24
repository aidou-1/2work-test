# Enchaînement réel au doigt : récompenses de l'accueil jusqu'à la boutique, puis aucun bouton sans effet sur les écrans principaux
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = '''lang => { localStorage.clear(); stocker('langue', lang); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1');
  stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); stocker('aventureIntro2','1');
  const S = infoSaison(etatJeu().cur.k), j = numJ(jourCle()) - numJ(S.debut || S.l || jourCle());
  stocker('historique', JSON.stringify(Array.from({ length: 10 }, (_, i) => ({ j: decaler(jourCle(), -i), t: 'Séance ' + i, m: 'seance', s: 1800, n: 8, c: ['boxe','foot'][i % 2], ef: 6 }))));
  const E = etatJeu(); stocker('saisonVue', String(E.cur.k)); stocker('rangVu', E.cur.k + ':' + E.cur.idx); }'''
# écrans : [nom, ouverture] ; chaque bouton visible doit changer quelque chose (page, réglage, fenêtre)
ECRANS = [('accueil', "ecran('menu')"), ('progres', "ouvrirProgres()"), ('moi', "ouvrirMoi()"), ('stats', "ouvrirMesStats(0)"),
  *[('aventure ' + v, f"ouvrirArene('{v}')") for v in 'accueil ile plus boss missions ligue vitrine fete'.split()], ('echauffements', "$('mEch').click()"), ('calme', 'vueCalme()'), ('étirements', "vueEtir()"), ('equitation', "ouvrirSport('equitation')")]
# signature de ce que voit l'utilisateur : texte, réglages, états des boutons, fenêtres (les animations de fond ne comptent pas)
MORTS = '''async i => { const vis = [...document.querySelectorAll('button,[role=button]')].filter(b => !b.disabled && b.offsetParent && getComputedStyle(b).visibility !== 'hidden' && !b.closest('[inert]'));
  const b = vis[i]; if (!b) return null; let natif = 0; const garde = (o, k) => { const f = o[k]; o[k] = function (...a) { natif = 1; return k === 'click' ? undefined : f.apply(this, a); }; return () => o[k] = f; };
  const sig = () => [document.body.innerText.replace(/\\d+ ?s\\b/g, ''), JSON.stringify(localStorage), ecranCourant, !!$('feuille'), !!$('rgFete'), Math.round(scrollY / 20), [...document.querySelectorAll('[aria-pressed],[aria-expanded],[aria-selected],details,input,select')].map(e => [e.getAttribute('aria-pressed'), e.getAttribute('aria-expanded'), e.getAttribute('aria-selected'), e.open, e.checked, e.value].join()).join('|')].join('¤');
  const nom = (b.id ? '#' + b.id + ' ' : '') + '.' + b.className + ' ' + (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 50), deja = b.matches('[aria-pressed=true],[aria-selected=true],[aria-current],.on,.actif,.sel'), avant = sig();
  const defaire = [garde(HTMLInputElement.prototype, 'click'), garde(Element.prototype, 'scrollIntoView'), garde(Element.prototype, 'scrollTo'), garde(Element.prototype, 'scrollBy'), garde(HTMLElement.prototype, 'focus')].concat(navigator.share ? garde(navigator, 'share') : []);
  HTMLElement.prototype.click.call(b); await new Promise(r => setTimeout(r, 250)); defaire.forEach(f => f()); return [nom, natif || deja || sig() !== avant]; }'''
def ouvrir(b, lang='fr'):
    pg = b.new_page(**DEV, service_workers='block'); pg.err = []
    pg.on('pageerror', lambda e: pg.err.append(str(e))); pg.on('dialog', lambda d: d.dismiss())
    pg.route('https://**', lambda r: r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/')
    pg.evaluate(PREP, lang); pg.reload(); pg.wait_for_timeout(600); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(700); return pg
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox']); DEV = p.devices['Pixel 7']
    for lang in ['fr', 'en']:
        pg = ouvrir(b, lang); n, s0 = pg.evaluate('[aOuvrir(etatJeu().cur).length + coffresCombat(etatJeu().cur).length, solde()]'); assert n > 1, n
        ban = pg.locator('.ar-banniere:not(.fete)'); assert str(n) in ban.inner_text(); ban.tap(); pg.wait_for_timeout(400)
        assert pg.evaluate('arVue') == 'accueil' and str(n) in pg.locator('#arTout').inner_text()
        assert pg.evaluate("(r=>r.top>=0&&r.bottom<=innerHeight)($('arTout').getBoundingClientRect())"), 'bouton Ouvrir hors écran'
        pg.screenshot(path=f'/tmp/ench-1-butin-{lang}.png'); etapes = pg.evaluate('aOuvrir(etatJeu().cur).length')
        pg.locator('#arTout').tap(); pg.wait_for_timeout(2600); pg.screenshot(path=f'/tmp/ench-2-ouvert-{lang}.png'); pg.locator('#rgOk').tap(); pg.wait_for_timeout(900)
        assert pg.evaluate('arVue') == 'accueil' and pg.evaluate('aOuvrir(etatJeu().cur).length') == 0
        for k in range(n - etapes):
            pg.locator('#arTout').tap(); pg.wait_for_timeout(1700); pg.locator('#rgOk').tap(); pg.wait_for_timeout(900)
        assert pg.evaluate('arVue') == 'accueil' and not pg.locator('#arTout').count()
        pg.screenshot(path=f'/tmp/ench-3-vide-{lang}.png'); s1 = pg.evaluate('solde()'); assert s1 >= s0
        pg.locator('[data-arv=plus]').tap(); pg.wait_for_timeout(400); pg.locator('#arBoutique').tap(); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/ench-4-boutique-{lang}.png'); assert pg.evaluate('ecranCourant') != 'menu'
        pg.evaluate("ecran('menu')"); pg.wait_for_timeout(300); assert not pg.locator('.ar-banniere:not(.fete)').count()
        # les récompenses déjà ouvertes le restent après un rechargement
        pg.reload(); pg.wait_for_timeout(500); assert pg.evaluate('aOuvrir(etatJeu().cur).length') == 0 and pg.evaluate('solde()') == s1
        assert not pg.err, pg.err; pg.close()
    morts, total = [], 0; pg = ouvrir(b); base = pg.evaluate('JSON.stringify(localStorage)')
    for nom, js in ECRANS:
        i = 0
        while i < 90:
            pg.evaluate("b=>{localStorage.clear();Object.entries(JSON.parse(b)).forEach(([k,v])=>localStorage.setItem(k,v));$('rgFete')?.remove();typeof fermerFeuille==='function'&&$('feuille')&&fermerFeuille()}", base)
            try: pg.evaluate(js); pg.wait_for_timeout(90); r = pg.evaluate(MORTS, i)
            except Exception as e:
                if 'context' in str(e) or 'navigation' in str(e): pg.wait_for_timeout(900); pg.evaluate('typeof entrer==="function"&&(entrer(),entrer())'); pg.wait_for_timeout(600); i += 1; continue
                raise
            if not r: break
            total += 1; i += 1
            # normal : une case verrouillée tremble, le partage prépare une image (vérifiée plus bas)
            if not r[1] and not any(x in r[0] for x in ('.ar-case ', '#arCarteJ')): morts.append(f'{nom} : {r[0]}')
        print(nom, i)
    assert pg.evaluate("new Promise(r=>{$('feuille')&&fermerFeuille();ouvrirArene('vitrine');window.envoyer=b=>r(b.size);$('arCarteJ').click();setTimeout(()=>r(0),9000)})") > 20000
    print(total, 'boutons touchés'); assert not morts, morts; assert not pg.err, pg.err
    b.close()
srv.shutdown()
