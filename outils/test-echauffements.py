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
          for (const [sp,versions] of Object.entries(ECHS_VAR)) {
            for(const v of versions.keys()) for(const [fmt] of FMT_ECH) for(const intense of [false,true]) {
              const s=seanceEch(sp,fmt,v,intense);
              const ids=new Set(s.exercices);
              for(let autre=0;autre<v;autre++){
                const ref=new Set(seanceEch(sp,fmt,autre,intense).exercices);
                if([...ref].filter(x=>!ids.has(x)).length<ref.size/4) throw Error("variantes proches "+sp+" "+fmt+" "+v);
              }
              if(!s.plan.length || s.plan.some((q,i,l)=>!NIV_EX[q.id] || !ECHS_RES[sp].includes(q.id) || i>0 && NIV_EX[q.id]<NIV_EX[l[i-1].id])) throw Error(sp+fmt+v);
              if((fmt==='express'||!intense)&&s.plan.some(q=>q.bn===PHASES_ECH[3][0])) throw Error('phase 4 '+sp);
              if(sp==='course' && s.plan.some(q=>['jumpingJack','footwork','climbers','squatsaute'].includes(q.id))) throw Error('course');
            }
          }
        }""")
        for sp in ['course','foot','tennis','escalade','natation']:
            page.evaluate("sp=>{ROUTINES.ech=seanceEch(sp,'standard',0,true);CONSEILLES.ech=ROUTINES.ech.exercices;ouvrirRoutine('ech')}",sp)
            page.wait_for_timeout(450)
            page.screenshot(scale="css",path=f'/tmp/ech-{sp}-{theme}.png')
        assert not errors,errors
        page.close()
    browser.close()
