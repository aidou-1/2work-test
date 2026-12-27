/* ============ MOBILITÉ : gagner de l'amplitude et savoir s'en servir ============
   Séances de 5 à 30 min, en 3 versions (A, B, C). Chaque zone est travaillée à fond, en 3 temps qui se suivent :
   DÉLIER (l'articulation bouge, sans forcer) → OUVRIR (position tenue, là où l'amplitude se gagne) → CONTRÔLER (force dans la nouvelle amplitude, pour la garder) ;
   puis des mouvements complets qui relient tout. Une séance longue ajoute du travail aux zones prioritaires, jamais du remplissage.
   Repères publics : s'étirer et se renforcer sur toute l'amplitude font gagner autant (Afonso, 2021) ; positions tenues utiles jusqu'à 4 min par muscle et par séance,
   10 min par semaine (Ingram, 2025). Contrôlé par outils/test-mobilite.py. */
// zone : [nom FR, EN, à quoi ça sert FR, EN, versions A, B, C : « délier ouvrir contrôler / ouvrir contrôler (séances longues) »], dans l'ordre de la séance (surtout au sol, puis debout)
const MOB_Z = {
  colonne: ["Colonne", "Spine", "Faire bouger chaque vertèbre, puis tenir le dos.", "Move every vertebra, then hold your back steady.", "catcow enfantStat bird / torsionAllongee plShoulderBridge", "plBascule torsionAllongee plShoulderBridge / etSphinx superman", "plSpineStretch etSphinx plSwan / enfant superman"],
  thorax: ["Haut du dos", "Upper back", "La rotation du buste vient d’ici, pas du bas du dos.", "Trunk rotation comes from here, not from your lower back.", "openbook plSaw tspin / lateralDebout swimmingPil", "bxMoulin thread plSwan / dosMains tspin", "bxAigle thread streamline / lateralDebout swimmingPil"],
  hanches: ["Hanches", "Hips", "La rotation de la hanche, dans les deux sens.", "Hip rotation, both ways.", "hip9090 etPigeon nvHancheCercle / figure4 nvAvion", "hydrant figure4 nvFenteCroisee / etTorsionAssise nvAvion", "wipers etTorsionAssise bxClam / etPigeon nvHancheCercle"],
  flechisseurs: ["Avant de hanche et cuisses", "Front of hips and thighs", "Ce que la position assise raccourcit.", "What sitting shortens.", "scorpion fenteBasse fente / etSofa nvNordicInv", "donkeyKick etLezard nvNordicInv / quadDebout bxFentePdc", "pont etSofa bxFentePdc / quadDebout fente"],
  ischios: ["Arrière des cuisses", "Back of the thighs", "Se pencher en avant sans arrondir le dos.", "Lean forward without rounding your back.", "extender etDemiSplit rdl / ischioCouche nvPlancheInv", "cercleJambe ischioCouche nvPlancheInv / flexionAssise echbas", "legfwd chien echbas / etDemiSplit rdl"],
  adducteurs: ["Aine et intérieur des cuisses", "Groin and inner thighs", "Ouvrir sur le côté, puis pousser dans cette ouverture.", "Open to the side, then push from there.", "legside fenteLatTenue cossack / etGrenouille lateral", "papillon etGrenouille lateral / straddle sumo", "etHappyBaby straddle sumo / fenteLatTenue cossack"],
  epaules: ["Épaules", "Shoulders", "Lever et tourner les bras sans cambrer.", "Raise and rotate your arms without arching.", "rotEpaule murPecs nvAngesMur / brasCroise muYTW", "bxGlisses enfant muYTW / etBiceps scap", "armcircles etBiceps nvAngesMur / triceps scap"],
  chevilles: ["Chevilles et mollets", "Ankles and calves", "Le genou avance, le talon reste au sol.", "Knee forward, heel down.", "ankles soleaire mollet1 / etSquatProfond nvPiedCourt", "nvChevilleMur molletMur rnMolletsFlechis / etTibial mollet1", "dogpedal etSquatProfond nvPiedCourt / etOrteils tibialis"],
  poignets: ["Poignets", "Wrists", "Souples dans les deux sens, et solides.", "Supple both ways, and strong.", "poignets etExtPoignets rqPoignet", "etExtPoignets poignets rqPoignet", "poignets etExtPoignets rqPoignet"],
  nuque: ["Nuque", "Neck", "Tourner la tête sans tirer sur les trapèzes.", "Turn your head without pulling on your traps.", "eqNuque nuqueLat nvMentonRentre / etElevateur", "nvMentonRentre etElevateur nuqueIso / nuqueFlex", "eqNuque nuqueFlex nuqueIso / nuqueLat"] };
const MOB_FIN = ["wgs echyoga nvOursMarche", "lungetwist cobra nvCrabe", "inchworm wgs nvOursMarche"], MOB_AXE = Object.keys(MOB_Z), MOB_TPS = [["Délier", "Loosen"], ["Ouvrir", "Open"], ["Contrôler", "Control"]];
// exercices d'une zone dans une version : [identifiant, temps (0 délier, 1 ouvrir, 2 contrôler)]
const exosMob = (z, v) => MOB_Z[z][4 + v].split(" / ").flatMap((l, k) => l.split(" ").map((id, i) => [id, i + k])).filter(([id]) => EXERCICES[id]);
// [clé, nom FR, EN, ce que ça travaille FR, EN, zones par ordre de priorité]
const MOB_CORPS = [["corps", "Tout le corps", "Full body", "Dos, hanches, épaules, chevilles", "Back, hips, shoulders, ankles", "colonne hanches epaules chevilles flechisseurs thorax adducteurs ischios"],
  ["mobHanches", "Hanches", "Hips", "Hanches, aine, avant et arrière des cuisses", "Hips, groin, front and back of the thighs", "hanches flechisseurs adducteurs ischios"], ["mobDos", "Dos", "Back", "Bas et haut du dos, hanches, nuque", "Lower and upper back, hips, neck", "colonne thorax hanches nuque"],
  ["mobEpaules", "Épaules et nuque", "Shoulders and neck", "Épaules, haut du dos, nuque, poignets", "Shoulders, upper back, neck, wrists", "epaules thorax nuque colonne poignets"], ["mobJambes", "Chevilles, genoux et jambes", "Ankles, knees and legs", "Chevilles, mollets, cuisses, aine", "Ankles, calves, thighs, groin", "chevilles flechisseurs ischios adducteurs"]];
// ce que chaque geste demande le plus, par ordre de priorité
const MOB_SP = { course: "chevilles flechisseurs ischios hanches thorax", trail: "chevilles hanches flechisseurs colonne ischios adducteurs", athle: "flechisseurs ischios chevilles hanches epaules thorax",
  foot: "adducteurs hanches flechisseurs ischios chevilles", basket: "chevilles hanches thorax flechisseurs epaules", handball: "epaules thorax hanches adducteurs chevilles",
  volley: "epaules thorax chevilles flechisseurs hanches", tennis: "thorax epaules hanches poignets chevilles", padel: "thorax epaules hanches adducteurs chevilles poignets",
  boxe: "thorax hanches epaules chevilles nuque poignets", escalade: "hanches adducteurs epaules poignets thorax", cyclisme: "flechisseurs thorax nuque ischios colonne",
  natation: "epaules thorax chevilles colonne flechisseurs", ski: "chevilles hanches flechisseurs adducteurs colonne", surf: "thorax epaules flechisseurs hanches chevilles",
  yoga: "hanches ischios colonne epaules adducteurs", pilates: "colonne ischios thorax hanches epaules", equitation: "adducteurs flechisseurs colonne hanches chevilles",
  haut: "epaules thorax poignets nuque colonne", bas: "hanches chevilles flechisseurs adducteurs ischios", complet: "hanches thorax epaules chevilles flechisseurs colonne" };
const MOB_DUR = { 5: [2, 1], 10: [3, 1], 15: [4, 1], 20: [5, 2], 30: [6, 3] };   // zones travaillées, mouvements complets à la fin
const dureeMob = () => MOB_DUR[lire("dureeMob")] ? +lire("dureeMob") : 10;
const ligneMob = cle => MOB_CORPS.find(m => m[0] === cle) || [cle, ...(R => [R.titreFr || R.titre, R.titre])(ROUTINES[cle]), ...[0, 1].map(k => MOB_SP[cle].split(" ").slice(0, 4).map((z, i) => i ? MOB_Z[z][k].toLowerCase() : MOB_Z[z][k]).join(", ")), MOB_SP[cle]];
const nomMob = cle => { const M = ligneMob(cle); return L("Mobilité · ", "Mobility · ") + L(M[1], M[2]); };
/* Le contenu d'une séance : [[zone ou "fin", [{ id, t (temps), d (secondes) }…]]…], calé sur la durée demandée, temps de placement compris */
function planMob(zones, min, v) {
  const [nz, nf] = MOB_DUR[min], Z = zones.split(" ").slice(0, nz), pris = new Set(), uni = id => !!(changements(id) || {}).double && !DEUX_PASSAGES.includes(id), x = id => DEUX_PASSAGES.includes(id) ? 2 : 1;
  // durées de départ, plus petites et plus grandes ; [deux côtés, un seul geste]
  const B = [[[60, 45], [50, 30], [80, 60]], [min < 15 ? [60, 45] : min < 20 ? [80, 45] : [90, 60], [50, 30], [120, 90]], [[60, 45], [50, 30], [80, 60]]];
  const item = (id, t) => { const k = uni(id) ? 0 : 1, b = B[t].map(l => l[k]); return { id, t, d: x(id) > 1 ? 30 : b[0], min: x(id) > 1 ? 25 : b[1], max: x(id) > 1 ? 40 : b[2], pas: k ? 5 : 10 }; };
  const fin = MOB_FIN[v].split(" ").slice(0, nf).map(id => item(id, 2)); fin.forEach(q => pris.add(q.id));
  const G = Object.fromEntries(Z.map(z => [z, []])), cout = q => q.d * x(q.id) + placeCote(q.id) + 4; let s = fin.reduce((n, q) => n + cout(q), 0);
  // d'abord les 3 temps de chaque zone (au réveil : délier et contrôler), puis le travail en plus, zone prioritaire en premier
  const file = [...Z.flatMap(z => exosMob(z, v).slice(0, 3).filter(([, t]) => min > 5 || t !== 1).map(e => [z, e])), ...(min < 15 ? [] : Z.flatMap(z => exosMob(z, v).slice(3).map(e => [z, e])))];
  for (const [z, [id, t]] of file) { const q = item(id, t); if (pris.has(id) || s + cout(q) > min * 60 + 40) continue; pris.add(id); G[z].push(q); s += cout(q); }
  // dans une zone : délier, ouvrir, contrôler ; deux exercices du même temps sont rangés pour changer de position le moins possible
  let av = null;
  const blocs = MOB_AXE.filter(z => (G[z] || []).length).map(z => { const T = [0, 1, 2].map(t => G[z].filter(q => q.t === t)), P = T.map(l => l.length > 1 ? [l, [...l].reverse()] : [l]);
    const tot = l => (av ? placeAuto(av, l[0].id) : 0) + secPlace(l), l = P[0].flatMap(a => P[1].flatMap(b => P[2].map(c => [...a, ...b, ...c]))).sort((a, b) => tot(a) - tot(b))[0]; av = l[l.length - 1].id; return [z, l]; });
  blocs.push(["fin", fin]);
  // le reste du temps va d'abord aux positions tenues, puis à la force ; s'il en manque, on raccourcit dans l'ordre inverse
  const tous = blocs.flatMap(b => b[1]), duree = () => secPlace(tous) + tous.reduce((n, q) => n + q.d * x(q.id), 0), O = [1, 2, 0].flatMap(t => tous.filter(q => q.t === t));
  for (let e, k = 0; k < 200 && (e = min * 60 - duree()); k++) { const q = e > 0 ? O.filter(q => q.d < q.max && q.pas * x(q.id) <= e + 5).sort((a, b) => (a.d - B[a.t][0][a.pas === 5 ? 1 : 0]) / a.pas - (b.d - B[b.t][0][b.pas === 5 ? 1 : 0]) / b.pas)[0] : e < -5 ? [...O].reverse().filter(q => q.d > q.min).sort((a, b) => b.d / b.min - a.d / a.min)[0] : null; if (!q) break; q.d += e > 0 ? q.pas : -q.pas; }
  return blocs;
}
// zones d'une clé (sport, zone du corps ; sinon tout le corps)
const zonesMob = c => MOB_SP[c] || (MOB_CORPS.find(m => m[0] === c) || MOB_CORPS[0])[5];
const descFinMob = ["Des mouvements complets qui relient tout ce que tu viens d’ouvrir.", "Full movements that link everything you just opened."];
// la même séance, comme blocs d'une séance de sport (surf, ski, escalade : 20 ou 30 min) ou d'un jour de programme
const titreMob = z => z === "fin" ? ["Tout relier", "Link it all"] : MOB_Z[z].slice(0, 2);
const blocsMob = (cle, x) => planMob(zonesMob(cle), x.dur > 20 ? 30 : 20, x.v || 0).map(([z, l]) => [...titreMob(z), ...(z === "fin" ? descFinMob : MOB_Z[z].slice(2, 4)), 1, 0, l.map(q => [q.id, q.d, 0, z === "fin" ? "" : L(...MOB_TPS[q.t]), q.pas > 5 ? `2 × ${q.d / 2} s` : (DEUX_PASSAGES.includes(q.id) ? "2 × " : "") + q.d + " s"])]);
function seanceMob(cle, min = dureeMob(), v = varSuivante(x => x.k === "mob" && (x.c || "") === (MOB_SP[cle] ? ROUTINES[cle].cat : ""), 3)) {
  const M = ligneMob(cle), c = MOB_SP[cle] ? ROUTINES[cle].couleur : "#10B981", P = planMob(M[5], min, v), mur = P.some(b => b[1].some(q => appuiDe(q.id) === "mur"));
  const s = seanceBlocs({ type: "ech", mob: cle, cat: MOB_SP[cle] ? ROUTINES[cle].cat : "", couleur: c, rpe: min < 15 ? "2–3" : "3–4", titre: nomMob(cle) + " · " + "ABC"[v], v, nv: 3, retour: () => vueMob(cle), relancer: w => lancerMob(cle, min, w),
    intro: `<b>${P.slice(0, -1).map(b => L(...titreMob(b[0]))).join(" · ")}</b><br>${min > 5 ? L("Chaque zone en 3 temps : tu délies, tu ouvres en tenant la position, puis tu contrôles ce que tu as gagné. C’est ce qui fait durer l’amplitude.", "Each area in 3 steps: loosen, open by holding, then control the range you gained. That is what makes it last.") : L("En douceur, pour se remettre en mouvement.", "Gently, to get moving again.")}<br>${mur ? L("Prends un tapis, près d’un mur.", "Grab a mat, near a wall.") : L("Prends un tapis.", "Grab a mat.")}${min > 10 ? " " + L("Pour vraiment progresser : 2 ou 3 fois par semaine.", "To really progress: 2 or 3 times a week.") : ""}${chipsMob(min)}${chipsVar(3, v)}`,
    blocs: P.map(([z, l]) => { const f = z === "fin"; return [L(...titreMob(z)), f ? L(...descFinMob) : L(MOB_Z[z][2], MOB_Z[z][3]), l.map(q => [q.id, q.d, f ? "" : L(...MOB_TPS[q.t])]), 5]; }) });
  return { ...s, total: minutesPlace(s.plan) };
}
const chipsMob = min => `<div class="et-dur cinq" role="group" aria-label="${L("Durée", "Length")}">${Object.keys(MOB_DUR).map(d => `<button class="toggle" data-mobd="${d}" aria-pressed="${+d === min}"><b>${d} min</b><small>${{ 5: L("réveil", "wake-up"), 10: L("essentiel", "essential"), 15: L("complet", "complete"), 20: L("profond", "deep"), 30: L("expert", "expert") }[d]}</small></button>`).join("")}</div>`;
function lancerMob(cle, min, v) { ROUTINES.mob = seanceMob(cle, min, v); CONSEILLES.mob = [...new Set(MOB_AXE.flatMap(z => [0, 1, 2].flatMap(w => exosMob(z, w).map(e => e[0]))))].filter(id => EXERCICES[id]); ouvrirRoutine("mob"); }
// changer la durée dans la liste ou dans l'aperçu : même séance, même version
document.addEventListener("click", e => { const b = e.target.closest("[data-mobd]"); if (!b) return; stocker("dureeMob", b.dataset.mobd); if (b.closest("#choicesE")) vueMob("corps"); else if (routine && routine.mob) lancerMob(routine.mob, +b.dataset.mobd, routine.v); });
// depuis un sport : retour à son échauffement ; sinon la liste (tout le corps, une zone, tes sports)
function vueMob(cle) {
  if (MOB_SP[cle]) return vueEch(cle);
  vue("choicesE", "mob", L("Mobilité", "Mobility"), L("Gagne de l’amplitude, et apprends à t’en servir.", "Gain range, and learn to use it."), () => {
    const Z = $("choicesE"), min = dureeMob(), b = k => bouton(Z, ligneMob(k)[L(1, 2)], L(ligneMob(k)[3], ligneMob(k)[4]) + " · " + min + " min", MOB_SP[k] ? ROUTINES[k].couleur : "#10B981", () => lancerMob(k)), T = t => Z.insertAdjacentHTML("beforeend", `<h2 class="sec">${t}</h2>`);
    Z.innerHTML = chipsMob(min); MOB_CORPS.slice(0, 1).forEach(m => b(m[0])); T(L("Une zone", "One area")); MOB_CORPS.slice(1).forEach(m => b(m[0]));
    const F = sportsFrequents(GROUPES_ECH.flatMap(g => g[2].split(" ")).filter(k => MOB_SP[k])), A = Object.keys(MOB_SP).filter(k => !F.includes(k) && !["haut", "bas", "complet"].includes(k)).sort(triPref);
    if (F.length) { T(L("Tes sports", "Your sports")); F.forEach(b); } T(F.length ? L("Les autres sports", "Other sports") : L("Pour ton sport", "For your sport")); A.forEach(b);
  });
}
TPL.M = cle => { const s = seanceMob(cle); return { t: nomMob(cle), s: L("Mobilité", "Mobility") + " · " + s.total + " min", c: s.couleur, d: s.total, cle: "mob", go: () => lancerMob(cle) }; };   // cle : la séance faite est reconnue dans Ma semaine
