# Muscler mon corps : séances muscle par muscle (tous les choix), écran, « trop facile / trop dur », séries par muscle ; accompagnement vocal pendant l'effort et le repos
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PREP = '''l => { localStorage.clear(); stocker('langue', l); stocker('bienvenue','1'); stocker('bienvenue2','1'); sessionStorage.setItem('guideInstall','1'); stocker('guideVu', JSON.stringify([...GUIDE.map(g => g[0]), VERSION_NOUV])); }'''
MOTEUR = r'''() => { const ko = [], NIV = ['debutant', 'inter', 'avance', 'expert'], choix = [...MU.map(m => [m[0]]), ...MU_ZONES.map(z => z[3].split(' ')), ['pecs', 'triceps'], ['dos', 'biceps'], MU.map(m => m[0])]; let n = 0;
  for (const m of choix) for (const mat of ['sans', 'salle']) for (const niv of NIV) for (const min of [20, 30, 45, 60]) for (const fmt of ['muscle', 'circuit']) { n++;
    const S = composerMuscles({ m, mat, niv, min, fmt, cr: {} }), q = S.plan, w = q.filter(x => x.g && x.g.f !== 'f'), nom = [m, mat, niv, min, fmt].join(' ');
    if (q.some(x => !EXERCICES[x.id] || !(x.d > 0) || !(x.r >= 0) || !x.lab || /undefined|NaN/.test(JSON.stringify(x)))) ko.push('entrée invalide : ' + nom);
    if (S.total > min + 9) ko.push('trop long ' + S.total + ' : ' + nom);
    if (!w.length || w.some(x => !x.presc || !MU_ID[x.g.m])) ko.push('séries sans consigne : ' + nom);
    if (mat === 'sans' && q.some(x => EXERCICES[x.id].mat && !MU_CHEZ[x.id])) ko.push('matériel demandé : ' + nom + ' ' + q.find(x => EXERCICES[x.id].mat && !MU_CHEZ[x.id]).id);
    const parEx = {}; w.forEach(x => (parEx[x.id] = parEx[x.id] || new Set()).add(x.g.m)); if (Object.values(parEx).some(s => s.size > 1)) ko.push('exercice pris pour deux muscles : ' + nom);
    if (min >= 45 && fmt === 'muscle' && m.length < 7 && m.some(k => (S.vol[k] || 0) < (m.length > 2 ? 2 : 4))) ko.push('volume trop faible ' + JSON.stringify(S.vol) + ' : ' + nom);
    if (niv === 'expert' && fmt === 'muscle' && !q.some(x => x.g && x.g.f === 'f')) ko.push('pas de finisseur : ' + nom); if (niv !== 'expert' && q.some(x => x.g && x.g.f === 'f')) ko.push('finisseur hors expert : ' + nom); }
  // paliers : tous les exercices existent, et chaque niveau est différent du précédent sur le mouvement de base
  MU.forEach(M => { M[6].forEach(t => muPaliers(t).flat().forEach(x => { const y = muLire(x); if (!EXERCICES[y.id] || y.f !== 't' && !MU_FAC[y.f]) ko.push('palier ' + x); })); const P = muPaliers(M[6][0]); if (P.length !== 4 || P.some((s, i) => !s.length || i && s[0] === P[i - 1][0])) ko.push('paliers de base ' + M[0]); M[7].forEach(l => l.split(' ').filter(Boolean).forEach(x => EXERCICES[x] || ko.push('matériel ' + x))); });
  // renfo des sports et salle : quatre niveaux, deux formats
  for (const fmt of ['muscle', 'circuit']) { stocker('renfoFmt', fmt); for (const g of Object.keys(RENFOS)) for (const mat of [0, 1]) for (const niv of NIV) { const s = seanceRenfo(g, mat, niv); n++; if (!s || !(s.total > 5 && s.total < 75) || s.plan.some(x => !(x.d > 0) || /undefined|NaN/.test(JSON.stringify(x)))) ko.push('renfo ' + [g, mat, niv, fmt, s && s.total].join(' ')); } }
  const ser = {}; for (const niv of NIV) { stocker('niveauRenfo', niv); for (const m of Object.keys(METHODES)) for (const sp of Object.keys(SPLITS)) { const s = seanceSalle(m, sp); n++; if (/undefined|NaN/.test(JSON.stringify(s.plan))) ko.push('salle ' + m + sp + niv); if (m === 'hypertrophie' && sp === 'push') ser[niv] = s.plan.filter(q => q.serie).length; } }
  if (!(ser.debutant < ser.inter && ser.inter < ser.expert)) ko.push('salle : le volume ne suit pas le niveau ' + JSON.stringify(ser));
  stocker('renfoFmt', 'muscle'); stocker('niveauRenfo', 'inter'); return [n, ko]; }'''
VOIX = r'''() => { const ko = [], essais = [seanceMuscles({ m: ['pecs', 'triceps'], niv: 'expert', mat: 'sans', min: 45, fmt: 'muscle' }), seanceMuscles({ m: MU_ZONES[1][3].split(' '), niv: 'expert', mat: 'sans', min: 45, fmt: 'muscle' }), seanceMuscles({ m: MU_ZONES[2][3].split(' '), niv: 'inter', mat: 'sans', min: 45, fmt: 'circuit' }), seanceSalle('hypertrophie', 'push'), seanceRenfo('boxe', 0, 'avance'), spSeance('boxe', Object.keys(SP.boxe.S)[0], {})]; let dits = 0;
  essais.forEach((s, k) => { ROUTINES.muscles = s; CONSEILLES.muscles = []; ouvrirRoutine('muscles'); liste.forEach((e, i) => { const P = planDe(e, false), t = Object.keys(P).map(Number).sort((a, b) => b - a); dits += t.length;
      if (Object.values(P).some(x => typeof x !== 'string' || !x)) ko.push(k + ' texte vide ' + e.id); if (t.some(r => r <= 0 || r >= e.duree)) ko.push(k + ' hors du temps ' + e.id);
      // deux phrases longues ne se coupent pas : 14 caractères par seconde, à 1,5 s près
      t.forEach((r, j) => { const s = P[r]; if (s && t[j + 1] != null && r - t[j + 1] < s.length / 14 - 1.5) ko.push(k + ' phrase coupée (' + e.id + ') ' + s); });
      const n = liste[i + 1]; if (n && e.r > 0) { const R = guideRepos(n, e, e.r, i), u = texteRepos(n, e, e.r); if (/undefined/.test(u) || Object.entries(R).some(([r, x]) => !x || r >= e.r || r <= 3)) ko.push(k + ' repos ' + e.id); } }); });
  // écran éteint : la piste contient les mêmes phrases qu'en direct
  ROUTINES.muscles = essais[0]; ouvrirRoutine('muscles'); index = 5; enRepos = false; reste = liste[5].duree; planConseils = planDe(liste[5], false); const E = etapesRestantes(); if (!(E[0][4] && Object.keys(E[0][4]).length > 5 && E[1][1] === 'rep' && Object.keys(E[1][4]).length > 2)) ko.push('piste écran éteint sans accompagnement'); index = 0;
  guidageActif = false; const a = planDe(liste[5], false); if (Object.keys(a).length > 3 || /Encore/.test(texteRepos(liste[6], liste[5], 60))) ko.push('accompagnement coupé mais encore dit'); guidageActif = true; return [dits, ko]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for lg in ['fr', 'en']:
        pg = b.new_page(**p.devices['Pixel 7'], service_workers='block', reduced_motion='reduce'); err = []; pg.on('pageerror', lambda e: err.append(str(e))); pg.on('dialog', lambda d: d.dismiss()); pg.route('https://**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{srv.server_port}/'); pg.evaluate(PREP, lg); pg.reload(); pg.wait_for_timeout(500); pg.evaluate('entrer();entrer()'); pg.wait_for_timeout(700)
        n, ko = pg.evaluate(MOTEUR); assert not ko, ko[:10]; d, ko = pg.evaluate(VOIX); assert not ko, ko[:10]; print(lg, n, 'séances composées,', d, 'phrases placées')
        # parcours : Entraînement → Muscler mon corps → choix → séance → avis pendant le repos → séance finie → séries comptées
        pg.evaluate("ecran('menu')"); pg.evaluate('vuePlan()'); pg.locator('#choicesP .choice').first.tap(); pg.wait_for_timeout(200); assert pg.evaluate('ecranCourant') == 'outil'
        pg.locator('[data-mz=haut]').tap(); assert pg.locator('.mu-lig').count() == 5
        for k in ['dos', 'epaules', 'biceps']: pg.locator(f'[data-mu={k}]').tap()
        assert pg.locator('.mu-lig').count() == 2; pg.locator('.mu-regl summary').tap(); pg.locator('[data-mt="20"]').tap(); pg.locator('[data-mn2=avance]').tap(); pg.locator('[data-fmt=circuit]').tap(); pg.locator('[data-fmt=muscle]').tap(); assert '20 min' in pg.locator('#muLigne').inner_text()
        pg.locator('#muGo').tap(); pg.wait_for_timeout(200); assert pg.evaluate("ecranCourant + scrollY") == 'preview0'; assert pg.locator('#pList .bloc-ex').count() >= 5
        pg.evaluate("demarrer()"); i = pg.evaluate("index = liste.findIndex(e => e.g && e.g.k); afficher(); afficherRepos(); index"); assert pg.locator('[data-ma]').count() == 3
        av = pg.evaluate("i => [liste[i].id, liste[i].presc, liste[i + 1].presc, liste[i + 1].id]", i); pg.locator('[data-ma="1"]').tap(); ap = pg.evaluate("i => [liste[i + 1].id, liste[i + 1].presc, liste[i + 1].lab, muPref().cr]", i)
        assert [ap[0], ap[1]] != [av[3], av[2]] and ap[3] and list(ap[3].values())[0] == 1, (av, ap); assert pg.locator('#maRes').inner_text()
        pg.evaluate("enRepos = false; index = liste.length - 1; dejaFait = totalPrevu; terminer()"); pg.wait_for_timeout(300); mu = pg.evaluate("lireHist().slice(-1)[0].mu"); assert mu and mu.get('pecs', 0) >= 3, mu
        pg.evaluate("ouvrirMuscles()"); pg.wait_for_timeout(200); assert f"{mu['pecs']}/10" in pg.locator('[data-mu=pecs]').inner_text() and pg.locator('.mu-res .sh-aide').count() >= 1   # muscle travaillé aujourd'hui : l'écran le dit
        assert pg.evaluate("composerMuscles({ m: ['pecs'], niv: 'avance', mat: 'sans' }).plan.find(q => q.g && q.g.k === 'pecs0').g.f") != 'l'   # palier gardé pour la séance suivante
        assert 'muscler' in pg.evaluate('Object.keys(donneesAppli())')   # et présent dans la sauvegarde
        assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"); assert not err, err; pg.close()
    b.close()
srv.shutdown()
