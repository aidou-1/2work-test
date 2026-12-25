# Mobilité : chaque clé (corps, zones, sports) × 3 durées × 3 versions donne une séance juste ; menus, changement de durée et de version, historique, 3 versions pour tous les échauffements
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = '''l => { localStorage.clear(); stocker('langue', l); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); }'''
CONTROLE = '''() => { const pb = [], cles = [...MOB_CORPS.map(m => m[0]), ...Object.keys(MOB_SP)]; let n = 0;
  // chaque exercice existe, a sa vidéo, ne demande pas de matériel et n'est rangé que dans une zone par version
  Object.entries(MOB_Z).forEach(([z, l]) => l.forEach(t => t && t.split(' ').forEach(id => { if (!EXERCICES[id] || !EXERCICES[id].video || EXERCICES[id].mat || MAT_EX[id]) pb.push(z + ' ' + id); })));
  for (const v of [0, 1, 2]) { const l = Object.values(MOB_Z).flatMap(z => z.filter(Boolean).map(t => t.split(' ')[v])).concat(MOB_FIN[v]); const d = l.filter((x, i) => l.indexOf(x) !== i); if (d.length) pb.push('doublon version ' + v + ' ' + d); }
  Object.keys(CATS).filter(k => k !== 'renfo').forEach(k => MOB_SP[k] || pb.push('sport sans mobilité ' + k));
  Object.entries(ECHS_VAR).forEach(([k, V]) => V.length === 3 || pb.push('échauffement ' + k + ' : ' + V.length + ' versions'));
  for (const c of cles) for (const d of [5, 10, 15]) { const E = []; for (const v of [0, 1, 2]) { const s = seanceMob(c, d, v), k = c + ' ' + d + ' ' + 'ABC'[v], ids = s.plan.map(q => q.id), B = [...new Set(s.plan.map(q => q.bn))]; n++; E.push(new Set(ids));
      const sec = s.plan.reduce((t, q) => t + (q.d + q.r) * (DEUX_PASSAGES.includes(q.id) ? 2 : 1), 0);
      if (Math.abs(sec / 60 - d) > 1.2) pb.push(k + ' dure ' + (sec / 60).toFixed(1)); if (B.length !== 3) pb.push(k + ' blocs ' + B.length); if (new Set(ids).size !== ids.length) pb.push(k + ' répète un exercice');
      s.plan.forEach(q => { const u = (changements(q.id) || {}).double && !DEUX_PASSAGES.includes(q.id); if (u ? q.d !== 60 : q.d < 30 || q.d > 60) pb.push(k + ' ' + q.id + ' ' + q.d + ' s'); });
      const sol = s.plan.filter(q => q.bn === B[0]).map(q => postureDe(q.id)), deb = s.plan.filter(q => q.bn === B[1]).map(q => MOB_AXE.findIndex(z => MOB_Z[z][1].split(' ').includes(q.id)));
      if (sol.some((x, i) => i && x < sol[i - 1]) || deb.some((x, i) => i && x < deb[i - 1])) pb.push(k + ' ordre'); if (sol.some(x => x >= 7) || s.plan.filter(q => q.bn !== B[0]).some(q => postureDe(q.id) < 6)) pb.push(k + ' posture'); }
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { const c2 = [...E[a]].filter(x => E[b].has(x)).length; if (c2 / E[a].size > .25) pb.push(c + ' ' + d + ' versions ' + a + b + ' trop proches ' + c2); } }
  // athlétisme : chaque famille a aussi 3 échauffements différents
  const P0 = spPref('athle'); for (const obj of ['sprint', 'fond', 'sauts', 'lancers']) { spGarder('athle', { ...P0, obj }); for (const [f] of FMT_ECH) { const S = [0, 1, 2].map(v => new Set(seanceEch('athle', f, v).exercices)); for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) if ([...S[a]].filter(x => !S[b].has(x)).length < S[a].size / 4) pb.push('athle ' + obj + ' ' + f + ' ' + a + b); } } spGarder('athle', P0);
  return [n, pb]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for lg in ['fr', 'en']:
        pg = b.new_page(**p.devices['Pixel 7'], service_workers='block'); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.dismiss()); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREP, lg); pg.reload(); pg.wait_for_timeout(500); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(700)
        n, pb = pg.evaluate(CONTROLE); assert not pb, pb[:12]; print(lg, n, 'séances de mobilité vérifiées')
        # menu : Échauffement → Mobilité → tout le corps, puis durée et version depuis l'aperçu
        pg.evaluate("$('mEch').click()"); pg.wait_for_timeout(600); pg.locator('#choicesC > button').first.click(); pg.wait_for_timeout(600); assert pg.evaluate('vueListe') == 'mob'
        pg.locator('#choicesE [data-mobd="5"]').click(); pg.wait_for_timeout(300); pg.locator('#choicesE > button').first.click(); pg.wait_for_timeout(700)
        assert pg.evaluate("[mode,routine.mob,routine.v,routine.total<=6]") == ['echauffement', 'corps', 0, True], pg.evaluate("[mode,routine.mob,routine.v,routine.total]")
        pg.locator('[data-mobd="15"]:visible').click(); pg.wait_for_timeout(400); pg.locator('[data-var="2"]:visible').click(); pg.wait_for_timeout(400); assert pg.evaluate("[routine.v,routine.total>=14,lire('dureeMob')]") == [2, True, '15']
        pg.screenshot(path=f'/tmp/mob-{lg}.png', full_page=True); pg.evaluate("$('back').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'mob'; pg.evaluate("$('homeBack').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'cats'
        # depuis un sport, et la version suivante proposée après une séance
        pg.evaluate("vueEch('foot')"); pg.wait_for_timeout(500); pg.locator('#choicesE > button', has_text='obilit').first.click(); pg.wait_for_timeout(500); assert pg.evaluate("[routine.mob,routine.cat]") == ['foot', 'foot']; pg.evaluate("$('back').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'ech'
        assert pg.evaluate("(stocker('historique',JSON.stringify([{j:jourCle(),k:'mob',t:'x',m:'echauffement',s:600,n:9,c:'foot',v:0}])),[seanceMob('foot').v,seanceMob('corps').v,seanceMob('tennis').v])") == [1, 0, 0]
        assert not err, err; pg.close()
    b.close()
srv.shutdown()
