import functools, http.server, pathlib, re, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path('/tmp/2work-audit'); OUT.mkdir(exist_ok=True)
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PREPARE = '''([lang, theme]) => { localStorage.clear(); stocker('langue', lang); stocker('theme', theme === 'dark' ? 'sombre' : 'clair'); sessionStorage.setItem('guideInstall', '1');
  stocker('bienvenue', '1'); stocker('bienvenue2', '1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));
  stocker('historique', JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ j: decaler(jourCle(), i - 21), t: 'Étirements ' + i, m: 'seance', s: 1500, n: 8, c: 'complet', ef: 5 })))); }'''
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    for theme in ['light','dark']:
        page=browser.new_page(**p.devices['Pixel 7'],color_scheme=theme,service_workers='block')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('https://**',lambda route:route.abort())
        page.goto(f'http://127.0.0.1:{srv.server_port}/')
        page.evaluate(PREPARE,['fr',theme])
        page.evaluate("stocker('historique',JSON.stringify(Array.from({length:70},(_,i)=>({j:decaler(jourCle(),i-69),t:'Sport',m:'seance',s:1200,n:6,c:'foot'}))))")
        import subprocess
        base=subprocess.run(['git','show','main:js/rangs.js'],cwd=ROOT,capture_output=True,text=True)
        bilan="""() => {const e=etatJeu();return e.S.map(c=>[c.etape,c.idx,c.pr,c.B,aOuvrir(c),Array.from({length:30},(_,i)=>recompense(c.k,i+1))]);}"""
        if base.returncode==0:
            page.route('**/js/rangs.js*',lambda route:route.fulfill(content_type='text/javascript',body=base.stdout))
            page.reload()
            initial=page.evaluate(bilan)
            page.unroute('**/js/rangs.js*')
        page.reload()
        page.evaluate("entrer();entrer()")
        page.wait_for_timeout(800)
        if base.returncode==0:
            assert initial==page.evaluate(bilan)
        page.evaluate('ouvrirArene("plus")')
        page.wait_for_timeout(500)
        page.screenshot(scale="css",path=f'/tmp/aventure-{theme}-guide.png')
        # schéma « Comment ça marche ? » puis chaque compteur : une fiche en 4 questions
        page.evaluate("$('arInfo').click()")
        assert page.locator('#feuille .ar-sch').count()==1 and page.locator('#feuille [data-compteur]').count()==5
        for i in range(5):
            page.evaluate("i=>{fermerFeuille();$('arInfo').click();document.querySelectorAll('#feuille [data-compteur]')[i].click()}",i)
            assert page.locator('#feuille h3 + p').count()==4
            if i<2: page.screenshot(scale="css",path=f'/tmp/aventure-{theme}-info{i}.png')
        page.evaluate('fermerFeuille()')
        # À faire : un seul bouton, le bon selon la situation ; chaque objectif possible de la semaine mène quelque part
        assert page.evaluate("(ouvrirArene(),document.querySelectorAll('#arVue .primary').length)")==1
        assert page.evaluate("(async()=>{const l=[],att=()=>new Promise(r=>setTimeout(r,350));for(const d of DEFIS_SEM.flat()){ouvrirArene();await att();allerDefi({en:d[1]});await att();if(ecranCourant==='outil'&&!document.querySelector('.mu-grille'))l.push(d[1])}return l})()")==[]
        etats=page.evaluate('''()=>{const g=k=>localStorage.getItem(k),sv=Object.fromEntries(Object.keys(localStorage).map(k=>[k,g(k)])),o=[];
          const lire=()=>{ouvrirArene();const b=document.querySelector('#arVue .primary');return b?b.id:document.querySelector('.ar-fini')?'fini':'rien'};
          o.push(lire()); localStorage.removeItem('historique'); o.push(lire());
          localStorage.setItem('historique',JSON.stringify([{j:jourCle(),t:'x',m:'calme',s:300,n:3}])); assurerFete&&assurerFete(); const c=etatJeu().cur; marquerOuvert(c.k,aOuvrir(c)); o.push(lire());
          localStorage.clear(); Object.entries(sv).forEach(([k,v])=>localStorage.setItem(k,v)); ouvrirArene(); return o}''')
        print(etats); assert etats[0]=='arTout' and etats[1]=='arJour' and etats[2] in ('arFete','fini'),etats
        before=page.evaluate('[solde(),xpTotal(),etatJeu().cur.pr]')
        # trois onglets, quatre détails : on entre par une ligne, on ressort par la flèche ; les anciens noms mènent toujours quelque part
        assert page.evaluate("Object.keys(AR_ALIAS).every(k=>(ouvrirArene(k),arVue===AR_ALIAS[k]))")
        for k in ['boss','missions','ligue','vitrine']:
            page.evaluate("k=>{ouvrirArene(AR_PARENT[k]);document.querySelector('[data-arv='+k+']').click()}",k)
            assert page.evaluate('arVue')==k and not page.locator('.ar-nav,#arInfo').count()
            page.locator('#outilRetour').click(); page.wait_for_timeout(150); assert page.evaluate('arVue')==page.evaluate("k=>AR_PARENT[k]",k) and page.locator('[role=tab]').count()==3
            page.evaluate("k=>ouvrirArene(k)",k)
            if k in ['ligue','vitrine']:
                page.wait_for_timeout(400)
                page.screenshot(scale="css",path=f'/tmp/aventure-{theme}-{k}.png')
        page.evaluate('ouvrirCoffre({rar:1,n:50,sur:"Test"});document.querySelector("#rgFete button").click()')
        assert page.locator('#rgFete.choc').count()
        page.evaluate('document.querySelector("#rgOk").click()')
        page.wait_for_timeout(400)
        page.clock.install()
        page.clock.pause_at(page.evaluate("Date.now()+500")/1000)
        page.evaluate('ouvrirCoffre({rar:3,n:140,sur:"Test"})')
        for k,delay in enumerate([175,575,650,1900]):
            page.clock.run_for(delay)
            page.evaluate("t=>document.querySelector('#rgFete').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t})",[175,750,250,2100][k])
            page.screenshot(scale="css",path=f'/tmp/aventure-{theme}-coffre{k}.png')
        page.clock.resume()
        page.emulate_media(reduced_motion="reduce")
        page.evaluate('ouvrirCoffre({rar:2,n:80,sur:"Test"})')
        page.wait_for_timeout(150)
        assert page.locator('#rgFete.choc').count()
        assert page.evaluate('[solde(),xpTotal(),etatJeu().cur.pr]')==before
        assert not errors,errors
        page.close()
    browser.close()
