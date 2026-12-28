# Mobilité : chaque clé (corps, zones, sports) × 5 durées × 3 versions donne une séance juste, avec ses zones, ses 3 temps (délier, ouvrir, contrôler) et sans remplissage ; menus, changement de durée et de version, historique, 3 versions pour tous les échauffements
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = '''l => { localStorage.clear(); stocker('langue', l); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); }'''
CONTROLE = r'''() => { const pb = [], cles = [...MOB_CORPS.map(m => m[0]), ...Object.keys(MOB_SP)]; let n = 0;
  // chaque exercice existe, a sa vidéo et ne demande qu'un tapis et un mur ; une version n'emploie jamais deux fois le même ; pas de remplissage
  const VIDE = "twist echDos echGenoux echcomplet echMains echBassin echcourse kneeup heelkick jumpingJack armcross bxSquatDev".split(" ");
  for (const v of [0, 1, 2]) { const l = MOB_AXE.flatMap(z => MOB_Z[z][4 + v].split(/ \/ | /)).concat(MOB_FIN[v].split(" "));
    l.forEach((id, i) => { if (!EXERCICES[id] || !EXERCICES[id].video) pb.push('absent ' + id); else if ((MAT_EX[id] || "mur") !== "mur" || !["", "mur", "appui"].includes(appuiDe(id))) pb.push('matériel ' + id); if (VIDE.includes(id)) pb.push('remplissage ' + id); if (MOB_FIN[v].split(" ").includes(id) ? l.indexOf(id) !== i : l.indexOf(id) !== i) pb.push('doublon version ' + v + ' ' + id); }); }
  Object.keys(CATS).filter(k => k !== 'renfo').forEach(k => MOB_SP[k] || pb.push('sport sans mobilité ' + k));
  Object.entries(ECHS_VAR).forEach(([k, V]) => V.length === 3 || pb.push('échauffement ' + k + ' : ' + V.length + ' versions'));
  const EX = {};
  for (const c of cles) for (const d of [5, 10, 15, 20, 30]) { const E = [], Z = zonesMob(c).split(' '); for (const v of [0, 1, 2]) { const s = seanceMob(c, d, v), k = c + ' ' + d + ' ' + 'ABC'[v], ids = s.plan.map(q => q.id), P = planMob(zonesMob(c), d, v); n++; E.push(new Set(ids)); EX[k] = new Set(ids);
      const x = q => DEUX_PASSAGES.includes(q.id) ? 2 : 1, sec = secPlace(s.plan) + s.plan.reduce((t, q) => t + q.d * x(q), 0);
      if (Math.abs(sec / 60 - d) > .5) pb.push(k + ' dure ' + (sec / 60).toFixed(1)); if (new Set(ids).size !== ids.length) pb.push(k + ' répète un exercice');
      // seulement les zones demandées, dans l'ordre de priorité, chacune avec ses 3 temps dans l'ordre
      const zs = P.slice(0, -1).map(b => b[0]); if (zs.some(z => !Z.includes(z)) || Z.slice(0, d > 5 ? 3 : 2).some(z => !zs.includes(z))) pb.push(k + ' zones ' + zs);
      P.slice(0, -1).forEach(([z, l]) => { const t = l.map(q => q.t); if (t.some((a, i) => i && a < t[i - 1])) pb.push(k + ' ordre ' + z); if (new Set(t).size !== (d > 5 ? 3 : 2)) pb.push(k + ' ' + z + ' incomplet ' + t); 
        const tenu = l.filter(q => q.t === 1).reduce((a, q) => a + q.d / (q.pas > 5 ? 2 : 1), 0); if (tenu > 240) pb.push(k + ' ' + z + ' tenu trop longtemps ' + tenu); });
      P.forEach(b => b[1].forEach(q => { if (q.pas > 5 ? q.d < 50 || q.d > 120 || q.d % 10 : q.d < 25 || q.d > 90) pb.push(k + ' ' + q.id + ' ' + q.d + ' s'); }));
      // une séance longue travaille plus la première zone
      if (d >= 20) { const t = m => planMob(zonesMob(c), m, v).find(b => b[0] === Z[0])[1].reduce((a, q) => a + q.d, 0); if (t(d) <= t(10)) pb.push(k + ' pas plus profonde'); } }
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) { const c2 = [...E[a]].filter(x => E[b].has(x)).length; if (c2 / E[a].size > .5) pb.push(c + ' ' + d + ' versions ' + a + b + ' trop proches ' + c2 + '/' + E[a].size); } }
  // deux choix différents ne donnent jamais la même séance (« Haut du corps » et « Épaules et nuque » visent les mêmes zones)
  for (const d of [15, 20]) for (const a of cles) for (const b of cles) if (a < b && !(a === 'haut' && b === 'mobEpaules')) { const A = EX[a + ' ' + d + ' A'], B = EX[b + ' ' + d + ' A'], c2 = [...A].filter(x => B.has(x)).length; if (c2 === A.size && c2 === B.size) pb.push('identiques ' + a + ' ' + b + ' ' + d); }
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
        pg.locator('[data-mobd="15"]:visible').click(); pg.wait_for_timeout(400); pg.locator('[data-var="2"]:visible').click(); pg.wait_for_timeout(400); assert pg.evaluate("[routine.v,routine.total>=14,lire('dureeMob')]") == [2, True, '15']; pg.locator('[data-mobd="30"]:visible').click(); pg.wait_for_timeout(400); assert pg.evaluate("[routine.v,routine.total]") == [2, 30]
        pg.screenshot(path=f'/tmp/mob-{lg}.png', full_page=True); pg.evaluate("$('back').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'mob'; pg.evaluate("$('homeBack').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'cats'
        # depuis un sport, et la version suivante proposée après une séance
        pg.evaluate("vueEch('foot')"); pg.wait_for_timeout(500); pg.locator('#choicesE > button', has_text='obilit').first.click(); pg.wait_for_timeout(500); assert pg.evaluate("[routine.mob,routine.cat]") == ['foot', 'foot']; pg.evaluate("$('back').click()"); pg.wait_for_timeout(400); assert pg.evaluate('vueListe') == 'ech'
        assert pg.evaluate("(stocker('historique',JSON.stringify([{j:jourCle(),k:'mob',t:'x',m:'echauffement',s:600,n:9,c:'foot',v:0}])),[seanceMob('foot').v,seanceMob('corps').v,seanceMob('tennis').v])") == [1, 0, 0]
        assert not err, err; pg.close()
    b.close()
srv.shutdown()
