/* ============ RECHERCHE (accueil) : séances, exercices et pages de l'appli ============
   L'utilisateur écrit comme il parle (« j'ai 15 min pour les fesses », « mal au dos », « jambe expret ») ou coche des puces ; il obtient toujours
   la séance la plus proche, avec la raison. Étapes : durée et mots reconnus (synonymes, fautes tolérées) → notes par séance → meilleures d'abord.
   Rien n'est envoyé ni enregistré : tout se calcule sur le téléphone. */
// notions comprises : [clé, nom FR, EN, mots (sans accent, au singulier)] ; une notion colle à une séance si elle est dans ses étiquettes
const NOTIONS = [
  ["jambes", "Jambes", "Legs", "jambe cuisse quadri quadriceps ischio molet mollet leg thigh quad hamstring calf calve bas squat genou cheville achille"],
  ["fessiers", "Fessiers", "Glutes", "fesse fessier booty glute cul hanche butt hip galbe"],
  ["haut", "Haut du corps", "Upper body", "haut buste upper"],
  ["pecs", "Pectoraux", "Chest", "pec pecto pectoral pectoraux poitrine torse chest push developpe pompe"],
  ["dos", "Dos", "Back", "dos dorsal dorsaux lombaire trapeze back lat pull traction tirage posture nuque cou sciatique lumbago hernie rein"],
  ["epaules", "Épaules", "Shoulders", "epaule deltoide shoulder"],
  ["bras", "Bras", "Arms", "bras biceps triceps arm avantbras biscoto"],
  ["abdos", "Abdos", "Abs", "abdo abdominaux ventre gainage core abs tablette oblique centre taille"],
  ["complet", "Tout le corps", "Full body", "complet entier full global general tout whole"],
  ["cardio", "Cardio", "Cardio", "cardio souffle endurance courir transpirer calorie maigrir mincir perdre poid gras secher bruler lose weight burn fat essoufle hiit fractionne"],
  ["force", "Force et muscle", "Strength", "force muscle muscler masse prendre volume hypertrophie strength musculation muscu renfo renforcement renforcer tonifier"],
  ["etirer", "Étirements", "Stretching", "etirement etirer souplesse souple raide courbature stretch stretching flexibility assoupli delasser"],
  ["mobilite", "Mobilité", "Mobility", "mobilite mobility articulation articulaire reveil reveiller matin matinal delier derouiller rouille ankylose raide raideur mobile bouger morning wake"],
  ["souffle", "Respiration", "Breathing", "respirer respiration stress stresse anxiete angoisse dormir sommeil insomnie nuit soir coherence cardiaque zen meditation calmer breath breathing sleep"],
  ["calme", "Détente", "Relax", "calme detente relax recup recuperation recuperer repos fatigue creve epuise tired recovery"],
  ["echauf", "Échauffement", "Warm-up", "echauffement echauffer chauffer chauffe warm warmup avant match preparer"],
  ["blessure", "Reprise après blessure", "Back from injury", "blessure blesse mal douleur entorse tendinite reprise reeducation injury pain sciatique lumbago hernie"],
  ["programme", "Programme", "Programme", "programme semaine plan mois debuter commencer recommencer reprendre program"],
  ["explosif", "Explosif", "Explosive", "explosif explosivite detente saut sauter jump puissance vitesse sprint accelerer"]];
const RECH_SPORTS = { boxe: "boxe boxer boxing sac frappe combat mma kick muay ring", foot: "foot football soccer", course: "course courir footing running run jogging marathon", trail: "trail montagne colline", athle: "athletisme athle sprint", basket: "basket basketball", tennis: "tennis", padel: "padel", handball: "hand handball", volley: "volley volleyball", cyclisme: "velo cyclisme cycliste bike cycling", natation: "natation nager piscine swim swimming crawl", escalade: "escalade grimpe grimper bloc climbing", ski: "ski neige snow", surf: "surf vague", pilates: "pilate pilates", equitation: "equitation cheval riding horse", yoga: "yoga" };
const VIDES = new Set("corps body je j ai veux voudrais voudrait cherche une un le la les l de des du d pour avec mon ma mes et ou a au aux en sur dans faire fait seance entrainement exercice sport moi me m plus tres bien besoin envie minute minutes min mn heure h workout session want i to the my for with a an some do need qui que qu est ce c the of".split(" "));
const singulier = m => m.length > 3 && !/(ss|us|is|ps)$/.test(m) ? m.replace(/(x|s)$/, "") : m;
const motsR = t => plat(t).replace(/['’\-_/.,;:!?()«»"+]/g, " ").split(/\s+/).filter(Boolean);
// distance entre deux mots (lettre en trop, en moins, changée ou inversée)
function ecartMots(a, b, max) { if (Math.abs(a.length - b.length) > max) return 9; let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); } p2 = p; p = c; }
  return p[b.length]; }
const memeMot = (m, w) => m === w ? 1 : m.length > 3 && w.startsWith(m) || w.length > 3 && m.startsWith(w) ? .85 : m.length > 3 && w.length > 3 && ecartMots(m, w, m.length > 5 ? 2 : 1) <= (m.length > 5 ? 2 : 1) ? .7 : 0;

/* ce que la demande veut dire : { min, mat, int, tags: {notion: poids}, sports: {}, reste: [mots libres] } */
function comprendre(q) {
  let t = " " + plat(q).replace(/[’']/g, " ") + " "; const r = { min: 0, mat: null, int: null, tags: {}, sports: {}, reste: [], mots: [] };
  if (/\bplus (vite|rapide\w*|haut)\b|\bfaster\b|\bhigher\b/.test(t)) { r.tags.explosif = 1; r.vite = /vite|rapide|faster/.test(t); t = t.replace(/\bplus (vite|rapide\w*|haut)\b/g, " "); }
  if (/\bapres (le|la|ma|mon|une?|l)?\b|\bafter\b/.test(t)) { r.tags.calme = .9; r.tags.etirer = .9; t = t.replace(/\bapres\b|\bafter\b/g, " "); }
  t = t.replace(/\b(wake|waking) ?up\b/g, " reveil ").replace(/\bdemi[ -]?heure\b/, " 30 min ").replace(/\bquart d heure\b/, " 15 min ").replace(/\b(1|une) ?h(eure)?\b/, " 60 min ");
  t = t.replace(/(\d+)\s*(minutes?|min|mn|m|')?(?=\s)/, (s, n) => { if (+n >= 3 && +n <= 120) { r.min = +n; return " "; } return s; });
  if (/\b(sans (materiel|rien)|poids du corps|maison|chez moi|bodyweight|no equipment|at home|hotel)\b/.test(t)) r.mat = 0; else if (/\b(salle|machine|gym|barre)s?\b/.test(t)) r.mat = 2; else if (/\b(haltere|kettlebell|elastique|dumbbell|band|materiel)s?\b/.test(t)) r.mat = 1;
  if (/\b(intens\w*|dur\w*|expert|hard|max|fond|difficile|violent\w*|avance|exigeant\w*|costaud)\b/.test(t)) r.int = 3; else if (/\b(facile|doux|douce|leger\w*|tranquille|debutant\w*|easy|gentle|beginner|senior|simple)\b/.test(t)) r.int = 1;
  if (/\bexpert/.test(t)) r.expert = 1;
  if (!r.min && /\b(rapide|vite|court\w*|expr\w*|presse|quick|short|fast)\b/.test(t)) r.min = 10;
  t = t.replace(/\b(sans materiel|sans rien|poids du corps|no equipment|chez moi|at home|a fond)\b/g, " ");
  motsR(t).map(singulier).forEach(m => { if (VIDES.has(m) || m.length < 2 || /^(maison|salle|intense?|dur|dure|facile|expert|materiel|rapide|vite|express|court|debutant|halter\w*|kettlebell|elastique|bodyweight|gym|easy|hard)$/.test(m)) return;
    let mieux = 0, l = []; r.mots.push(m);
    const essai = (cle, mots, o) => { const s = Math.max(0, ...mots.split(" ").map(w => memeMot(m, singulier(w)))); if (s > mieux) { mieux = s; l = [[o, cle]]; } else if (s && s === mieux) l.push([o, cle]); };
    NOTIONS.forEach(n => essai(n[0], n[3], "tags")); Object.entries(RECH_SPORTS).forEach(([k, w]) => essai(k, w, "sports"));
    l.forEach(([o, k]) => r[o][k] = Math.max(r[o][k] || 0, mieux)); if (mieux < 1) r.reste.push(m); });
  // une articulation seule (« cheville », « nuque ») : d'abord la délier, pas la muscler
  if (r.mots.length && r.mots.every(m => /^(cheville|genou|hanche|nuque|cou|poignet|coude|achille|ankle|knee|hip|neck|wrist|elbow)$/.test(m)) && !r.tags.blessure) { r.tags.mobilite = .9; r.art = 1; }
  return r;
}

/* catalogue : une ligne par séance qu'on peut lancer. t titre, s détail, c couleur, g étiquettes, sp sport, d durée [de, à], m matériel (0 sans, 1 petit, 2 salle), i intensité 1 à 3 */
let RECH_L = null;
function catalogueRech() {
  if (RECH_L) return RECH_L; const l = [], Z = { haut: "haut pecs dos epaules bras", bas: "jambes fessiers", complet: "complet jambes haut" }, lance = (cle, r) => { ROUTINES[cle] = r; CONSEILLES[cle] = r.exercices; ouvrirRoutine(cle); };
  const put = (t, s, c, g, o) => l.push({ t, s, c, g: new Set(g.split(" ")), m: 0, i: 2, d: [10, 60], ...o });
  // renfo : corps et sports, sans ou avec matériel, au niveau réglé
  Object.keys(RENFOS).forEach(k => [0, 1].forEach(m => { const R = ROUTINES[SEANCE(k)]; if (!R) return; put(L("Renfo · ", "Strength · ") + T(R.titre).replace(/^(Renfo|Renforcement)( musculaire)? ?(·|du|de)? ?/i, ""), m ? L("Avec matériel", "With equipment") : L("Poids du corps", "Bodyweight"), R.couleur, "force " + (Z[k] || "complet"), { sp: SP[k] ? k : null, m, d: [20, 50], i: 3, corps: Z[k] ? k : "", go: () => lance("renfo", seanceRenfo(k, m, lireNiv())) }); }));
  const ZS = { jambes: "jambes", fessiers: "fessiers jambes", push: "pecs epaules bras haut", pull: "dos bras haut", haut: "haut pecs dos epaules bras", bas: "jambes fessiers", full: "complet jambes haut" };
  Object.entries(METHODES).forEach(([k, M]) => Object.entries(SPLITS).forEach(([z, S]) => put(L(S[0], S[1]) + " · " + L(M[1], M[2]), L("Salle", "Gym"), M[0], "force " + ZS[z] + (k === "puissance" ? " explosif" : k === "circuit" ? " cardio" : ""), { m: 2, d: [35, 70], i: 3, rang: k === "hypertrophie" ? 0 : k === "force" ? -.5 : -1.5, go: () => { methodeCourante = k; lance("gym", seanceSalle(k, z)); } })));
  TABATAS.forEach(t => put(L(t[1], t[2]), "Tabata", t[3], "cardio " + ({ jambes: "jambes fessiers", haut: "haut pecs epaules", abdos: "abdos" }[t[0]] || "complet"), { d: [8, 25], i: t[0] === "decouverte" ? 2 : 3, go: TPL.T(t[0]).go }));
  const ZE = { etNuque: "dos epaules", etEpaules: "epaules bras haut", etPecs: "pecs haut", etDos: "dos", etHanches: "fessiers", etCuisses: "jambes", etIschios: "jambes", etMollets: "jambes", etAdduct: "jambes fessiers", etComplet: "complet" };
  ETIRS.forEach(e => put(L("Étirements · ", "Stretching · ") + L(e[1], e[2]), L(e[3], e[4]), e[5], "etirer calme " + (ZE[e[0]] || "complet"), { d: [10, 25], i: 1, go: (q = {}) => { if (q.min) stocker("dureeEtir", DUR_ETIR.reduce((a, b) => Math.abs(b - q.min) < Math.abs(a - q.min) ? b : a)); lancerEtir(e); } }));
  RECUPS.forEach(r => put(L(r[1], r[2]), L("Récupération", "Recovery"), r[5], "etirer calme complet", { sp: SP[r[0]] ? r[0] : null, d: [10, 25], i: 1, rang: -1, go: TPL.C(r[0]).go }));
  Object.entries(ROUTINES).filter(([, r]) => r.cat === "coherence").forEach(([k, r]) => put(L("Respiration · ", "Breathing · ") + T(r.titre), T(r.detail || ""), r.couleur, "souffle", { d: [3, 10], i: 1, cles: { coherSoir: "dormir sommeil insomnie nuit soir sleep", coherClassique: "stress stresse calmer coherence cardiaque respiration", coherCarree: "stress angoisse anxiete focus", coherSoupir: "angoisse anxiete stress vite", coherFocus: "concentration focus examen", coherRecup: "fatigue recup" }[k] || "", go: () => ouvrirRoutine(k) }));
  // échauffements : la durée la plus proche du temps demandé (« match » : le format complet, avec la mise en action) ; avant la musculation : haut, bas ou tout le corps
  const nomE = k => SP[k] ? L(...SP[k].nom) : L({ haut: "Avant le haut du corps", bas: "Avant les jambes", complet: "Avant la musculation" }[k], { haut: "Before upper body", bas: "Before legs", complet: "Before weights" }[k]) || T((CATS[k] || ROUTINES[k]).titre);
  Object.keys(ECHS_VAR).forEach(k => { const F = FMT_ECH.map(f => [f[0], seanceEch(k, f[0], 0).total]), g = { haut: "haut", bas: "jambes", complet: "complet" }[k];
    put(L("Échauffement · ", "Warm-up · ") + nomE(k), F.map(f => f[1]).join(", ") + " min · " + L("3 versions", "3 versions"), ROUTINES[k].couleur, "echauf" + (g ? " " + g : ""), { sp: g ? null : k, d: [3, 15], i: 1, cles: g ? "musculation salle muscu renfo avant" : "", go: (q = {}) => { const m = (q.mots || []).some(x => /^(match|competition|combat|course|tournoi)$/.test(x)) && !q.min; ROUTINES.ech = seanceEch(k, m ? "complet" : q.min ? F.reduce((a, b) => Math.abs(b[1] - q.min) < Math.abs(a[1] - q.min) ? b : a)[0] : "standard", undefined, m); CONSEILLES.ech = ROUTINES.ech.exercices; ouvrirRoutine("ech"); } }); });
  // mobilité : tout le corps, une zone, chaque sport
  const ZM = { corps: "complet dos epaules jambes", mobHanches: "fessiers jambes", mobDos: "dos", mobEpaules: "epaules bras haut", mobJambes: "jambes" };
  [...MOB_CORPS.map(m => m[0]), ...Object.keys(MOB_SP).filter(k => !["haut", "bas", "complet"].includes(k))].forEach(k => put(nomMob(k), L(ligneMob(k)[3], ligneMob(k)[4]) + " · " + L("3 versions", "3 versions"), MOB_SP[k] ? ROUTINES[k].couleur : "#10B981", "mobilite " + (ZM[k] || ""), { sp: MOB_SP[k] ? k : null, d: [5, 15], i: 1, rang: k === "corps" ? 3 : 0, cles: { mobHanches: "hanche hip bassin", mobJambes: "cheville genou ankle knee", mobEpaules: "nuque cou neck", mobDos: "dos colonne back spine" }[k] || "", go: (q = {}) => lancerMob(k, q.min ? Object.keys(MOB_DUR).reduce((a, b) => Math.abs(b - q.min) < Math.abs(a - q.min) ? b : a) * 1 : undefined) }));
  REPRISES.forEach(r => put(L("Reprise · ", "Return · ") + L(r[1], r[2]), L("Progression en plusieurs séances, après accord d’un soignant", "Step-by-step sessions, once cleared by a professional"), r[3], "blessure " + ((/dos|nuque/i.test(r[0]) ? "dos" : /epaule/i.test(r[0]) ? "epaules" : /coude/i.test(r[0]) ? "bras" : /aine/i.test(r[0]) ? "fessiers" : "jambes")), { d: [10, 30], i: 1, go: () => ouvrirReprise(r[0]) }));
  PROGRAMMES.filter(p => p[0] !== "perso").forEach(p => put(L("Programme · ", "Programme · ") + L(p[1], p[2]), L(p[3], p[4]), p[5], "programme" + ({ cardio: " cardio", debutant: " complet", course510: " explosif cardio" }[p[0]] || ""), { sp: { course510: "course", velo: "cyclisme", ski: "ski", cardioBoxe: "boxe" }[p[0]] || null, d: [15, 50], rang: -1, cles: { reprise: "reprendre recommencer pause arret", debutant: "debuter commencer recommencer reprendre debutant", course510: "vite vitesse 10 km progresser" }[p[0]] || "", go: () => ouvrirProg(p[0]) }));
  // séances des 17 sports : format 20, 35 ou 50 min le plus proche du temps demandé
  Object.entries(SP).forEach(([sp, G]) => Object.entries(G.S).forEach(([c, S]) => { const n = plat(S.t.join(" ") + " " + c), g = [S.cardio && "cardio", /force|jambe|renfo|centre|gainage|strength|excentr/.test(n) && "force", /jambe|cuisse|leg/.test(n) && "jambes", /puiss|detente|vitesse|saut|plio|sprint|explos|interval|fraction|seuil|vma/.test(n) && "explosif", /centre|gainage|core/.test(n) && "abdos", /haut|epaule|rame|tir/.test(n) && "haut", /souple|mobil|recup/.test(n) && "etirer"].filter(Boolean).join(" ");
    put(L(...G.nom) + " · " + L(...S.t), L(...(S.d || ["", ""])), S.c || G.c, g || "x", { sp, d: S.fixe ? [15, 60] : [20, 50], i: /[89]|10/.test(S.rpe) ? 3 : /^[1-4]/.test(S.rpe || "") ? 1 : 2, go: (q = {}) => { const k = G.pre + c, dur = q.min ? [20, 35, 50].reduce((a, b) => Math.abs(b - q.min) < Math.abs(a - q.min) ? b : a) : undefined; lance(k, { ...spSeance(sp, c, { dur }), retour: () => ouvrirSport(sp) }); } }); }));
  l.forEach(x => { x.titre = new Set(motsR(x.t).map(singulier)); x.mots = new Set(motsR(x.t + " " + x.s).map(singulier)); x.cles = new Set(motsR(x.cles || "").map(singulier)); }); return RECH_L = l;
}
// demande + puces → séances notées, de la plus proche à la moins proche ; chaque résultat dit pourquoi il est là
function chercher(q, puces = {}) {
  const R = comprendre(q); Object.keys(puces.tags || {}).forEach(k => R.tags[k] = 1.2); if (puces.sport) R.sports[puces.sport] = 1.2; ["min", "mat", "int"].forEach(k => { if (puces[k] != null) R[k] = puces[k]; });
  const T = Object.entries(R.tags), S = Object.keys(R.sports), nom = k => L(...NOTIONS.find(n => n[0] === k).slice(1, 3)), res = [];
  const zones = T.filter(([k]) => ["jambes", "fessiers", "haut", "pecs", "dos", "epaules", "bras", "abdos", "complet"].includes(k)).map(t => t[0]), genre = k => R.tags[k];
  catalogueRech().forEach(x => { let n = 0; const ok = [];
    T.forEach(([k, p]) => { if (x.g.has(k)) { n += 10 * p; ok.push(nom(k)); } else n -= ["etirer", "echauf", "mobilite", "blessure", "programme", "calme", "cardio", "souffle"].includes(k) ? 9 * p : 5 * p; });
    // un genre non demandé passe derrière : personne ne veut un échauffement en cherchant « jambes »
    ["etirer", "echauf", "mobilite", "blessure", "programme", "souffle"].forEach(k => { if (x.g.has(k) && !genre(k) && !(k === "etirer" && (genre("calme") || genre("blessure"))) && !(R.art && ["etirer", "blessure"].includes(k))) n -= 7; });
    if (genre("blessure") && x.i === 3) n -= 9; if (!zones.length && x.g.has("complet") && !x.sp) n += 2;
    if (x.g.has("complet") && zones.length && !zones.includes("complet")) n -= 2;
    if (S.length) { if (S.includes(x.sp)) { n += 14 * R.sports[x.sp]; ok.push(SP[x.sp] ? L(...SP[x.sp].nom) : x.sp); } else n -= 12; } else if (x.sp) n -= x.g.has("echauf") || x.g.has("mobilite") ? 1 : 5;
    R.reste.forEach(m => { const s = Math.max(0, ...[...x.mots].map(w => memeMot(m, w))); if (s) { n += 5 * s; R.vu = 1; } });
    R.mots.forEach(m => { if (x.cles.has(m)) n += 8; else if (x.mots.has(m)) n += 3; if (x.titre.has(m)) n += 2; }); if (R.vite && /vit|seuil|vma|sprint|interval/i.test(x.t)) n += 6;   // le mot exact dans le titre ou les mots-clés de la séance départage
    if (R.tags.blessure && zones.length && x.g.has("blessure") && !zones.some(z => x.g.has(z))) n -= 14;
    if (R.min) { const e = R.min < x.d[0] ? x.d[0] - R.min : R.min > x.d[1] ? R.min - x.d[1] : 0; n += e ? -Math.min(9, e * .7) : 3; if (!e) ok.push(R.min + " min"); }
    if (R.mat !== null) { n += x.m === R.mat ? 4 : x.m > R.mat ? -14 : -4; if (x.m === R.mat) ok.push([L("sans matériel", "no equipment"), L("petit matériel", "light equipment"), L("salle", "gym")][R.mat]); } else if (x.m === 2) n -= 3;
    if (R.int) { n += x.i === R.int ? 4 : -3 * Math.abs(x.i - R.int); if (x.i === R.int) ok.push(R.int === 3 ? L("intense", "intense") : L("facile", "easy")); }
    res.push({ ...x, n: n + (x.rang || 0), ok, R, lie: !(genre("blessure") && x.i === 3) && !T.length && !S.length || !(genre("blessure") && x.i === 3) && ( T.some(([k]) => x.g.has(k)) || S.includes(x.sp)) }); });
  res.sort((a, b) => b.lie - a.lie || b.n - a.n); while (res.length > 4 && !res[res.length - 1].lie) res.pop();   // rien sans rapport avec la demande
  // pas plus de 3 résultats du même genre d'affilée : les autres pistes restent visibles
  const vus = {}, out = []; for (const x of res) { const f = x.g.has("mobilite") ? "mob" : x.g.has("echauf") ? "ech" : (x.sp || "") + (x.m === 2 ? "salle" : x.g.has("etirer") ? "et" : x.s); vus[f] = (vus[f] || 0) + 1; if (vus[f] <= (["mob", "ech"].includes(f) ? 5 : 3) && !out.some(y => y.t === x.t && y.s === x.s)) out.push(x); if (out.length >= 9) break; }
  return { R, l: out, zones, compris: !!(T.length || S.length || R.min || R.mat !== null || R.int || R.vu) };
}
// muscles demandés : les noms précis d'abord (« biceps », « mollets »), sinon ceux de la zone reconnue
const MU_MOTS = { quads: "quadri quadriceps cuisse thigh quad", ischios: "ischio hamstring", mollets: "mollet molet calf calve", adducteurs: "adducteur adductor", biceps: "biceps biscoto", triceps: "triceps", obliques: "oblique", pecs: "pec pecto pectoral pectoraux poitrine chest", dos: "dos dorsal dorsaux back lat", epaules: "epaule deltoide shoulder", abdos: "abdo abdominaux abs", fessiers: "fesse fessier glute booty" };
const MU_TAGS = { jambes: "quads fessiers ischios mollets", fessiers: "fessiers", haut: "dos pecs epaules triceps biceps", pecs: "pecs", dos: "dos", epaules: "epaules", bras: "triceps biceps", abdos: "abdos obliques", complet: "quads fessiers dos pecs epaules abdos" };
function musclesDe(R) {
  const mots = R.mots || [], p = Object.entries(MU_MOTS).filter(([, w]) => w.split(" ").some(x => mots.some(m => m === x || m.length > 4 && ecartMots(m, x, 1) <= 1))).map(([k]) => k), zones = Object.keys(MU_TAGS).filter(k => R.tags[k]);
  // une zone sans muscle nommé (« haut du corps ») ajoute les siens ; un muscle nommé suffit pour sa zone (« biceps » n'ajoute pas les triceps)
  const l = [...new Set([...p, ...zones.filter(z => !MU_TAGS[z].split(" ").some(k => p.includes(k))).flatMap(z => MU_TAGS[z].split(" "))])];
  if (mots.some(m => /^(interieur|inner)$/.test(m)) && (R.tags.jambes || p.includes("quads"))) return ["adducteurs"];   // « intérieur des cuisses »
  return l.length ? l : R.tags.force || R.int === 3 && !Object.keys(R.tags).length ? MU_TAGS.complet.split(" ") : [];
}
// première proposition : une séance composée exactement avec la zone, le temps et le matériel demandés
function surMesure({ R, zones }) {
  // des muscles ou de la force : une vraie séance muscle par muscle (js/muscles.js), avec les muscles exacts s'ils sont nommés
  const M = musclesDe(R), force = M.length && !["etirer", "calme", "echauf", "mobilite", "blessure", "programme", "souffle", "explosif", "cardio"].some(k => R.tags[k]) && !Object.keys(R.sports).length && (!R.min || R.min >= 15);
  if (force) { const nv = lireNiv(), o = { m: M, min: Math.min(60, R.min || (M.length > 3 ? 45 : 30)), mat: R.mat === 2 ? "salle" : R.mat === 1 || R.mat === null && monMatos().length ? "mien" : "sans", niv: R.expert ? "expert" : R.int === 1 ? "debutant" : R.int === 3 && MU_ORD(nv) < 2 ? "avance" : nv, fmt: lireFmt() }, S = composerMuscles(o), n = S && NIV_RENFO.find(x => x[0] === o.niv);
    if (S) return { t: L(...muTitre(M)) + " · " + (Math.abs(S.total - o.min) <= 3 ? o.min : S.total) + " min", s: [L(n[1], n[2]), o.mat === "salle" ? L("salle", "gym") : o.mat === "mien" ? L("ton matériel", "your equipment") : L("sans matériel", "no equipment"), Object.entries(S.vol).map(([k, v]) => nomMu(k) + " " + v).join(", ") + L(" séries", " sets")].join(" · "), c: "#EA580C", go: () => lancerMuscles(o, () => ouvrirMuscles({ m: M, min: o.min, mat: o.mat })) }; }
  const autres = ["etirer", "calme", "echauf", "mobilite", "blessure", "programme", "souffle", "explosif"].some(k => R.tags[k]) || Object.keys(R.sports).length || R.mat === 2; if (autres || !(zones.length || R.min || R.int || R.tags.cardio || R.tags.force)) return null;
  const z = zones.some(k => ["jambes", "fessiers"].includes(k)) && !zones.some(k => ["haut", "pecs", "dos", "epaules", "bras", "complet"].includes(k)) ? "bas" : zones.length && zones.every(k => ["haut", "pecs", "dos", "epaules", "bras"].includes(k)) ? "haut" : zones.length && zones.every(k => k === "abdos") ? "tronc" : "tout";
  const o = { min: Math.min(45, Math.max(5, R.min || 20)), z, m: R.mat === 1 || R.mat === null && monMatos().length ? "mien" : "sans", int: ["", "calme", "normal", "intense"][R.int || 2] };
  return { t: L("Séance sur mesure", "Tailored workout") + " · " + o.min + " min", s: [L(...ZONES_QS.find(x => x[0] === z).slice(1)), o.m === "mien" ? L("ton matériel", "your equipment") : L("sans matériel", "no equipment"), L(...INTENSITES[o.int].slice(2)).toLowerCase()].join(" · "), c: "#EA580C",
    go: () => { const av = localStorage.getItem("quickPrefs"); if (!composerExpress(o)) composerExpress({ ...o, m: "sans", z: "tout" }); av === null ? localStorage.removeItem("quickPrefs") : stocker("quickPrefs", av); } };   // les réglages du Quick start ne bougent pas
}

/* Le reste de l'appli : les exercices par leur nom (« pompes », « gainage ») et les pages ou réglages (« minuteur », « sauvegarde », « club »).
   Tous les mots écrits doivent s'y retrouver ; « direct » : le nom est si proche que ce groupe passe avant les séances. */
let RECH_X = null;
// autres mots pour une page, et mots qui ne désignent qu'une page : elle passe alors en premier
const MOTS_PAGES = { "Mes séances enregistrées": "favori favorite", "Minuteurs et mode combat": "chronometre stopwatch compte rebours", "Voix, langue, thème, sons": "reglage parametre settings mode nuit dark apparence style", "Séance du jour et planning de la semaine": "calendrier calendar", "Suivi du corps et calculateurs": "poid peser balance imc" };
const MOTS_APPLI = /^(aide|help|info|faq|mode|saison|season|ligue|league|mission|quete|tenue|boss|gardien|village|noel|club|chat|coach|minuteur|timer|chrono\w*|emom|amrap|sauvegarde\w*|backup|progre|progress|badge|trophee|statistique|stat|reglage|parametre|settings?|profil|profile|boutique|shop|personnage|avatar|tenue|test|theme|langue|language|sombre|clair|musique|music|voix|voice|planning|calendrier|calendar|agenda|rappel|batterie|battery|niveau|level|defi|challenge|strava|garmin|compte|account|bibliotheque|library|calculateur|1rm|rm|parrainage|ami|friend|notification|video|hor|offline)$/;
// pages qu'aucune fiche d'aide n'ouvre directement (même forme que INFOS)
const PAGES_PLUS = [["", "🏝️", "Ma saison : l’île et la créature", "My season: the isle and the creature", "", "", "saison ile creature gardien boss coffre recompense season isle", () => ouvrirArene()], ["", "🏅", "Ma ligue", "My league", "", "", "ligue rang classement league rank", () => ouvrirArene("ligue")],
  ["", "🎯", "Missions et objectifs de la semaine", "Missions and weekly goals", "", "", "mission quete objectif semaine goal quest", () => ouvrirArene("missions")], 
  ["", "🧘", "Étirements par zone", "Stretching by area", "", "", "etirement souplesse zone stretch", () => vueEtir()], ["", "⚡", "Tabata", "Tabata", "", "", "tabata hiit", () => vueTabata()], ["", "🏋️", "Séances en salle", "Gym workouts", "", "", "salle machine musculation gym", () => vueSalle()],
  ["", "🏆", "Tous les sports", "All sports", "", "", "sport liste", () => vueSCats()], ["", "🔥", "Défi du jour", "Daily challenge", "", "", "defi jour challenge", () => $("defiBtn").click()], ["", "🛍️", "Boutique et tenues", "Shop and outfits", "", "", "boutique acheter diamant tenue habit shop", () => ouvrirMoi()],
  ["", "👥", "Mes clubs", "My clubs", "", "", "club equipe groupe coach team", () => ouvrirClubs()], ["", "💾", "Mes séances enregistrées", "My saved workouts", "", "", "favori enregistre sauve creer creee favorite saved", () => vueFavoris()], ["", "❓", "Aide et infos", "Help and info", "", "", "aide help info question comment faq marche", () => ouvrirInfos()], ["", "⚙️", "Réglages", "Settings", "", "", "reglage option parametre settings", () => ecran("reglages")]];
const toutesPages = () => PAGES_R || (PAGES_R = [...PAGES_PLUS, ...INFOS]); let PAGES_R = null;
function indexAppli() {
  if (RECH_X) return RECH_X; const m = (...t) => [...new Set(motsR(t.join(" ")).map(singulier))].filter(x => x.length > 1 && !VIDES.has(x));
  return RECH_X = { ex: Object.keys(EXERCICES).filter(id => EXERCICES[id].nom && !/^(c|rn|na|cy|es)_/.test(id)).map(id => ({ id, n: m(EXERCICES[id].nom, EXERCICES[id].nomFr || ""), t: m(EXERCICES[id].nom), z: m(EXERCICES[id].muscles) })),
    pg: toutesPages().filter(x => x[7] !== lancerVisite).map(x => ({ x, n: m(L(x[2], x[3]), MOTS_PAGES[x[2]] || ""), z: m(x[6]) })) };
}
function autresRech(q) {
  const mots = [...new Set(motsR(q).map(singulier))].filter(m => m.length > 2 && !/^\d+$/.test(m) && !VIDES.has(m)); if (!mots.length) return { ex: [], pg: [], direct: "" };
  // un début de mot ne compte que s'il en couvre plus de la moitié (« trot » n'est pas « trottinette ») ; un mot court ne tolère pas de faute (« aide » n'est pas « vide »)
  const proche = (m, w) => { const n = memeMot(m, w); return n === .85 && Math.min(m.length, w.length) < Math.max(m.length, w.length) * .55 || n === .7 && m.length < 6 ? 0 : n; };
  // note d'une fiche : chaque mot dans le nom (3) ou dans les muscles et mots-clés (1) ; un mot absent l'écarte
  const note = f => { let n = 0; for (const m of mots) { const a = Math.max(0, ...f.n.map(w => proche(m, w))), b = Math.max(0, ...f.z.map(w => proche(m, w))); if (a < .7 && b < .85) return 0; n += Math.max(a * 3, b); } return n / mots.length - f.n.length * .04; };
  const tri = l => { const t = l.map(f => [f, note(f)]).filter(([, n]) => n > .5).sort((a, b) => b[1] - a[1]); return t; }, R = indexAppli();
  // exercices : par leur nom ; les noms seulement ressemblants (faute de frappe) ne servent que si aucun ne colle vraiment
  const E = tri(R.ex), ex = E.some(([, n]) => n > 2.1) ? E.filter(([, n]) => n > 2.1) : E.filter(([, n]) => n > 1.6), pages = [], vues = new Set();
  // une page par destination : « Clubs » a six fiches d'aide mais un seul écran ; une fiche sans écran ouvre l'aide
  tri(R.pg).map(([f, n]) => [f, n + (f.x[7] ? .3 : 0)]).sort((a, b) => b[1] - a[1]).forEach(([f, n]) => { const c = String(f.x[7] || f.x[2]).replace(/\s/g, ""); if (!vues.has(c)) { vues.add(c); pages.push(f.x); } });
  const nomme = ex.length && mots.every(m => ex[0][0].n.some(w => proche(m, w) >= .7)) && ex[0][0].t.filter(w => !mots.some(m => proche(m, w) >= .85)).length <= (mots.length > 1 ? 1 : 0);   // « squat », « cat cow » : l'exercice lui-même
  return { ex: ex.map(x => x[0].id), pg: pages, direct: pages.length && mots.some(m => MOTS_APPLI.test(m)) ? "pg" : nomme ? "ex" : "" };
}

/* --- La barre de l'accueil : vide, elle montre quelques puces ; touchée, l'accueil laisse la place aux choix et aux résultats --- */
const PUCES_R = [["tags", ["jambes", "fessiers", "haut", "pecs", "dos", "epaules", "bras", "abdos", "complet", "cardio", "force", "echauf", "mobilite", "etirer", "souffle"], ["Ce que je veux travailler", "What I want to work on"]],
  ["min", [10, 20, 30, 45], ["Mon temps", "My time"]], ["mat", [0, 1, 2], ["Mon matériel", "My equipment"]], ["int", [1, 2, 3], ["L’intensité", "Intensity"]]];
const nomPuce = (g, k) => g === "tags" ? L(...NOTIONS.find(n => n[0] === k).slice(1, 3)) : g === "sport" ? L(...SP[k].nom) : g === "min" ? k + " min" : g === "mat" ? [L("Sans matériel", "No equipment"), L("Haltères, élastique…", "Dumbbells, band…"), L("Salle", "Gym")][k] : ["", L("Facile", "Easy"), L("Normale", "Normal"), L("Intense", "Intense")][k];
const RQ = { tags: {} };
function poserRecherche() {
  const M = $("menu"), E = M.querySelector(".entete"); if ($("rech")) return;
  E.insertAdjacentHTML("afterend", `<div class="rech" id="rech" role="search"><label class="recherche"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="rQ" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${L("Mobilité, jambes 20 min, minuteur…", "Mobility, legs 20 min, timer…")}" aria-label="${L("Chercher dans toute l’appli", "Search the whole app")}"><button type="button" id="rX" class="rech-x" aria-label="${L("Fermer la recherche", "Close search")}" hidden>✕</button></label><div class="rech-puces" id="rP"></div><div class="rech-res" id="rR" aria-live="polite" hidden></div></div>`);
  const ouvre = () => { if (!M.classList.contains("cherche")) { M.classList.add("cherche"); $("rX").hidden = false; $("rR").hidden = false; dessinerRech(); scrollTo(0, 0); } };
  $("rQ").onfocus = ouvre; $("rQ").oninput = () => { ouvre(); M.classList.toggle("ecrit", !!$("rQ").value.trim()); resultatsRech(); };   // en écrivant, les résultats passent au-dessus des puces : le clavier ne les cache pas
  $("rQ").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("rQ").blur(); } if (e.key === "Escape") fermerRech(); };
  $("rX").onclick = e => { e.preventDefault(); fermerRech(); };
  $("rP").onclick = e => { const b = e.target.closest("[data-rg]"); if (!b) return; const g = b.dataset.rg, k = ["min", "mat", "int"].includes(g) ? +b.dataset.rk : b.dataset.rk; g === "tags" ? RQ.tags[k] ? delete RQ.tags[k] : RQ.tags[k] = 1 : RQ[g] = RQ[g] === k ? undefined : k; ouvre(); dessinerRech(); };
  $("rR").onclick = e => { const b = e.target.closest("[data-rr],[data-rx],[data-rp],[data-rt]"); if (!b) return; const d = b.dataset; $("rQ").blur();
    if (d.rx) return ficheExercice(d.rx);   // la fiche s'ouvre par-dessus : la recherche reste là
    if (d.rt) { const q = $("rQ").value; fermerRech(); ouvrirBiblio(); return setTimeout(() => { $("bRecherche").value = q; $("bRecherche").oninput(); }, 30); }
    const I = d.rp && toutesPages()[d.rp], x = I ? { go: I[7] || (() => ouvrirInfos(L(I[2], I[3]))) } : RQ.res[+d.rr]; x.go(x.R || {}); fermerRech(); };
}
function fermerRech() { const M = $("menu"); if (!M.classList.contains("cherche")) return; M.classList.remove("cherche", "ecrit"); Object.assign(RQ, { tags: {}, sport: undefined, min: undefined, mat: undefined, int: undefined }); $("rQ").value = ""; $("rQ").blur(); $("rX").hidden = true; $("rR").hidden = true; dessinerRech(); }
function dessinerRech() {
  const on = $("menu").classList.contains("cherche"), p = (g, k) => `<button type="button" class="toggle" data-rg="${g}" data-rk="${k}" aria-pressed="${g === "tags" ? !!RQ.tags[k] : RQ[g] === k}">${nomPuce(g, k)}</button>`, sports = [...new Set([lireProfil().sport, ...(lireProfil().sportsPratiques || [])])].filter(k => SP[k]);
  $("rP").innerHTML = on ? PUCES_R.map(([g, l, t], i) => `<div class="rech-ligne" role="group" aria-label="${L(...t)}">${l.map(k => p(g, k)).join("")}${i ? "" : (sports.length ? sports : ["boxe", "foot", "course"]).map(k => p("sport", k)).join("")}</div>`).join("") : `<div class="rech-ligne">${["jambes", "haut", "abdos", "echauf", "mobilite", "etirer"].map(k => p("tags", k)).join("")}${sports.slice(0, 2).map(k => p("sport", k)).join("")}</div>`;
  if (on) resultatsRech();
}
function resultatsRech() {
  const q = $("rQ").value.trim(), puces = Object.keys(RQ.tags).length || ["sport", "min", "mat", "int"].some(k => RQ[k] !== undefined), Z = $("rR"); if (!q && !puces) { RQ.res = []; Z.innerHTML = `<p class="sh-aide">${L("Écris comme tu parles, ou touche ce que tu veux : séances, échauffements, mobilité, exercices, outils, réglages… tout est là.", "Type the way you speak, or tap what you want: workouts, warm-ups, mobility, exercises, tools, settings… it’s all here.")}</p>`; return; }
  const C = chercher(q, { ...RQ, tags: RQ.tags }), M = surMesure(C), dl = C.R.tags.blessure; RQ.res = [...(M ? [{ ...M, ok: [], R: C.R, or: 1 }] : []), ...C.l].slice(0, 9);
  // séances vraiment demandées : une notion ou un sport reconnu, un temps, un matériel, ou un mot exact d'un titre
  const A = autresRech(q), net = puces || [...Object.values(C.R.tags), ...Object.values(C.R.sports)].some(p => p >= .85) || C.R.min || C.R.mat !== null || C.R.int || C.R.mots.some(m => C.l.some(x => x.titre && x.titre.has(m))), rien = !net && (A.ex.length || A.pg.length), ligne = (att, ico, t, d, c, ok) => `<li><button type="button" class="rech-r" ${att} style="--c:${c}"><i aria-hidden="true">${ico}</i><span><b>${t}</b>${d ? `<small>${d}</small>` : ""}${ok ? `<em>✓ ${ok}</em>` : ""}</span><em aria-hidden="true">›</em></button></li>`;
  const bloc = (t, l) => l.length ? `<h2 class="sec">${t}</h2><ul class="list">${l.join("")}</ul>` : "";
  const G = { se: rien ? "" : (dl ? `<p class="prog-avert">${L("Une douleur forte, récente ou qui dure se montre d’abord à un professionnel de santé. Ne force jamais dessus.", "See a health professional first for strong, recent or lasting pain. Never push through it.")}</p>` : "") + bloc(C.compris ? L("Séances", "Workouts") : L("Je n’ai pas trouvé ce mot, essaie plutôt :", "I didn’t find that word, try these:"), RQ.res.slice(0, A.direct ? 5 : 9).map((x, i) => ligne(`data-rr="${i}"`, x.or ? "✨" : "▶︎", x.t, x.s, x.c, [...new Set(x.ok)].join(" · ")))),
    ex: bloc(L("Exercices", "Exercises"), [...A.ex.slice(0, 4).map(id => ligne(`data-rx="${id}"`, vignette(id), EXERCICES[id].nom, EXERCICES[id].muscles, "transparent")), ...(A.ex.length > 4 ? [ligne("data-rt=1", "📚", L(`Voir les ${A.ex.length} exercices`, `See all ${A.ex.length} exercises`), "", "var(--soft)")] : [])]),
    pg: bloc(L("Dans l’appli", "In the app"), A.pg.slice(0, 3).map(x => ligne(`data-rp="${toutesPages().indexOf(x)}"`, x[1], L(x[2], x[3]), "", "var(--soft)"))) };
  if (rien) RQ.res = [];
  Z.innerHTML = [...new Set([A.direct, "se", "ex", "pg"])].filter(Boolean).map(k => G[k]).join("");
}
