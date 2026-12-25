/* ============ SPORTS : moteur commun des écrans de sport (modèle de la boxe) ============
   Chaque sport complet déclare sa configuration dans SP[sport] (js/boxe.js, js/foot.js…) : séances, onglets, profil et parcours.
   Le moteur fournit : matériel du jour, choix de l'exercice selon le matériel, construction des séances
   (mobilité → bloc principal → gainage → retour au calme) ajustée à 20 / 35 / 50 min, l'écran à onglets et la semaine du parcours.
   Configuration : { nom [FR, EN], sous [FR, EN], resume [FR, EN] (liste Sports), c couleur, cle (réglages), pre (historique),
   def (réglages par défaut), mat (clés de MAT_X), S (séances), mob, calme, core (éléments), mobTxt [FR, EN], onglets [[clé, FR, EN, rendu(h), sans réglages]] } */
const MAT_X = { gants: ["Gants et sac", "Gloves and bag"], corde: ["Corde à sauter", "Jump rope"], elastique: ["Élastique", "Resistance band"], medecine: ["Médecine-ball", "Medicine ball"],
  kb: ["Kettlebell ou haltères", "Kettlebell or dumbbells"], barre: ["Barre et disques", "Barbell and plates"], box: ["Box ou banc solide", "Box or sturdy bench"], traction: ["Barre de traction ou sangles", "Pull-up bar or straps"],
  ballon: ["Ballon", "Ball"], mur: ["Un mur", "A wall"], plots: ["Plots ou bouteilles", "Cones or bottles"], partenaire: ["Un partenaire", "A partner"] };
// matériel demandé par un exercice (plusieurs clés séparées par une espace = tout est nécessaire)
const MAT_EX = { dips: "box", kbSwing: "kb", goblet: "kb", dbRow: "kb", bulgare: "kb", stepUp: "box", souleveTerre: "barre", squatBarre: "barre", rafaleSac: "gants", lancerMedecine: "medecine",
  rotElastique: "elastique", bandRow: "elastique", bandPullApart: "elastique", tractions: "traction", tractionBloquee: "traction", traineau: "barre", bandWalk: "elastique", hipThrust: "box",
  bandRotExt: "elastique", bandChest: "elastique", doigtsElastique: "elastique", nageElastique: "elastique", chinups: "traction", relevesJambes: "traction", kbPress: "kb", dbShoulder: "kb", dbLunge: "kb", dbRDL: "kb", militaire: "barre", rdlBarre: "barre" };
const SP = {};
/* Nouveaux exercices : [id, durée, matériel, mat FR, EN, nom FR, EN, muscles FR, EN, description FR, EN, pose (objet POSES ou id emprunté), consigne FR, EN] */
function exosSp(liste) {
  const EN = LANGUE === "en";
  liste.forEach(([id, duree, m, matFr, matEn, nomFr, nomEn, musFr, musEn, descFr, descEn, pose, vFr, vEn]) => {
    const mat = EN ? matEn : matFr;
    EXERCICES[id] = { nom: EN ? nomEn : nomFr, nomFr, duree, video: VIDEOS.includes(id) ? `videos/${id}.mp4` : null, description: EN ? descEn : descFr, muscles: (EN ? musEn : musFr) + (mat ? " · " + mat : ""), mat: !!mat, ...(mat && { matTxt: mat }) };
    if (m) { MAT_EX[id] = m; MATOS.push(id); }
    VOIX_SALLE[id] = nomEn;
    // une pose prise dans un sport chargé plus tard se lit au moment de l'affichage
    if (typeof pose === "string" && !POSES[pose]) Object.defineProperty(POSES, id, { get: () => POSES[pose], set: v => Object.defineProperty(POSES, id, { value: v, writable: true, enumerable: true, configurable: true }), enumerable: true, configurable: true });
    else POSES[id] = typeof pose === "string" ? POSES[pose] : pose;
    if (typeof CONSIGNES !== "undefined") CONSIGNES[id] = [vFr, vEn];
  });
}
const spPref = sp => ({ dur: 35, mat: [], n: 3, jours: [], debut: jourCle(), ...SP[sp].def, ...lireJSON(SP[sp].cle, {}) });
const spGarder = (sp, p) => stocker(SP[sp].cle, JSON.stringify(p));
/* Versions B et C automatiques des séances sans versions écrites à la main (S.var) : mêmes blocs, mêmes durées, même consigne ; chaque
   exercice de renfo est remplacé par un équivalent (même objectif, même façon de compter : répétitions ou temps, deux jambes ou une),
   sinon par un autre choix du même créneau ; la mobilité et le retour au calme prennent d'autres exercices de leur liste.
   Une version n'est proposée que si elle change vraiment la séance (au moins 25 % d'exercices différents). */
// (jamais un saut ou un effort plus intense à la place d'un exercice qui ne l'est pas : niveaux et progressions restent sûrs)
const EQUIV = [["planche", "deadbug", "hollow", "planchetouch"], ["planchelat", "bxPallof"], ["superman", "bird"],
  ["squat", "squatFreine", "goblet", "squatBarre"], ["fentesalt", "fente", "bulgare", "lateral", "stepDown"], ["pontuni", "rdlUni"], ["pont", "hipThrust"],
  ["bandRotExt", "rotEpaule"], ["bandPullApart", "scap"], ["pompes", "pompesserrees"], ["tractions", "tractionBloquee", "bandRow"], ["squatsaute", "skater"],
  ["mollet1", "calfraise"], ["bandWalk", "hydrant"], ["hundred", "rollUp"], ["equilibre", "rdlUni"], ["russian", "tspin"]];
const matOk = (id, mat) => EXERCICES[id] && (MAT_EX[id] || "").split(" ").every(m => !m || mat.includes(m)) && !(EXERCICES[id].mat && !MAT_EX[id]);
/* Mise en route générique (sports sans G.rampe), après la mobilité de la séance : activation puis préparation du geste, prises dans l'échauffement
   du sport (versions comprises), du plus facile au plus vif ; 2 exercices par phase (1 en 20 min), jamais un exercice du bloc principal. */
function rampeGen(sp, x, dans = new Set()) {   // dans : exercices du bloc principal, pas repris dans la mise en route
  const V = ECHS_VAR[sp], ph = phasesEch(sp, (x.va || 0) % V.length), mat = [].concat(x.mat || []), c = x.dur === 20 ? 1 : 2;
  return [1, 2].map(p => { const l = trierFlux(etale(ph[p].map(e => resEch(e, mat)).filter(id => matOk(id, mat) && !dans.has(id) && !(SP[sp].sansRampe || []).includes(id)), c), "niv");
    return l.length ? [...PHASES_ECH[p], 1, 0, l.map((id, i) => [id, 30, i === l.length - 1 ? 15 : 0, "", "30 s"])] : null; });
}
// versions automatiques : 2 si la B change au moins 25 % des exercices (hors cardio), 3 si la C se distingue aussi des deux autres ; mémorisé
const AUTOVAR = {};
function autoVar(sp, code, x) {
  const S = SP[sp].S[code], k = [sp, code, x.dur, x.niv, x.f, [].concat(x.mat || []).join(), JSON.stringify(x.P || {})].join("|");
  if (S.cardio || S.tempsSeul) return 1;
  if (!(k in AUTOVAR)) { const ids = va => new Set(spPlan(sp, code, 1, { ...x, va }).plan.map(q => q.id).filter(id => !/^(c|rn|na|cy|es)_/.test(id))), a = ids(0), b = ids(1), u = new Set([...a, ...b]).size;
    const c = ids(2), loin = (p, q) => [...p].filter(y => !q.has(y)).length / Math.max(p.size, 1) >= .25;
    AUTOVAR[k] = u && loin(a, b) ? loin(c, a) && loin(c, b) ? 3 : 2 : 1; }
  return AUTOVAR[k];
}
function spVariante(id, slot, v, mat, pris) {
  if (!v) return id;
  const dur = x => INTENSE_AJ.test(x) && !INTENSE_AJ.test(id), g = (EQUIV.find(l => l.includes(id)) || []).filter(x => x === id || matOk(x, mat) && !pris.has(x) && !dur(x)), a = [].concat(slot).filter(x => x !== id && matOk(x, mat) && !pris.has(x) && !dur(x));
  // groupe de 2 : la version C prend un autre choix du créneau s'il y en a (sinon elle garderait l'exercice de la A)
  return g.length > 2 || g.length === 2 && (v % 2 || !a.length) ? g[(g.indexOf(id) + v) % g.length] : a.length ? a[(v - 1) % a.length] : g.length > 1 ? g[(g.indexOf(id) + v) % g.length] : id;
}
const spChoix = (slot, mat) => [].concat(slot).find(id => EXERCICES[id] && (MAT_EX[id] || "").split(" ").every(m => !m || mat.includes(m))) || null;
const RPE_SP = (a, b) => L(`Effort ${a}/10 · `, `Effort ${a}/10 · `) + b;
const allSp = (sp, a) => "c_" + supportDe(sp)[0] + a;   // effort cardio sur le support choisi : 0 facile, 1 soutenu, 2 à fond
// Avant les sprints et les sauts : on monte en vitesse par paliers (facile, puis 6, 7 et 8/10), jamais d'effort maximal à froid.
// après la mobilité, l'activation et le geste de la séance : 3 accélérations de 10 s de plus en plus vives (6, 7 puis 8/10)
const rampeSp = sp => ["Mise en action", "Ready for action", "Trois accélérations de 10 s, chacune un peu plus vive. Récupère en marchant entre elles.", "Three 10 s accelerations, each a little sharper. Walk to recover between them.", 1, 0, [6, 7, 8].map((r, i) => [allSp(sp, 1), 10, i < 2 ? 30 : 60, RPE_SP(r, L("de plus en plus vite", "a bit faster each time")), "10 s"])];
// Formats longs : gainage-rotation, prévention du sport, puis aérobie facile ; jamais de sauts ou de sprints en plus, ni de marche « pour remplir ».
const complementSp = (sp, k, prev = []) => [["Gainage et rotation", "Core and rotation", "Anti-rotation, dos neutre : 30 s d’effort, 10 s de repos.", "Anti-rotation, neutral spine: 30 s work, 10 s rest.", Math.min(k, 3), 30,
    [[["bxPallof", "planchelat"], 30, 10, RPE_SP(5, L("le tronc ne tourne pas", "the trunk doesn’t rotate")), "30 s"], ["bird", 30, 10, RPE_SP(4, L("lent, bassin immobile", "slow, hips still")), "30 s"], ["planche", 30, 10, RPE_SP(5, L("corps aligné, fessiers serrés", "body aligned, glutes tight")), "30 s"]]],
  ...(prev.length ? [["Prévention", "Prevention", "Lent, contrôlé et sans douleur.", "Slow, controlled and pain-free.", 1, 0, prev]] : []),
  ...(k > 3 ? [["Aérobie facile", "Easy aerobic work", "Tu peux parler ; ce complément n’ajoute aucun effort explosif.", "You can talk; this extra adds no explosive work.", 1, 0, [[allSp(sp, 0), (k - 3) * 150, 0, RPE_SP(3, ""), duTxt((k - 3) * 150)]]]] : [])];
const coiffeSp = [["bandRotExt", "rqCoiffe"], 30, 15, RPE_SP(4, L("lent, coude au corps", "slow, elbow tucked")), "30 s"];
const lundi = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const plusJ = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const JOURS_SP = [["Lun", "Mon"], ["Mar", "Tue"], ["Mer", "Wed"], ["Jeu", "Thu"], ["Ven", "Fri"], ["Sam", "Sat"], ["Dim", "Sun"]];
const ficheSp = (sp, i) => { const [ico, fr, en, tf, te] = SP[sp].savoir[i]; return `<details class="prog-info" style="--c:${SP[sp].c}"><summary>${ico} ${L(fr, en)}</summary><p>${L(tf, te)}</p></details>`; };
const derTest = id => { const l = lireTests().filter(x => x.id === id); return l.length ? l[l.length - 1].v : "—"; };

/* --- Construction d'une séance. Bloc = [nom FR, EN, texte FR, EN, tours, récup entre tours (s), éléments, repos de fin], élément = [exercice ou alternatives, durée (s), repos (s), consigne, résumé, étiquette].
   Drapeaux d'une séance : cardio (échauffement et retour au calme cardio), fixe (durée propre), sansMob, sansEch, calme (étirements malgré fixe), core (gainage final dès 35 min). */
function spPlan(sp, code, k, x) {
  let rampe = 0; const pris = new Map();
  const G = SP[sp], S = G.S[code], plan = [], blocs = [], D = S.fixe ? 35 : x.dur, n = (a, b, c) => ({ 20: a, 35: b, 50: c })[D], al = a => allSp(sp, a);
  // F marque les blocs fixes (mobilité, échauffement, retour au calme) : « plus dur / plus simple » ne touche que les autres (tr: 1)
  const F = t => Object.assign(t, { fx: 1 });
  // ordre commun (AGENTS.md) : mobilité de la séance → activation → préparation du geste → bloc principal. Sports qui ont leur mise en route (G.rampe :
  // [activation, geste]) ; les autres : rampeGen tirée de leur échauffement, sauf si la séance a déjà sa préparation (cardio, bloc « progressif »,
  // « échauffement ») ; avant des sprints ou des sauts (S.rampe), les accélérations de rampeSp viennent après ; une séance courte toute faite (fixe) n'en reçoit une que si elle contient un effort intense
  const FB = S.f(k, x), propre = /progressi|prépar|mise en route|échauff|warm|build|ramp/i.test((FB[0] || [])[0] || "");
  const R = !S.cardio && !S.sansMob ? G.rampe ? G.rampe(code, x) : !propre && (!S.fixe || FB.some(b => (b[6] || []).some(i => INTENSE_AJ.test([].concat(i[0])[0]) || /(^|\D)(9|10)\/10/.test(i[3] || "")))) && ECHS_VAR[sp] ? rampeGen(sp, x, new Set(FB.flatMap(b => (b[6] || []).flatMap(i => [].concat(i[0]))))) : [] : [];
  R.forEach(b => b && Object.assign(b, { rp: 1 }));
  // séance qui commence par sa propre activation : elle remplace celle de la mise en route et passe avant le geste, pour que l'intensité ne redescende pas
  const act = R[0] && FB.length > 1 && (FB[0] || [])[4] === 1 && /^activ/i.test((FB[0] || [])[0] || "") ? FB.shift() : null;
  if (act) R[0] = act;
  const tourne = l => l.slice(3 * (x.va || 0) % l.length).concat(l.slice(0, 3 * (x.va || 0) % l.length)), mob = G.mobDe ? G.mobDe(x) : tourne(G.mob || []), calme = G.calmeDe ? G.calmeDe(x) : tourne((G.calme || []).filter(c => c !== "relaxation")).concat((G.calme || []).includes("relaxation") ? ["relaxation"] : []);
  const tout = [...(S.cardio || S.sansMob ? [] : [F(["Mobilité", "Mobility", L(...G.mobTxt), "", 1, 0, mob.slice(0, R.some(Boolean) ? n(2, 3, 4) : n(3, 5, 6)).map(id => [id, 40, 5, "", "40 s"])])]), ...R.filter(Boolean).map(F), ...(S.rampe && !S.cardio ? [F(Object.assign(rampeSp(sp), { rp: 1 }))] : []),
    ...(S.cardio && !S.sansEch ? [F(["Échauffement", "Warm-up", L("4 minutes progressives, deux accélérations.", "4 progressive minutes, two accelerations."), "", 1, 0, [[al(0), 120, 0, RPE_SP(3, ""), "2 min"], [al(1), 60, 0, RPE_SP(6, ""), "1 min"], [al(0), 20, 0, "", "20 s"], [al(2), 10, 0, RPE_SP(9, ""), "10 s"], [al(0), 20, 0, "", "20 s"], [al(2), 10, 60, RPE_SP(9, ""), "10 s"]]])] : []),
    ...FB, ...(S.core && D >= 35 && !x.court ? [[G.coreNom[0], G.coreNom[1], L("Court et contrôlé.", "Short and controlled."), "", n(1, 1, 2), 20, G.core]] : []),
    ...(S.cardio && !S.sansEch ? [F(["Retour au calme", "Cool-down", L("Trois minutes très faciles.", "Three very easy minutes."), "", 1, 0, [[al(0), 180, 0, RPE_SP(2, ""), "3 min"]]])] : []),
    ...(S.cardio || S.fixe && !S.calme ? [] : [F(["Retour au calme", "Cool-down", L("Étirements doux, respiration lente.", "Gentle stretches, slow breathing."), "", 1, 0, (calme.includes("relaxation") ? [...calme.filter(x => x !== "relaxation").slice(0, n(1, 2, 3)), "relaxation"] : calme.slice(0, n(2, 3, 4))).map(id => [id, 40, 5, "", "40 s"])])])];
  tout.forEach(B => { const [nF, nE, dF, dE, tours, rT, items, fin] = B;
    // alt : les autres choix prévus pour ce créneau, proposés si on veut remplacer l'exercice
    const nb = L(nF, nE), alt = s => [].concat(s).filter(id => EXERCICES[id] && (MAT_EX[id] || "").split(" ").every(m => !m || x.mat.includes(m)));
    // version automatique (x.va) et pas deux fois le même exercice dans deux blocs principaux quand le créneau a un équivalent
    // (les tours d'un même bloc, « Tour 1/3 », « Tour 2/3 », peuvent répéter un exercice : seuls deux blocs différents comptent)
    // un bloc progressif (échauffement, préparation) peut annoncer les exercices du bloc suivant : il ne compte pas
    const prog = /progressi|prépar|mise en route|échauff|warm|build/i.test(nF), base = nF.replace(/\s*\d+\s*\/\s*\d+.*$|^(Tour|Round)\s*\d+.*$/i, "") || nF;
    // ni deux fois le même exercice dans un bloc si le créneau a un autre choix ; un créneau écrit deux fois (rafales, deux côtés…) garde son exercice
    const loc = new Set(), vu = {};
    let l0 = items.map(([s, d, r, p, a, lab]) => { const cs = [].concat(s).join(); if (vu[cs]) return [vu[cs], d, r, p, a, lab, alt(s)]; let id = spChoix(s, x.mat); if (id && !B.fx && !/^(c|rn|na|cy|es)_/.test(id)) { const P = new Set([...pris.keys(), ...loc]); P.delete(id); id = spVariante(id, s, x.va || 0, x.mat, P);
      if (loc.has(id)) id = spVariante(id, s, 1, x.mat, new Set([...pris.keys(), ...loc]));
      if (!prog && pris.has(id) && pris.get(id) !== base) id = spVariante(id, s, 1, x.mat, new Set([...pris.keys(), ...loc])); loc.add(id);
      // gainage ou prévention toujours en double sans équivalent libre : retiré de ce bloc s'il lui reste d'autres exercices
      if (!prog && pris.has(id) && pris.get(id) !== base && items.length > 1 && /gainage|core|centre|prévention|prevention|dos et hanches|back and hips/i.test(nF)) return [null]; prog || pris.has(id) || pris.set(id, base); } vu[cs] = id; return [id, d, r, p, a, lab, alt(s)]; }).filter(i => i[0]);
    if (!l0.length) return;
    // fil conducteur (ORDRE_SP) : blocs de mise en route et de retour au calme triés (sol → debout, ou l'inverse, ou du plus facile au plus vif) ;
    // un exercice fait d'un côté puis de l'autre y dure 2 × 30 s pour que chaque côté ait son temps
    if (B.fx && ORDRE_SP.has(sp) && !l0.some(i => /^(c|rn|na|cy|es)_/.test(i[0]))) {   // pas les blocs cardio (allures dans un ordre voulu)
      const o = trierFlux(l0.map(i => i[0]), sensBloc(nF)), r = l0.map(i => i[2]), pris = new Set();
      l0 = o.map((id, j) => { const i = l0.find((y, k) => y[0] === id && !pris.has(k) && pris.add(k)), u = i[1] < 60 && (changements(id) || {}).double && !DEUX_PASSAGES.includes(id), c = /calme|cool|étire|stretch/i.test(nF) || S.sansMob ? Math.min(30, Math.max(20, Math.round(i[1] * .75 / 5) * 5)) : 20;   // mobilité d'échauffement : 20 s par côté suffisent ; étirements : 30 s
        if (u && !B.rp) rampe += tours * (2 * c - i[1]);   // le temps ajouté pour le 2e côté ne se prend pas sur le bloc principal
        return u ? [id, 2 * c, r[j], i[3], `2 × ${c} s`, i[5], i[6]] : [id, i[1], r[j], ...i.slice(3)]; }); }
    // circuit : on enchaîne les exercices d'un tour (15 s de transition au plus) et on récupère une fois le tour fini.
    // Gardent leurs repos : rounds et efforts longs (90 s et plus), allures chronométrées, ateliers techniques, éducatifs dans l'eau.
    // B.complet : bloc de puissance ou de force maximale, chaque exercice garde son repos complet (pas de circuit enchaîné)
    const ok = !B.fx && !B.complet && l0.length > 1 && !/^tech_/.test(code) && !/^(Ateliers|Drills)/.test(nF), court = ([id, d]) => ok && d < 90 && !/^(na|cy|es|c|rn)_|^na[A-Z]/.test(id);
    const coupe = l0.some((it, i) => i < l0.length - 1 && court(it) && it[2] > 15), l = l0.map((it, i) => i < l0.length - 1 && court(it) ? [it[0], it[1], Math.min(it[2], 15), ...it.slice(3)] : it), rT2 = coupe ? Math.max(rT, 60) : rT;
    if (B.rp) rampe += tours * l.reduce((t, i) => t + i[1] + i[2], 0);
    for (let t = 1; t <= tours; t++) l.forEach(([id, d, r, p, , lab, al], i) => plan.push({ id, d, r: i < l.length - 1 ? r : t < tours ? rT2 : fin ?? 30, bn: nb, t, tt: tours, ft: i === l.length - 1 && t < tours, ...(al && al.length > 1 && { alt: al }),
      lab: lab ? nb + " · " + lab : nb + (tours > 1 ? L(" · tour ", " · round ") + t + "/" + tours : "") + (l.length > 1 ? " · " + (i + 1) + "/" + l.length : ""), presc: p || undefined, tr: B.fx ? 0 : 1 }));
    blocs.push([nb, l.map(([id, d, , , a]) => [id, (tours > 1 ? tours + " × " : "") + (a || duTxt(d))]), L(dF, dE || dF)]);
  });
  plan[plan.length - 1].r = 0;
  const dist = tout.reduce((s, [, , , , tours, , items]) => s + tours * items.reduce((a, i) => a + (spChoix(i[0], x.mat) ? +((String(i[4] || "").match(/^(\d+) m$/) || [])[1] || 0) : 0), 0), 0);   // natation : mètres
  // rampe : minutes de mise en route ajoutées (température + activation), en plus du format pour garder tout le volume prévu par le plan
  return { plan, blocs, dist, total: Math.round(plan.reduce((s, q) => s + q.d + q.r, 0) / 60), rampe: Math.round(rampe / 60) };
}
function spSeance(sp, code, o = {}) {
  const G = SP[sp], P = spPref(sp), S = G.S[code], mat = o.mat || P.mat, apresClub = !!G.equipe?.apresClub?.(P, code), x = { mat, dur: apresClub || (sp === "foot" && code === "tech_sansBallon" && P.match >= 0 && !P.treve && !mat.includes("ballon")) ? 20 : o.dur || P.dur, niv: o.niv || P.niv, P, sac: mat.includes("gants"), court: o.f < 1, f: o.f || 1 }, cible = Math.round(x.dur * (o.f || 1));
  const nv = S.var || autoVar(sp, code, x), v = x.v = nv > 1 ? (o.v ?? varSuivante(y => y.k === G.pre + code, nv)) % nv : 0; x.va = S.var ? 0 : v; const lv = nv > 1 ? " · " + "ABC"[v] : "";
  let s = spPlan(sp, code, 1, x);
  for (let k = 2; k <= S.max && !S.fixe && S.max > 1; k++) { const t = spPlan(sp, code, k, x); if (t.total > cible + s.rampe + 2) break; s = t; }
  const zr = zoneRouge(), sup = supportDe(sp), dur = S.fixe ? "" : " · " + L("format ", "format ") + x.dur + " min" + (s.rampe ? L(` + ${s.rampe} min de mise en route et d’étirements`, ` + ${s.rampe} min warm-up and stretching`) : "") + (s.total > x.dur + s.rampe + 4 ? L(` · environ ${s.total} min, la version la plus courte de cette séance`, ` · about ${s.total} min, the shortest version of this session`) : s.total < x.dur - 5 ? L(` · environ ${s.total} min : cette séance ne s’allonge pas plus sans perdre en qualité`, ` · about ${s.total} min: this session can’t get longer without losing quality`) : "");   // format indicatif : certaines séances ne tiennent pas en 20 min avec l'échauffement
  const besoin = materielDe(s.plan.map(q => q.id));
  const html = `<li class="etude prog-carte-jour" style="--accent:${S.c}"><div><small><b>${L(...S.t)}${lv}${dur}${o.f < 1 ? " · " + L("volume allégé", "reduced volume") : ""}</b></small><small>${icoT("cible", "#C9F26B")}${L(...S.d)}</small>
    <small>${icoT("message", "#38BDF8")}${L("Effort visé", "Target effort")} ${S.rpe}/10 ${L("(0 repos · 5 modéré · 8 très dur · 10 maximum)", "(0 rest · 5 moderate · 8 very hard · 10 max)")}${zr && /8|9|10/.test(S.rpe) && S.cardio ? L(` · zone rouge : ${zr} bpm et plus sur les efforts durs`, ` · red zone: ${zr} bpm and above on hard efforts`) : ""}</small>
    ${apresClub ? `<small>${L("Complément de 20 min après le club : ajuste la charge avec ton entraîneur.", "20 min extra after club: adjust load with your coach.")}</small>` : ""}${S.cardio ? `<small>${icoT("repere", "#FB7185")}${L("Support", "Support")} : ${L(sup[1], sup[2])} · ${L(sup[5], sup[6])}</small>${/course|tapis|cote/.test(sup[0]) && alluresVma() ? `<small>${icoT("eclair", "#F59E0B")}${alluresVma()}</small>` : ""}` : `<small>${icoT("outil", "#A78BFA")}${mat.length ? L("Matériel du jour : ", "Today’s equipment: ") + mat.filter(k => G.mat.includes(k)).map(k => L(...MAT_X[k])).join(", ") : L(`Version sans matériel (coche ton matériel dans ${G.nom[0]} pour l’utiliser)`, `No-equipment version (tick your equipment in ${G.nom[1]} to use it)`)}</small>`}${besoin.length ? `<small class="a-preparer">${icoT("outil", "#F59E0B")}${L("À préparer avant de commencer", "Get ready before you start")} : <b>${besoin.join(", ")}</b></small>` : ""}${chipsVar(nv, v)}</div></li>` + s.blocs.map(blocHtml).join("");
  return { type: "seance", cat: sp, sp: code, fixe: true, couleur: S.c, mat: x.mat, allege: x.f < 1, tempsSeul: !!S.tempsSeul, plan: s.plan, dist: s.dist, exercices: s.plan.map(q => q.id), listeHtml: html, rpe: S.rpe, total: s.total, titre: L(...S.t) + lv, titreFr: S.t[0] + (S.var ? lv : ""),   // versions automatiques : même clé de réglages pour toutes (le nombre de versions peut changer avec la durée ou le matériel)
    detail: "", besoin, rampe: s.rampe || 0,
    ...(nv > 1 && { v, nv, relancer: w => lancerSp(sp, code, o.f, w) }) };
}
const spOnglet = {}, spRetour = {};
function lancerSp(sp, code, f, v) {
  const k = SP[sp].pre + code; ROUTINES[k] = { ...spSeance(sp, code, { f, v }), retour: () => ouvrirSport(sp) }; CONSEILLES[k] = ROUTINES[k].exercices; ouvrirRoutine(k);
}

/* --- L'écran d'un sport : onglets, durée, matériel du jour, puis le contenu de l'onglet --- */
function ouvrirSport(sp, onglet, rv) {
  const G = SP[sp]; onglet = onglet || spOnglet[sp] || G.onglets[0][0]; spOnglet[sp] = onglet; if (rv) spRetour[sp] = rv;
  if (!lireJSON(G.cle, {}).debut) spGarder(sp, spPref(sp));   // le parcours démarre à la première ouverture
  const P = spPref(sp), O = G.onglets.find(o => o[0] === onglet) || G.onglets[0];
  outil(L(...G.nom), L(...G.sous),
    `<div class="chips bx-onglets">${G.onglets.map(([k, f, e]) => `<button class="toggle" data-bxo="${k}" aria-pressed="${k === O[0]}">${L(f, e)}</button>`).join("")}</div>
     ${O[4] ? "" : `<div class="carnet bx-regl"><span class="champ-titre">${L("Durée de la séance", "Session length")}</span>${chips("bxd", [[20, "20 min", "20 min"], [35, "35 min", "35 min"], [50, "50 min", "50 min"]], P.dur)}
       <span class="champ-titre">${L("Ton matériel aujourd’hui", "Your equipment today")}</span><div class="chips">${G.mat.map(k => `<button class="toggle" data-bxm="${k}" aria-pressed="${P.mat.includes(k)}">${L(...MAT_X[k])}</button>`).join("")}</div>
       <p class="sh-aide">${L("Rien de coché = version sans matériel. Les séances choisissent l’exercice adapté à ce que tu as.", "Nothing ticked = no-equipment version. Sessions pick the exercise that fits what you have.")}</p></div>`}<div id="bxC"></div>`, () => (spRetour[sp] || vueSCats)());
  $("oCorps").querySelectorAll("[data-bxo]").forEach(b => b.onclick = () => { const y = scrollY; ouvrirSport(sp, b.dataset.bxo); scrollTo(0, Math.min(y, 120)); });
  brancherChips("bxd", v => { spGarder(sp, { ...spPref(sp), dur: +v }); rendu(); });
  $("oCorps").querySelectorAll("[data-bxm]").forEach(b => b.onclick = () => { const p = spPref(sp), k = b.dataset.bxm; p.mat = p.mat.includes(k) ? p.mat.filter(x => x !== k) : [...p.mat, k]; b.setAttribute("aria-pressed", p.mat.includes(k)); spGarder(sp, p); rendu(); });
  const C = () => $("bxC");
  const h = { sp, P, C, titre: t => C().insertAdjacentHTML("beforeend", `<h2 class="sec">${t}</h2>`), html: t => C().insertAdjacentHTML("beforeend", t), fiche: i => C().insertAdjacentHTML("beforeend", ficheSp(sp, i)),
    // séance en plusieurs versions : la carte lance la version proposée, et chaque version est aussi accessible juste dessous
    carte: (code, f) => { const s = spSeance(sp, code, { f }), S = G.S[code]; bouton(C(), `${L(...S.t)} · ${s.total} min${s.dist ? ` · ${s.dist} m` : ""}`, L(...S.d) + (s.nv > 1 ? " · " + L(`${s.nv} versions, proposée : ${"ABC"[s.v]}`, `${s.nv} versions, suggested: ${"ABC"[s.v]}`) : ""), S.c, () => lancerSp(sp, code, f));
      if (s.nv > 1) { C().insertAdjacentHTML("beforeend", `<div class="chips var-choix var-carte" role="group" aria-label="${L("Versions de ", "Versions of ") + L(...S.t)}">${Array.from({ length: s.nv }, (_, i) => `<button class="toggle" data-spv="${i}" aria-pressed="${i === s.v}">${L("Version ", "Version ")}${"ABC"[i]}</button>`).join("")}</div>`);
        C().lastElementChild.querySelectorAll("[data-spv]").forEach(b => b.onclick = () => lancerSp(sp, code, f, +b.dataset.spv)); } },
    cartes: l => l.forEach(c => h.carte(c)), ouvrir: o => ouvrirSport(sp, o), rendu: () => rendu(),
    gestes: (l, avert) => { C().insertAdjacentHTML("beforeend", `<ul class="list carnet bx-gestes">${l.filter(id => EXERCICES[id]).map(id => `<li class="bloc-ex" data-bxex="${id}">${vignette(id)}<div><b>${EXERCICES[id].nom}</b><small>${EXERCICES[id].muscles}</small></div><span class="duree">›</span></li>`).join("")}</ul>${avert ? `<p class="prog-avert">${avert}</p>` : ""}`);
      C().querySelectorAll("[data-bxex]").forEach(li => li.onclick = () => ficheExercice(li.dataset.bxex)); },
    renfo: () => { const nv = lireNiv(); h.titre(L(`Renfo ${G.nom[0].toLowerCase()} · 4 blocs`, `${G.nom[1]} strength · 4 blocks`));   // le renfo par sport, fusionné dans l'onglet Force
      h.html(`<div class="stepper niv-choix">${NIV_RENFO.map(n => `<button class="toggle" data-bxr="${n[0]}" aria-pressed="${n[0] === nv}">${L(n[1], n[2])}</button>`).join("")}</div><p class="niv-txt">${L(...NIV_RENFO.find(n => n[0] === nv).slice(9))}</p>`);
      C().querySelectorAll("[data-bxr]").forEach(b => b.onclick = () => { stocker("niveauRenfo", b.dataset.bxr); rendu(); });
      if (sp !== "foot") { h.html(fmtHtml()); brancherFmt(C(), rendu); }   // foot : sa séance de force a déjà ses séries et ses repos
      [[0, "Poids du corps", "Bodyweight", "Sans matériel, partout", "No equipment, anywhere"], [1, "Avec matériel", "With equipment", "Kettlebell, haltères, élastique…", "Kettlebell, dumbbells, band…"]].forEach(([m, f, e, df, de]) => { const s = seanceRenfo(sp, m, nv);
        bouton(C(), `${L(f, e)} · ${s.total} min`, L(df, de) + " · " + L("échauffement, bloc principal, prévention, retour au calme", "warm-up, main block, prevention, cool-down"), G.c, () => { ROUTINES.renfo = { ...seanceRenfo(sp, m, lireNiv()), retour: () => ouvrirSport(sp, "force") }; CONSEILLES.renfo = ROUTINES.renfo.exercices; ouvrirRoutine("renfo"); }); });
      const k0 = SEANCE(sp); h.titre(L("Personnaliser", "Customise"));
      [["", "au poids du corps", "bodyweight"], ["Mat", "avec matériel", "with equipment"]].forEach(([s, f, e]) => ROUTINES[k0 + s] && bouton(C(), L("Version libre · ", "Free version · ") + L(f, e), L(`${ROUTINES[k0 + s].exercices.length} exercices à modifier, à enregistrer dans tes séances`, `${ROUTINES[k0 + s].exercices.length} exercises to edit and save to your workouts`), G.c, () => ouvrirRoutine(k0 + s))); },
    cardio: (codes, fiche) => { const S = supportDe(sp);
      h.html(`<div class="carnet"><span class="champ-titre">${L("Où fais-tu ton cardio ?", "Where do you do your cardio?")}</span>${chips("bxs", SUPPORTS.filter(x => pourSport(x[7], sp)).map(x => [x[0], x[1], x[2]]), S[0])}</div>`);
      h.titre(L("Séances de cardio", "Cardio sessions")); h.cartes(codes);
      bouton(C(), L("Toutes les séances de cardio", "All cardio sessions"), L("Pyramide, sprints, intermittent… avec les niveaux", "Pyramid, sprints, intermittent… with levels"), "#64748B", () => ouvrirCardio(sp));
      if (fiche !== undefined) h.fiche(fiche); brancherChips("bxs", s => { stocker("cardioSupport", JSON.stringify({ ...cardioPref(), s })); rendu(); }); },
    savoir: () => h.html(G.savoir.map((_, i) => ficheSp(sp, i)).join("")) };
  const rendu = () => { C().innerHTML = sp === "boxe" || G.fini ? "" : `<div class="etude ech-fiche sp-refonte" style="--accent:#F59E0B"><b>${icoT("outil", "#F59E0B")}${L("Sport en cours de refonte", "Sport being reworked")}</b><p>${L("Cet écran sera bientôt refait pour être plus complet et plus réaliste, sur le modèle de la boxe. En attendant, tes idées d’amélioration sont les bienvenues : elles nous aident à faire mieux.", "This screen will soon be rebuilt to be more complete and realistic, like boxing. Meanwhile, your improvement ideas are very welcome: they help us do better.")}</p><button class="toggle" id="spAvis" style="background:#B45309">${ico("message")} ${L("Donner mon avis sur ce sport", "Give feedback on this sport")}</button></div>`;
    if ($("spAvis")) $("spAvis").onclick = () => ouvrirAvis(L(...G.nom)); h.P = spPref(sp); G.entete?.(h); O[3](h); };
  rendu();
}

/* --- Semaine d'un parcours : S = { L0 lundi, f volume, jours: [{ d, club, l: [codes] }] }. Codes spéciaux : lib(c) donne leur nom, cle(c) la séance à lancer (null = rien) --- */
function semaineSp(h, S, lib, cle, fOf = () => S.f < 1 ? S.f : undefined) {
  const G = SP[h.sp], auj = (new Date().getDay() + 6) % 7, a = jourCle(S.L0), b = jourCle(plusJ(S.L0, 6)), deja = {}, aFaire = S.jours[auj].l.filter(c => cle(c));
  if (S.avert) h.html(`<p class="prog-avert">${S.avert}</p>`);
  h.html(`${aFaire.length ? `<h2 class="sec">${L("Aujourd’hui", "Today")}</h2><div id="bxAuj"></div>` : ""}
    <h2 class="sec">${L("Ta semaine", "Your week")}</h2><ul class="carnet bx-sem">${S.jours.map((j, d) => `<li class="${d === auj ? "auj" : ""}"><b>${L(...JOURS_SP[d])} ${j.d.getDate()}</b><span>${j.club ? `<i class="bx-club">${L(...(j.clubNom || ["Club", "Club"]))}</i>` : ""}${j.l.map(c => {
      const n = (deja[c] = (deja[c] || 0) + 1), k = cle(c), ok = !!k && G.S[c] && lireHist().filter(x => x.k === G.pre + c && x.j >= a && x.j <= b).length >= n;
      return `<button class="toggle bx-s" aria-pressed="${ok}" data-bxl="${k || ""}"${k ? "" : " disabled"}>${ok ? "✓ " : ""}${lib(c)}</button>`; }).join("") || (j.club ? "" : `<small>${L("Libre", "Free")}</small>`)}</span></li>`).join("")}</ul>`);
  aFaire.forEach(c => { const k = cle(c); h.carte(k, fOf(k)); h.C().querySelector("#bxAuj").appendChild(h.C().lastChild); });
  h.C().querySelectorAll("[data-bxl]").forEach(x => x.dataset.bxl && (x.onclick = () => lancerSp(h.sp, x.dataset.bxl, fOf(x.dataset.bxl))));
}
/* placement des séances d'une semaine : les dures évitent les jours de club, leur veille, un peu leur lendemain, et deux jours d'affilée ; lim = premier jour interdit.
   club(d) : vrai/faux, ou un poids (boxe : 1 club dur, 0,5 club technique) */
function placerSp(liste, jours, club, dur, lim = 7) {
  [...liste.filter(dur), ...liste.filter(c => !dur(c))].forEach(c => {
    let best = -1, sc = 1e9;
    for (let d = 0; d < lim; d++) {
      if (jours[d].length || (!club(d) && jours.filter((l, j) => l.length || club(j)).length >= maxActifs())) continue;
      const voisinDur = [d - 1, d + 1].some(v => v >= 0 && v < 7 && jours[v].some(dur)), voisin = [d - 1, d + 1].some(v => v >= 0 && v < 7 && jours[v].length);
      const s = (dur(c) ? 8 : 2) * +club(d) + (dur(c) ? 4 * +club(d + 1) + 2 * +club(d - 1) : 0) + (dur(c) && voisinDur ? 3 : 0) + (voisin ? 1 : 0) + d * .01;
      if (s < sc) { sc = s; best = d; }
    }
    if (best >= 0) jours[best].push(c); else jours.omis = true;
  });
}
/* --- Séances de club, tous sports : type prévu par jour (P.types), contenu de chaque type (P.contenus : ce que le club travaille déjà), durée (P.clubMin).
   Journal « clubJournal » { "AAAA-MM-JJ": { sport: { t, ef } } } : la séance réelle (t = type ou « non » si elle n'a pas eu lieu, ef = effort sur 10).
   Ancien format d'un seul sport { sp, t, ef } toujours lu. Types : [FR, EN, effort habituel /10, dur, contenu par défaut]. --- */
const TYPES_CLUB = { _: { tech: ["Technique / tactique", "Technique / tactics", 6, 0, []], match: ["Opposition / match", "Match play", 8, 1, ["cardio"]], phys: ["Physique / cardio", "Conditioning", 8, 1, ["cardio", "jambes", "gainage"]] } };
const CONTENUS_CLUB = [["cardio", "Cardio", "Cardio"], ["haut", "Renfo haut", "Upper body"], ["jambes", "Renfo jambes", "Legs"], ["gainage", "Gainage", "Core"], ["mobilite", "Mobilité", "Mobility"]];
const typesClub = sp => TYPES_CLUB[sp] || TYPES_CLUB._, lireClubs = () => lireJSON("clubJournal", {});
const noteClub = (C, j, sp) => { const n = C[j]; return !n ? null : n.sp ? (n.sp === sp ? n : null) : n[sp] || null; };
function clubJour(sp, j, P = spPref(sp), C = lireClubs()) {   // séance de club du sport sp le jour j, ou null
  const n = noteClub(C, j, sp), d = (new Date(j + "T12:00").getDay() + 6) % 7, Ty = typesClub(sp);
  if (n ? n.t === "non" : !P.jours.includes(d)) return null;
  const t = n && Ty[n.t] ? n.t : Ty[(P.types || {})[d]] ? P.types[d] : Object.keys(Ty)[0], T = Ty[t];
  return { sp, t, ef: n ? n.ef : T[2], nom: [T[0], T[1]], dur: !!T[3] || (!!n && n.ef >= 8), note: !!n, min: (n && n.min) || P.clubMin || 90, contenu: (P.contenus || {})[t] || T[4] };
}
// sports pratiqués en club : jours réglés ; avecJournal : aussi ceux d'une séance notée (charge et batterie), pour qu'un club retiré disparaisse de l'écran
const sportsClub = (C = lireClubs(), avecJournal) => [...new Set([...Object.keys(SP).filter(sp => spPref(sp).jours.length), ...(avecJournal ? Object.values(C).flatMap(n => n.sp ? [n.sp] : Object.keys(n)) : [])])].filter(sp => SP[sp]);
/* Jours actifs par semaine (club, match et séances perso compris) : 5 au plus pour garder deux jours libres, 6 si le club
   s'entraîne déjà 5 jours ou plus (athlète) : il reste toujours au moins un jour de repos. habitudeClub vient de js/forme.js. */
const maxActifs = () => typeof habitudeClub === "function" ? Math.min(6, Math.max(5, habitudeClub().jours + 1)) : 5;
const clubsDu = (j, C = lireClubs()) => sportsClub(C, 1).map(sp => clubJour(sp, j, spPref(sp), C)).filter(Boolean);
/* Part du volume prévu pour les sports collectifs à sauts : 1 en saison, montée progressive en reprise (0,5 → 1) puis affûtage (0,5) ;
   divisée par deux si un club dur (tous sports) a lieu aujourd'hui ou a eu lieu hier : sauts et sprints du club comptent dans la même charge. */
const chargeEquipe = x => { const P = x.P, w = Math.max(0, Math.floor((lundi() - lundi(new Date(P.debut + "T12:00"))) / 6048e5)), j = jourCle();
  const v = P.match >= 0 && !P.treve ? Math.min(1, x.f) : Math.min(x.f, [0.5, 0.75, 1, 1, 1, 0.5][w] || 1);
  return [j, decaler(j, -1)].some(d => clubsDu(d).some(c => c.dur)) ? v / 2 : v; };
// la semaine du parcours d'un sport (null s'il n'en a pas) : sert à « Ma semaine »
function spSemaine(sp) {
  const G = SP[sp], P = spPref(sp);
  try { return sp === "boxe" ? bxSemaine(P) : sp === "course" ? rnSemaine(P) : sp === "escalade" ? semaineEs(P) : sp === "equitation" ? semaineEq(P) : sp === "pilates" ? semainePlt(P) : G.equipe ? semaineEquipe(G.equipe, P) : G.objectif ? semaineObjectif(G.objectif, P) : G.saison ? semaineSaison(sp, P) : null; } catch (e) { return null; }
}

// réglages du profil : chips à choix unique, jours (plusieurs), date ; maj(p) enregistre et redessine
const choixJours = (attr, l) => `<div class="chips">${JOURS_SP.map(([f, e], d) => `<button class="toggle" data-${attr}="${d}" aria-pressed="${l.includes(d)}">${L(f, e)}</button>`).join("")}</div>`;
const brancherJours = (h, attr, champ, maj) => h.C().querySelectorAll(`[data-${attr}]`).forEach(x => x.onclick = () => { const p = spPref(h.sp), d = +x.dataset[attr]; p[champ] = p[champ].includes(d) ? p[champ].filter(y => y !== d) : [...p[champ], d]; maj(p); });

/* --- Sports d'équipe : en saison, la semaine se construit autour du jour de match ; sans match ou pendant la trêve, bloc de reprise de 6 semaines.
   SP[sport].equipe = { saison(P) → [[séance, jours possibles par rapport au match]] par priorité, reprise [[nom FR, EN, texte FR, EN, séances]] (3 étapes de 2 semaines),
   dur (séances dures), map(P, c) (séance adaptée au poste), ico, ech (échauffement d'avant-match), fiche(saison), profil [FR, EN], poste [[clé, FR, EN]] facultatif, txtSaison [FR, EN] } */
function semaineEquipe(E, P) {
  const L0 = lundi(), jours = Array.from({ length: 7 }, () => []), club = d => P.jours.includes(((d % 7) + 7) % 7), dur = c => E.dur.includes(c);
  let retires = 0;
  const fin = o => {
    const actifs = () => jours.filter((l, d) => l.length || club(d)).length;
    // Retirer d'abord les compléments les moins prioritaires, jamais le club ou le match.
    const priorites = E.priorites || ["force", "vitesse", "activation"];
    const candidats = jours.flatMap((l, d) => l.filter(c => c !== "match").map(c => ({ c, d }))).sort((a, b) => (priorites.indexOf(b.c) < 0 ? 99 : priorites.indexOf(b.c)) - (priorites.indexOf(a.c) < 0 ? 99 : priorites.indexOf(a.c)));
    for (const { c, d } of candidats) { if (actifs() <= maxActifs()) break; jours[d].splice(jours[d].indexOf(c), 1); retires++; }
    return { L0, f: 1, ...o, avert: retires || actifs() > maxActifs() || jours.flat().filter(c => c !== "match").length < P.n ? L(`Semaine allégée : ${maxActifs()} jours actifs maximum, club et match compris. Quelques séances ont été retirées. Si le club et les matchs dépassent déjà cette limite, prévois du repos avec ton entraîneur.`, `Lighter week: at most ${maxActifs()} active days including club and matches. A few sessions were removed. If club and matches already exceed this limit, arrange rest with your coach.`) : "", jours: jours.map((l, d) => ({ d: plusJ(L0, d), club: club(d), clubNom: ["Entraînement", "Training"], l })) };
  };
  if (P.match >= 0 && !P.treve) {
    const M = P.match, pris = new Set(); jours[M].push("match");
    E.saison(P).forEach(([c, offs]) => { if (pris.size >= P.n) return; const libres = offs.map(o => (M + o + 7) % 7).filter(d => d !== M && !jours[d].length && !pris.has(d)), d = (E.clubForce && c === "force" ? libres.find(d => club(d)) : libres.find(d => !club(d) || !dur(c))) ?? libres[0];
      if (d !== undefined) { jours[d].push(c); pris.add(d); } });
    return fin({ saison: 1, info: L("En saison · semaine construite autour du match", "In season · week built around the match") });
  }
  const w = Math.max(0, Math.floor((L0 - lundi(new Date(P.debut + "T12:00"))) / 6048e5)), b = Math.min(2, Math.floor(w / 2)), R = E.reprise[b];
  placerSp((E.seances ? E.seances(P, w) : R[4]).slice(0, P.n).map(c => E.map ? E.map(P, c) : c), jours, club, dur);
  return fin({ bloc: b, R, info: (w < 6 ? L(`Reprise · semaine ${w + 1}/6`, `Pre-season · week ${w + 1}/6`) : L("Reprise terminée : indique ton jour de match", "Pre-season done: set your match day")) + " · " + L(R[0], R[1]) });
}
function parcoursEquipe(h) {
  const G = SP[h.sp], E = G.equipe, P = h.P, S = semaineEquipe(E, P);
  h.html(`<div class="etude ech-fiche" style="--accent:${G.c}"><b>${S.info}</b><p>${S.saison ? L(...E.txtSaison) : L(S.R[2], S.R[3])}</p></div>${E.fiche(S.saison)}`);
  semaineSp(h, S, c => c === "match" ? E.ico + " " + L("Match · échauffement d’avant-match", "Match · pre-match warm-up") : L(...G.S[c].t), c => c === "match" ? null : c);
  h.C().querySelectorAll(".bx-s[disabled]").forEach(b => { b.disabled = false; b.onclick = () => vueEch(E.ech); });
  h.html(`<h2 class="sec">${L(...E.profil)}</h2><div class="carnet bx-prof">
    <span class="champ-titre">${L("Je suis", "I am")}</span>${chips("eqn", [["debutant", "Débutant", "Beginner"], ["club", "Joueur en club", "Club player"], ["compet", "Compétition", "Competitive"]], P.niv)}
    ${E.poste ? `<span class="champ-titre">${L("Mon poste", "My position")}</span>${chips("eqp", E.poste, P.poste)}` : ""}
    <span class="champ-titre">${L("Jour de match", "Match day")}</span><div class="chips">${[[-1, "Aucun", "None"], ...JOURS_SP.map(([f, e], d) => [d, f, e])].map(([d, f, e]) => `<button class="toggle" data-eqm="${d}" aria-pressed="${P.match === d}">${L(f, e)}</button>`).join("")}</div>
    <span class="champ-titre">${L("Mes jours d’entraînement au club", "My club training days")}</span>${choixJours("eqj", P.jours)}
    <span class="champ-titre">${L("Séances de préparation par semaine", "Prep sessions per week")}</span>${chips("eqk", [1, 2, 3, 4, 5].map(n => [n, n, n]), P.n)}
    <button class="toggle" id="eqTreve" aria-pressed="${!!P.treve}">${P.treve ? "✓ " : ""}${L("Trêve ou pré-saison : bloc de reprise de 6 semaines", "Break or pre-season: 6-week build-up block")}</button>
    <p class="sh-aide">${L("Avec un jour de match, la semaine se construit autour de lui. Sans match (ou trêve cochée), l’appli te propose le bloc de reprise, qui commence cette semaine.", "With a match day, the week is built around it. Without a match (or break ticked), the app offers the build-up block, starting this week.")}</p></div>`);
  const sp = h.sp, maj = p => { spGarder(sp, p); h.rendu(); };
  brancherChips("eqn", v => maj({ ...spPref(sp), niv: v })); if (E.poste) brancherChips("eqp", v => maj({ ...spPref(sp), poste: v }));
  brancherChips("eqk", v => maj({ ...spPref(sp), n: +v })); brancherJours(h, "eqj", "jours", maj);
  h.C().querySelectorAll("[data-eqm]").forEach(b => b.onclick = () => maj({ ...spPref(sp), match: +b.dataset.eqm }));
  $("eqTreve").onclick = () => { const p = spPref(sp); maj({ ...p, treve: !p.treve, debut: jourCle() }); };
}

// séances communes aux sports d'équipe : sprints répétés, intermittent 15/15, endurance de base, récupération active
const seancesEquipe = (sp, mob) => ({
  rsa: { c: "#16A34A", t: ["Sprints répétés", "Repeated sprints"], rpe: "9", max: 4, cardio: 1, d: ["Des sprints de 6 s avec 24 s de récupération, par séries de 6 : répéter les efforts jusqu’à la fin du match.", "6-second sprints with 24 s recovery, in sets of 6: repeat efforts until the final whistle."],
    f: k => Array.from({ length: k }, (_, s) => [`Série ${s + 1}/${k}`, `Set ${s + 1}/${k}`, L("6 sprints de 6 s, 24 s de récupération, 3 min entre les séries.", "6 sprints of 6 s, 24 s recovery, 3 min between sets."), "", 6, 24, [[allSp(sp, 2), 6, 24, RPE_SP(9, L("avec un demi-tour si tu as la place", "with a turn if you have room")), "6 s"]], 180]) },
  intermittent: { c: "#7C3AED", t: ["Intermittent 15/15", "15/15 intermittent"], rpe: "8", max: 4, cardio: 1, d: ["15 s vite, 15 s lentement, sans s’arrêter : le rythme haché du match, beaucoup de souffle gagné en peu de temps.", "15 s fast, 15 s slow, without stopping: the stop-start rhythm of a match, lots of fitness in little time."],
    f: k => Array.from({ length: k }, (_, s) => [`Bloc ${s + 1}/${k}`, `Block ${s + 1}/${k}`, L("8 min d’intermittent, 3 min de récupération entre les blocs.", "8 min of intermittent running, 3 min recovery between blocks."), "", 16, 0, [[allSp(sp, 1), 15, 0, RPE_SP(8, L("vite", "fast")), "15 s"], [allSp(sp, 0), 15, 0, L("lent, sans s’arrêter", "slow, keep moving"), "15 s"]], 180]) },
  base: { c: "#0EA5E9", t: ["Endurance de base", "Base endurance"], rpe: "6", max: 6, cardio: 1, d: ["Des blocs de course à allure confortable : la base de la reprise, sans se mettre dans le rouge.", "Running blocks at a comfortable pace: the foundation of pre-season, without going into the red."],
    f: k => [["Blocs de course", "Running blocks", "Tu dois pouvoir parler en courant.", "You should be able to talk as you run.", k, 60, [[allSp(sp, 1), 300, 60, RPE_SP(6, L("confortable", "comfortable")), "5 min"]]]] },
  recup: { c: "#14B8A6", t: ["Récupération active", "Active recovery"], rpe: "3", max: 1, cardio: 1, sansEch: 1, d: ["Le lendemain du match : effort très facile puis mobilité, pour faire circuler le sang et récupérer plus vite.", "The day after the match: very easy effort then mobility, to get the blood flowing and recover faster."],
    f: (k, x) => [["Cardio très facile", "Very easy cardio", "Tu peux parler sans effort.", "You can talk easily.", 1, 0, [[allSp(sp, 0), { 20: 600, 35: 1080, 50: 1500 }[x.dur], 30, RPE_SP(3, L("très facile", "very easy")), ""]]],
      ["Circuit de mobilité", "Mobility circuit", "Lent, sans douleur, en respirant.", "Slow, pain-free, breathing.", 1, 0, mob.slice(0, { 20: 4, 35: 6, 50: 8 }[x.dur]).map(id => [id, 45, 10, "", "45 s"])]] },
});

/* --- Sports à objectif daté (cyclisme, natation, ski…) : 3 blocs de 4 semaines à rebours de la date, affûtage, séance J-2, repos J-1 ; sans date, blocs en boucle avec une semaine allégée.
   SP[sport].objectif = { objs [[clé, FR, EN]], debut { obj, sem (semaines), txt [FR, EN, texte FR, EN] } facultatif, blocs [[nom FR, EN, texte FR, EN]] × 3, sem(P, bloc, semaine) → séances par priorité,
   dur (séances dures), longue (séance du week-end), taper(P) → semaines d'affûtage, jour [ico, FR, EN] (jour J), ech, profil [FR, EN], fiche(P, S), date [FR, EN] (libellé de la date), n (choix du nombre de séances, facultatif) } */
// E.semaine : calendrier propre à un sport (le trail ajuste ce calendrier commun, appelé alors avec brut = 1)
function semaineObjectif(E, P, brut) {
  if (E.semaine && !brut) return E.semaine(P);
  const L0 = lundi(), jours = Array.from({ length: 7 }, () => []), club = d => P.jours.includes(((d % 7) + 7) % 7), dur = c => E.dur.includes(c), w0 = Math.max(0, Math.floor((L0 - lundi(new Date(P.debut + "T12:00"))) / 6048e5));
  const cse = P.date ? new Date(P.date + "T12:00") : null, D = E.debut; let bloc = 1, f = 1, info, fixes = {}, liste;
  if (D && P.obj === D.obj) { bloc = 0; liste = E.sem(P, 0, Math.min(D.sem - 1, w0)); info = w0 < D.sem ? L(`${D.txt[0]} · semaine ${w0 + 1}/${D.sem}`, `${D.txt[1]} · week ${w0 + 1}/${D.sem}`) : L("Bases terminées : choisis un objectif", "Basics done: pick a goal"); }
  else {
    if (cse && cse >= L0) { const W = Math.floor((lundi(cse) - L0) / 6048e5), T = E.taper(P), j = Math.floor((cse - L0) / 864e5); bloc = W >= 8 ? 1 : W >= 4 ? 2 : 3;
      // affûtage compté en jours depuis le lundi (stable toute la semaine) : −45 % si l'objectif tombe au plus tard le mardi suivant, −30 % avant ;
      // veille et avant-veille posées même si l'objectif tombe en début de semaine suivante
      f = j <= 8 ? .55 : j < T * 7 + 2 ? .7 : 1;
      info = W ? L(`Objectif dans ${W} semaine${W > 1 ? "s" : ""}`, `Goal in ${W} week${W > 1 ? "s" : ""}`) + (f < 1 ? L(" · affûtage", " · taper") : "") : L("Semaine de l’objectif : affûtage", "Goal week: taper");
      [[j, "jourJ"], [j - 1, "repos"], [j - 2, "affutage"]].forEach(([d, c]) => { if (d >= 0 && d <= 6) fixes[d] = c; }); }
    else { bloc = Math.floor(w0 / 4) % 3 + 1; if (w0 % 4 === 3) f = .7; info = L(`Semaine ${w0 % 4 + 1}/4`, `Week ${w0 % 4 + 1}/4`) + (f < 1 ? L(" · semaine allégée", " · lighter week") : ""); }
    liste = E.sem(P, bloc, w0 % 4);
  }
  liste = liste.slice(0, P.n); Object.entries(fixes).forEach(([j, c]) => jours[j].push(c));
  const nf = Object.keys(fixes).length, lim = nf ? Math.min(...Object.keys(fixes).map(Number)) : 7;
  if (nf) liste = liste.filter(c => c !== E.longue).slice(0, Math.min(3, P.n - 1));
  if (liste.includes(E.longue)) { const d = [6, 5, 4].find(d => !jours[d].length && !club(d)) ?? 6; jours[d].push(E.longue); liste = liste.filter(c => c !== E.longue); }
  placerSp(liste, jours, club, dur, lim);
  return { L0, bloc, f, info, avert: jours.omis ? L(`Quelques séances ont été retirées pour garder des jours libres : ${maxActifs()} jours actifs maximum, club et compétition compris.`, `A few sessions were removed to keep some days free: at most ${maxActifs()} active days including club and competition.`) : "", jours: jours.map((l, d) => ({ d: plusJ(L0, d), club: club(d), l })) };
}
function parcoursObjectif(h) {
  const G = SP[h.sp], E = G.objectif, P = h.P, S = semaineObjectif(E, P), B = S.bloc ? E.blocs[S.bloc - 1] : E.debut.txt.slice(0, 2).concat(E.debut.txt.slice(2)), sp = h.sp;
  h.html(`<div class="etude ech-fiche" style="--accent:${G.c}"><b>${S.bloc ? L(B[0], B[1]) + " · " : ""}${S.info}</b><p>${L(B[2], B[3])}</p></div>${E.fiche(P, S)}`);
  semaineSp(h, S, c => c === "jourJ" ? E.jour[0] + " " + L(E.jour[1], E.jour[2]) : c === "repos" ? L("Repos ou très facile", "Rest or very easy") : L(...G.S[c].t), c => ["jourJ", "repos"].includes(c) ? null : c, k => k === "affutage" || S.f >= 1 ? undefined : S.f);
  h.C().querySelectorAll(".bx-s[disabled]").forEach(b => b.textContent.startsWith(E.jour[0]) && (b.disabled = false, b.onclick = () => vueEch(E.ech)));
  h.html(`<h2 class="sec">${L(...E.profil)}</h2><div class="carnet bx-prof">
    <span class="champ-titre">${L("Mon objectif", "My goal")}</span>${chips("obo", E.objs, P.obj)}
    <span class="champ-titre">${L("Séances par semaine", "Sessions per week")}</span>${chips("obk", (E.n || [2, 3, 4, 5, 6]).map(n => [n, n, n]), P.n)}
    <span class="champ-titre">${L("Mes jours de club ou d’entraînement collectif (facultatif)", "My club or group training days (optional)")}</span>${choixJours("obj", P.jours)}
    ${E.debut && P.obj === E.debut.obj ? "" : `<span class="champ-titre">${L(...E.date)}</span><div class="favForm"><input class="choixVoix" type="date" id="obDate" aria-label="${L(...E.date)}" value="${P.date}" min="${jourCle()}"><button class="toggle" id="obDateX">${L("Effacer", "Clear")}</button></div>`}
    <p class="sh-aide">${L("Avec une date, les 3 blocs sont placés à rebours et la fin est allégée (affûtage). La séance longue se place le week-end, les séances dures ne se suivent pas.", "With a date, the 3 blocks are counted back and the end is lighter (taper). The long session goes on the weekend, hard sessions are never back to back.")}</p>
    <button class="toggle" id="obRaz">${L("Recommencer le parcours à cette semaine", "Restart the plan from this week")}</button></div>`);
  const maj = p => { spGarder(sp, p); h.rendu(); };
  brancherChips("obo", v => maj({ ...spPref(sp), obj: v, debut: jourCle() })); brancherChips("obk", v => maj({ ...spPref(sp), n: +v })); brancherJours(h, "obj", "jours", maj);
  if ($("obDate")) { $("obDate").onchange = e => maj({ ...spPref(sp), date: e.target.value }); $("obDateX").onclick = () => maj({ ...spPref(sp), date: "" }); }
  $("obRaz").onclick = () => maj({ ...spPref(sp), debut: jourCle() });
}

/* --- Sports à saison (ski, surf) : préparation à rebours du premier jour (moteur à objectif daté), puis la saison autour des jours de pratique.
   SP[sport].saison = { E (objectif : blocs, sem, dur, longue, taper, jour, ech), prat [[clé, FR, EN]], jk (champ des jours), c, ico, ech (séance du jour J), jourNom, unite [[FR sg, pl], [EN sg, pl]],
   premier [FR, EN], profil, pratTxt (prat null = pas de choix de pratique), jours, date (libellés), jour(i, P) → séances d'un jour de pratique, dur (séances dures en saison), hors(P) → séances d'entretien, txtSaison, detail, note } */
const enSaison = P => P.periode === "saison" || (P.date && P.date < jourCle());
function semaineSaison(sp, P) {
  const Z = SP[sp].saison, J = P[Z.jk] || [];
  if (!enSaison(P)) { const S = semaineObjectif(Z.E, { ...P, jours: [] }); return { ...S, info: L("Préparation · ", "Pre-season · ") + S.info.replace("Objectif dans", Z.premier[0] + " dans").replace("Goal in", Z.premier[1] + " in").replace("Semaine de l’objectif", "Semaine du " + Z.premier[0]).replace("Goal week", Z.premier[1] + " week") }; }
  const L0 = lundi(), jours = Array.from({ length: 7 }, () => []), club = d => J.includes(((d % 7) + 7) % 7), n = J.length, u = (k, l) => Z.unite[l][n > 1 ? 1 : 0];
  [...J].sort().forEach((d, i) => jours[d].push(...Z.jour(i, P)));
  placerSp(Z.hors(P).slice(0, P.n2), jours, club, c => Z.dur.includes(c));
  return { L0, f: 1, bloc: 0, info: n ? L(`En saison · ${n} ${u(0, 0)}`, `In season · ${n} ${u(0, 1)}`) : L(`En saison · indique tes ${Z.unite[0][1]}`, `In season · set your ${Z.unite[1][1]}`),
    jours: jours.map((l, d) => ({ d: plusJ(L0, d), club: club(d), clubNom: Z.jourNom, l })) };
}
function parcoursSaison(h) {
  const G = SP[h.sp], Z = G.saison, E = Z.E, P = h.P, sp = h.sp, en = enSaison(P), S = semaineSaison(sp, P), B = !en && S.bloc ? E.blocs[S.bloc - 1] : null;
  h.html(`<div class="etude ech-fiche" style="--accent:${Z.c}"><b>${B ? L(B[0], B[1]) + " · " : ""}${S.info}</b><p>${en ? L(...Z.txtSaison) : B ? L(B[2], B[3]) : ""}</p></div>
    <details class="prog-info" style="--c:${Z.c}"><summary>${L("La saison en détail", "The season in detail")}</summary><ul class="prog-obj">${E.blocs.map(b => `<li><b>${L(b[0], b[1])}</b> — ${L(b[2], b[3])}</li>`).join("")}<li><b>${L("En saison", "In season")}</b> — ${L(...Z.detail)}</li></ul><p>${L(...Z.note)}</p></details>`);
  semaineSp(h, S, c => c === "jourJ" ? E.jour[0] + " " + L(E.jour[1], E.jour[2]) : c === "repos" ? L("Repos ou très facile", "Rest or very easy") : L(...G.S[c].t), c => ["jourJ", "repos"].includes(c) ? null : c);
  h.C().querySelectorAll(".bx-s[disabled]").forEach(b => b.textContent.startsWith(Z.ico) && (b.disabled = false, b.onclick = () => lancerSp(sp, Z.ech)));
  h.html(`<h2 class="sec">${L(...Z.profil)}</h2><div class="carnet bx-prof">
    ${Z.prat ? `<span class="champ-titre">${L(...Z.pratTxt)}</span>${chips("szp", Z.prat, P.prat)}` : ""}
    <span class="champ-titre">${L("Mon niveau", "My level")}</span>${chips("szn", [["debutant", "Débutant", "Beginner"], ["inter", "Intermédiaire", "Intermediate"], ["confirme", "Confirmé", "Advanced"]], P.niv)}
    <span class="champ-titre">${L("Ma période", "My period")}</span>${chips("sze", [["prepa", "Préparation", "Pre-season"], ["saison", "En saison ou en séjour", "In season or on a trip"]], en ? "saison" : "prepa")}
    ${en ? `<span class="champ-titre">${L(...Z.jours)}</span>${choixJours("szj", P[Z.jk] || [])}
      <span class="champ-titre">${L("Séances d’entretien par semaine", "Maintenance sessions per week")}</span>${chips("szm", [0, 1, 2, 3].map(n => [n, n, n]), P.n2)}`
    : `<span class="champ-titre">${L("Séances de préparation par semaine", "Pre-season sessions per week")}</span>${chips("szk", [2, 3, 4, 5].map(n => [n, n, n]), P.n)}
      <span class="champ-titre">${L(...Z.date)}</span><div class="favForm"><input class="choixVoix" type="date" id="szDate" aria-label="${L(...Z.date)}" value="${P.date}" min="${jourCle()}"><button class="toggle" id="szDateX">${L("Effacer", "Clear")}</button></div>
      <button class="toggle" id="szRaz">${L("Recommencer la préparation à cette semaine", "Restart pre-season from this week")}</button>`}</div>`);
  const maj = p => { spGarder(sp, p); h.rendu(); };
  if (Z.prat) brancherChips("szp", v => maj({ ...spPref(sp), prat: v })); brancherChips("szn", v => maj({ ...spPref(sp), niv: v }));
  brancherChips("sze", v => maj({ ...spPref(sp), periode: v, ...(v === "prepa" && P.date && P.date < jourCle() ? { date: "" } : {}), debut: v === "prepa" ? jourCle() : spPref(sp).debut }));
  if (en) { brancherJours(h, "szj", Z.jk, maj); brancherChips("szm", v => maj({ ...spPref(sp), n2: +v })); }
  else { brancherChips("szk", v => maj({ ...spPref(sp), n: +v })); $("szDate").onchange = e => maj({ ...spPref(sp), date: e.target.value }); $("szDateX").onclick = () => maj({ ...spPref(sp), date: "" }); $("szRaz").onclick = () => maj({ ...spPref(sp), debut: jourCle() }); }
}

/* --- Sports → un sport complet ouvre son écran ; les autres gardent leur page --- */
const vueModeAvantSp = vueMode;
vueMode = grp => SP[grp] ? (spRetour[grp] = null, ouvrirSport(grp)) : vueModeAvantSp(grp);

/* --- Échauffements de tous les sports (js/catalogue.js, definirEch) : mobilité des pieds à la tête → activation → geste du sport du lent au vif
   → mise en action (2 à 4 répétitions courtes, seulement avant un match ou une séance intense). Tout debout, sauf natation à sec, surf (take-off),
   escalade, yoga et Pilates. Aucun exercice d'un autre sport ; « avec|sans » prend la version avec ballon, élastique… si le matériel est coché.
   Exercices d'échauffement propres : la consigne vocale reprend la description, pour dire le même geste dans les deux langues. */
function exerciceEch(id, fr, en, d, e, mf, me, pose) { exosSp([[id, 30, "", "", "", fr, en, mf, me, d, e, pose, d, e]]); }
[["echGenoux", "Flexions douces", "Gentle knee bends", "Plie légèrement les genoux dans l’axe des pieds, puis remonte. Amplitude de plus en plus grande.", "Bend your knees slightly in line with your toes, then straighten. Go a little deeper each time.", "Genoux, quadriceps", "Knees, quads", "squat"],
 ["echBassin", "Cercles du bassin", "Hip circles", "Mains sur les hanches, dessine de petits cercles du bassin, puis de plus grands. Change de sens à mi-temps.", "Hands on hips, draw small circles with your pelvis, then bigger ones. Change direction halfway.", "Hanches, bas du dos", "Hips, lower back", "twist"],
 ["echMains", "Poignets et doigts", "Wrists and fingers", "Tourne les poignets dans les deux sens, puis ouvre grand et ferme les mains.", "Circle your wrists both ways, then open your hands wide and close them.", "Poignets, avant-bras, doigts", "Wrists, forearms, fingers", "poignets"],
 ["echDos", "Omoplates actives", "Active shoulder blades", "Debout, bras le long du corps, rapproche les omoplates sans hausser les épaules, tiens 2 secondes, relâche.", "Standing, arms by your sides, squeeze your shoulder blades together without shrugging, hold 2 seconds, release.", "Omoplates, haut du dos", "Shoulder blades, upper back", "bandPullApart"],
 ["echPresse", "Pression des paumes", "Palm press", "Debout, presse fort les paumes l’une contre l’autre devant la poitrine 3 secondes, puis relâche.", "Standing, press your palms hard together in front of your chest for 3 seconds, then release.", "Pectoraux, épaules, bras", "Chest, shoulders, arms", "pompesMur"],
 ["echCentre", "Gainage debout", "Standing brace", "Debout, grandis-toi et rentre légèrement le nombril en expirant, sans bloquer la respiration. Tiens 5 secondes, relâche.", "Standing tall, gently pull your belly button in as you exhale, without holding your breath. Hold 5 seconds, release.", "Abdominaux profonds, gainage", "Deep abs, core", "grandissement"],
 ["echFessiers", "Extension de hanche debout", "Standing hip extension", "En appui sur un mur, serre le fessier et pousse le talon vers l’arrière sans cambrer. Alterne les jambes.", "Hands on a wall, squeeze your glute and push your heel back without arching your back. Alternate legs.", "Fessiers, ischio-jambiers", "Glutes, hamstrings", "rdl"],
 ["echcourse", "Déroulé du pied", "Foot roll", "Marche en posant le talon puis en déroulant jusqu’à la pointe, bras du coureur. Accélère le pas peu à peu.", "Walk heel to toe, rolling through each foot, with running arms. Gradually quicken your steps.", "Pieds, chevilles, mollets", "Feet, ankles, calves", "rnBras"],
 ["echtrail", "Appuis en pente", "Hill steps", "Pas courts et rapides, buste légèrement penché vers l’avant comme dans une côte, puis freine en souplesse, genoux fléchis.", "Short, quick steps with a slight forward lean as on a climb, then slow down softly with bent knees.", "Chevilles, cuisses, équilibre", "Ankles, thighs, balance", "lungetwist"],
 ["echathle", "Poussée de départ", "Start drive", "Incline le corps d’un bloc vers l’avant et pousse en alternance sur chaque pied, à petite vitesse, sans sprinter.", "Lean forward as one unit and push off each foot in turn, at low speed, without sprinting.", "Fessiers, mollets, coordination", "Glutes, calves, coordination", "kneeup"],
 ["echfoot", "Conduite à vide", "Shadow dribbling", "Avance à petits pas en mimant des touches de balle de l’intérieur de chaque pied, puis change de direction.", "Move forward in small steps, miming touches with the inside of each foot, then change direction.", "Chevilles, adducteurs, appuis", "Ankles, adductors, footwork", "kneeup"],
 ["echbasket", "Arrêt et pivot", "Stop and pivot", "Arrête-toi sur deux appuis souples, pivote sur un pied fixe, puis mime une passe. Change de pied de pivot.", "Stop on two soft feet, pivot on one fixed foot, then mime a pass. Switch pivot foot.", "Chevilles, appuis, pivot", "Ankles, footwork, pivot", "squat"],
 ["echhandball", "Passe à vide", "Shadow pass", "Avance le pied opposé au bras qui lance et mime une passe souple. Alterne les côtés.", "Step forward with the foot opposite your throwing arm and mime an easy pass. Alternate sides.", "Épaule, tronc, appuis", "Shoulder, trunk, footwork", "lancer"],
 ["echvolley", "Manchette à vide", "Shadow dig", "Fléchis les jambes, joins les avant-bras et pousse doucement avec les jambes, bras fixes.", "Bend your knees, join your forearms and push gently with your legs, arms still.", "Cuisses, avant-bras, posture", "Thighs, forearms, posture", "vbDefense"],
 ["echtennis", "Coups à vide", "Shadow strokes", "Tourne les épaules et déroule un coup droit, puis un revers, lentement, et reviens au centre.", "Turn your shoulders and swing a forehand, then a backhand, slowly, and return to the centre.", "Épaules, tronc, hanches", "Shoulders, trunk, hips", "tnRevers"],
 ["echpadel", "Volée compacte", "Compact volley", "Raquette imaginaire devant toi, enchaîne de petites volées coup droit et revers, sans grand élan.", "With an imaginary racket in front, play short forehand and backhand volleys without a backswing.", "Avant-bras, épaules, réflexes", "Forearms, shoulders, reflexes", "coupDroit"],
 ["echescalade", "Voie imaginaire", "Imaginary route", "Debout face au mur, pose les pieds avec précision sur des prises imaginaires et vise de grandes prises, mains ouvertes, en alternance.", "Facing the wall, place your feet precisely on imaginary footholds and reach for big holds with open hands, alternating.", "Doigts, épaules, placement des pieds", "Fingers, shoulders, footwork", "rotEpaule"],
 ["echcyclisme", "Pédalage à vide debout", "Standing pedal drill", "En appui au mur, dessine de grands cercles avec un pied comme sur la pédale, puis change de jambe.", "Holding a wall, draw big pedal circles with one foot, then switch legs.", "Hanches, chevilles, coordination", "Hips, ankles, coordination", "kneeup"],
 ["echnatation", "Entrée de main", "Hand entry", "Buste penché, allonge un bras après l’autre dans l’axe de l’épaule, comme l’entrée de main du crawl.", "Leaning forward, reach one arm after the other in line with the shoulder, like a front-crawl hand entry.", "Épaules, dos, gainage", "Shoulders, back, core", "crawlSec"],
 ["echski", "Virages à vide", "Shadow turns", "En position de skieur, transfère le poids d’un pied sur l’autre en fléchissant chevilles et genoux, sans tourner le genou.", "In a ski stance, shift your weight from foot to foot, bending ankles and knees, without twisting the knee.", "Chevilles, cuisses, transfert d’appui", "Ankles, thighs, weight shift", "skisquat"],
 ["echsurf", "Rame debout", "Standing paddle", "Buste penché, mime la rame en alternant les bras, puis place les pieds en position de surf, sans sauter.", "Leaning forward, mime paddling arm by arm, then step into your surf stance without jumping.", "Épaules, dos, cuisses", "Shoulders, back, thighs", "surfsquat"],
 ["echyoga", "Salutation debout", "Standing salute", "Inspire en levant les bras, expire en penchant le buste vers l’avant, genoux souples. Remonte en déroulant le dos.", "Inhale as you raise your arms, exhale as you hinge forward, soft knees. Roll back up.", "Colonne, épaules, respiration", "Spine, shoulders, breathing", "grandissement"],
 ["echpilates", "Colonne articulée", "Spinal articulation", "Debout, expire et enroule le haut du dos vertèbre après vertèbre, sans forcer, puis redresse-toi lentement.", "Standing, exhale and roll your upper back down one vertebra at a time, then slowly straighten up.", "Colonne, abdominaux profonds", "Spine, deep abs", "grandissement"],
 ["echhaut", "Poussée à vide", "Shadow press", "Paumes pressées devant la poitrine, tends les bras devant toi puis ramène-les, épaules basses.", "Palms pressed in front of your chest, push your arms forward then bring them back, shoulders down.", "Pectoraux, épaules, triceps", "Chest, shoulders, triceps", "pompesMur"],
 ["echbas", "Charnière de hanche", "Hip hinge", "Pousse les fesses en arrière, dos droit, genoux souples, puis redresse-toi en serrant les fessiers.", "Push your hips back with a flat back and soft knees, then stand tall squeezing your glutes.", "Fessiers, ischio-jambiers, dos", "Glutes, hamstrings, back", "rdl"],
 ["echcomplet", "Flexion et extension", "Squat and reach", "Fléchis les jambes, mains vers les genoux, puis grandis-toi bras vers le plafond.", "Bend your knees, hands towards them, then stand tall with arms overhead.", "Jambes, épaules, colonne", "Legs, shoulders, spine", "squat"]].forEach(a => exerciceEch(...a));
// le trail a son écran d'échauffement : il prend ses conseils ici
ECHS.trail = [[], [], [], [], ["Reste souple dans la pente : petits pas en montée, genoux fléchis en descente.", "Stay relaxed on slopes: short steps uphill, bent knees downhill."], ["Prépare chevilles et appuis.", "Prepare ankles and footing."]];
// niveaux des gestes (2 facile → 4 proche de l'intensité de la séance) : jamais un plus facile après un plus dur
Object.assign(NIV_EX, { echcourse: 2, echtrail: 2, echathle: 2, echfoot: 2, echbasket: 2, echhandball: 2, echvolley: 2, echtennis: 2, echpadel: 2, echescalade: 2, echcyclisme: 2, echnatation: 2, echski: 2, echsurf: 2, echyoga: 2, echpilates: 2, echhaut: 2, echbas: 2, echcomplet: 2,
  rnBras: 2, rnMarcheCote: 2, trBatons: 2, rnPetitsSauts: 3, fouleesBond: 3, rnDescente: 3, rnLignes: 4, atMarcheHaies: 2, atHaieVide: 2, atBondsAlternes: 3, atImpulsion: 3, atRotationLancer: 3, atDepart: 4,
  ftConduite: 2, ftJonglage: 2, ftMurPasse: 3, ftAppuis: 3, ftFreinage: 3, ftDemiTour: 3, ftFrappe: 3, frappeVide: 3, ftAcceleration: 4, ftSprintLance: 4,
  bkDribble: 2, bkCross: 2, bkDefense: 3, pasDefensifs: 3, pasChasse: 3, bkFreinage: 3, sautTir: 3, bkTir: 3, bkAcceleration: 4, bkRebond: 4,
  hbPasseMur: 3, hbDefense: 3, hbFreinage: 3, lancer: 3, hbTir: 4, hbAcceleration: 4, vbPasse: 3, vbManchette: 3, vbDefense: 3, sautContre: 3, receptionSaut: 3, vbAttaque: 4, vbService: 4,
  splitStep: 2, tnRetour: 2, tnMur: 3, coupDroit: 3, tnCoupDroit: 3, tnRevers: 3, tnVolee: 3, rqFreinage: 3, tnService: 4, pdBinome: 2, pdVolee: 3, pdVitre: 3, pdLob: 3, bandejaVide: 4,
  esPieds: 2, esBrasTendus: 3, esLolotte: 3, esTalon: 3, cyVelocite: 3, cyVirage: 3, crawlSec: 3, nageElastique: 3, streamline: 3, battements: 3,
  skisquat: 2, lungetwist: 2, skater: 3, skihop: 3, rotationSurf: 3, surfsquat: 3, sfPopUp: 4, popup: 4, pompesMur: 3, squat: 3, fente: 3, sumo: 3 });
definirEch("course", [
  ["ankles echGenoux legfwd legside echBassin twist", "calfraise rnEquilibre echFessiers rdl", "echcourse kneeup heelkick askip fouleesBond", "rnLignes"],
  ["ankles legside echBassin legfwd twist armcircles", "mollet1 equilibre echCentre echFessiers", "rnBras heelkick kneeup askip rnPetitsSauts", "rnLignes"],
  ["ankles echGenoux legfwd echBassin armcross", "rnMolletsFlechis rdl equilibre echCentre", "echcourse rnBras askip rnPetitsSauts fouleesBond", "rnLignes"]], { mollet1: 2 });
definirEch("trail", [
  ["ankles echGenoux legfwd legside echBassin armcircles", "rnEquilibre calfraise rdl echFessiers", "echtrail trBatons rnBras askip rnPetitsSauts", "rnLignes"],
  ["ankles legside echBassin twist armcircles rotEpaule", "equilibre rnMolletsFlechis echCentre echDos", "rnMarcheCote trBatons heelkick kneeup rnDescente", "rnLignes"],
  ["ankles echGenoux legside twist armcross echMains", "mollet1 rnEquilibre echCentre rdl", "echtrail rnBras kneeup rnDescente fouleesBond", "rnLignes"]], { rnMolletsFlechis: 2 });
definirEch("athle", [
  ["ankles echGenoux legfwd legside echBassin twist", "calfraise rnEquilibre echFessiers echCentre", "atMarcheHaies atHaieVide askip atBondsAlternes", "atDepart"],
  ["ankles legside echBassin twist armcircles rotEpaule", "mollet1 equilibre rdl echDos", "echathle rnBras heelkick atImpulsion", "atDepart"],
  ["ankles echGenoux legfwd twist armcross echMains", "rnMolletsFlechis rdl echFessiers equilibre", "echathle atMarcheHaies kneeup atBondsAlternes", "atDepart"]]);
definirEch("foot", [
  ["ankles echGenoux legfwd legside echBassin twist", "calfraise equilibre echFessiers echCentre", "ftConduite|echfoot pasChasse ftAppuis ftMurPasse|frappeVide ftFreinage", "ftAcceleration"],
  ["ankles legside echBassin legfwd twist armcircles", "rdl ftEquilibreBallon|equilibre echCentre calfraise", "ftJonglage|echfoot heelkick kneeup ftDemiTour ftFrappe|frappeVide", "ftSprintLance"],
  ["ankles echGenoux legside twist armcross", "mollet1 echFessiers equilibre rdl", "ftJonglage|echfoot kneeup askip ftAppuis ftFreinage", "ftAcceleration"]], { ftEquilibreBallon: 2 });
definirEch("basket", [
  ["ankles echGenoux legside echBassin armcircles echMains", "calfraise bkEquilibre echFessiers echCentre", "bkDribble|echbasket bkDefense bkFreinage bkTir|sautTir", "bkAcceleration"],
  ["ankles legfwd echBassin twist armcross echMains", "mollet1 equilibre echDos echFessiers", "bkCross|echbasket heelkick pasDefensifs pasChasse sautTir", "bkRebond"],
  ["ankles echGenoux legside twist rotEpaule echMains", "rdl bkEquilibre echCentre echPresse", "bkCross|echbasket kneeup askip bkDefense bkFreinage", "bkAcceleration"]], { bkEquilibre: 2 });
definirEch("handball", [
  ["ankles legside echBassin twist armcircles rotEpaule", "bandRotExt|echDos echCentre hbEquilibre calfraise", "echhandball hbDefense pasDefensifs hbPasseMur|lancer", "hbAcceleration"],
  ["ankles echGenoux twist armcross rotEpaule echMains", "rqCoiffe echPresse equilibre echFessiers", "hbPasseMur|echhandball pasChasse hbFreinage lancer", "hbTir|hbAcceleration"],
  ["ankles echGenoux legfwd echBassin armcross rotEpaule", "mollet1 rqCoiffe echFessiers echDos", "echhandball kneeup askip hbDefense hbFreinage", "hbAcceleration"]], { hbEquilibre: 2, rqCoiffe: 2 });
definirEch("volley", [
  ["ankles echGenoux twist armcircles rotEpaule echMains", "bandRotExt|rqCoiffe echDos calfraise echCentre", "echvolley vbPasse|vbDefense pasChasse sautContre", "vbAttaque"],
  ["ankles legside echBassin armcross rotEpaule echMains", "rqCoiffe vbEquilibre echFessiers mollet1", "vbManchette|echvolley vbDefense receptionSaut sautContre", "vbService|vbAttaque"],
  ["ankles legfwd twist armcross echMains", "echPresse rdl equilibre echDos", "echvolley kneeup pasDefensifs vbPasse|vbDefense receptionSaut", "vbAttaque"]], { vbEquilibre: 2 });
definirEch("tennis", [
  ["ankles legside twist armcircles rotEpaule echMains", "bandRotExt|rqCoiffe rqPoignet echCentre equilibre", "splitStep tnRetour tnCoupDroit tnRevers tnVolee", "tnService"],
  ["ankles echBassin twist armcross rotEpaule echMains", "rqCoiffe echDos echFessiers calfraise", "echtennis tnMur|tnRetour rqFreinage coupDroit tnVolee", "tnService"],
  ["ankles echGenoux legfwd echBassin armcircles echMains", "mollet1 echPresse rdl rqPoignet", "echtennis heelkick pasChasse coupDroit tnRevers", "tnService"]], { rqPoignet: 2 });
definirEch("padel", [
  ["ankles legside twist armcircles rotEpaule echMains", "rqCoiffe rqPoignet echCentre equilibre", "splitStep echpadel pdVolee pdVitre coupDroit", "bandejaVide"],
  ["ankles echBassin twist armcross rotEpaule echMains", "bandRotExt|rqCoiffe echDos echFessiers calfraise", "pdBinome echpadel rqFreinage pdLob pdVolee", "bandejaVide"],
  ["ankles echGenoux legfwd echBassin armcircles echMains", "mollet1 echPresse rdl echDos", "echpadel heelkick pasChasse pdVitre pdLob", "bandejaVide"]]);
definirEch("escalade", [
  ["echBassin twist armcircles armcross rotEpaule echMains", "echDos esExtenseurs|echPresse scap echCentre", "echescalade esPieds esBrasTendus esLolotte", ""],
  ["legside echBassin twist armcircles rotEpaule echMains", "echPresse rqCoiffe echCentre equilibre", "echescalade esPieds esTalon esBrasTendus", ""],
  ["ankles legfwd echBassin twist armcross echMains", "rqCoiffe echDos echFessiers equilibre", "echescalade esPieds esLolotte esTalon", ""]], { scap: 2, esExtenseurs: 2 });
definirEch("cyclisme", [
  ["ankles echGenoux legfwd echBassin twist armcircles", "echFessiers calfraise echCentre rdl", "echcyclisme cyVelocite cyVirage", ""],
  ["ankles legside echBassin twist armcross echMains", "equilibre echFessiers echDos echCentre", "echcyclisme cyVirage cyVelocite", ""],
  ["ankles echGenoux legside twist armcross", "mollet1 rdl echPresse equilibre", "echcyclisme kneeup cyVelocite", ""]]);
definirEch("natation", [
  ["ankles twist armcircles armcross rotEpaule echMains", "bandRotExt|rqCoiffe echDos echCentre calfraise", "echnatation crawlSec streamline nageElastique|crawlSec", ""],
  ["ankles echBassin twist armcircles rotEpaule echMains", "nageElastique|echDos rqCoiffe echPresse echCentre", "echnatation streamline battements crawlSec", ""],
  ["ankles legfwd twist armcross echMains", "scap echFessiers echPresse equilibre", "echnatation crawlSec battements streamline", ""]]);
definirEch("ski", [
  ["ankles echGenoux legside echBassin twist armcircles", "skisquat calfraise equilibre echFessiers", "echski lungetwist skater skihop", ""],
  ["ankles legfwd echBassin twist armcross echMains", "echCentre equilibre rdl echFessiers", "echski skisquat skater skihop", ""],
  ["ankles echGenoux legfwd echBassin rotEpaule", "mollet1 equilibre echCentre rdl", "echski lungetwist pasChasse skihop", ""]], { skisquat: 2 });
definirEch("surf", [
  ["ankles legside echBassin twist armcircles rotEpaule", "echDos echCentre echFessiers calfraise", "echsurf rotationSurf surfsquat", "sfPopUp"],
  ["ankles echGenoux twist armcross rotEpaule echMains", "bandRotExt|rqCoiffe equilibre echCentre echDos", "sfRameSec|echsurf surfsquat rotationSurf", "popup"],
  ["ankles legfwd echBassin twist armcross echMains", "scap echPresse equilibre echFessiers", "echsurf lungetwist surfsquat crawlSec", "sfPopUp"]], { sfRameSec: 2 });
definirEch("yoga", [
  ["ankles echBassin twist armcircles echMains", "echCentre equilibre echDos", "echyoga grandissement", ""],
  ["echGenoux legside twist armcross rotEpaule", "equilibre echPresse echCentre", "grandissement echyoga", ""],
  ["ankles legfwd echBassin armcross rotEpaule", "echFessiers echDos rdl", "echyoga inchworm", ""]], { grandissement: 2, inchworm: 3 });
definirEch("pilates", [
  ["ankles echBassin twist armcircles echMains", "echCentre echDos equilibre", "echpilates bird deadbug hundred", ""],
  ["echGenoux legside twist armcross rotEpaule", "equilibre echCentre echPresse", "grandissement echpilates bird deadbug", ""],
  ["ankles legfwd echBassin armcross rotEpaule", "echFessiers echDos rdl", "echpilates catcow plBascule hundred", ""]], { bird: 3, deadbug: 3, hundred: 3, catcow: 3, plBascule: 3 });
definirEch("haut", [
  ["echBassin twist armcircles armcross rotEpaule echMains", "echDos echPresse echCentre bandPullApart|equilibre", "echhaut pompesMur", ""],
  ["ankles legside twist armcircles echMains", "bandRotExt|rqCoiffe echCentre equilibre echFessiers", "pompesMur echhaut", ""],
  ["legfwd echBassin twist armcross rotEpaule", "scap echDos rqCoiffe echFessiers", "echhaut inchworm", ""]], { bandPullApart: 2, rqCoiffe: 2, inchworm: 3 });
definirEch("bas", [
  ["ankles echGenoux legfwd legside echBassin", "calfraise echFessiers echCentre equilibre", "echbas squat fente sumo", ""],
  ["ankles legside twist armcircles echMains", "bandWalk|rdl mollet1 equilibre echPresse", "squat echbas lungetwist", ""],
  ["ankles legfwd echBassin twist armcross", "mollet1 equilibre echFessiers rdl", "echbas lungetwist sumo fente", ""]], { bandWalk: 2 });
definirEch("complet", [
  ["ankles echGenoux legside echBassin armcircles rotEpaule", "echFessiers echDos echCentre calfraise", "echcomplet squat lungetwist pompesMur", ""],
  ["ankles legfwd echBassin twist armcross echMains", "equilibre echPresse echFessiers echCentre", "squat echcomplet pompesMur lungetwist", ""],
  ["ankles echGenoux legfwd twist armcross rotEpaule", "mollet1 rdl scap echDos", "echcomplet kneeup inchworm fente", ""]], { inchworm: 3 });
