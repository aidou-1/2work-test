/* ============ SALLE DE MUSCULATION : séances par objectif ============
   L'utilisateur choisit un objectif (méthode), puis une séance type. La séance est construite comme en salle :
   échauffement général → séries d'approche → exercices polyarticulaires lourds → isolation → retour au calme.
   Paramètres issus des recommandations et revues publiques (sources dans les pull requests). */
// [couleur, nom FR, nom EN, accroche FR, accroche EN, principal [séries, reps, texte reps], accessoires [séries, reps, texte],
//  charge principale, charge accessoires, RIR, tempo, repos principal s, repos accessoires s, effort visé, circuit]
const METHODES = {
  force: ["#B91C1C", "Force maximale", "Maximal strength", "Soulever plus lourd : charges élevées, peu de répétitions, longs repos", "Lift heavier: heavy loads, few reps, long rests", [5, 4, "3–5"], [3, 6, "6–8"], "85–90 %", "75–80 %", "1–2", "2-1-X-0", 180, 90, "8–9", 0],
  hypertrophie: ["#7C3AED", "Prise de muscle", "Muscle growth", "Hypertrophie : volume, tension et contrôle pour développer le muscle", "Hypertrophy: volume, tension and control to build muscle", [4, 8, "6–10"], [3, 12, "10–15"], "70–80 %", "60–70 %", "1–3", "3-0-1-0", 120, 75, "7–9", 0],
  endurance: ["#0891B2", "Endurance & tonification", "Endurance & toning", "Charges légères, séries longues, repos courts : tonus et résistance à la fatigue", "Light loads, long sets, short rests: tone and fatigue resistance", [3, 15, "15"], [3, 20, "15–20"], "55–65 %", "50–60 %", "2–4", "2-0-1-0", 60, 45, "6–7", 0],
  puissance: ["#EA580C", "Puissance & explosivité", "Power & explosiveness", "Bouger vite et fort : la vitesse d’exécution avant la charge", "Move fast and strong: speed of movement before load", [5, 3, "3"], [3, 6, "5–6"], "40–60 %", "65–75 %", "3–4", "1-0-X-0", 150, 90, "7", 0],
  excentrique: ["#BE185D", "Excentrique (négatives)", "Eccentric (negatives)", "Descente très lente : plus de force, des tendons solides, du muscle", "Very slow lowering: more strength, stronger tendons, more muscle", [4, 6, "6"], [3, 8, "8"], "70–80 %", "60–70 %", "2", "5-0-1-0", 150, 90, "8", 0],
  concentrique: ["#2563EB", "Concentrique (sans courbatures)", "Concentric (low soreness)", "Accent sur la poussée explosive, descente sans freiner : moins de courbatures", "Focus on an explosive push, quick lowering: less soreness", [4, 8, "8"], [3, 10, "10"], "65–75 %", "60–70 %", "2–3", "1-0-X-1", 90, 60, "7", 0],
  isometrique: ["#0D9488", "Isométrique (pauses)", "Isometric (pauses)", "Tenir 3 s au point le plus dur : contrôle, gainage et tendons", "Hold 3 s at the hardest point: control, bracing and tendons", [4, 5, "5"], [3, 6, "6"], "70–75 %", "60–70 %", "2–3", "2-3-1-0", 120, 90, "7–8", 0],
  circuit: ["#16A34A", "Circuit brûle-graisses", "Fat-burning circuit", "Enchaînement sans pause d’exercices : cardio et muscles en même temps", "Exercises back to back: cardio and strength at the same time", [4, 12, "12–15"], [4, 12, "12–15"], "50–65 %", "50–65 %", "2–3", "2-0-1-0", 15, 15, "7–8", 1]
};
const METHODES_TXT = {   // principe, pour qui, fréquence, conseils (FR puis EN), science
  force: ["Peu de répétitions avec une charge proche de ton maximum. Le gain vient surtout du système nerveux : il apprend à recruter plus de fibres musculaires en même temps.", "Few reps with a load close to your maximum. Gains come mainly from the nervous system, which learns to recruit more muscle fibres at once.",
    "Pratiquants ayant déjà au moins 6 mois de musculation et une technique propre sur les mouvements de base.", "Lifters with at least 6 months of training and clean technique on the basic lifts.",
    "2 à 3 séances par semaine, 48 à 72 h entre deux séances pour le même muscle.", "2 to 3 sessions a week, 48 to 72 h between sessions for the same muscle.",
    [["Utilise un partenaire ou des sécurités sur les exercices lourds (squat, développé couché).", "Use a spotter or safety bars on heavy lifts (squat, bench press)."], ["Monte la barre le plus vite possible tout en restant contrôlé : l’intention de vitesse compte.", "Drive the bar up as fast as possible while staying in control: intent matters."], ["Respecte les longs repos : sortir trop tôt fait perdre de la force sur la série suivante.", "Respect the long rests: starting too soon costs strength on the next set."]],
    "Les recommandations pour la force sont de 1 à 6 répétitions à 80–100 % du maximum. À volume égal, les charges lourdes donnent plus de force que les charges légères."],
  hypertrophie: ["Un volume important (nombre de séries par muscle), un temps sous tension contrôlé et des séries menées près de l’échec : ce sont les trois leviers principaux de la prise de muscle.", "High volume (sets per muscle), controlled time under tension and sets taken close to failure: the three main drivers of muscle growth.",
    "Tous niveaux. C’est la méthode la plus polyvalente pour gagner du muscle et de la force.", "All levels. The most versatile method to gain muscle and strength.",
    "2 séances par semaine et par muscle, soit 10 à 20 séries par muscle et par semaine.", "2 sessions per muscle each week, i.e. 10 to 20 sets per muscle per week.",
    [["Descends en 3 secondes en sentant le muscle travailler, remonte sans à-coup.", "Lower in 3 seconds, feeling the muscle, lift without jerking."], ["Ajoute 1 ou 2 répétitions, ou un peu de charge, d’une semaine à l’autre (surcharge progressive).", "Add 1 or 2 reps or a little weight from week to week (progressive overload)."], ["Mange assez de protéines (environ 1,6 g par kilo et par jour) et dors bien.", "Eat enough protein (about 1.6 g per kg per day) and sleep well."]],
    "Plus de séries par semaine donnent plus de muscle, jusqu’à 10 séries et plus par muscle. Des charges de 30 à 85 % fonctionnent si les séries sont menées près de l’échec. Côté assiette, environ 1,6 g de protéines par kilo et par jour suffit."],
  endurance: ["Des charges légères répétées longtemps avec peu de repos. Le muscle apprend à résister à la fatigue et à mieux utiliser l’oxygène ; idéal pour se tonifier sans prendre beaucoup de volume.", "Light loads repeated many times with little rest. The muscle learns to resist fatigue and use oxygen better; ideal for toning without adding much size.",
    "Débutants, reprise, sports d’endurance, ou personnes qui veulent se tonifier.", "Beginners, comebacks, endurance athletes, or anyone wanting to tone up.",
    "2 à 4 séances par semaine.", "2 to 4 sessions a week.",
    [["Garde une technique impeccable jusqu’à la dernière répétition, même quand ça brûle.", "Keep perfect form to the last rep, even when it burns."], ["Respire de façon régulière : expire sur l’effort.", "Breathe steadily: breathe out on the effort."], ["Les repos courts font monter le cardio : c’est voulu.", "Short rests raise your heart rate: that is the point."]],
    "Pour l’endurance musculaire, on recommande 10 à 25 répétitions avec des charges légères à modérées et des repos courts."],
  puissance: ["Des charges modérées déplacées le plus vite possible. On entraîne la vitesse de contraction et la capacité à produire beaucoup de force en peu de temps : utile pour sauter, sprinter, frapper.", "Moderate loads moved as fast as possible. It trains contraction speed and the ability to produce a lot of force quickly: useful to jump, sprint and strike.",
    "Sportifs (sports collectifs, combat, athlétisme) ayant déjà une bonne base de force.", "Athletes (team sports, combat, track) with a solid strength base.",
    "1 à 3 séances par semaine, toujours en début de séance, quand tu es frais.", "1 to 3 sessions a week, always early in the session while fresh.",
    [["Arrête la série dès que la vitesse diminue : on cherche la qualité, pas la fatigue.", "Stop the set as soon as speed drops: quality, not fatigue."], ["Chaque répétition doit être explosive à la montée, contrôlée à la descente.", "Every rep explosive on the way up, controlled on the way down."], ["Évite cette méthode si tu as une douleur articulaire.", "Avoid this method if you have joint pain."]],
    "La puissance se développe avec des charges de 30 à 70 % déplacées à vitesse maximale, sur une base de force déjà construite."],
  excentrique: ["On ralentit volontairement la phase de descente (la phase « excentrique », quand le muscle s’allonge en freinant la charge). Le muscle est plus fort en freinant qu’en poussant : cette phase permet un stimulus intense.", "You deliberately slow the lowering phase (the eccentric phase, when the muscle lengthens while braking the load). Muscles are stronger when braking than pushing, so this phase gives an intense stimulus.",
    "Intermédiaires et confirmés qui veulent gagner en force et en solidité des tendons.", "Intermediate and advanced lifters who want more strength and sturdier tendons.",
    "1 séance par semaine et par muscle : les courbatures sont plus fortes, prévois 72 h de récupération.", "1 session per muscle per week: soreness is greater, allow 72 h to recover.",
    [["Compte 5 secondes à la descente, puis remonte normalement.", "Count 5 seconds on the way down, then lift normally."], ["Attends-toi à des courbatures la première semaine : elles diminuent ensuite (effet de protection).", "Expect soreness in the first week: it decreases afterwards (repeated-bout effect)."], ["Ne bloque pas ta respiration sur la longue descente.", "Don’t hold your breath during the long lowering."]],
    "L’entraînement excentrique donne plus de force et un peu plus de masse musculaire que le concentrique. Il est aussi très utilisé pour renforcer les tendons, comme celui d’Achille."],
  concentrique: ["On met l’accent sur la phase de poussée (concentrique), très rapide, et on redescend sans freiner fort. Comme ce sont surtout les phases de freinage qui causent les courbatures, cette méthode fatigue moins les muscles le lendemain.", "The focus is on a fast pushing (concentric) phase, with a quick lowering without heavy braking. As braking phases cause most soreness, this method leaves muscles less sore the next day.",
    "Reprise après une pause, sportifs la veille d’une compétition, ou périodes de fatigue. Privilégie les machines.", "Coming back from a break, athletes the day before competing, or tired periods. Prefer machines.",
    "2 à 3 séances par semaine possibles grâce à une récupération rapide.", "2 to 3 sessions a week thanks to fast recovery.",
    [["Sur les machines, laisse revenir la charge en 1 seconde, sans la lâcher.", "On machines, let the weight return in 1 second, without dropping it."], ["Pousse de façon explosive à chaque répétition.", "Push explosively on every rep."], ["Idéal pour garder la forme sans être courbaturé avant un match.", "Ideal to stay in shape without soreness before a match."]],
    "Les courbatures sont principalement liées aux contractions excentriques ; l’entraînement à dominante concentrique en provoque nettement moins."],
  isometrique: ["Tu fais une pause de 3 secondes au point le plus difficile de chaque répétition (en bas d’un squat, poitrine près de la barre…). Cela supprime l’élan, renforce le contrôle et le gainage, et charge les tendons de façon douce.", "You pause for 3 seconds at the hardest point of each rep (bottom of a squat, bar near the chest…). It removes momentum, builds control and bracing, and loads tendons gently.",
    "Tous niveaux, très utile pour corriger la technique ou en cas de tendons sensibles.", "All levels, very useful to fix technique or with sensitive tendons.",
    "2 à 3 séances par semaine.", "2 to 3 sessions a week.",
    [["Pendant la pause, reste gainé et immobile : pas de rebond.", "During the pause, stay braced and still: no bouncing."], ["Respire court pendant la pause, ne bloque pas.", "Take short breaths during the pause, don’t hold."], ["Choisis une charge un peu plus légère que d’habitude.", "Pick a slightly lighter load than usual."]],
    "L’isométrie améliore la force et la raideur des tendons, et les contractions tenues peuvent réduire la douleur des tendons."],
  circuit: ["Les exercices s’enchaînent avec seulement 15 secondes de transition, puis une récupération à la fin de chaque tour. Le cœur reste élevé tout le long : on combine renforcement et cardio pour une forte dépense énergétique.", "Exercises follow each other with only 15 seconds of transition, then a recovery at the end of each round. Heart rate stays high throughout: strength and cardio combined for high energy expenditure.",
    "Tous niveaux, perte de poids, manque de temps.", "All levels, weight loss, short on time.",
    "2 à 4 séances par semaine, en alternant avec des séances plus lourdes.", "2 to 4 sessions a week, alternating with heavier sessions.",
    [["Prépare tout le matériel avant de commencer pour enchaîner sans attendre.", "Set up all your equipment before starting so you can move without waiting."], ["Choisis des charges qui te permettent de faire toutes les répétitions proprement.", "Pick loads that let you complete every rep cleanly."], ["Bois entre les tours.", "Drink between rounds."]],
    "L’entraînement en circuit améliore la condition cardiorespiratoire et la force chez l’adulte."]
};
// séance type : [nom FR, nom EN, muscles FR, muscles EN, exercices (2 premiers = polyarticulaires lourds), échauffement, retour au calme]
const SPLITS = {
  jambes: ["Jambes complètes", "Full legs", "Quadriceps, ischios, fessiers, mollets", "Quads, hamstrings, glutes, calves", ["squatBarre", "rdlBarre", "presseCuisses", "legCurl", "legExt", "molletsMachine"], ["ankles", "kneeup", "cossack", "wgs", "squat"], ["quadDebout", "ischioCouche", "figure4", "molletMur"]],
  fessiers: ["Fessiers & ischios", "Glutes & hamstrings", "Grand et moyen fessier, ischio-jambiers", "Glutes and hamstrings", ["hipThrust", "rdlBarre", "bulgare", "kickbackPoulie", "abducteurs", "adducteursMachine"], ["hydrant", "pont", "lateral", "wgs", "hip9090"], ["figure4", "ischioCouche", "papillon", "fenteBasse"]],
  push: ["Push · pecs, épaules, triceps", "Push · chest, shoulders, triceps", "Pectoraux, épaules, triceps", "Chest, shoulders, triceps", ["benchBarre", "militaire", "inclineHalteres", "crossover", "dbLateral", "poulieTriceps"], ["armcircles", "armcross", "scap", "bandPullApart", "pompes"], ["murPecs", "brasCroise", "triceps", "nuqueLat"]],
  pull: ["Pull · dos, biceps", "Pull · back, biceps", "Grand dorsal, trapèzes, arrière d’épaule, biceps", "Lats, traps, rear delts, biceps", ["tractions", "ezRow", "rowPoulie", "facePull", "curlPupitre", "curlMarteau"], ["armcircles", "catcow", "thread", "bandPullApart", "scap"], ["enfantStat", "brasCroise", "dosMains", "nuqueLat"]],
  haut: ["Haut du corps", "Upper body", "Pectoraux, dos, épaules, bras", "Chest, back, shoulders, arms", ["benchBarre", "ezRow", "militaire", "poulieTirage", "ezCurl", "poulieTriceps"], ["armcircles", "armcross", "scap", "thread", "pompes"], ["murPecs", "enfantStat", "brasCroise", "triceps"]],
  bas: ["Bas du corps (machines)", "Lower body (machines)", "Quadriceps, ischios, fessiers, adducteurs", "Quads, hamstrings, glutes, adductors", ["hackSquat", "presseCuisses", "legCurl", "legExt", "adducteursMachine", "abducteurs"], ["ankles", "kneeup", "heelkick", "lateral", "squat"], ["quadDebout", "ischioCouche", "papillon", "molletMur"]],
  full: ["Full body", "Full body", "Tout le corps en une séance", "Whole body in one session", ["squatBarre", "benchBarre", "ezRow", "rdlBarre", "militaire", "poulieCrunch"], ["armcircles", "twist", "kneeup", "inchworm", "wgs"], ["chien", "fenteBasse", "murPecs", "enfantStat"]]
};
const tempoSec = t => t.split("-").reduce((s, x) => s + (x === "X" ? 1 : +x), 0);
function seanceSalle(mId, sId, choix) {
  // le niveau règle le volume (une série de moins en débutant, une de plus sur les exercices de base en expert) et l'effort ; finisseur en expert pour les méthodes qui vont au bout du muscle
  const M = METHODES[mId], [c, nFr, nEn, , , mp0, ac0, chP, chA, rir0, tempo, rP, rA0, rpe, circuit] = M, S = SPLITS[sId], nv = MU_ORD(lireNiv()), calme = veilleDure(), plus = nv === 0 ? -1 : nv === 3 && !circuit && !calme ? 1 : 0, bout = !circuit && ["hypertrophie", "endurance", "isometrique", "excentrique"].includes(mId);
  const mp = [Math.max(2, mp0[0] + plus), ...mp0.slice(1)], ac = [Math.max(2, ac0[0] + Math.min(0, plus)), ...ac0.slice(1)], rir = nv === 0 ? "3–4" : nv === 3 && bout && !calme ? "0–1" : rir0, rirDe = id => barreLourde(id) && rir[0] === "0" ? "1" : rir, gMu = id => ({ m: muDe(id), f: "", tp: tempo, rir: parseInt(rirDe(id), 10), ...(muKg(id) && { kg: 1 }) });
  const reposId = "salle:" + mId + ":" + sId, rep = choix ?? reposLu(reposId, rP), k = rP ? rep / rP : 1, rA = r5(rA0 * k), rTour = r5(90 * k);
  const ok = l => l.filter(e => EXERCICES[e]), ex = ok(S[4]), dur = reps => Math.min(90, Math.max(15, reps * tempoSec(tempo) + 4));
  const presc = (reps, ch, id) => `${reps} ${L("reps", "reps")} · tempo ${tempo} · ${ch} ${L("du max", "of max")} · RIR ${rirDe(id)}${MU_LOURD.test(id) && nv > 1 ? L(" · sécurités en place ou partenaire", " · safety bars set or a spotter") : ""}`;
  const plan = [], blocs = [], add = (q) => plan.push(q);
  // 1. échauffement général
  const ech = ok(S[5]); blocs.push({ n: L("Échauffement général", "General warm-up"), l: ech.map(e => [e, "30 s", ""]) });
  ech.forEach((e, k) => add({ id: e, d: 30, r: k < ech.length - 1 ? 5 : 15, bn: blocs[0].n, lab: blocs[0].n + " · " + (k + 1) + "/" + ech.length }));
  // 2. séries d'approche sur le premier exercice
  if (!circuit) {
    const n = L("Séries d’approche", "Warm-up sets"); blocs.push({ n, l: [[ex[0], "2 × 10 / 5", L("Série légère (~40 %) puis moyenne (~60 %)", "Light (~40%) then medium (~60%) set")]] });
    add({ id: ex[0], d: 30, r: 60, bn: n, lab: n + " · 1/2", presc: L("10 reps légères, environ 40 % : on prépare les articulations", "10 light reps, about 40%: prepare the joints") });
    add({ id: ex[0], d: 20, r: 90, bn: n, lab: n + " · 2/2", presc: L("5 reps à environ 60 % : on prépare le système nerveux", "5 reps at about 60%: prime the nervous system") });
  }
  // 3. corps de séance
  const nC = L(circuit ? "Circuit" : "Corps de séance", circuit ? "Circuit" : "Main workout"), lignes = [];
  if (circuit) {
    const T = mp[0];
    for (let t = 1; t <= T; t++) ex.forEach((e, k) => add({ id: e, d: dur(mp[1]), r: k < ex.length - 1 ? rep : t < T ? rTour : 20, ft: k === ex.length - 1 && t < T, bn: nC, lab: nC + " · " + L("tour", "round") + " " + t + "/" + T + " · " + (k + 1) + "/" + ex.length, presc: presc(mp[2], chP, e), g: gMu(e) }));
    ex.forEach(e => lignes.push([e, mp[0] + " " + L("tours", "rounds") + " × " + mp[2], `tempo ${tempo} · ${chP} · ${reposTxt(rep)} ${L("entre exercices", "between exercises")}, ${reposTxt(rTour)} ${L("entre tours", "between rounds")}`]));
  } else ex.forEach((e, k) => {
    const [ser, reps, txt] = k < 2 ? mp : ac, ch = k < 2 ? chP : chA, r = k < 2 ? rep : rA;
    for (let s = 1; s <= ser; s++) add({ id: e, d: dur(reps), r: s < ser ? r : k < ex.length - 1 ? r + 30 : 20, bn: nC, serie: s, series: ser, lab: EXERCICES[e].nom + " · " + L("série", "set") + " " + s + "/" + ser, presc: presc(txt, ch, e), g: gMu(e) });
    lignes.push([e, ser + " × " + txt, `tempo ${tempo} · ${ch} · RIR ${rirDe(e)} · ${L("repos", "rest")} ${reposTxt(r)}`]);
  });
  blocs.push({ n: nC, l: lignes });
  if (nv === 3 && bout && !calme) { const id = ex[ex.length - 1], n = L("Finisseur", "Finisher"); plan[plan.length - 1].r = 30; add({ id, d: 45, r: 30, bn: n, lab: n, presc: L("Enlève un tiers de la charge et va au bout, gestes propres", "Drop a third of the weight and go to the end, clean reps"), g: { m: muDe(id), f: "f", rir: 0 } }); blocs.push({ n, l: [[id, "45 s", L("Un tiers de charge en moins, jusqu’à la dernière répétition propre", "A third less weight, to the last clean rep")]] }); }
  // 4. retour au calme
  const rac = ok(S[6]), nR = L("Retour au calme", "Cool-down"); blocs.push({ n: nR, l: rac.map(e => [e, "30 s", ""]) });
  rac.forEach((e, k) => add({ id: e, d: 30, r: k < rac.length - 1 ? 5 : 0, bn: nR, lab: nR + " · " + (k + 1) + "/" + rac.length }));
  const T = METHODES_TXT[mId], cs = T[6][Math.floor(Math.random() * T[6].length)];
  const total = Math.round(plan.reduce((s, q) => s + q.d + q.r, 0) / 60);
  const html = `<li class="etude prog-carte-jour" style="--accent:${c}"><div><small><b>${L(nFr, nEn)} · ${L(S[0], S[1])}</b></small><small>🎯 ${L(METHODES[mId][3], METHODES[mId][4])}</small><small>⚖️ ${L("Charge : choisis un poids qui te laisse", "Load: pick a weight that leaves")} ${rir} ${L("répétitions en réserve (RIR) en fin de série.", "reps in reserve (RIR) at the end of the set.")}</small><small>💡 ${L(...cs)}</small></div></li>`
    + blocs.map(b => `<li class="bloc-titre"><div><b>${b.n}</b></div></li>` + b.l.map(([id, a, s]) => `<li class="bloc-ex">${vignette(id)}<div><b>${EXERCICES[id].nom}</b><small>${s || EXERCICES[id].muscles}</small></div><span class="duree">${a}</span></li>`).join("")).join("");
  return { type: "seance", gym: 1, circuit, fixe: true, couleur: c, plan, exercices: plan.map(q => q.id), listeHtml: html, rpe, total,
    repos: rep, reposProp: rP, reposId, reglerRepos: v => seanceSalle(mId, sId, v),
    titre: L(S[0], S[1]) + " · " + L(nFr, nEn), titreFr: S[0] + " · " + nFr, detail: "" };
}
function ficheMethode(mId) {
  const M = METHODES[mId], T = METHODES_TXT[mId], E = LANGUE === "en" ? 1 : 0, rP = M[11], rA = M[12];
  const rep = r => r >= 120 ? r / 60 + " min" : r + " s";
  return `<details class="prog-info" style="--c:${M[0]}" open><summary>${L("La méthode en détail", "The method in detail")}</summary>
    <h3>${L("Le principe", "The principle")}</h3><p>${T[0 + E]}</p>
    <h3>${L("Pour qui ?", "Who is it for?")}</h3><p>${T[2 + E]}</p>
    <h3>${L("Les paramètres", "The parameters")}</h3>
    <table class="params"><tr><th></th><th>${L("Exercices de base", "Main lifts")}</th><th>${L("Exercices d’isolation", "Accessories")}</th></tr>
      <tr><td>${L("Séries", "Sets")}</td><td>${M[14] ? M[5][0] + " " + L("tours", "rounds") : M[5][0]}</td><td>${M[14] ? "—" : M[6][0]}</td></tr>
      <tr><td>${L("Répétitions", "Reps")}</td><td>${M[5][2]}</td><td>${M[6][2]}</td></tr>
      <tr><td>${L("Charge (% du max)", "Load (% of max)")}</td><td>${M[7]}</td><td>${M[8]}</td></tr>
      <tr><td>${L("Répétitions en réserve", "Reps in reserve")}</td><td colspan="2">${M[9]}</td></tr>
      <tr><td>Tempo</td><td colspan="2">${M[10]}</td></tr>
      <tr><td>${L("Repos", "Rest")}</td><td>${rep(rP)}</td><td>${M[14] ? L("90 s entre les tours", "90 s between rounds") : rep(rA)}</td></tr></table>
    <p class="aide">${L("Tempo 3-0-1-0 = 3 s pour descendre, 0 s de pause en bas, 1 s pour monter, 0 s de pause en haut. X = le plus vite possible. RIR = nombre de répétitions que tu pourrais encore faire à la fin de la série (RIR 2 = tu t’arrêtes 2 répétitions avant l’échec). Pas besoin de connaître ton maximum : le RIR suffit pour choisir la charge.", "Tempo 3-0-1-0 = 3 s down, 0 s pause at the bottom, 1 s up, 0 s pause at the top. X = as fast as possible. RIR = reps you could still do at the end of the set (RIR 2 = you stop 2 reps before failure). No need to know your max: RIR is enough to pick the load.")}</p>
    <h3>${L("Fréquence et récupération", "Frequency and recovery")}</h3><p>${T[4 + E]}</p>
    <h3>${L("Conseils de coach", "Coach tips")}</h3><ul class="prog-obj">${T[6].map(c => `<li>${c[E]}</li>`).join("")}</ul>
    <h3>${L("Ce que dit la science", "What the science says")}</h3><p>${T[7]}</p>
    <p class="prog-avert">${L("Conseils d’entraînement généraux, pas un avis médical. Sur les charges lourdes, fais-toi assister ou utilise les sécurités du rack. En cas de douleur articulaire, arrête l’exercice.", "General training advice, not medical advice. On heavy lifts, use a spotter or the rack safeties. Stop the exercise if you feel joint pain.")}</p></details>
    <h2 class="sec">${L("Choisis ta séance", "Pick your session")}</h2>`;
}
let methodeCourante = "hypertrophie";
function vueSalle() {
  vue("choicesG", "salle", "Salle de musculation", L("Choisis ton objectif : chaque méthode a ses séries, répétitions, charges, tempo et temps de repos.", "Pick your goal: each method has its own sets, reps, loads, tempo and rest times."), () => {
    $("choicesG").innerHTML = "";
    Object.entries(METHODES).forEach(([k, M]) => bouton($("choicesG"), L(M[1], M[2]), L(M[3], M[4]), M[0], () => vueMethode(k)));
    bouton($("choicesG"), L("Séances libres (réglables)", "Free sessions (adjustable)"), L("Leg day, chest day, push, pull… : tu règles toi-même séries, durée et repos", "Leg day, chest day, push, pull…: set the sets, time and rest yourself"), "#475569", () => vueLibres());
  });
}
function vueMethode(k) {
  methodeCourante = k; const M = METHODES[k];
  vue("choicesG", "methode", L(M[1], M[2]), L(M[3], M[4]), () => {
    const nv = lireNiv(); $("choicesG").innerHTML = ficheMethode(k); $("choicesG").insertAdjacentHTML("beforeend", `<div class="stepper niv-choix">${NIV_RENFO.map(n => `<button type="button" class="toggle" data-n="${n[0]}" aria-pressed="${n[0] === nv}">${L(n[1], n[2])}</button>`).join("")}</div><p class="niv-txt">${[L("Une série de moins et de la marge : apprends les gestes.", "One set fewer and some margin: learn the movements."), L("Le volume de la méthode.", "The method’s standard volume."), L("Le volume de la méthode, charges proches de ta limite.", "The method’s standard volume, weights close to your limit."), M[14] ? L("Le circuit, avec les charges les plus lourdes que tu tiens proprement.", "The circuit, with the heaviest weights you can hold cleanly.") : L("Une série de plus sur les exercices de base" + (["hypertrophie", "endurance", "isometrique", "excentrique"].includes(k) ? ", presque à l’échec, avec un finisseur." : "."), "One more set on the main lifts" + (["hypertrophie", "endurance", "isometrique", "excentrique"].includes(k) ? ", almost to failure, with a finisher." : "."))][MU_ORD(nv)] || ""}</p>`);
    $("choicesG").querySelectorAll("[data-n]").forEach(b => b.onclick = () => { ecrireProfil("niveau", b.dataset.n); vueMethode(k); });
    Object.entries(SPLITS).forEach(([s, S]) => { const r = seanceSalle(k, s);
      bouton($("choicesG"), L(S[0], S[1]), L(S[2], S[3]) + " · " + L("environ", "about") + " " + r.total + " min", M[0], () => { ROUTINES.gym = seanceSalle(k, s); CONSEILLES.gym = ROUTINES.gym.exercices; ouvrirRoutine("gym"); }); });
  });
}
function vueLibres() {
  vue("choicesG", "libres", "Séances libres", "Séances typiques, jouées en séries. Durée, repos et nombre de séries réglables.", () => {
    $("choicesG").innerHTML = "";
    Object.keys(ROUTINES).filter(k => ROUTINES[k].salle).forEach(k => bouton($("choicesG"), ROUTINES[k].titre, ROUTINES[k].detail + " · " + T("{n} exercices", { n: ROUTINES[k].exercices.length }), ROUTINES[k].couleur, () => ouvrirRoutine(k)));
  });
}

/* ============ RETOUR AU CALME : séances de récupération complètes ============
   3 phases : retour progressif au calme (mobilité douce) → étirements statiques ciblés → respiration lente allongée.
   Étirements : 30 s par muscle et par côté (recommandation courante). Ils améliorent la souplesse et la détente ;
   ils ne préviennent pas les courbatures (revues publiées) : on le dit honnêtement. */
// [id, titre FR, titre EN, quand FR, quand EN, couleur, mise en douceur (debout), étirements par ordre d'importance, 0, [conseil FR, EN]] ; séance construite par seanceEtir (js/etirements.js)
const RECUPS = [
  ["course", "Après la course ou le cardio", "After running or cardio", "Mollets, ischios, quadriceps, hanches", "Calves, hamstrings, quads, hips", "#0EA5E9", ["ankles", "echBassin"], ["molletMur", "quadDebout", "soleaire", "etTfl", "etDemiSplit", "fenteBasse", "figure4", "etOrteils", "ischioCouche"], 0, ["Marche 2 à 3 minutes avant de commencer : le cœur redescend en douceur.", "Walk for 2 to 3 minutes before starting: your heart rate comes down gently."]],
  ["jambes", "Après une séance jambes", "After a leg session", "Quadriceps, ischios, fessiers, adducteurs", "Quads, hamstrings, glutes, adductors", "#AD5A0C", ["ankles", "echBassin"], ["quadDebout", "etIschioDebout", "etPigeon", "etSofa", "papillon", "molletMur", "figure4", "etTibial", "ischioCouche"], 0, ["Étire sans forcer : des muscles fatigués se blessent plus facilement.", "Stretch without forcing: tired muscles are easier to strain."]],
  ["haut", "Après une séance haut du corps", "After an upper-body session", "Pectoraux, épaules, dos, bras, nuque", "Chest, shoulders, back, arms, neck", "#6236C9", ["armcircles", "twist"], ["murPecs", "etDorsal", "brasCroise", "triceps", "etBiceps", "nuqueLat", "poignets", "etExtPoignets", "thread", "enfantStat"], 0, ["Relâche les épaules loin des oreilles à chaque expiration.", "Drop your shoulders away from your ears on every breath out."]],
  ["complet", "Après une séance complète", "After a full-body session", "Du haut en bas du corps", "From head to toe", "#3949AB", ["armcircles", "twist", "echBassin"], ["quadDebout", "murPecs", "etDemiSplit", "fenteBasse", "etDorsal", "figure4", "molletMur", "torsionAllongee", "papillon", "brasCroise", "enfantStat"], 0, ["Bois un grand verre d’eau pendant ou juste après ces étirements.", "Drink a large glass of water during or right after these stretches."]],
  ["collectif", "Après un sport collectif ou de raquette", "After a team or racket sport", "Adducteurs, ischios, quadriceps, mollets, hanches", "Adductors, hamstrings, quads, calves, hips", "#16A34A", ["ankles", "twist"], ["fenteLatTenue", "quadDebout", "molletMur", "etDemiSplit", "etGrenouille", "figure4", "fenteBasse", "papillon", "torsionAllongee"], 0, ["Les changements de direction sollicitent les adducteurs : prends ton temps sur ces étirements.", "Changes of direction load the adductors: take your time on these stretches."]],
  ["bureau", "Après une journée assise", "After a day sitting", "Nuque, pectoraux, hanches, dos", "Neck, chest, hips, back", "#64748B", ["grandissement", "echDos"], ["fenteBasse", "murPecs", "nuqueLat", "etDorsal", "etFessierChaise", "etElevateur", "etExtPoignets", "thread", "etSphinx", "torsionAllongee"], 0, ["Ouvre ce que la position assise ferme : l’avant des hanches et la poitrine.", "Open what sitting closes: the front of the hips and the chest."]],
  ["soir", "Avant de dormir", "Before bed", "Dos, hanches, respiration lente", "Back, hips, slow breathing", "#4338CA", ["cascade"], ["etHappyBaby", "torsionAllongee", "enfantStat", "figure4", "papillon", "etTorsionAssise", "etJambesMur", "etDorsal"], 0, ["Lumière tamisée, téléphone en mode avion après la séance : ton sommeil sera meilleur.", "Dim the lights and put your phone in flight mode afterwards: you will sleep better."]],
  ["repos", "Jour de repos (récupération active)", "Rest day (active recovery)", "Mobilité douce et étirements longs", "Gentle mobility and long stretches", "#0D9488", ["armcircles", "echBassin", "twist"], ["etSquatProfond", "etLezard", "fenteBasse", "etPigeon", "etDorsal", "chien", "etTorsionAssise", "figure4", "lateralDebout", "torsionAllongee"], 0, ["Bouger doucement un jour de repos aide à se sentir moins raide le lendemain.", "Moving gently on a rest day helps you feel less stiff the next day."]]
];
const unilat = id => /mi-temps|halfway|chaque côté|each side/i.test(EXERCICES[id].description);
/* Changements en cours d'exercice (côté, jambe, bras, main, pied, sens) : lus dans la description (« Change de jambe à mi-temps »…),
   ou plusieurs temps pour les cas particuliers. Chaque changement : bandeau, voix, son, vibration ; entre-temps, « 1re jambe / 2e jambe »… */
const CH_TXT = { jambe: ["Change de jambe !", "Switch legs!", "1re jambe", "2e jambe", "First leg", "Second leg"], pied: ["Change de pied !", "Switch feet!", "1er pied", "2e pied", "First foot", "Second foot"],
  bras: ["Change de bras !", "Switch arms!", "1er bras", "2e bras", "First arm", "Second arm"], main: ["Change de main !", "Switch hands!", "1re main", "2e main", "First hand", "Second hand"],
  cote: ["Change de côté !", "Switch sides!", "1er côté", "2e côté", "First side", "Second side"], sens: ["Change de sens !", "Switch direction!", "1er sens", "2e sens", "First direction", "Second direction"] };
const CH_SPEC = {   // [fraction du temps, annonce FR, annonce EN] + libellés des étapes
  cercleJambe: { t: [[.25, "Change de sens !", "Switch direction!"], [.5, "Change de jambe !", "Switch legs!"], [.75, "Change de sens !", "Switch direction!"]],
    seg: [["1re jambe · 1er sens", "1re jambe · 2e sens", "2e jambe · 1er sens", "2e jambe · 2e sens"], ["Leg 1 · direction 1", "Leg 1 · direction 2", "Leg 2 · direction 1", "Leg 2 · direction 2"]] },
  nuqueIso: { t: [[.25, "Main derrière la tête !", "Hand behind your head!"], [.5, "Main sur le côté droit !", "Hand on the right side!"], [.75, "Main sur le côté gauche !", "Hand on the left side!"]],
    seg: [["Front", "Arrière de la tête", "Côté droit", "Côté gauche"], ["Forehead", "Back of the head", "Right side", "Left side"]] },
  armcircles: "sens", legfwd: "jambe", legside: "jambe", ankles: "pied", surfsquat: "pied" };
const CACHE_CH = {};
function changements(id) {   // { t: [[fraction, fr, en]…], seg: [[fr…], [en…]], double: joué des deux côtés (durée doublée en échauffement) }
  if (id in CACHE_CH) return CACHE_CH[id];
  const e = EXERCICES[id]; let r = null;
  if (e) {
    const sp = CH_SPEC[id], m = /change de (jambe|pied|bras|main|côté)(?! en marchant)/i.exec(e.description), k = typeof sp === "string" ? sp : m ? { "côté": "cote" }[m[1].toLowerCase()] || m[1].toLowerCase() : unilat(id) ? "cote" : null;
    if (sp && typeof sp === "object") r = { ...sp, double: true };
    else if (k) { const c = CH_TXT[k]; r = { t: [[.5, c[0], c[1]]], seg: [[c[2], c[3]], [c[4], c[5]]], double: k !== "sens" }; }
  }
  return CACHE_CH[id] = r;
}
const instantsCh = e => { const c = e.duree >= 10 && changements(e.id); return c ? c.t.map(([f]) => Math.round((e.duree - (e.cp || 0)) * (1 - f)) + (e.cp || 0)) : []; };   // valeurs de « reste »
const coteDe = id => !!changements(id);
// exercice qui alterne gauche et droite à chaque répétition (sans changement à mi-temps) : dit à l'annonce et écrit sous le nom pendant tout l'exercice
const PAS_ALTERNE = ["catcow", "tnService", "bxPivot", "vbDeux"];   // « alterne » y parle d'autre chose que des côtés
const alterneEx = id => !changements(id) && !PAS_ALTERNE.includes(id) && /\balterne|en alternant|l’un après l’autre|puis l’autre|d’un côté puis de l’autre|altern(ate|ating)|one after the other|then the other/i.test((EXERCICES[id] || {}).description || "");
/* Fil conducteur des blocs de mise en route et de retour au calme (tous les sports depuis décembre 2026 ; ORDRE_SP garde le point d'entrée) :
   mobilité et activation du sol vers la position debout (on ne se relève pas pour se recoucher), retour au calme dans l'autre sens
   (debout → sol, respiration en dernier), montée en température et gestes du sport du plus facile au plus intense. Tri stable. */
const ORDRE_SP = { has: () => true };
const POSTURE = Object.fromEntries(["bxAigle bxGlisses figure4 ischioCouche pont pontuni deadbug bxRelevesAlt genouxPoitrine torsionAllongee wipers pedalage hollow crunchInverse",
  "openbook bxMoulin bxClam planchelat copenhague", "cobra superman scorpion", "thread catcow bird enfantStat enfant hydrant donkeyKick",
  "hip9090 papillon russian straddle flexionAssise", "fenteBasse bxLancerGenoux", "scap planchetouch tspin inchworm dogpedal ours pompes chien bxPompeYoga"].flatMap((l, r) => l.split(" ").map(id => [id, r])));
const LIT_POSTURE = [[/^debout|^pieds|^standing|^feet/i, 7], [/^(allongé )?sur le dos|^(lie|lying)?( flat)? ?on your back/i, 0], [/(allongé|couché|^)\s?sur le côté|on your side/i, 1], [/(sur le|à plat) ventre|on your (stomach|belly|front)|face down/i, 2], [/quatre pattes|all fours|hands and knees/i, 3], [/^assis|^sit(ting)?\b|^seated/i, 4], [/genou au sol|à genoux|knee on the (floor|ground)|knee down|kneeling|^kneel/i, 5], [/planche|position de pompe|plank|push-up position/i, 6]];   // lue dans la consigne, en français ou en anglais
const postureDe = id => id === "relaxation" ? -1 : id in POSTURE ? POSTURE[id] : (LIT_POSTURE.find(([x]) => x.test((EXERCICES[id] || {}).description || "")) || [0, 7])[1];
const NIV_EX = { jumpingJack: 1, bxGarde: 1, bxJab: 1, lungetwist: 2, bfGarde: 1, kneeup: 2, heelkick: 2, footwork: 2, bxCorde: 2, bxDirect: 2, slips: 2, bxAli: 3, climbers: 3, bxRoule: 3, shadow: 3, chasseGarde: 3, askip: 3, skater: 3, squatsaute: 4, bxCombo: 4, bfCombo: 4 };
// sens : "sol" (posture croissante), "calme" (décroissante, respiration à la fin), "niv" (intensité croissante)
const trierFlux = (ids, sens) => ids.map((x, i) => [x, i]).sort(([a, i], [b, j]) => (sens === "echauff" ? AXE_ECH.indexOf(a)-AXE_ECH.indexOf(b) : sens === "niv" ? (NIV_EX[a] || 2) - (NIV_EX[b] || 2) : sens === "calme" ? postureDe(b) - postureDe(a) : postureDe(a) - postureDe(b)) || i - j).map(([x]) => x);
const sensBloc = n => /mobilité articulaire|joint mobility/i.test(n) ? "echauff" : /calme|cool|étire|stretch/i.test(n) ? "calme" : /temp|raise|montée|build|vif|sharp|geste|action/i.test(n) ? "niv" : "sol";
function bandeauCote(t, flash) { const b = $("cote"); b.textContent = t; b.classList.toggle("hidden", !t); b.classList.toggle("flash", !!flash); }
function changerCote(e, j) {   // j-ième changement de l'exercice e
  const c = changements(e.id), [, fr, en] = c.t[j]; bandeauCote("↔ " + L(fr, en), 1); parler(langueVoix === "fr" ? fr : en, 0, 1);
  if (c.double && c.t.length === 1) $("mediaBox").querySelector("video")?.classList.toggle("miroir");   // la vidéo montre un seul côté : elle se retourne pour l'autre
  bip(660, 120, .15); bip(880, 160, .15, "sine", .14); vibrer([40, 60, 40]);
  setTimeout(() => { if (!$("cote").classList.contains("hidden") && liste[index] === e) bandeauCote(c.seg[LANGUE === "en" ? 1 : 0][j + 1]); }, Math.max(2500, (e.cp || 0) * 1000));
}
function ficheRecup() {
  return `<details class="prog-info" style="--c:#0F8A78"><summary>${L("Bien récupérer : le guide", "Recovering well: the guide")}</summary>
    <h3>${L("Pourquoi un retour au calme ?", "Why cool down?")}</h3><p>${L("Après l’effort, le cœur bat encore vite et les muscles sont chauds. Quelques minutes de mouvements lents puis d’étirements permettent de redescendre progressivement, de retrouver de l’amplitude et de passer du mode « effort » au mode « récupération ».", "After exercise your heart is still racing and your muscles are warm. A few minutes of slow movement then stretching bring you down gradually, restore range of motion and switch you from “effort” mode to “recovery” mode.")}</p>
    <h3>${L("Les 3 phases d’une séance", "The 3 phases of a session")}</h3><ul class="prog-obj">
      <li><b>${L("Retour progressif", "Gradual cool-down")}</b> — ${L("2 à 3 minutes de mobilité douce, le cœur redescend.", "2 to 3 minutes of gentle mobility as your heart rate drops.")}</li>
      <li><b>${L("Étirements statiques", "Static stretches")}</b> — ${L("debout puis au sol, 30 à 45 secondes par côté, avec un 2e passage pour les muscles les plus sollicités.", "standing then on the floor, 30 to 45 seconds per side, with a second pass for the hardest-worked muscles.")}</li>
      <li><b>${L("Respiration lente", "Slow breathing")}</b> — ${L("1 à 3 minutes allongé, l’expiration plus longue que l’inspiration.", "1 to 3 minutes lying down, breathing out longer than in.")}</li></ul>
    <h3>${L("Les règles d’or de l’étirement", "Golden rules of stretching")}</h3><ul class="prog-obj">
      <li>${L("Une tension légère, jamais de douleur.", "Mild tension, never pain.")}</li><li>${L("Pas de rebonds : on tient la position et on respire.", "No bouncing: hold the position and breathe.")}</li>
      <li>${L("Expire en allant un peu plus loin, le muscle se relâche mieux.", "Breathe out as you go a little further: the muscle relaxes better.")}</li><li>${L("Évite d’étirer fort un muscle qui vient d’être blessé.", "Avoid strongly stretching a freshly injured muscle.")}</li></ul>
    <h3>${L("Récupérer en dehors de la séance", "Recovering outside the session")}</h3><ul class="prog-obj">
      <li>${L("Sommeil : 7 à 9 h par nuit, c’est le premier outil de récupération.", "Sleep: 7 to 9 hours a night, the number one recovery tool.")}</li>
      <li>${L("Hydratation : bois régulièrement, davantage s’il fait chaud ou si tu as beaucoup transpiré.", "Hydration: drink regularly, more when it is hot or you sweated a lot.")}</li>
      <li>${L("Alimentation : un repas avec des protéines et des glucides dans les heures qui suivent l’effort.", "Nutrition: a meal with protein and carbohydrates in the hours after exercise.")}</li>
      <li>${L("Repos : au moins 1 à 2 jours plus calmes par semaine.", "Rest: at least 1 to 2 easier days a week.")}</li></ul>
    <h3>${L("Ce que dit la science", "What the science says")}</h3><p>${L("Pour gagner en souplesse, on recommande de tenir chaque étirement 10 à 30 secondes, 2 à 4 fois. En revanche, s’étirer ne réduit presque pas les courbatures : les étirements servent surtout la souplesse et la détente. La respiration lente avec expiration allongée active le système nerveux parasympathique, celui du repos.", "To improve flexibility, holding each stretch for 10 to 30 seconds, 2 to 4 times, is recommended. However, stretching barely reduces muscle soreness: stretching mainly serves flexibility and relaxation. Slow breathing with a longer exhale activates the parasympathetic “rest” nervous system.")}</p></details>`;
}
function vueCalme() {
  const Z = $("choicesR"), dessiner = () => { Z.innerHTML = `<h2 class="sec">${L("À la carte", "À la carte")}</h2>`;
    bouton(Z, "Cohérence cardiaque", "Respiration guidée : express, classique, récupération", "#3B82C4", () => vueK("coherence", "Cohérence cardiaque", "Choisis ta séance de respiration."));
    bouton(Z, "Étirements par zone", L("10 zones du corps, de la nuque aux chevilles", "10 body areas, from neck to ankles"), "#2A9D8F", vueEtir);
    // la durée ne règle que les séances du dessous : elle reste juste au-dessus d'elles, et la changer ne fait pas remonter la page
    Z.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Après quoi ?", "After what?")}</h2>${chipsEtir()}`); brancherEtir(dessiner);
    RECUPS.forEach(r => bouton(Z, L(r[1], r[2]), L(r[3], r[4]) + " · " + seanceEtir(r).total + " min", r[5], () => lancerEtir(r)));
    Z.insertAdjacentHTML("beforeend", ficheRecup()); };
  vue("choicesR", "calme", "Retour au calme", L("Récupère après ta séance : mobilité douce, étirements ciblés et respiration.", "Recover after your workout: gentle mobility, targeted stretches and breathing."), dessiner);
}

/* ============ ÉCHAUFFEMENTS EN 4 PHASES ============
   Élever la température, mobiliser, activer, puis préparer au geste à intensité croissante.
   Revue de 32 études : l'échauffement améliore la performance dans 79 % des critères étudiés.
   Étirements statiques < 60 s par muscle intégrés à un échauffement dynamique = effet négligeable sur la performance.
   ECHS[clé de routine] = [mobiliser, activer, préparer au geste, mettre en action, conseil FR, conseil EN, pourquoi FR, pourquoi EN] */
const ECHS = {
  athle: [[], [], [], [],
    ["Prépare les appuis sans sauts supplémentaires ; accélérations progressives ensuite si tu es prêt.", "Prepare foot placement without extra jumps; add progressive accelerations afterwards if ready."],
    ["Hanches et chevilles mobiles, ischios activés, épaules préparées sans engin réel.", "Mobile hips and ankles, active hamstrings, shoulders prepared without throwing implements."]],
  course: [[], [], [], [],
    ["Commence par les chevilles et les hanches. Par grand froid, tu peux marcher une à deux minutes avant. Garde les accélérations pour une séance rapide.", "Start with ankles and hips. In very cold weather you can walk for a minute or two beforehand. Save accelerations for speed sessions."],
    ["Genou, tibia, pied et tendon d’Achille sont souvent concernés chez les coureurs. Mobilité et activation préparent l’effort ; ce court échauffement ne garantit pas l’absence de blessures. Adapte le volume à tes sorties récentes et reste sans douleur.", "Knee, shin, foot and Achilles tendon are often affected in runners. Mobility and activation prepare for effort; this short warm-up does not guarantee injury prevention. Adapt volume to recent runs and stay pain-free."]],
  foot: [[], [], [], [],
    ["Commence doucement. Termine par deux accélérations progressives sur terrain dégagé et quelques passes si tu as un ballon. Pour les réceptions, deux ou trois sauts puis repos ; yeux ouverts pour l’équilibre. Aucun exercice nouveau ou fatigant juste avant le match.", "Start gently. Finish with two progressive accelerations on clear ground and a few passes if you have a ball. For landings, two or three jumps then rest; keep eyes open for balance. No new or fatiguing exercise just before a match."],
    ["Le football sollicite cuisses, adducteurs, genoux et chevilles. Un échauffement progressif prépare les appuis ; un travail régulier de force, d’équilibre et de réceptions contrôlées complète la prévention. Cette routine courte n’est pas un programme de prévention complet et aucun pourcentage de réduction des blessures ne lui est attribué.", "Football loads thighs, adductors, knees and ankles. A progressive warm-up prepares footwork; regular strength, balance and controlled landings complement prevention. This short routine is not a complete injury-prevention programme and no injury-reduction percentage is attributed to it."]],
  basket: [[], [], [], [],
    ["Travaille les réceptions : genoux dans l’axe des pieds, atterrissage silencieux.", "Focus on landings: knees in line with your feet, land quietly."],
    ["L’entorse de cheville est la blessure la plus fréquente au basket. L’équilibre et des réceptions de sauts bien contrôlées préparent la cheville et le genou aux changements d’appui.", "Ankle sprains are the most common basketball injury. Balance work and well-controlled jump landings prepare your ankle and knee for changes of direction."]],
  handball: [[], [], [], [],
    ["Finis par des tirs avec ballon à 50 %, puis 75 %, avant de tirer à fond.", "Finish with shots at 50%, then 75%, before shooting at full power."],
    ["L’épaule du tireur et le genou (réceptions, pivots) sont les zones les plus exposées. Prépare progressivement les rotations de l’épaule et les omoplates, puis les passes et tirs, sans douleur ni promesse de protection.", "The thrower’s shoulder and the knee (landings, pivots) are the most exposed areas. Prepare shoulder rotation and shoulder blades progressively, then passes and shots, pain-free and without a protection guarantee."]],
  volley: [[], [], [], [],
    ["Avant le match, enchaîne quelques attaques et services à intensité croissante.", "Before the match, do a few spikes and serves at increasing intensity."],
    ["Les sauts répétés sollicitent le tendon rotulien et les chevilles, les smashs et les services sollicitent l’épaule : on prépare les deux.", "Repeated jumps load the patellar tendon and ankles, while spikes and serves load the shoulder: we prepare both."]],
  tennis: [[], [], [], [],
    ["Commence l’échange près du filet, recule progressivement et garde les services pour la fin.", "Start rallying close to the net, move back gradually and save serves for the end."],
    ["Le service et le coup droit font tourner l’épaule et le tronc très vite, et les déplacements latéraux sollicitent adducteurs et mollets. Épaule, coude et tronc doivent être chauds avant de frapper fort.", "Serves and forehands rotate the shoulder and trunk very fast, and lateral movement loads the adductors and calves. Shoulder, elbow and trunk must be warm before hitting hard."]],
  padel: [[], [], [], [],
    ["Échange d’abord en douceur au fond du court, puis monte au filet pour les volées.", "Rally gently from the back of the court first, then move up to the net for volleys."],
    ["Les blessures les plus fréquentes au padel touchent le coude, l’épaule, le mollet et la cheville : on les prépare aux frappes et aux démarrages rapides.", "The most common padel injuries affect the elbow, shoulder, calf and ankle: we prepare them for shots and quick starts."]],
  boxe: [[], [], [], [],
    ["Termine par un round de shadow : technique au début, vitesse à la fin.", "Finish with a round of shadow boxing: technique first, speed at the end."],
    ["La puissance des coups vient des jambes et de la rotation du tronc ; les épaules doivent tenir la garde longtemps. On prépare la chaîne complète, des chevilles aux poings.", "Punching power comes from the legs and trunk rotation, and the shoulders must hold the guard for a long time. We prepare the whole chain, from ankles to fists."]],
  escalade: [[], [], [], [],
    ["Fais ensuite 2 ou 3 voies faciles, sur grosses prises, avant d’attaquer ton niveau.", "Then climb 2 or 3 easy routes on big holds before tackling your level."],
    ["Doigts (poulies), épaules et coudes encaissent les plus fortes charges. Ils se préparent progressivement : jamais de petites prises à froid.", "Fingers (pulleys), shoulders and elbows take the biggest loads. Prepare them progressively: never small holds while cold."]],
  cyclisme: [[], [], [], [],
    ["Sur le vélo, roule ensuite 10 minutes en souplesse avant d’appuyer.", "On the bike, then ride easy for 10 minutes before pushing."],
    ["La position assise et penchée raidit le dos et l’avant des hanches, et les fessiers travaillent peu à vélo : on mobilise le dos, on ouvre les hanches et on réveille les fessiers.", "The seated, bent-over position stiffens the back and the front of the hips, and the glutes do little on a bike: we mobilise the back, open the hips and wake up the glutes."]],
  natation: [[], [], [], [],
    ["Dans l’eau, nage ensuite 200 à 400 m tranquille en variant les nages.", "In the water, then swim 200 to 400 m easy, mixing strokes."],
    ["L’« épaule du nageur » est la plainte la plus fréquente : chaque séance compte des centaines de rotations du bras. La coiffe des rotateurs et les omoplates doivent être activées avant d’entrer dans l’eau.", "“Swimmer’s shoulder” is the most common complaint: each session involves hundreds of arm rotations. The rotator cuff and shoulder blades must be switched on before getting in the water."]],
  ski: [[], [], [], [],
    ["Fais la première descente sur une piste facile, à vitesse modérée.", "Make your first run on an easy slope at moderate speed."],
    ["Le genou est la zone la plus touchée au ski, et il fait souvent froid au pied des pistes. On prépare quadriceps, fessiers et équilibre avant la première descente.", "The knee is the most commonly injured area in skiing, and it is often cold at the bottom of the slopes. We prepare quads, glutes and balance before the first run."]],
  surf: [[], [], [], [],
    ["Échauffe-toi sur la plage : l’eau froide refroidit vite les muscles.", "Warm up on the beach: cold water quickly cools your muscles."],
    ["Rame, pop-up et position basse sollicitent les épaules, le bas du dos et les hanches. Un pop-up rapide et précis se prépare à sec.", "Paddling, pop-ups and the low stance load the shoulders, lower back and hips. A quick, precise pop-up is prepared on dry land."]],
  yoga: [[], [], [], [],
    ["Synchronise chaque mouvement avec ta respiration, sans jamais forcer.", "Sync every movement with your breath, never forcing."],
    ["Préparer la colonne, les hanches et la respiration permet d’aborder les postures plus profondes en sécurité.", "Preparing your spine, hips and breathing lets you approach deeper poses safely."]],
  pilates: [[], [], [], [],
    ["Garde le bassin stable et le nombril rentré pendant tout l’échauffement.", "Keep your pelvis stable and your belly button drawn in throughout the warm-up."],
    ["Le Pilates demande un centre actif (transverse, plancher pelvien) et une colonne mobile vertèbre par vertèbre : on prépare les deux.", "Pilates needs an active core (transverse abdominis, pelvic floor) and a spine that moves one vertebra at a time: we prepare both."]],
  haut: [[], [], [], [],
    ["Avant de charger, fais 1 ou 2 séries légères du premier exercice de ta séance.", "Before loading up, do 1 or 2 light sets of the first exercise of your session."],
    ["Épaules, omoplates et haut du dos doivent être mobiles et actifs avant de pousser ou de tirer lourd : c’est la meilleure protection de l’épaule.", "Shoulders, shoulder blades and upper back must be mobile and active before heavy pushing or pulling: it is the best protection for the shoulder."]],
  bas: [[], [], [], [],
    ["Avant de charger, fais 1 ou 2 séries légères du premier exercice de ta séance.", "Before loading up, do 1 or 2 light sets of the first exercise of your session."],
    ["Hanches, chevilles et fessiers mobiles et actifs = des squats et des fentes plus profonds, mieux placés et plus sûrs pour le dos et les genoux.", "Mobile, active hips, ankles and glutes = deeper, better-positioned squats and lunges that are safer for your back and knees."]],
  complet: [[], [], [], [],
    ["Avant de charger, fais 1 ou 2 séries légères du premier exercice de ta séance.", "Before loading up, do 1 or 2 light sets of the first exercise of your session."],
    ["Une séance complète sollicite toutes les articulations : on les passe en revue, des chevilles aux épaules, avant de monter en intensité.", "A full-body session works every joint: we go through them all, from ankles to shoulders, before increasing intensity."]]
};
// [id, nom FR, nom EN, exercices par phase, durées par phase (s), usage FR, usage EN]
const FMT_ECH = [["express", "Express", "Express", [3, 2, 2, 0], [35, 35, 30, 10], "Quand tu es pressé : l’essentiel avant de te lancer.", "When you are short on time: the essentials before you start."],
  ["standard", "Standard", "Standard", [4, 3, 3, 2], [35, 35, 30, 10], "Le bon équilibre avant un entraînement.", "The right balance before a training session."],
  ["complet", "Complet", "Full", [5, 4, 4, 3], [35, 35, 30, 10], "Avant un match, une compétition ou par temps froid.", "Before a match, a competition or in cold weather."]];
const PHASES_ECH = [
  ["Mobilité articulaire","Joint Mobility","Des pieds à la tête, augmente doucement l’amplitude. Par grand froid, marche 1 à 2 min avant.","From feet to head, increase range gently. In very cold weather walk for 1–2 min first."],
  ["Activation musculaire","Muscle activation","Contracte sans bloquer le souffle.","Engage muscles without holding your breath."],
  ["Préparation du geste","Movement preparation","Du geste lent au geste vif, sans forcer.","Start slow and build speed without straining."],
  ["Mise en action","Ready for action","Deux à quatre répétitions courtes. Récupère complètement entre elles.","Two to four short repetitions. Recover fully between efforts."]];
// sans mise en action chronométrée : gestes lents (Pilates, yoga, grimpe), échauffement fini sur le vélo, dans l'eau ou sur la piste, et renforcement (séries d'approche)
const ECH_SANS_PC = ["pilates","yoga","escalade","cyclisme","natation","ski","haut","bas","complet"];
const ECHS_VAR = {}, ECHS_RES = {};
// mobilité des pieds à la tête (règle de l'éditeur) : rang de chaque articulation, les autres exercices restent à leur place
const AXE_ECH = "ankles eqTalonBas echGenoux legfwd legside echBassin twist armcircles armcross rotEpaule echMains eqNuque".split(" ");
// « avec|sans » : le 1er exercice possible avec le matériel coché du sport (ou du profil), sinon le dernier, toujours sans matériel
const matEch = sp => [...new Set([].concat(typeof SP !== "undefined" && SP[sp] && typeof spPref === "function" ? spPref(sp).mat || [] : [], typeof monMatos === "function" ? monMatos() : []))];
// n exercices répartis sur toute la liste (le 1er, le dernier et entre les deux) : même en Express, la mobilité va des pieds à la tête et le geste du lent au vif
const etale = (l, n) => l.length <= n ? l : n < 2 ? l.slice(0, n) : Array.from({ length: n }, (_, i) => l[Math.round(i * (l.length - 1) / (n - 1))]);
const resEch = (e, mat) => { const l = e.split("|"); return l.find(id => EXERCICES[id] && (MAT_EX[id] || "").split(" ").every(m => !m || mat.includes(m))) || l[l.length - 1]; };
/* Échauffement d'un sport : versions = [[mobilité, activation, geste, mise en action], …], chaque phase en « id id|id … ».
   Mobilité au niveau 1, activation au niveau 2 (sauf niveau déjà fixé) ; les gestes et la mise en action ont leur niveau dans NIV_EX. */
function definirEch(sp, versions, niv = {}) {
  const V = versions.map(v => v.map(ph => ph ? ph.split(" ") : []));
  Object.assign(NIV_EX, niv);
  V.forEach(v => { v[0].forEach(e => e.split("|").forEach(x => NIV_EX[x] = 1)); v[1].forEach(e => e.split("|").forEach(x => NIV_EX[x] ??= 2)); });
  ECHS_VAR[sp] = V; (ECHS[sp] = ECHS[sp] || [[], [], [], []]).splice(0, 4, ...V[0]);
  ECHS_RES[sp] = [...new Set(V.flat(2).flatMap(e => e.split("|")))];
}
// Le choix d’intensité appartient à la séance, même quand on change de version.
function phasesEch(cle,v) {
  const phases=ECHS_VAR[cle][v];
  if(cle!=="athle") return phases;
  const obj=spPref(cle).obj;
  const gammes={
    sprint:["atMarcheHaies","atHaieVide","rnBras","askip"],
    fond:["echcourse","rnBras","heelkick","askip"],
    sauts:["echathle","rnBras","atBondsAlternes","atImpulsion"],
    lancers:["echDos","echPresse","atRotationLancer"]
  };
  // version C : d'autres gammes pour chaque famille
  if(v===2) return [...(obj==="lancers"?[["legfwd","twist","armcross","rotEpaule","echMains"],["mollet1","echFessiers","echDos","rdl"]]:phases.slice(0,2)),
    {sprint:["rnBras","atMarcheHaies","heelkick","atBondsAlternes"],fond:["echcourse","rnBras","kneeup","rnPetitsSauts"],sauts:["echathle","atHaieVide","askip","atBondsAlternes"],lancers:["rnBras","echPresse","atRotationLancer"]}[obj]||phases[2],obj==="lancers"?[]:phases[3]];
  if(obj==="lancers" && v===1) return [["legside","armcross","rotEpaule","echMains","echBassin"],["calfraise","equilibre","echCentre"],["echPresse","atRotationLancer"],[]];
  return [obj==="lancers"?["echBassin","twist","armcircles","rotEpaule","echMains"]:phases[0],
    obj==="lancers"?["echCentre","echFessiers","equilibre","calfraise"]:phases[1],
    gammes[obj]||phases[2],obj==="lancers"?[]:phases[3]];
}
function seanceEch(cle, fmt, v, intense=false) {
  const V = ECHS_VAR[cle], nv = V ? V.length : 1; v = V ? (v ?? varSuivante(x => x.k === "ech" && x.c === ROUTINES[cle].cat, nv)) % nv : 0;
  const R = ROUTINES[cle], E = ECHS[cle], P4 = V ? phasesEch(cle,v) : E, [, fFr, fEn, nb, dur] = FMT_ECH.find(f => f[0] === fmt), ok = l => l.filter(e => EXERCICES[e]), flux = ORDRE_SP.has(cle), mat = matEch(cle);
  const plan = [], blocs = [];
  PHASES_ECH.forEach(([nFr, nEn, dFr, dEn], p) => {
    if (!nb[p] || (p===3 && !intense)) return;
    const choix = etale([...new Set(ok(P4[p].map(e => resEch(e, mat))))], nb[p]);
    if (!choix.length) return;
    const l = p===3 ? Array(nb[p]).fill(choix[0]) : trierFlux(choix,p===0?"echauff":"niv");
    const n = L(nFr,nEn), pc = p<2 || ECH_SANS_PC.includes(cle) ? [] : l.map((_,i)=>p===2?45+i*10:80+i*5);
    // moins d'exercices que prévu par le format : chacun dure plus, arrondi à 5 s
    const temps = Math.min(60, Math.round(dur[p] * nb[p] / l.length / 5) * 5);
    const items = l.map((x, k) => { const u = !!(changements(x) || {}).double, cote = Math.min(30, Math.round(temps * .75 / 5) * 5), d = u ? cote * 2 : temps;
      plan.push({ id: x, d, r: p === 3 ? 60 : 0, bn: n, lab: `${n} · ${k + 1}/${l.length}${pc[k] ? " · " + pc[k] + " %" : ""}` });
      return [x, (u ? "2 × " + cote : DEUX_PASSAGES.includes(x) ? "2 × " + d : d) + " s" + (pc[k] ? " · " + pc[k] + " %" : "")]; });
    blocs.push([`${p + 1}. ${n}`, items, cle === "course" && p === 3 ? L("En ligne droite sur terrain plat, accélère sur 60 à 80 m au maximum, puis marche jusqu’à récupération complète.","On flat ground, build speed over at most 60–80 m, then walk until fully recovered.") : cle === "course" && p === 2 ? L("Éducatifs légers à 3–5/10, sans sauts imposés ni effort maximal. Marche si nécessaire.", "Light drills at 3–5/10, without mandatory jumps or maximal effort. Walk if needed.") : L(dFr, dEn)]);
  });
  const total = minutesPlace(plan), lv = V ? " · " + "ABC"[v] : "", titre = L(fFr, fEn) + " · " + R.titre + lv;
  const html = `<li class="etude prog-carte-jour" style="--accent:${R.couleur}"><div><small><b>${R.detail}</b></small><small>💡 ${L(E[4][0], E[4][1])}</small>${chipsVar(nv, v)}</div></li>`
    + blocs.map(([n, l, d]) => `<li class="bloc-titre"><div><b>${n}</b><small>${d}</small></div></li>` + l.map(([x, a]) => `<li class="bloc-ex">${vignette(x)}<div><b>${EXERCICES[x].nom}</b><small>${EXERCICES[x].muscles}</small></div><span class="duree">${a}</span></li>`).join("")).join("");
  return { cat: R.cat, fixe: true, ramp: 1, couleur: R.couleur, plan, exercices: plan.map(q => q.id), listeHtml: html, rpe: "3–6", total, titre, titreFr: fFr + " · " + (R.titreFr || R.titre) + lv, detail: R.detail,
    ...(V && { v, nv, relancer: w => { ROUTINES.ech = seanceEch(cle, fmt, w, intense); CONSEILLES.ech = ROUTINES.ech.exercices; ouvrirRoutine("ech"); } }) };
}
function ficheEch() {
  return `<details class="prog-info" style="--c:#1A3BC2"><summary>${L("Bien s’échauffer : le guide", "Warming up well: the guide")}</summary>
    <h3>${L("Pourquoi s’échauffer ?", "Why warm up?")}</h3><p>${L("Un muscle plus chaud est plus souple, plus rapide et plus fort. L’échauffement accélère le cœur et la respiration, augmente l’afflux de sang dans les muscles et réveille la coordination. Résultat : de meilleures performances et moins de blessures.", "A warmer muscle is more supple, faster and stronger. Warming up raises your heart rate and breathing, increases blood flow to the muscles and sharpens coordination. The result: better performance and fewer injuries.")}</p>
    <h3>${L("La méthode en 4 phases", "The 4-phase method")}</h3><ul class="prog-obj">
      ${PHASES_ECH.map(([a, b, c, d], i) => `<li><b>${i + 1}. ${L(a, b)}</b> — ${L(c, d)}</li>`).join("")}</ul>
    <h3>${L("Combien de temps ?", "How long?")}</h3><ul class="prog-obj">
      ${FMT_ECH.map(f => `<li><b>${L(f[1], f[2])}</b> — ${L(f[5], f[6])}</li>`).join("")}
      <li>${L("Lance ton sport dans les 10 minutes qui suivent : l’effet s’estompe si tu attends trop.", "Start your sport within 10 minutes: the effect fades if you wait too long.")}</li></ul>
    <h3>${L("Les règles d’or", "Golden rules")}</h3><ul class="prog-obj">
      <li>${L("Du plus doux au plus intense, du général au spécifique.", "From easiest to most intense, from general to specific.")}</li>
      <li>${L("Pas d’étirements statiques longs avant un effort explosif : garde-les pour le retour au calme.", "No long static stretches before explosive effort: save them for the cool-down.")}</li>
      <li>${L("Par temps froid ou tôt le matin, allonge la première phase.", "In cold weather or early in the morning, extend the first phase.")}</li>
      <li>${L("Aucun exercice ne doit faire mal. Une gêne qui augmente = on arrête.", "No exercise should hurt. Discomfort that gets worse = stop.")}</li></ul>
    <h3>${L("Tu es prêt quand…", "You are ready when…")}</h3><p>${L("tu transpires légèrement, ta respiration est plus rapide mais tu peux encore parler, tes mouvements sont fluides et tu te sens « réveillé ».", "you are sweating lightly, your breathing is faster but you can still talk, your movements feel smooth and you feel “switched on”.")}</p>
    <h3>${L("Ce que dit la science", "What the science says")}</h3><p>${L("Selon une revue de 32 études, l’échauffement améliore la performance dans 79 % des critères mesurés. Les échauffements neuromusculaires structurés réduisent nettement les blessures chez les footballeurs dans les études. Les étirements statiques de plus de 60 secondes par muscle peuvent diminuer la force et la vitesse, alors que des étirements courts intégrés à un échauffement dynamique n’ont presque pas d’effet.", "A review of 32 studies found that warming up improved performance in 79% of the criteria measured. Structured neuromuscular warm-ups clearly reduce injuries in footballers in studies. Static stretches held for more than 60 seconds per muscle can reduce strength and speed, while short stretches within a dynamic warm-up have almost no effect.")}</p></details>`;
}
let echCle = "";
function vueEch(cle,intense=false) {
  echCle = cle; const R = ROUTINES[cle], E = ECHS[cle];
  vue("choicesE", "ech", R.titre, L("Mobilité, activation et geste sportif. Choisis ta durée.", "Joint mobility, activation and sport drills. Choose a duration."), () => {
    $("choicesE").innerHTML = `<div class="etude ech-fiche" style="--accent:${R.couleur}"><b>${L("Ce qu’on prépare", "What we prepare")} : ${R.detail}</b><p>${L(E[5][0], E[5][1])}</p></div><h2 class="sec">${L("Choisis ta durée", "Choose your length")}</h2>`;
    $("choicesE").insertAdjacentHTML("beforeend",`<label style="display:block;padding:14px"><input type="checkbox" id="echIntense" ${ECH_SANS_PC.includes(cle)?"disabled":""}> ${L("Match ou séance intense (Standard et Complet)","Match or intense workout (Standard and Full)")}</label>`);
    const options = $("echIntense");
    options.onchange = () => { const actif=options.checked; vueEch(cle,actif); };
    options.checked=intense;
    FMT_ECH.forEach(([f, nFr, nEn, , , uFr, uEn]) => { const s = seanceEch(cle, f, undefined, intense);
      bouton($("choicesE"), `${L(nFr, nEn)} · ${s.total} min`, `${L(uFr, uEn)} ${s.exercices.length} ${L("exercices", "exercises")}`, R.couleur, () => { ROUTINES.ech = seanceEch(cle, f, undefined, intense); CONSEILLES.ech = ROUTINES.ech.exercices; ouvrirRoutine("ech"); }); });
    if (MOB_SP[cle]) { $("choicesE").insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Seulement la mobilité", "Mobility only")}</h2>`);
      bouton($("choicesE"), nomMob(cle), L(`${dureeMob()} min sur un tapis, 3 versions : au réveil, un jour de repos ou avant ton échauffement`, `${dureeMob()} min on a mat, 3 versions: on waking, on a rest day or before your warm-up`), R.couleur, () => lancerMob(cle)); }
    $("choicesE").insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Personnaliser", "Customise")}</h2>`);
    bouton($("choicesE"), L("Version libre", "Free version"), L(`${R.exercices.length} exercices à modifier : ajoute, retire, règle la durée et enregistre-la`, `${R.exercices.length} exercises to edit: add, remove, set the length and save it`), R.couleur, () => ouvrirRoutine(cle));
  });
}
// liste des sports regroupée par famille, guide en tête
[...$("choices").children].forEach(b => { if (ECHS[b.dataset.cle]) b.onclick = () => vueEch(b.dataset.cle); });
const parCat = {}; [...$("choicesC").children].forEach(b => parCat[b.dataset.k] = b);
const GROUPES_ECH = [["Sports collectifs", "Team sports", "foot basket handball volley"], ["Raquettes", "Racket sports", "tennis padel"], ["Endurance", "Endurance", "course trail athle cyclisme natation"],
  ["Combat et grimpe", "Combat and climbing", "boxe escalade"], ["Glisse", "Board sports", "ski surf"], ["Corps et esprit", "Mind and body", "yoga pilates equitation"], ["Avant la musculation", "Before strength training", "renfo"]];
/* Les sports pratiqués le plus souvent ces 90 derniers jours (toutes séances de l'historique confondues) passent en tête des listes, sous « Tes sports » */
function sportsFrequents(dispo, max = 4) {   // d'abord les sports pratiqués ou qui te tentent (questionnaire d'accueil), puis les plus pratiqués dans l'appli
  const depuis = jourCle(new Date(Date.now() - 90 * 864e5)), n = {};
  lireHist().forEach(x => { if (x.j >= depuis && dispo.includes(x.c)) n[x.c] = (n[x.c] || 0) + 1; });
  return [...new Set([...dispo.filter(k => scorePref(k) >= 6).sort(triPref), ...Object.keys(n).sort((a, b) => n[b] - n[a])])].slice(0, max + 2);
}
/* Préférences du questionnaire d'accueil : environnements et style de chaque sport. Score : pratiqué 10, me tente 6, environnement 2 chacun, style 2 */
const SP_PREF = { equitation: "ext salle|seul", athle: "ext salle|seul", foot: "ext salle|equipe", basket: "salle ext|equipe", handball: "salle|equipe", volley: "salle ext|equipe", tennis: "ext salle|duel", padel: "ext salle|duel", course: "ext|seul", trail: "ext montagne|seul",
  cyclisme: "ext maison|seul", natation: "eau|seul", boxe: "salle maison|combat", escalade: "salle montagne|seul", ski: "montagne|seul", surf: "eau|seul", yoga: "maison salle|seul", pilates: "maison salle|seul", renfo: "maison salle|seul" };
const scorePref = k => { const p = lireProfil(), [env, st] = (SP_PREF[k] || "|").split("|");
  return ((p.sportsPratiques || []).includes(k) ? 10 : 0) + ((p.sportsEnvie || []).includes(k) ? 6 : 0) + (p.envs || []).filter(e => env.split(" ").includes(e)).length * 2 + ((p.styles || []).includes(st) ? 2 : 0); };
const triPref = (a, b) => scorePref(b) - scorePref(a);
const groupesPref = G => [...G].sort((a, b) => Math.max(...b[2].split(" ").map(scorePref)) - Math.max(...a[2].split(" ").map(scorePref)));   // familles les plus proches de tes réponses en premier
const tesSports = (C, l, ajouter) => { if (!l.length) return; C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Tes sports", "Your sports")}</h2>`); l.forEach(ajouter); };
function listeSports() {   // guide en tête, sports regroupés par famille (reconstruit à chaque ouverture pour suivre la langue)
  const C = $("choicesC"); C.innerHTML = "";
  bouton(C, L("Mobilité", "Mobility"), L("Réveille tout ton corps, quel que soit ton sport : 5, 10 ou 15 min, 3 versions", "Wake up your whole body, whatever your sport: 5, 10 or 15 min, 3 versions"), "#10B981", () => vueMob("corps"));
  C.insertAdjacentHTML("beforeend", ficheEch());
  const F = sportsFrequents(GROUPES_ECH.flatMap(g => g[2].split(" "))); tesSports(C, F, k => parCat[k] && C.appendChild(parCat[k]));
  groupesPref(GROUPES_ECH).forEach(([fr, en, l]) => { const r = l.split(" ").filter(k => !F.includes(k)).sort(triPref); if (!r.length) return; C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L(fr, en)}</h2>`); r.forEach(k => parCat[k] && C.appendChild(parCat[k])); });
  Object.values(parCat).forEach(b => !b.isConnected && C.appendChild(b));
}

/* ============ RENFO PAR SPORT ============
   Les synthèses d'essais montrent que le renforcement musculaire réduit nettement les blessures sportives.
   Séance en 4 blocs : échauffement (tiré de ECHS) → circuit principal (tours/effort/repos selon le niveau) → prévention ciblée → retour au calme (tiré de RECUPS).
   RENFOS[groupe] = [qualités FR, EN, pourquoi FR, EN, exercices de prévention, séance de retour au calme] */
const RENFOS = {
  athle: ["Appuis, ischios et gainage", "Foot placement, hamstrings and core", "La force part du sol ; privilégie la technique et la progressivité.", "Power starts at the ground; prioritise technique and gradual progression.", ["pont", "equilibre", "rotEpaule"], "course"],
  course: ["Jambes, mollets (genoux tendus et fléchis), équilibre et tronc", "Legs, straight- and bent-knee calves, balance and trunk", "Le renforcement peut améliorer l’économie de course. Apprends les gestes sans charge, puis augmente progressivement si tu gardes 2 à 3 répétitions en réserve. Le dosage dépend de ton niveau et de ta récupération ; aucune réduction chiffrée des blessures n’est garantie par cette routine.", "Strength work can improve running economy. Learn movements without load, then progress if you keep 2 to 3 reps in reserve. Dosing depends on level and recovery; this routine guarantees no numeric injury reduction.", ["rnMolletsFlechis", "rnEquilibre", "hydrant"], "course"],
  foot: ["Ischios, adducteurs, mollets, équilibre et gainage", "Hamstrings, adductors, calves, balance and core", "Renforce progressivement, sans douleur, en comptant le travail déjà fait au club. Nordique avec partenaire, Copenhague avec chaise solide ; sans matériel, pont et adduction au sol. Progression de la séance Force, jamais de nordique près du match. Pour l’équilibre : yeux ouverts et appui à portée de main. Ne cumule pas ce circuit avec la séance Force le même jour.", "Build strength gradually, pain-free, accounting for club work. Partner Nordic, Copenhagen with sturdy chair; without equipment, bridge and floor adduction. Follow Strength progression, no Nordic close to match. For balance: eyes open and support within reach. Do not combine this circuit with the Strength session on the same day.", ["nordique", "copenhague", "ftIschios", "ftAdducteurs", "equilibre"], "collectif"],
  basket: ["Force, équilibre et contrôle des réceptions", "Strength, balance and landing control", "Renforce progressivement et sans douleur, en comptant la charge du club. Garde les yeux ouverts pour l’équilibre. Ne cumule pas ce circuit avec la séance Force.", "Build gradually and pain-free, accounting for club load. Keep eyes open for balance. Do not combine this circuit with the Strength session.", ["bkEquilibre", "ftIschios", "ftAdducteurs", "mollet1"], "collectif"],
  handball: ["Épaule du tireur, équilibre et réceptions", "Throwing shoulder, balance and landings", "Renforce progressivement et sans douleur, en comptant la charge du club. Garde les yeux ouverts pour l’équilibre. Ne cumule pas ce circuit avec la séance Force.", "Build gradually and pain-free, accounting for club load. Keep eyes open for balance. Do not combine this circuit with the Strength session.", ["hbEquilibre", "rotEpaule", "scap", "ftAdducteurs", "mollet1"], "collectif"],
  volley: ["Épaule de l’attaquant, genoux et réceptions", "Hitter’s shoulder, knees and landings", "Renforce progressivement et sans douleur, en comptant la charge du club. Garde les yeux ouverts pour l’équilibre. Ne cumule pas ce circuit avec la séance Force.", "Build gradually and pain-free, accounting for club load. Keep eyes open for balance. Do not combine this circuit with the Strength session.", ["vbEquilibre", "rotEpaule", "scap", "chaise", "mollet1"], "collectif"],
  tennis: ["Jambes, rotation du tronc, coiffe des rotateurs, avant-bras", "Legs, trunk rotation, rotator cuff, forearms", "Les extensions de poignet lentes (excentriques) renforcent l’avant-bras, très sollicité à chaque frappe, et le travail de la coiffe prépare l’épaule au service. Ajoute équilibre, mollets et gainage sans douleur ; commence léger et augmente progressivement.", "Slow (eccentric) wrist extensions strengthen the forearm, which works hard on every shot, and cuff work prepares the shoulder for serving. Add balance, calves and core work pain-free; start light and build gradually.", ["rqCoiffe", "rqPoignet", "mollet1", "equilibre", "bird"], "collectif"],
  padel: ["Jambes, gainage, rotation, épaules et avant-bras", "Legs, core, rotation, shoulders and forearms", "Coude, épaule, mollet et cheville sont les zones les plus touchées au padel : on les renforce progressivement, sans douleur, avec équilibre et gainage pour le dos.", "Elbow, shoulder, calf and ankle are the most commonly injured areas in padel: build strength progressively and pain-free, with balance and core work for the back.", ["rqCoiffe", "rqPoignet", "mollet1", "equilibre", "bird"], "collectif"],
  boxe: ["Puissance des jambes et du tronc, épaules endurantes, gainage", "Leg and trunk power, enduring shoulders, core", "La force d’un coup vient surtout des jambes et de la rotation du tronc : des jambes puissantes et un gainage solide rendent les coups plus forts, des épaules endurantes tiennent la garde.", "Punching power comes mostly from the legs and trunk rotation: powerful legs and a solid core make punches stronger, while enduring shoulders hold the guard.", ["rotEpaule", "scap", "nuqueIso"], "haut"],
  escalade: ["Tirage, épaules, gainage, avant-bras", "Pulling strength, shoulders, core, forearms", "Des omoplates actives et une coiffe forte protègent l’épaule, très sollicitée bras en l’air. Le gainage garde les pieds sur les prises dans les dévers.", "Active shoulder blades and a strong rotator cuff protect the shoulder, which works hard overhead. Core strength keeps your feet on the holds on overhangs.", ["scap", "rotEpaule", "poignetExc"], "haut"],
  cyclisme: ["Cuisses, fessiers, gainage, dos", "Thighs, glutes, core, back", "La musculation améliore l’économie et la performance des cyclistes entraînés, et le gainage protège le dos dans la position penchée.", "Strength training improves economy and performance in trained cyclists, and core work protects the back in the bent-over position.", ["bird", "hydrant", "planchelat"], "course"],
  natation: ["Dorsaux, coiffe des rotateurs, gainage, battements", "Lats, rotator cuff, core, kicking", "L’« épaule du nageur » est la plainte n°1 : renforcer la coiffe et les muscles des omoplates est la base de la prévention. Le gainage garde le corps aligné dans l’eau.", "“Swimmer’s shoulder” is the number one complaint: strengthening the rotator cuff and shoulder-blade muscles is the basis of prevention. Core work keeps your body aligned in the water.", ["rotEpaule", "scap", "bird"], "haut"],
  ski: ["Quadriceps, fessiers, ischios, équilibre", "Quads, glutes, hamstrings, balance", "Le ligament croisé antérieur est la blessure grave la plus fréquente au ski. Des ischios forts et un bon équilibre aident à protéger le genou, des cuisses endurantes retardent la fatigue.", "The anterior cruciate ligament is the most common serious skiing injury. Strong hamstrings and good balance help protect the knee, and enduring thighs delay fatigue.", ["equilibre", "copenhague", "extender"], "jambes"],
  surf: ["Épaules et dos pour la rame, pop-up explosif, gainage, jambes", "Shoulders and back for paddling, explosive pop-up, core, legs", "La rame représente la plus grande partie du temps passé à l’eau : des épaules et un dos endurants et protégés, puis un pop-up explosif, font la différence.", "Paddling takes up most of your time in the water: enduring, well-protected shoulders and back, then an explosive pop-up, make the difference.", ["rotEpaule", "scap", "bird"], "complet"],
  pilates: ["Centre du corps, posture, stabilité", "Core, posture, stability", "Un centre fort et stable (transverse, multifides, plancher pelvien) améliore la posture et la qualité de chaque mouvement.", "A strong, stable core (transverse abdominis, multifidus, pelvic floor) improves posture and the quality of every movement.", ["equilibre", "bird", "scap"], "repos"],
  haut: ["Pectoraux, dos, épaules, bras, abdos", "Chest, back, shoulders, arms, abs", "Équilibrer la poussée et le tirage, et renforcer la coiffe des rotateurs, protège l’épaule et améliore la posture.", "Balancing pushing and pulling, and strengthening the rotator cuff, protects the shoulder and improves posture.", ["rotEpaule", "bird", "nuqueIso"], "haut"],
  bas: ["Cuisses, fessiers, ischios, mollets", "Thighs, glutes, hamstrings, calves", "Des jambes fortes améliorent l’équilibre et protègent genoux et dos au quotidien comme dans le sport.", "Strong legs improve balance and protect your knees and back in daily life as well as in sport.", ["equilibre", "copenhague", "alfredson"], "jambes"],
  complet: ["Tout le corps", "Whole body", "Une séance complète développe force et endurance de la tête aux pieds, avec un temps de prévention pour les épaules et l’équilibre.", "A full-body session builds strength and endurance from head to toe, with a prevention block for the shoulders and balance.", ["equilibre", "rotEpaule", "bird"], "complet"]
};
// [id, nom FR, EN, tours, effort (s), repos (s), récup entre tours (s), RPE, nb d'exercices, texte FR, EN]
const NIV_RENFO = [["debutant", "Débutant", "Beginner", 2, 30, 30, 60, "5–6", 6, "On apprend les bons gestes : variantes simples, 3 répétitions en réserve à chaque série.", "Learn good technique: simple variations, 3 reps in reserve on every set."],
  ["inter", "Intermédiaire", "Intermediate", 3, 40, 20, 60, "6–7", 8, "Les mouvements complets, à rythme régulier, 2 répétitions en réserve.", "Full movements at a steady pace, 2 reps in reserve."],
  ["avance", "Avancé", "Advanced", 4, 45, 15, 90, "7–8", 8, "Descente freinée de 3 secondes et variantes plus dures, 1 seule répétition en réserve.", "3-second lowering and harder variations, only 1 rep in reserve."],
  ["expert", "Expert", "Expert", 4, 50, 15, 90, "9", 8, "Les variantes les plus dures, presque jusqu’à l’échec. Pour toi si tu t’entraînes depuis au moins un an, trois fois par semaine.", "The hardest variations, almost to failure. For you if you have trained three times a week for at least a year."]];
const exHtml = l => l.map(([x, a]) => `<li class="bloc-ex">${vignette(x)}<div><b>${EXERCICES[x].nom}</b><small>${EXERCICES[x].muscles}</small></div><span class="duree">${a}</span></li>`).join("");
const blocHtml = ([n, l, d]) => `<li class="bloc-titre"><div><b>${n}</b><small>${d}</small></div></li>` + exHtml(l);
// séance à blocs (prévention des clubs, Quick start) : blocs = [[nom, description, [[id, secondes], …], repos entre exercices], …]
function seanceBlocs({ blocs, couleur, titre, intro, rpe = "3–6", cat = "", ...plus }) {
  const plan = [], aff = [];
  blocs.forEach(([n, desc, l, r]) => { l = l.filter(([x]) => EXERCICES[x]); if (!l.length) return;
    l.forEach(([x, d, q], k) => plan.push({ id: x, d, r, bn: n, lab: `${n} · ${q || k + 1 + "/" + l.length}` })); aff.push([n, l.map(([x, d, q]) => [x, (q ? q + " · " : "") + (unilat(x) || DEUX_PASSAGES.includes(x) && q ? `2 × ${DEUX_PASSAGES.includes(x) ? d : Math.round(d / 2)} s` : d + " s")]), desc]); });   // q : repère affiché à la place du numéro (mobilité)
  if (plan.length) plan[plan.length - 1].r = 0;
  return { type: "seance", fixe: true, couleur, plan, exercices: plan.map(q => q.id), total: Math.round(plan.reduce((t, q) => t + q.d + q.r, 0) / 60), rpe, titre, titreFr: titre, detail: "", cat,
    listeHtml: `<li class="etude prog-carte-jour" style="--accent:${couleur}"><div><small>${intro}</small></div></li>` + aff.map(blocHtml).join(""), ...plus };
}
/* Format d'une séance de renfo, au choix (clé « renfoFmt ») : « muscle » = toutes les séries d'un exercice, 60 à 90 s de repos, puis le suivant ;
   « circuit » = les exercices s'enchaînent, repos en fin de tour. */
const FMT_RENFO = [["muscle", "Muscle par muscle", "Muscle by muscle"], ["circuit", "Circuit", "Circuit"]], lireFmt = () => lire("renfoFmt") === "circuit" ? "circuit" : "muscle";
const fmtHtml = () => `<div class="stepper niv-choix fmt-choix" role="group" aria-label="${L("Format de la séance", "Workout format")}">${FMT_RENFO.map(([k, f, e]) => `<button class="toggle" data-fmt="${k}" aria-pressed="${lireFmt() === k}">${L(f, e)}</button>`).join("")}</div><p class="niv-txt">${lireFmt() === "circuit" ? L("Les exercices s’enchaînent : plus court et plus de souffle.", "Exercises run back to back: shorter and more cardio.") : L("Toutes les séries d’un exercice, avec 60 à 90 s de repos : le muscle travaille à fond.", "All sets of one exercise, with 60 to 90 s rest: the muscle works fully.")}</p>`;
const brancherFmt = (Z, fn) => Z.querySelectorAll("[data-fmt]").forEach(b => b.onclick = () => { stocker("renfoFmt", b.dataset.fmt); fn(); });
function seanceRenfo(grp, mat, niv, choix) {
  // corps entier, haut ou bas : le moteur muscle par muscle (js/muscles.js)
  if (["haut", "bas", "complet"].includes(grp)) { const s = seanceMuscles({ m: MU_ZONES.find(z => z[0] === grp)[3].split(" "), min: { debutant: 20, inter: 35, avance: 45, expert: 50 }[niv] || 35, mat: mat ? monMatos().length ? "mien" : "salle" : "sans", niv, fmt: lireFmt() }); return s; }
  // FOOT : même progression et mêmes repos que Force, avec repli sans matériel.
  if (grp === "foot" && typeof SP !== "undefined" && SP.foot) {
    const P = spPref("foot"), n = { debutant: "debutant", inter: "club", avance: "compet", expert: "compet" }[niv] || "club";
    // version A fixe ici : les boutons de version ouvriraient la séance de foot hors du contexte Renfo
    const { relancer, nv, ...s } = spSeance("foot", "force", { mat: mat ? P.mat : [], niv: n, v: 0 }); return s;
  }
  const cle = SEANCE(grp) + (mat ? "Mat" : ""), R = ROUTINES[cle], F = RENFOS[grp], E = ECHS[grp], ok = l => l.filter(e => EXERCICES[e]);
  const doux = veilleDure(), nvS = doux && niv === "expert" ? "avance" : niv, [, nFr, nEn, tours, eff, rep00, rt0, rpe, nb0] = NIV_RENFO.find(n => n[0] === nvS), plan = [], blocs = [];
  // muscle par muscle : 5 exercices, séries groupées et vrai repos ; circuit : les exercices s'enchaînent
  const series = lireFmt() === "muscle", N = { ...MU_NIV[nvS], w: eff, ...(doux && { rir: 2 }) }, rep0 = series ? { debutant: 45, inter: 60, avance: 75, expert: 75 }[nvS] : rep00, nb = series ? 5 : nb0;
  const reposId = "renfo:" + cle + ":" + niv + (series ? ":s" : ""), rep = choix ?? reposLu(reposId, rep0), rt = r5(rt0 * (rep0 ? rep / rep0 : 1));
  const bloc = (n, l, t, r, rT, desc, aff) => {
    for (let i = 1; i <= t; i++) l.forEach(([x, dd], k) => plan.push({ id: x, d: dd, r: k < l.length - 1 ? r : i < t ? rT : 15, bn: n, t: i, tt: t, ft: k === l.length - 1 && i < t,
      lab: n + (t > 1 ? L(" · tour {t}/{n}", " · round {t}/{n}").replace("{t}", i).replace("{n}", t) : "") + ` · ${k + 1}/${l.length}` }));
    if (grp === "course" && nvS !== "expert" && n === nP) plan.filter(q => q.bn === n).forEach(q => q.presc = RPE_SP(rpe, L("4 à 6 répétitions lentes, puis repos ; change de côté à mi-temps si nécessaire. Garde 2 à 3 répétitions en réserve.", "4 to 6 slow reps, then rest; switch sides halfway when needed. Keep 2 to 3 reps in reserve.")));
    blocs.push([n, l.map(([x, dd]) => [x, aff ? aff(x, dd) : dd + " s"]), desc]); };
  const nP = series ? L("Bloc principal", "Main block") : L("Circuit principal", "Main circuit"), cote = x => unilat(x) ? 60 : 40, aff2 = (x, d) => unilat(x) ? "2 × 30 s" : d + " s";
  const ech = ok([E[0][0], E[1][0], E[1][1], E[2][0]]), main = ok(grp === "course" ? (mat && niv !== "debutant" ? ["goblet", "rnFenteSol", "bxKbSouleve", "pont", "mollet1", "bird", "planchelat", "deadbug"] : ["squat", "rnFenteSol", "rdl", "pont", "calfraise", "bird", "planchelat", "deadbug"]) : R.exercices).slice(0, nb), prev = ok(F[4]), rac = trierFlux(ok(RECUPS.find(r => r[0] === F[5])[7]).filter(x => !ETIR_MAT.chaise[1].includes(x)).slice(0, 3), "calme");
  bloc(L("Échauffement", "Warm-up"), ech.map(x => [x, 30]), 1, 5, 0, L("4 exercices pour monter en température et préparer les articulations.", "4 exercises to warm up and prepare your joints."));
  // descente freinée (avancé) puis répétitions et demie (expert) sur les gestes de force ; sauts et gestes vifs : vite et propre
  const dur = x => { const f = MU_SENS[x] && !INTENSE_AJ.test(x) ? ["n", "n", "l", "d"][MU_ORD(nvS)] : null, m = muDe(x); const cote = !!(changements(x) || {}).double && !DEUX_PASSAGES.includes(x), Nx = cote && !series ? { ...N, w: Math.round(eff / 2) } : N;   // circuit : le temps se partage entre les deux côtés ; séries : chaque côté a le sien
    return f ? muSerie(x, f, Nx, m) : { id: x, d: eff, g: { m, f: posture(x) ? "t" : f || "", ...(!INTENSE_AJ.test(x) && { rir: N.rir }) }, presc: INTENSE_AJ.test(x) ? L("Vite et haut, réceptions douces : arrête-toi dès que tu ralentis", "Fast and high, soft landings: stop as soon as you slow down") : posture(x) ? L(`Tiens ${eff} s sans relâcher`, `Hold ${eff} s without letting go`) : L(`${eff} s sans t’arrêter · geste propre, même rythme`, `${eff} s non-stop · clean form, same pace`) }; };
  if (series) { const l = main.map(dur); l.forEach((x, k) => { for (let s = 1; s <= tours; s++) plan.push({ id: x.id, d: x.d, r: s < tours ? (x.uni || x.deux ? Math.min(rep, 45) : rep) : k < l.length - 1 ? rep + 15 : 30, bn: nP, serie: s, series: tours, lab: `${EXERCICES[x.id].nom} · ${L("série", "set")} ${s}/${tours}`, presc: x.presc, g: x.g }); });
    blocs.push([nP, l.map(x => [x.id, tours + " × " + (x.uni || x.deux ? "2 × " : "") + eff + " s"]), L(`${tours} séries par exercice · ${rep} s de repos entre les séries`, `${tours} sets per exercise · ${rep} s rest between sets`)]);
    if (grp === "course" && nvS !== "expert") plan.filter(q => q.bn === nP).forEach(q => q.presc = RPE_SP(rpe, L("4 à 6 répétitions lentes, puis repos ; change de côté à mi-temps si nécessaire. Garde 2 à 3 répétitions en réserve.", "4 to 6 slow reps, then rest; switch sides halfway when needed. Keep 2 to 3 reps in reserve."))); }
  else bloc(nP, main.map(x => [x, eff]), tours, rep, rt, L(`${tours} tours · ${eff} s d’effort / ${rep} s de repos · ${rt} s de récupération entre les tours`, `${tours} rounds · ${eff} s work / ${rep} s rest · ${rt} s recovery between rounds`), (x, d) => tours + " × " + d + " s");
  if (!series) plan.filter(q => q.bn === nP).forEach(q => { const x = dur(q.id); q.g = x.g; if (!q.presc && x.presc) q.presc = x.presc; });
  bloc(L("Prévention des blessures", "Injury prevention"), prev.map(x => [x, cote(x)]), 1, 15, 0, L("Exercices ciblés sur les zones les plus exposées dans ton sport, à faire sans douleur.", "Targeted exercises for the areas most at risk in your sport, done without pain."), aff2);
  bloc(L("Retour au calme", "Cool-down"), rac.map(x => [x, cote(x)]), 1, 5, 0, L("Étirements doux, tension légère, respiration lente.", "Gentle stretches, mild tension, slow breathing."), aff2);
  plan[plan.length - 1].r = 0;
  const total = Math.round(plan.reduce((s, q) => s + q.d + q.r, 0) / 60), [, tFr, tEn] = NIV_RENFO.find(n => n[0] === niv), titre = (R.titre.split(" · ")[0]) + " · " + L(tFr, tEn) + (mat ? " · " + L("matériel", "equipment") : "");
  const html = `<li class="etude prog-carte-jour" style="--accent:${R.couleur}"><div><small><b>${L(F[0], F[1])}</b></small><small>💡 ${L("Effort visé", "Target effort")} ${rpe}/10 : ${MU_RIR(N.rir)}.</small>${doux ? `<small>${icoT("repere", "#FB7185")}${L("Match ou club dur aujourd’hui ou demain : garde de la marge.", "Match or hard club session today or tomorrow: hold back.")}</small>` : ""}</div></li>` + blocs.map(blocHtml).join("");
  return { type: "seance", cat: R.grp, renfoS: 1, niv, fixe: true, couleur: R.couleur, plan, exercices: plan.map(q => q.id), listeHtml: html, rpe, total, titre, titreFr: titre, detail: R.detail,
    repos: rep, reposProp: rep0, reposId, reglerRepos: v => seanceRenfo(grp, mat, niv, v) };
}
function ficheRenfo() {
  return `<details class="prog-info" style="--c:#7B5EA7"><summary>${L("Se renforcer pour son sport : le guide", "Strength for your sport: the guide")}</summary>
    <h3>${L("Pourquoi se renforcer ?", "Why strength train?")}</h3><p>${L("Des muscles plus forts protègent les articulations et les tendons, rendent les gestes plus puissants et retardent la fatigue. C’est l’outil de prévention des blessures le plus efficace connu à ce jour.", "Stronger muscles protect joints and tendons, make movements more powerful and delay fatigue. It is the most effective injury-prevention tool known today.")}</p>
    <h3>${L("Une séance en 4 blocs", "A 4-block session")}</h3><ul class="prog-obj">
      <li><b>${L("Échauffement", "Warm-up")}</b> — ${L("2 minutes pour préparer le corps.", "2 minutes to get your body ready.")}</li>
      <li><b>${L("Circuit principal", "Main circuit")}</b> — ${L("les exercices clés de ton sport, en plusieurs tours.", "the key exercises for your sport, over several rounds.")}</li>
      <li><b>${L("Prévention", "Prevention")}</b> — ${L("les zones les plus souvent blessées dans ton sport.", "the areas most often injured in your sport.")}</li>
      <li><b>${L("Retour au calme", "Cool-down")}</b> — ${L("étirements doux et respiration.", "gentle stretches and breathing.")}</li></ul>
    <h3>${L("Choisis ton niveau", "Choose your level")}</h3><ul class="prog-obj">${NIV_RENFO.map(n => `<li><b>${L(n[1], n[2])}</b> — ${L(n[9], n[10])}</li>`).join("")}</ul>
    <h3>${L("Les règles d’or", "Golden rules")}</h3><ul class="prog-obj">
      <li>${L("2 à 3 séances par semaine, avec 48 h entre deux séances des mêmes muscles.", "2 to 3 sessions a week, with 48 hours between sessions for the same muscles.")}</li>
      <li>${L("Jamais la veille d’un match ou d’une compétition.", "Never the day before a match or competition.")}</li>
      <li>${L("La technique d’abord : un geste propre vaut mieux qu’une répétition de plus.", "Technique first: a clean movement beats one more rep.")}</li>
      <li>${L("Progresse petit à petit : un tour de plus, moins de repos ou une variante plus difficile toutes les 2 à 3 semaines.", "Progress gradually: one more round, less rest or a harder variation every 2 to 3 weeks.")}</li>
      <li>${L("Une douleur articulaire ou tendineuse qui augmente = on arrête l’exercice.", "Joint or tendon pain that gets worse = stop the exercise.")}</li></ul>
    <h3>${L("Ce que dit la science", "What the science says")}</h3><p>${L("Les études qui comparent les méthodes montrent que le renforcement musculaire fait nettement mieux que les étirements pour réduire le risque de blessure, surtout quand il est pratiqué régulièrement toute la saison. Cette courte routine s’en inspire, sans pouvoir garantir le même effet.", "Studies comparing methods show that strength training does much better than stretching at lowering injury risk, especially when done regularly all season. This short routine draws on them but cannot guarantee the same effect.")}</p></details>`;
}
const GROUPES_RENFO = [["Sports collectifs", "Team sports", "foot basket handball volley"], ["Raquettes", "Racket sports", "tennis padel"], ["Endurance", "Endurance", "course trail athle cyclisme natation"],
  ["Combat et grimpe", "Combat and climbing", "boxe escalade"], ["Glisse", "Board sports", "ski surf"], ["Corps et esprit", "Mind and body", "pilates equitation"]];
function listeRenfo() {
  const C = $("choicesCS"); C.innerHTML = ficheRenfo();
  const F = sportsFrequents(GROUPES_RENFO.flatMap(g => g[2].split(" "))), ajout = k => bouton(C, CATS[k].titre, SP[k] ? L(...SP[k].resume) : L(RENFOS[k][0], RENFOS[k][1]), CATS[k].couleur, () => vueMode(k)); tesSports(C, F, ajout);
  groupesPref(GROUPES_RENFO).forEach(([fr, en, l]) => { const r = l.split(" ").filter(k => !F.includes(k)).sort(triPref); if (!r.length) return; C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L(fr, en)}</h2>`); r.forEach(ajout); });
  C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Sans sport précis", "No specific sport")}</h2>`);
  bouton(C, "Muscler mon corps", "Choisis tes muscles : des séries précises, du débutant à l’expert", CATS.renfo.couleur, () => ouvrirMuscles({}, vueSCats));
}
const lireNiv = () => { try { return localStorage.getItem("niveauRenfo") || "inter"; } catch (e) { return "inter"; } };
function renduRenfo(grp) {
  const R = ROUTINES[SEANCE(grp)], F = RENFOS[grp], niv = lireNiv(), C = $("choicesM");
  C.innerHTML = `<div class="etude ech-fiche" style="--accent:${R.couleur}"><b>${L("Les qualités à développer", "Qualities to build")} : ${L(F[0], F[1])}</b><p>${L(F[2], F[3])}</p></div>
    <h2 class="sec">${L("Ton niveau", "Your level")}</h2><div class="stepper niv-choix">${NIV_RENFO.map(n => `<button class="toggle" data-n="${n[0]}" aria-pressed="${n[0] === niv}">${L(n[1], n[2])}</button>`).join("")}</div>
    <p class="niv-txt">${L(...NIV_RENFO.find(n => n[0] === niv).slice(9))}</p><h2 class="sec">${L("Ton renfo", "Your strength session")}</h2>`;
  C.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { stocker("niveauRenfo", b.dataset.n); renduRenfo(grp); });
  C.insertAdjacentHTML("beforeend", fmtHtml()); brancherFmt(C, () => renduRenfo(grp));
  [[0, "Poids du corps", "Bodyweight", "Sans matériel, partout", "No equipment, anywhere"], [1, "Avec matériel", "With equipment", "Kettlebell, haltères, barre Z, banc, poulie, élastique…", "Kettlebell, dumbbells, EZ bar, bench, cable, band…"]].forEach(([m, fr, en, dFr, dEn]) => { const s = seanceRenfo(grp, m, niv);
    bouton(C, `${L(fr, en)} · ${s.total} min`, `${L(dFr, dEn)} · ${L("4 blocs", "4 blocks")}`, R.couleur, () => { ROUTINES.renfo = seanceRenfo(grp, m, lireNiv()); CONSEILLES.renfo = ROUTINES.renfo.exercices; ouvrirRoutine("renfo"); }); });
  C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Ton cardio", "Your cardio")}</h2>`);
  bouton(C, grp === "boxe" ? L("Cardio boxe", "Boxing cardio") : L("Cardio par intervalles", "Interval cardio"), L("Sprints, intervalles, pyramide" + (grp === "boxe" ? ", rounds de combat" : "") + " : dehors, sur tapis, à vélo, à la corde…", "Sprints, intervals, pyramid" + (grp === "boxe" ? ", fight rounds" : "") + ": outdoors, treadmill, bike, rope…"), "#DC2626", () => ouvrirCardio(grp));
  const SP = SPORT_PLUS[grp] || [[], ""], PG = PROGRAMMES.find(p => p[0] === SP[1]);   // outils propres au sport et programme de 4 semaines (js/sports.js)
  SP[0].forEach(([f, e, df, de, c, fn]) => bouton(C, L(f, e), L(df, de), c, () => fn(() => vueMode(grp))));
  if (PG) bouton(C, L("Programme : ", "Programme: ") + L(PG[1], PG[2]), L("4 semaines guidées, jour par jour", "4 guided weeks, day by day"), PG[5], () => ouvrirProg(PG[0]));
  C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Personnaliser", "Customise")}</h2>`);
  [["", "Poids du corps"], ["Mat", "Avec matériel"]].forEach(([s, t]) => { const k = SEANCE(grp) + s;
    bouton(C, `${L("Version libre", "Free version")} · ${T(t).toLowerCase()}`, L(`${ROUTINES[k].exercices.length} exercices à modifier, durées et repos réglables, à enregistrer`, `${ROUTINES[k].exercices.length} exercises to edit, adjustable work and rest, to save`), R.couleur, () => ouvrirRoutine(k)); });
  if (CATS[grp]) C.insertAdjacentHTML("beforeend", `<div class="etude ech-fiche" style="--accent:#94A3B8"><b>${L("Bientôt pour ce sport", "Coming soon for this sport")}</b><p>${L("Parcours sur plusieurs semaines jusqu’à ton objectif, technique, puissance, récupération, tests et fiches savoir, sur le modèle de la boxe.", "A multi-week plan up to your goal, technique, power, recovery, tests and knowledge cards, following the boxing model.")}</p></div>`);
}

/* ============ TABATA ============
   Format : 8 × (20 s à très haute intensité / 10 s de repos) = 4 min.
   TABATAS = [id, nom FR, EN, couleur, niveau FR, EN, blocs (2 exercices alternés par bloc), récup entre blocs (s), texte FR, EN] */
const TABATAS = [
  ["decouverte", "Tabata découverte", "Tabata starter", "#F59E0B", "Débutant", "Beginner", [["jumpingJack", "squat"], ["kneeup", "pompesMur"]], 90, "Des exercices simples pour apprendre le format : chacun va à son rythme.", "Simple exercises to learn the format: go at your own pace."],
  ["original", "Tabata original", "Original Tabata", "#DC2626", "Avancé", "Advanced", [["burpees", "burpees"]], 60, "Le format d’origine : un seul exercice, 4 minutes à fond.", "The original format: one exercise, 4 minutes all out."],
  ["cardio", "Tabata cardio", "Cardio Tabata", "#EA580C", "Intermédiaire", "Intermediate", [["jumpingJack", "kneeup"], ["climbers", "skater"], ["squatsaute", "heelkick"], ["burpees", "footwork"]], 60, "4 blocs pour faire grimper le cœur et brûler un maximum.", "4 blocks to send your heart rate up and burn as much as possible."],
  ["jambes", "Tabata jambes", "Leg Tabata", "#0D9488", "Intermédiaire", "Intermediate", [["squat", "fentesalt"], ["squatsaute", "skater"], ["pontuni", "chaise"]], 60, "Cuisses et fessiers en feu, avec un bloc plus doux pour finir.", "Thighs and glutes on fire, with a gentler block to finish."],
  ["haut", "Tabata haut du corps", "Upper-body Tabata", "#7C3AED", "Intermédiaire", "Intermediate", [["pompes", "planchetouch"], ["pike", "climbers"], ["pompesserrees", "ours"]], 60, "Pectoraux, épaules, triceps et gainage.", "Chest, shoulders, triceps and core."],
  ["abdos", "Tabata abdos", "Abs Tabata", "#2563EB", "Intermédiaire", "Intermediate", [["climbers", "russian"], ["crunchInverse", "hollow"], ["planchetouch", "climbers"]], 60, "Toute la sangle abdominale, en dynamique et en gainage.", "Your whole core, both dynamic and static."],
  ["complet", "Tabata full body", "Full-body Tabata", "#BE123C", "Avancé", "Advanced", [["burpees", "squatsaute"], ["pompes", "climbers"], ["fentesalt", "planchetouch"], ["skater", "russian"]], 60, "Le plus complet et le plus exigeant : tout le corps en 4 blocs.", "The most complete and demanding: the whole body in 4 blocks."]
];
function seanceTabata(id) {
  const [, tFr, tEn, c, nvFr, nvEn, B, rec] = TABATAS.find(t => t[0] === id), plan = [], blocs = [], n = B.length;
  // 8 minutes environ avant un effort à fond : cardio léger, mobilité, puis deux accélérations de 10 s sur le premier exercice
  const ech = [["footwork", 90], ["jumpingJack", 45], ["armcircles", 30], ["hip9090", 40], ["wgs", 40], ["squat", 40], ["pompesMur", 30], ["kneeup", 30], [B[0][0], 10], [B[0][0], 10]].filter(e => EXERCICES[e[0]]), nE = L("Échauffement", "Warm-up");
  ech.forEach(([x, d], k) => plan.push({ id: x, d, r: k >= ech.length - 2 ? 30 : 5, bn: nE, lab: `${nE} · ${k >= ech.length - 2 ? L("accélération", "acceleration") + " " + (k - ech.length + 3) + "/2" : k + 1 + "/" + (ech.length - 2)}` }));
  blocs.push([nE, ech.map(([x, d]) => [x, d + " s"]), L("Indispensable avant un effort aussi intense : monte progressivement, puis deux accélérations de 10 s.", "Essential before such an intense effort: build up gradually, then two 10-second accelerations.")]);
  B.forEach((p, b) => { const nB = L("Bloc", "Block") + " " + (b + 1) + "/" + n;
    for (let i = 0; i < 8; i++) plan.push({ id: p[i % 2], d: 20, r: i < 7 ? 10 : b < n - 1 ? rec : 20, bn: nB, lab: `${nB} · ${L("intervalle", "interval")} ${i + 1}/8` });
    blocs.push([nB, [...new Set(p)].map(x => [x, p[0] === p[1] ? "8 × 20 s" : "4 × 20 s"]), L(`8 intervalles de 20 s à fond / 10 s de repos, exercices en alternance${b < n - 1 ? ` · ${rec} s de récupération après le bloc` : ""}`, `8 intervals of 20 s all out / 10 s rest, alternating exercises${b < n - 1 ? ` · ${rec} s recovery after the block` : ""}`)]); });
  // marcher d'abord : s'allonger juste après un effort à fond peut donner un malaise
  const rac = ["rn_marche", "quadDebout", "murPecs", "relaxation"].filter(e => EXERCICES[e]), nR = L("Retour au calme", "Cool-down"), dR = x => x === "rn_marche" ? 150 : x === "relaxation" ? 60 : unilat(x) ? 60 : 40;
  rac.forEach((x, k) => plan.push({ id: x, d: dR(x), r: 5, bn: nR, lab: `${nR} · ${k + 1}/${rac.length}` })); plan[plan.length - 1].r = 0;
  blocs.push([nR, rac.map(x => [x, x === "rn_marche" ? "2 min 30" : x === "relaxation" ? "1 min" : unilat(x) ? "2 × 30 s" : "40 s"]), L("Marche d’abord pour laisser le cœur redescendre, puis étire doucement.", "Walk first to let your heart rate drop, then stretch gently.")]);
  const total = Math.round(plan.reduce((s, q) => s + q.d + q.r, 0) / 60);
  const html = `<li class="etude prog-carte-jour" style="--accent:${c}"><div><small><b>${L(nvFr, nvEn)} · ${n} ${L(n > 1 ? "blocs" : "bloc", n > 1 ? "blocks" : "block")} Tabata · ${n * 4} min ${L("d’effort intense", "of intense work")}</b></small><small>💡 ${L("« À fond » veut dire 9/10 : à la fin de chaque intervalle, tu ne pourrais pas tenir 5 secondes de plus.", "“All out” means 9/10: at the end of each interval you could not keep going for 5 more seconds.")}</small></div></li>` + blocs.map(blocHtml).join("");
  return { type: "seance", tbt: 1, fixe: true, couleur: c, plan, exercices: plan.map(q => q.id), listeHtml: html, rpe: "9", total, titre: L(tFr, tEn), titreFr: tFr, detail: "" };
}
function ficheTabata() {
  return `<details class="prog-info" style="--c:#D9480F"><summary>${L("Le Tabata : le guide", "Tabata: the guide")}</summary>
    <h3>${L("C’est quoi ?", "What is it?")}</h3><p>${L("Un bloc Tabata, c’est 8 fois 20 secondes d’effort à fond et 10 secondes de repos : 4 minutes qui font monter le cœur au maximum. On enchaîne un ou plusieurs blocs avec une minute de récupération entre deux blocs.", "One Tabata block is 8 rounds of 20 seconds all out and 10 seconds rest: 4 minutes that push your heart rate to the max. You do one or more blocks with a minute of recovery between them.")}</p>
    <h3>${L("D’où ça vient ?", "Where does it come from?")}</h3><p>${L("Le format vient d’une étude sur vélo en laboratoire, à une intensité bien au-delà de l’effort maximal habituel et 5 jours par semaine : l’endurance et la capacité à répéter des efforts intenses ont progressé. Avec des exercices au poids du corps, les progrès sont réels mais plus modestes : ne compte pas sur les chiffres de cette étude.", "The format comes from a laboratory cycling study, at an intensity far above the usual maximal effort and 5 days a week: endurance and the ability to repeat intense efforts improved. With bodyweight exercises the gains are real but smaller: don’t expect the study’s numbers.")}</p>
    <h3>${L("Les règles d’or", "Golden rules")}</h3><ul class="prog-obj">
      <li>${L("Toujours un échauffement avant : il est inclus dans chaque séance.", "Always warm up first: it is included in every session.")}</li>
      <li>${L("Intensité 9/10 sur chaque intervalle, mais jamais au détriment de la technique.", "9/10 intensity on every interval, but never at the expense of technique.")}</li>
      <li>${L("2 à 3 séances par semaine au maximum, jamais deux jours de suite.", "2 to 3 sessions a week at most, never two days in a row.")}</li>
      <li>${L("Débutant ? Commence par « Tabata découverte » et ralentis si besoin.", "Beginner? Start with “Tabata starter” and slow down if needed.")}</li>
      <li>${L("Problème cardiaque, tension ou reprise après une longue pause : demande d’abord l’avis d’un médecin.", "Heart problem, blood pressure or returning after a long break: check with a doctor first.")}</li></ul>
    <h3>${L("Pour progresser", "To progress")}</h3><p>${L("Compte tes répétitions sur chaque intervalle et essaie de garder le même nombre jusqu’au 8e : c’est le vrai signe de progrès. Ajoute ensuite un bloc.", "Count your reps in each interval and try to keep the same number up to the 8th: that is the real sign of progress. Then add a block.")}</p></details>`;
}
function vueTabata() {
  vue("choicesT", "tabata", "Tabata", L("20 s à fond, 10 s de repos, 8 fois. Choisis ta séance ou règle ton minuteur.", "20 s all out, 10 s rest, 8 times. Pick a session or set your own timer."), () => {
    const C = $("choicesT"); C.innerHTML = `<h2 class="sec">${L("Minuteur libre", "Free timer")}</h2>`;
    bouton(C, "Minuteur Tabata", "Effort, repos, répétitions et cycles réglables, sans exercice imposé", "#D9480F", () => ouvrirRoutine("tabata"));
    C.insertAdjacentHTML("beforeend", `<h2 class="sec">${L("Séances prêtes", "Ready-made sessions")}</h2>` + ficheTabata());
    TABATAS.forEach(([id, tFr, tEn, c, nvFr, nvEn, B, , dFr, dEn]) => { const s = seanceTabata(id);
      bouton(C, `${L(tFr, tEn)} · ${s.total} min`, `${L(nvFr, nvEn)} · ${B.length} ${L(B.length > 1 ? "blocs" : "bloc", B.length > 1 ? "blocks" : "block")} · ${L(dFr, dEn)}`, c, () => { ROUTINES.tbt = seanceTabata(id); CONSEILLES.tbt = ROUTINES.tbt.exercices; ouvrirRoutine("tbt"); }); });
  });
}

