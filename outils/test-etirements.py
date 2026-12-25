# Étirements : durée tenue, ordre debout → sol sans jamais se relever, 30 s par côté au moins, respiration à la fin, textes et dessins présents
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = '''() => { const o = [], vues = []; const ok = (c, m) => c || o.push(m);
  for (const l of [...ETIRS, ...RECUPS]) for (const d of DUR_ETIR) for (const v of [0, 1]) { const s = seanceEtir(l, d, v), n = l[0] + ' ' + d + ' ' + v, sec = s.plan.reduce((t, q) => t + q.d + q.r, 0) / 60;
    vues.push(n + ' ' + sec.toFixed(1)); ok(Math.abs(sec - d) <= 1, n + ' durée ' + sec.toFixed(1)); ok(!l[7].concat(l[6]).some(x => !EXERCICES[x]), n + ' exercice inconnu');
    const p = s.plan.map(q => postureDe(q.id)); p.forEach((x, i) => i && ok(x <= p[i - 1], n + ' se relève : ' + s.plan[i - 1].id + ' → ' + s.plan[i].id));
    ok(s.plan.at(-1).id === 'relaxation' && s.plan.at(-1).d >= 60, n + ' respiration'); const et = s.plan.filter(q => l[7].includes(q.id));
    et.forEach(q => ok(q.d >= (changements(q.id) && changements(q.id).double ? 60 : 40), n + ' trop court ' + q.id)); ok(new Set(et.map(q => q.id)).size >= (d === 10 ? 5 : 7), n + ' peu varié ' + new Set(et.map(q => q.id)).size);
    ok(l[7].slice(0, 2).every(x => et.some(q => q.id === x)), n + ' prioritaire absent'); ok(!/undefined|NaN/.test(s.listeHtml), n + ' texte'); }
  ETIR_NEUFS.forEach(id => { ok(POSES[id] && mini(id).includes('polyline'), id + ' dessin'); ok(CONSIGNES[id].every(c => c.split('|').length === 3), id + ' consigne'); });
  return [o, vues]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for lang in ['fr', 'en']:
        pg = b.new_page(**p.devices['Pixel 7'], service_workers='block'); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.route('https://**', lambda r: r.abort()); pg.goto(f'http://127.0.0.1:{srv.server_port}/')
        pg.evaluate("l=>{localStorage.clear();stocker('langue',l);stocker('bienvenue','1');stocker('bienvenue2','1');sessionStorage.setItem('guideInstall','1');stocker('guideVu',JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV]));stocker('routine_etDos',JSON.stringify(['catcow','enfantStat']))}", lang)
        pg.reload(); pg.wait_for_timeout(500); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(500); o, vues = pg.evaluate(JS); assert not o, (len(o), o[:20])
        pg.evaluate("$('mCalme').click()"); pg.wait_for_timeout(900)
        # à la carte en haut, la respiration d'abord ; changer la durée ne fait pas remonter la page
        pg.locator('#choicesR .choice').first.tap(); pg.wait_for_timeout(700); assert pg.evaluate('vueListe') == 'kcat' and pg.locator('#choicesK .choice:visible, #choicesR .choice:visible, #home .choice:visible').count() >= 5; pg.evaluate("$('homeBack').click()"); pg.wait_for_timeout(700)
        pg.evaluate('scrollTo(0,240)'); pg.wait_for_timeout(150); pg.locator('[data-etd="25"]').tap(); assert pg.evaluate('dureeEtir()') == 25 and pg.evaluate('scrollY') > 150; pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/etir-menu-{lang}.png', full_page=True)
        pg.evaluate('vueEtir()'); pg.wait_for_timeout(300); assert pg.locator('#choicesR .choice').count() == 11   # 10 zones + la version réglée à la main, conservée
        pg.screenshot(path=f'/tmp/etir-zones-{lang}.png', full_page=True); pg.locator('#choicesR .choice').first.tap(); pg.wait_for_timeout(500); assert pg.evaluate('ecranCourant') == 'preview'; pg.screenshot(path=f'/tmp/etir-seance-{lang}.png', full_page=True)
        pg.evaluate("ouvrirRoutine('etDos')"); assert pg.evaluate('JSON.stringify(ids)') == '["catcow","enfantStat"]'; assert not err, err; pg.close()
    print(vues[:6]); b.close()
srv.shutdown()
