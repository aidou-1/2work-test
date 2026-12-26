/* ============ MOBILITÉ : réveiller tout le corps, pour tout le monde ou pour un sport ============
   Séances de 5, 10 ou 15 min, en 3 versions (A, B, C) sans exercice commun d'une version à l'autre dans une même zone. Trois temps, du sol vers la position debout :
   au sol (le dos, les hanches…) → debout, des chevilles à la nuque → deux mouvements qui mettent le corps en route.
   Rien n'est tenu longtemps : la mobilité bouge, les étirements longs restent dans Étirements (js/etirements.js).
   L'échauffement d'un sport (js/catalogue.js) reste ce qu'on fait juste avant de jouer ; la mobilité se fait n'importe quand, sur un tapis. */
// zones, dans l'ordre debout (des pieds à la tête) : [au sol A, B, C], [debout A, B, C]
const MOB_Z = {
  chevilles: ["", "ankles echcourse calfraise"], genoux: ["", "echGenoux echcomplet atMarcheHaies"], ischios: ["extender cercleJambe dogpedal", "legfwd cascade inchworm"],
  adducteurs: ["bxClam papillon etGrenouille", "legside cossack sumo"], hanches: ["hip9090 hydrant scorpion", "echBassin atHaieVide lungetwist"], lombaires: ["wipers plBascule bxAigle", ""],
  colonne: ["catcow thread openbook", "twist echpilates echyoga"], thorax: ["bxMoulin cobra plSaw", "echDos dosMains grandissement"], epaules: ["bxGlisses muYTW tspin", "armcircles armcross rotEpaule"],
  poignets: ["", "echMains poignets echMains"], nuque: ["", "eqNuque nuqueLat eqNuque"] };
const MOB_FIN = [["bxSquatDev", "kneeup"], ["wgs", "heelkick"], ["squat", "jumpingJack"]], MOB_AXE = Object.keys(MOB_Z);
// [clé, nom FR, EN, ce que ça réveille FR, EN, zones par ordre de priorité] ; les sports prennent les zones que leur geste demande le plus
const MOB_CORPS = [["corps", "Tout le corps", "Full body", "Dos, hanches, épaules, chevilles, nuque", "Back, hips, shoulders, ankles, neck", "colonne hanches epaules chevilles nuque ischios lombaires thorax adducteurs genoux poignets"],
  ["mobHanches", "Hanches", "Hips", "Hanches, aine, arrière des cuisses", "Hips, groin, back of the thighs", "hanches adducteurs ischios lombaires colonne genoux"], ["mobDos", "Dos", "Back", "Bas et haut du dos, nuque", "Lower and upper back, neck", "colonne lombaires thorax nuque hanches epaules"],
  ["mobEpaules", "Épaules et nuque", "Shoulders and neck", "Épaules, haut du dos, poignets", "Shoulders, upper back, wrists", "epaules thorax nuque colonne poignets lombaires"], ["mobJambes", "Chevilles, genoux et jambes", "Ankles, knees and legs", "Chevilles, genoux, mollets, cuisses", "Ankles, knees, calves, thighs", "chevilles ischios genoux adducteurs hanches lombaires"]];
const MOB_SP = { course: "chevilles hanches ischios genoux lombaires colonne adducteurs thorax", trail: "chevilles hanches genoux lombaires ischios colonne thorax adducteurs", athle: "hanches ischios chevilles colonne adducteurs epaules genoux lombaires",
  foot: "adducteurs hanches ischios chevilles genoux lombaires colonne thorax", basket: "chevilles hanches genoux epaules colonne ischios poignets lombaires", handball: "epaules thorax chevilles hanches colonne genoux adducteurs poignets",
  volley: "epaules thorax genoux chevilles hanches colonne poignets lombaires", tennis: "epaules thorax colonne hanches poignets chevilles adducteurs lombaires", padel: "colonne epaules poignets hanches chevilles thorax adducteurs genoux",
  boxe: "hanches epaules thorax colonne nuque poignets chevilles adducteurs ischios", escalade: "epaules poignets hanches adducteurs thorax colonne ischios nuque", cyclisme: "hanches lombaires thorax nuque colonne ischios genoux chevilles",
  natation: "epaules thorax colonne chevilles hanches lombaires nuque ischios", ski: "hanches chevilles genoux lombaires adducteurs colonne ischios epaules", surf: "epaules thorax colonne hanches lombaires chevilles genoux nuque",
  yoga: "colonne hanches ischios epaules adducteurs lombaires poignets nuque", pilates: "colonne lombaires hanches epaules ischios thorax nuque adducteurs", equitation: "hanches adducteurs lombaires colonne chevilles epaules nuque thorax",
  haut: "epaules thorax colonne poignets nuque lombaires hanches ischios", bas: "hanches chevilles genoux adducteurs ischios lombaires colonne thorax", complet: "colonne hanches epaules chevilles thorax genoux ischios poignets lombaires" };
const MOB_DUR = { 5: [2, 3, 1], 10: [4, 5, 1], 15: [6, 7, 2] };   // exercices au sol, debout, puis pour finir
const dureeMob = () => MOB_DUR[lire("dureeMob")] ? +lire("dureeMob") : 10;
const ligneMob = cle => MOB_CORPS.find(m => m[0] === cle) || [cle, ...(R => [R.titreFr || R.titre, R.titre, R.detail, R.detail])(ROUTINES[cle]), MOB_SP[cle]];
const nomMob = cle => { const M = ligneMob(cle); return L("Mobilité · ", "Mobility · ") + L(M[1], M[2]); };
function seanceMob(cle, min = dureeMob(), v = varSuivante(x => x.k === "mob" && (x.c || "") === (MOB_SP[cle] ? ROUTINES[cle].cat : ""), 3)) {
  const M = ligneMob(cle), Z = M[5].split(" "), c = MOB_SP[cle] ? ROUTINES[cle].couleur : "#10B981", uni = id => !!(changements(id) || {}).double && !DEUX_PASSAGES.includes(id), R = 5;
  // les zones prioritaires d'abord ; une version n'emploie pas deux fois le même exercice ; s'il manque des zones, on complète avec les autres
  const prend = (i, n) => { const l = []; for (const z of [...Z, ...MOB_AXE]) { const id = MOB_Z[z][i].split(" ")[v]; if (id && EXERCICES[id] && !l.includes(id)) l.push(id); if (l.length === n) break; } return l; };
  const [nS, nD, nF] = MOB_DUR[min], sol = trierFlux(prend(0, nS), "sol"), rang = id => MOB_AXE.findIndex(z => MOB_Z[z][1].split(" ").includes(id)), deb = prend(1, nD).sort((a, b) => rang(a) - rang(b)), fin = MOB_FIN[v].slice(0, nF);
  // deux côtés : 30 s chacun ; les autres se partagent le temps qui reste (30 à 60 s)
  const tous = [...sol, ...deb, ...fin], passe = id => DEUX_PASSAGES.includes(id) ? 2 : 1, U = tous.filter(uni), S = tous.filter(id => !uni(id)), t = Math.max(30, Math.min(60, 5 * Math.floor((min * 60 - U.length * 60 - secPlace(tous.map(id => ({ id })))) / S.reduce((n, id) => n + passe(id), 0) / 5)));
  const items = l => l.map(id => [id, uni(id) ? 60 : t]);
  const s = seanceBlocs({ type: "ech", mob: cle, cat: MOB_SP[cle] ? ROUTINES[cle].cat : "", couleur: c, rpe: "2–3", titre: nomMob(cle) + " · " + "ABC"[v], v, nv: 3, retour: () => vueMob(cle), relancer: w => lancerMob(cle, min, w),
    intro: `<b>${L("Ce que ça réveille", "What it wakes up")} : ${L(M[3], M[4])}</b><br>${L("Lentement, sans forcer : l’amplitude vient toute seule. Prends un tapis.", "Slowly, without forcing: range comes on its own. Grab a mat.")}${chipsMob(min)}${chipsVar(3, v)}`,
    blocs: [[L("Au sol", "On the floor"), L("On commence allongé ou à quatre pattes : le dos et les hanches se délient.", "Start lying down or on all fours: your back and hips loosen up."), items(sol), R],
      [L("Debout, des pieds à la tête", "Standing, from feet to head"), L("Chaque articulation, l’une après l’autre, un peu plus loin à chaque passage.", "Each joint in turn, a little further every time."), items(deb), R],
      [L("On met le corps en route", "Get the body going"), L("Plus dynamique, sans être essoufflé.", "More dynamic, without getting out of breath."), items(fin), R]] });
  return { ...s, total: minutesPlace(s.plan) };
}
const chipsMob = min => `<div class="et-dur" role="group" aria-label="${L("Durée", "Length")}">${Object.keys(MOB_DUR).map(d => `<button class="toggle" data-mobd="${d}" aria-pressed="${+d === min}"><b>${d} min</b><small>${{ 5: L("au réveil", "on waking"), 10: L("complet", "complete"), 15: L("en profondeur", "in depth") }[d]}</small></button>`).join("")}</div>`;
function lancerMob(cle, min, v) { ROUTINES.mob = seanceMob(cle, min, v); CONSEILLES.mob = [...new Set(MOB_AXE.flatMap(z => MOB_Z[z].join(" ").split(" ")))].filter(id => EXERCICES[id]); ouvrirRoutine("mob"); }
// changer la durée dans la liste ou dans l'aperçu : même séance, même version
document.addEventListener("click", e => { const b = e.target.closest("[data-mobd]"); if (!b) return; stocker("dureeMob", b.dataset.mobd); if (b.closest("#choicesE")) vueMob("corps"); else if (routine && routine.mob) lancerMob(routine.mob, +b.dataset.mobd, routine.v); });
// depuis un sport : retour à son échauffement ; sinon la liste (tout le corps, une zone, tes sports)
function vueMob(cle) {
  if (MOB_SP[cle]) return vueEch(cle);
  vue("choicesE", "mob", L("Mobilité", "Mobility"), L("Réveille ton corps, quel que soit ton sport.", "Wake up your body, whatever your sport."), () => {
    const Z = $("choicesE"), min = dureeMob(), b = k => bouton(Z, ligneMob(k)[L(1, 2)], L(ligneMob(k)[3], ligneMob(k)[4]) + " · " + min + " min", MOB_SP[k] ? ROUTINES[k].couleur : "#10B981", () => lancerMob(k)), T = t => Z.insertAdjacentHTML("beforeend", `<h2 class="sec">${t}</h2>`);
    Z.innerHTML = chipsMob(min); MOB_CORPS.slice(0, 1).forEach(m => b(m[0])); T(L("Une zone", "One area")); MOB_CORPS.slice(1).forEach(m => b(m[0]));
    const F = sportsFrequents(GROUPES_ECH.flatMap(g => g[2].split(" ")).filter(k => MOB_SP[k])), A = Object.keys(MOB_SP).filter(k => !F.includes(k) && !["haut", "bas", "complet"].includes(k)).sort(triPref);
    if (F.length) { T(L("Tes sports", "Your sports")); F.forEach(b); } T(F.length ? L("Les autres sports", "Other sports") : L("Pour ton sport", "For your sport")); A.forEach(b);
  });
}
TPL.M = cle => { const s = seanceMob(cle); return { t: nomMob(cle), s: L("Mobilité", "Mobility") + " · " + s.total + " min", c: s.couleur, d: s.total, go: () => lancerMob(cle) }; };
