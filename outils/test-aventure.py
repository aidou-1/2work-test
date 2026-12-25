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
        # un seul écran, tout le reste derrière la coupe : on entre par un bouton, on ressort par la flèche ; les anciens noms mènent toujours quelque part
        assert page.evaluate("Object.keys(AR_ALIAS).every(k=>(ouvrirArene(k),arVue===AR_ALIAS[k]))")
        for k in ['missions','ligue','vitrine','fete']:
            page.evaluate("ouvrirArene()"); page.locator('.sa-coupe').click(); page.wait_for_timeout(150); page.locator('#oCorps [data-arv='+k+']').click()
            assert page.evaluate('arVue')==k
            for parent in ['plus','accueil']: page.locator('#outilRetour').click(); page.wait_for_timeout(150); assert page.evaluate('arVue')==parent
            page.evaluate("k=>ouvrirArene(k)",k)
            if k in ['ligue','vitrine']:
                page.wait_for_timeout(400)
                page.screenshot(scale="css",path=f'/tmp/aventure-{theme}-{k}.png')
        # ◆ de ligue : 25 par division, davantage à chaque nouvelle ligue, comptés une seule fois sur le meilleur rang ; chaque ligue montre ce qu'elle rapporte
        assert page.evaluate("[piecesLigue(0,1),piecesLigue(2,3),piecesLigue(0,18),piecesLigue(9,9),piecesLigue(5,2),gainsLigue(8,9).R.length]")==[25,100,1800,0,0,2]
        assert page.evaluate("[0,3,7,18].every(i=>piecesLigue(0,i)+piecesLigue(i,18)===1800)")
        page.evaluate("ouvrirArene('ligue')"); assert page.evaluate("[document.querySelectorAll('.lg-carte').length,document.querySelectorAll('.lg-carte.ici').length,[...document.querySelectorAll('.lg-carte')].filter(c=>c.querySelector('.lg-gain')).length]")==[7,1,6]
        # la page Saison : trois boutons, pas plus ; l'écran tient sans défiler ; la créature ouvre sa fiche et la route du boss
        page.evaluate('fermerFeuille();ouvrirArene()'); page.wait_for_timeout(900)
        assert page.evaluate("document.querySelectorAll('#oCorps button').length")==3 and page.evaluate("document.documentElement.scrollHeight<=innerHeight+1&&document.querySelector('.sa-bas').getBoundingClientRect().bottom<=innerHeight+1")
        page.evaluate("$('arBete').click()"); assert page.locator('#feuille .ar-tuile').count()==7; page.evaluate('fermerFeuille()')
        # tampons : pleins + séances restantes = toute la carte, et la carte pleine seulement quand la créature est battue
        assert page.evaluate('''()=>{const t=document.createElement('div'),pb=[];for(const pv of [250,550,775,1000])for(let d=0;d<=pv;d+=7){const g={pv,d,rar:1,w:3,ko:d>=pv};t.innerHTML=tampons(g,d);const n=t.querySelectorAll('i').length,k=t.querySelectorAll('i.ok').length;
          if(n!==Math.ceil(pv/50)||(k===n)!==(d>=pv)||(d<pv&&k+nbSeances(pv-d)!==n))pb.push([pv,d,k,n])}return pb}''')==[]
        # barre de vie : ce qui reste au bon endroit, à zéro seulement quand la créature est battue
        page.evaluate('ouvrirArene()'); assert page.evaluate("(()=>{const g=ennemi(etatJeu().cur),Z=$('saVie');return +Z.getAttribute('aria-valuenow')===g.pv-g.d&&[0,g.pv/2,g.pv].every(d=>(majVie(g,d),Z.children[1].style.width===(g.pv-d)/g.pv*100+'%'&&Z.textContent.startsWith(g.pv-d+' / '+g.pv)))})()")
        # la créature n'est jamais posée sur le chemin ni hors de l'île, quelle que soit l'étape
        assert page.evaluate("Array.from({length:31},(_,f)=>posBete(f)).every(([x,y])=>x>=90&&x<=270&&y>120&&y<HC)")
        # le personnage marche depuis la dernière étape vue, une seule fois, sans rien effacer de « bossVu »
        assert page.evaluate("(()=>{const c=etatJeu().cur,P=lireJSON('bossVu',{}),pris=JSON.stringify(P[c.k].pris);P[c.k].e=1;stocker('bossVu',JSON.stringify(P));ouvrirArene();const V=lireJSON('bossVu',{})[c.k];return V.e===Math.min(30,c.etape)&&JSON.stringify(V.pris)===pris})()")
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
