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
        page.reload()
        page.evaluate("entrer();entrer()")
        page.wait_for_timeout(800)
        page.evaluate("""() => {
          const sp='equitation', G=SP[sp];
          for (const [disc] of G.disciplines) for (const niv of ['debutant','inter','confirme']) {
            const P={...spPref(sp),disc,niv,concours:jourCle(plusJ(lundi(),4)),jours:[2]};
            spGarder(sp,P);
            const semaine=semaineEq(P);
            if(semaine.jours[2].l.length || (disc!=='loisir' && semaine.jours[3].l.length)) throw Error('veille de concours');
            for(const dur of [20,35,50]) for(const code of Object.keys(G.S)) for(const v of [0,1,2]) {
              const s=spSeance(sp,code,{v,dur,mat:[]});
              if(!s.plan.length || s.plan.some(q=>!EXERCICES[q.id]||q.d<=0||MAT_EX[q.id])) throw Error(code);
              const ids=G.S[code].f(1,{v,P})[0][6].map(x=>x[0]);
              if(ids.length!==new Set(ids).size) throw Error('doublon '+code);
            }
          }
          for(const [id] of EQ_EX) if (!CONSIGNES[id].every(Boolean)) throw Error(id);
          for(const [fmt] of FMT_ECH) for(const v of [0,1]) {
            const s=seanceEch(sp,fmt,v);
            if(s.total<4||s.total>9) throw Error(fmt+' '+s.total);
          }
          spGarder(sp,{...spPref(sp),disc:"loisir",concours:"",niv:"debutant"});
          ouvrirSport(sp,'parcours');
        }""")
        page.wait_for_timeout(600)
        page.screenshot(scale="css",path=f'/tmp/eq-{theme}.png')
        for d in ['loisir','dressage','saut','complet','endurance']:
            page.evaluate("""disc=>{const sp='equitation';spGarder(sp,{...spPref(sp),disc,concours:''});lancerSp(sp,EQ_DISC.find(d=>d[0]===disc)[3][0],1,0)}""",d)
            page.wait_for_timeout(450)
            page.screenshot(scale="css",path=f'/tmp/eq-{d}-{theme}.png')
        page.evaluate("vueEch('equitation')")
        page.wait_for_timeout(500)
        page.screenshot(scale="css",path=f'/tmp/eq-ech-{theme}.png')
        assert not errors,errors
    browser.close()
