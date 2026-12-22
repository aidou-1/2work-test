#!/usr/bin/env python3
"""Audit du contenu des séances d'un sport (boxe par défaut) : côtés oubliés, doublons, fil conducteur, effort maximal à froid,
matériel non déclaré, versions trop proches. Usage : python3 outils/audit-contenu.py [sport] [--strict]
Toutes les séances sont construites pour chaque discipline (boxe), version (A, B, C), durée (20/35/50) et matériel (aucun / tout).
Sortie : liste des problèmes ; code 1 s'il y en a avec --strict (à lancer avant chaque pull request de contenu)."""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SPORT = next((a for a in sys.argv[1:] if not a.startswith('-')), 'boxe')
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
AUDIT = r'''(sp) => {
  const P = [], nom = id => (EXERCICES[id] || {}).nomFr || (EXERCICES[id] || {}).nom || id, dit = (k, m) => P.push(k + ' · ' + m);
  const cardio = id => /^(c|rn|na|cy|es)_/.test(id), G = SP[sp], vu = new Set();
  // 1. côté oublié : la description parle d'un seul membre ou côté, sans changement à mi-temps, second passage ni alternance
  const UN = /\bune jambe\b|\bun bras\b|\bun genou\b|jambe (avant|arrière|libre|armée)|bras (du dessus|avant|arrière)|coup de pied|d’un côté|une épaule|pied d’appui/i;
  const DEUX = /altern|l’autre|chaque (côté|jambe|bras)|mi-temps|deux (côtés|jambes)|de chaque|gauche et droite|à droite|à gauche|les deux|puis repars/i;
  // gestes faits dans sa garde (boxe) ; canard du surf : genou ou pied au choix, sans côté à travailler
  const GESTES = new Set((sp === 'boxe' ? Object.values(DISC_BX).flatMap(D => D[5]).concat(['bxRetrait', 'bfCombo', 'bfDefJambe']) : []).concat(['sfCanard']));
  const verifEx = id => { if (vu.has(id) || !EXERCICES[id] || cardio(id)) return; vu.add(id); const d = EXERCICES[id].description || '';
    // gestes techniques des disciplines : faits dans sa garde (droitier ou gaucher), sauf les coups de pied qui changent de jambe
    if (UN.test(d) && !DEUX.test(d) && !GESTES.has(id) && !changements(id) && !DEUX_PASSAGES.includes(id)) dit('côté', `${nom(id)} (${id}) : un seul côté décrit, aucun changement prévu`);
    // « par côté », « sur chaque jambe »… sans changement annoncé ni alternance : l'autre côté n'aurait aucune indication
    if (/par côté|par jambe|chaque jambe|par bras|par main/i.test(d) && !changements(id) && !DEUX_PASSAGES.includes(id) && !alterneEx(id) && !GESTES.has(id)) dit('côté', `${nom(id)} (${id}) : travail par côté sans changement annoncé`);
    if (EXERCICES[id].mat && !MAT_EX[id]) dit('matériel', `${nom(id)} (${id}) demande du matériel mais n’a pas de code MAT_EX : choisi même sans matériel`); };
  const formats = [];
  // préfixes des exercices propres à un sport : interdits dans l'échauffement des autres (contrôle c), comme les gestes de boxe ou le cardio générique
  const PROPRES = { rn: 'course trail athle', tr: 'trail', at: 'athle', ft: 'foot', gd: 'foot', bk: 'basket', hb: 'handball', vb: 'volley', tn: 'tennis padel', pd: 'padel', rq: 'tennis padel handball volley natation escalade surf', bx: 'boxe', bf: 'boxe', kx: 'boxe', es: 'escalade', cy: 'cyclisme', na: 'natation', sk: 'ski', sf: 'surf', eq: 'equitation' };
  const GENERIQUES_INTERDITS = ['jumpingJack', 'climbers', 'squatsaute', 'burpees'], BOXE_SEULE = ['footwork', 'slips', 'shadow'];
  const autreSport = id => { const m = id.match(/^([a-z]{2})[A-Z]/), e = id.match(/^ech([a-z]+)$/);
    return m && PROPRES[m[1]] ? !PROPRES[m[1]].split(' ').includes(sp) : e ? e[1] !== sp : GENERIQUES_INTERDITS.includes(id) || sp !== 'boxe' && BOXE_SEULE.includes(id); };
  // seance : mise en route d'une séance, après sa propre mobilité (bloc « Mobilité ») ; sa liste vient du sport (G.rampe ou échauffement)
  function verifierEch(plan, k, seance = false) {
    let n = 0, m = seance, a = false; const phases = ECHS_VAR[sp].map((_, v) => phasesEch(sp, v).map(ph => ph.flatMap(e => e.split('|'))));
    for (const q of plan) {
      const id = q.id, v = NIV_EX[id];
      if (!v || !EXERCICES[id] || !seance && !ECHS_RES[sp].includes(id)) dit("hors liste ou niveau absent", k + " " + id);
      if (autreSport(id)) dit("exercice d’un autre sport ou cardio générique", k + " " + id);
      if (v < n || (v >= 3 && !(m && a))) dit("progression", k + " " + id);
      m ||= phases.some(e => e[0].includes(id));
      a ||= m && (phases.some(e => e[1].includes(id)) || seance && (q.bn === L(...PHASES_ECH[1].slice(0, 2)) || /^activ/i.test(q.bn || '')));
      n = v;
    }
  }
  for(const [f] of FMT_ECH) for(const v of ECHS_VAR[sp].keys()) for (const intense of [false,true]) verifierEch(seanceEch(sp,f,v,intense).plan,f+v);
  const discs = sp === 'boxe' ? Object.keys(DISC_BX) : [null];
  for (const disc of discs) for (const dur of [20, 35, 50]) for (const mat of [[], G.mat]) {
    spGarder(sp, { ...spPref(sp), ...(disc && { disc }), dur, mat });
    for (const code of Object.keys(G.S)) { const S = G.S[code], ens = [];
      const nv = spSeance(sp, code).nv || 1; for (let v = 0; v < nv; v++) { const s = spSeance(sp, code, { v }), k = `${disc ? disc + ' ' : ''}${code}${nv > 1 ? ' ' + 'ABC'[v] : ''} ${dur} min ${mat.length ? 'matériel' : 'sans matériel'}`;
        const g = s.plan.findIndex(q => q.bn === L(...PHASES_ECH[2].slice(0, 2)));
        // une activation propre à la séance compte si elle vient juste avant la préparation du geste
        verifierEch(s.plan.filter((q, i) => g > 0 && i < g && /^activ/i.test(q.bn || '') && !s.plan.slice(i, g).some(r => !/^activ/i.test(r.bn || '')) || [1, 2].some(p => q.bn === L(...PHASES_ECH[p].slice(0, 2)))), k, s.plan.some(q => /^(Mobilité|Mobility)$/.test(q.bn)));
        s.plan.forEach(q => verifEx(q.id)); ens.push(new Set(s.plan.filter(q => !cardio(q.id)).map(q => q.id)));
        // 2. doublons entre blocs principaux (rounds techniques et cardio exclus ; l'activation qui prépare le 1er bloc est permise)
        // un même exercice repris d'un bloc progressif (mise en route) au bloc principal, ou d'un tour à l'autre, est voulu
        const blocs = {}, base = b => cleBloc(b).replace(/\s*\d+\s*\/\s*\d+.*$|^(Tour|Round)\s*\d+.*$/i, '');
        s.plan.filter(q => q.tr === 1 && !cardio(q.id) && !/^t(ech|bf|kx)_/.test(code) && !/progressi|prépar|mise en route|échauff|warm|build/i.test(q.bn)).forEach(q => (blocs[q.id] = blocs[q.id] || new Set()).add(base(q.bn)));
        Object.entries(blocs).filter(([, b]) => b.size > 1).forEach(([id, b]) => dit('doublon', `${k} : ${nom(id)} dans ${[...b].join(' et ')}`));
        // 3. fil conducteur des blocs de mise en route et de retour au calme
        if (ORDRE_SP.has(sp)) blocsRepetes(s.plan).filter(g => g.l[0].tr === 0).forEach(g => { const ids = g.l.map(q => q.id), t = trierFlux(ids, sensBloc(g.k));
          if (ids.join() !== t.join()) dit('ordre', `${k} : bloc « ${g.k} » ${ids.map(nom).join(' → ')}`); });
        // 4. effort maximal à froid : sauts, sprints ou 9-10/10 sans montée en température avant
        const i = s.plan.findIndex(q => q.tr === 1 && (INTENSE_AJ.test(q.id) || /^c_\w+2$/.test(q.id) || /(^|\D)(9|10)\/10/.test(q.presc || ''))), avant = s.plan.slice(0, Math.max(0, i));
        if (i >= 0 && !avant.some(q => /temp|raise|montée|build|échauff|warm|progressi|prépar|mise en route/i.test(q.bn))) dit('à froid', `${k} : ${nom(s.plan[i].id)} sans montée en température avant`);
        // 5. matériel à annoncer : la séance le liste bien
        if (materielDe(s.plan.map(q => q.id)).length && !/À préparer|Get ready/.test(s.listeHtml)) dit('annonce', `${k} : matériel non affiché`); }
      // 6. versions trop proches (plus de 70 % d'exercices communs dans les blocs principaux)
      for (let a = 0; a < ens.length; a++) for (let b = a + 1; b < ens.length; b++) { const A = ens[a], B = ens[b], c = [...A].filter(x => B.has(x)).length, u = new Set([...A, ...B]).size;
        if (u && c / u > .7 && !/^t(ech|bf|kx)_|^(moteur|tolerance|sprints|rsa|specifique|base)$/.test(code)) dit('versions', `${disc || ''} ${code} ${dur} min : versions ${'ABC'[a]} et ${'ABC'[b]} trop proches (${Math.round(c / u * 100)} % communs)`); } }
  }
  return [...new Set(P)];
}'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    c = b.new_context(**p.devices['Pixel 7'], service_workers='block'); page = c.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(status=200, content_type='text/javascript', body='') if any(x in r.request.url for x in ['googleapis.com', 'gstatic.com']) else r.continue_())
    page.goto(f'http://127.0.0.1:{srv.server_port}/')
    page.evaluate("() => { localStorage.clear(); sessionStorage.setItem('guideInstall','1'); }"); page.reload(); page.wait_for_timeout(600)
    pb = page.evaluate(AUDIT, SPORT)
    b.close()
assert not errs, errs
par = {}
for x in pb: par.setdefault(x.split(' · ')[0], []).append(x.split(' · ', 1)[1])
for k, l in par.items():
    print(f'\n■ {k} ({len(l)})'); [print('  -', x) for x in l[:40]]; len(l) > 40 and print(f'  … et {len(l) - 40} de plus')
print(f'\n{"Aucun problème" if not pb else str(len(pb)) + " problème(s)"} · {SPORT}')
sys.exit(1 if pb and '--strict' in sys.argv else 0)
