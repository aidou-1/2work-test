/* ============ LIGUES ET SAISONS : rangs Bronze → Légende, îles à explorer, missions, vitrine ============
   Comme les niveaux (js/jeu.js), tout se déduit de l'historique : aucune donnée nouvelle à collecter, rien à migrer ni à perdre.
   - Saison : 8 semaines (à partir du lundi 30/11/2026), chacune sur une île. L'« XP de saison » (XP des séances et des défis de la
     semaine, + 40 par badge gagné pendant la saison, + 150 par mission réussie) fait avancer sur un chemin de 30 étapes.
   - Ligue : points de rang (PR) gagnés pendant la saison, plafonnés par jour pour ne jamais pousser à en faire trop ; à la saison
     suivante, on repart deux ligues plus bas. Le meilleur rang jamais atteint débloque titres, auras et décors pour toujours.
   - Récompenses de l'île : articles de l'onglet Moi (prix « x », comme les exploits) et ◆ ajoutés au solde de la boutique.
   Clés d'affichage seulement : « rangVu » (dernier rang fêté), « saisonVue » (dernière île présentée), « passVu » (étapes ouvertes). */
const SAISON0 = "2026-11-30", JOURS_SAISON = 56, ETAPE_XP = 100, NB_ETAPES = 30;
// [id, nom FR, EN, « de … » FR, EN, couleur vive, claire, sombre, mer, terre, rivage, titre de l'étape 3 FR, EN, accroche FR, EN]
const MONDES = [
  ["givre", "Île de Givre", "Frost Isle", "de Givre", "Frost", "#38BDF8", "#E0F2FE", "#0C4A6E", "#082236", "#CFE6F5", "#F2FAFF", "Brise-glace", "Icebreaker", "Glaciers, aurores et vent du nord : la régularité fait fondre la glace.", "Glaciers, auroras and north wind: consistency melts the ice."],
  ["braise", "Île Braise", "Ember Isle", "de Braise", "Ember", "#F97316", "#FFEDD5", "#7C2D12", "#1A0A06", "#3A1B12", "#7C2D12", "Cœur de braise", "Ember heart", "Volcan, coulées de lave et roches brûlantes : chaque séance attise le feu.", "Volcano, lava flows and burning rocks: every workout stokes the fire."],
  ["orage", "Archipel Orage", "Storm Archipelago", "d’Orage", "Storm", "#A855F7", "#F3E8FF", "#3B0764", "#0E0820", "#2C1D4A", "#4C3A78", "Foudroyant", "Thunderstruck", "Îles suspendues et éclairs violets : l’énergie se gagne séance après séance.", "Floating isles and violet lightning: energy is earned workout after workout."],
  ["abysse", "Récif Abysse", "Abyss Reef", "de l’Abysse", "Abyss", "#14B8A6", "#CCFBF1", "#042F2E", "#021617", "#0E3B38", "#1D6B64", "Plongeur", "Deep diver", "Coraux, bulles et lumière des profondeurs : respire, récupère, remonte.", "Corals, bubbles and deep-sea light: breathe, recover, rise."],
  ["solstice", "Île Solstice", "Solstice Isle", "du Solstice", "Solstice", "#FACC15", "#FEF9C3", "#713F12", "#0B4A66", "#5E9E45", "#FDE68A", "Solaire", "Sunlit", "Palmiers, temple du soleil et longues journées : profite de la lumière pour bouger.", "Palms, a sun temple and long days: use the light to move."],
  ["eclipse", "Cratère Éclipse", "Eclipse Crater", "d’Éclipse", "Eclipse", "#F43F5E", "#FFE4E6", "#4C0519", "#10050A", "#2A1119", "#4C1D2A", "Ombre", "Shadow", "Obsidienne, cratère et soleil masqué : les plus réguliers brillent dans le noir.", "Obsidian, a crater and a hidden sun: the most consistent shine in the dark."]];
// ligues : [id, FR, EN, couleur, claire, sombre] ; 3 divisions (III, II, I) par ligue, puis Légende
const LIGUES = [["bronze", "Bronze", "Bronze", "#CD7F32", "#F6C08C", "#5C3412"], ["argent", "Argent", "Silver", "#B8C2D0", "#F8FAFC", "#475569"], ["or", "Or", "Gold", "#F5B301", "#FDE68A", "#78350F"],
  ["cristal", "Cristal", "Crystal", "#2DD4BF", "#CCFBF1", "#115E59"], ["diamant", "Diamant", "Diamond", "#60A5FA", "#DBEAFE", "#1E3A8A"], ["titane", "Titane", "Titanium", "#C9F26B", "#F7FEE7", "#1A2E05"], ["legende", "Légende", "Legend", "#F43F5E", "#FFE4E6", "#4C0519"]];
const SEUILS_PR = [0, 150, 300, 500, 700, 900, 1150, 1400, 1650, 1950, 2250, 2550, 2900, 3250, 3600, 4000, 4400, 4800, 5300];
const PR_JOUR = 150, PR_SEANCE = 100, PR_DEFI = 40, PR_REGULIER = 60;
const numJ = j => Math.round(new Date(j + "T12:00") / 864e5);
const saisonDe = j => Math.floor((numJ(j) - numJ(SAISON0)) / JOURS_SAISON) + 1;
const kCourant = () => Math.max(1, saisonDe(jourCle()));
function infoSaison(k = kCourant()) {
  const deb = decaler(SAISON0, (k - 1) * JOURS_SAISON), fin = decaler(deb, JOURS_SAISON - 1), M = MONDES[(k - 1) % MONDES.length], tour = Math.floor((k - 1) / MONDES.length);
  return { k, deb, fin, M, nom: L(M[1], M[2]) + (tour ? " " + (tour + 1) : ""), de: L(M[3], M[4]) + (tour ? " " + (tour + 1) : ""), reste: Math.max(0, numJ(fin) - numJ(jourCle()) + 1) };
}
const rangDe = pr => { let i = 0; while (i < SEUILS_PR.length - 1 && pr >= SEUILS_PR[i + 1]) i++; return i; };
const ligueDe = i => Math.min(6, Math.floor(i / 3));
const nomRang = (i, pr) => { const G = LIGUES[ligueDe(i)]; return L(G[1], G[2]) + (i >= 18 ? (pr >= 5800 ? " ★" + Math.floor((pr - 5300) / 500) : "") : " " + ["III", "II", "I"][i % 3]); };
const fmt = n => Math.round(n).toLocaleString(L("fr-FR", "en-GB"));

/* --- Missions : 6 par saison, tirées d'une réserve selon le numéro de la saison (les mêmes pour tout le monde) --- */
const semainesActives = s => { const m = {}; s.forEach(x => (m[lundiDe(x.j)] = m[lundiDe(x.j)] || new Set()).add(x.j)); return Object.values(m).map(e => e.size); };
const MISSIONS = [   // [FR, EN, cible, mesure(séances de la saison, défis de ses semaines)]
  ["12 séances sur l’île", "12 workouts on the isle", 12, s => s.length], ["300 minutes d’entraînement", "300 minutes of training", 300, s => minDe(s)],
  ["3 sports différents", "3 different sports", 3, s => new Set(s.filter(x => x.c && CATS[x.c]).map(x => x.c)).size],
  ["5 retours au calme ou séances de souffle", "5 cool-downs or breathing sessions", 5, s => s.filter(x => ["calme", "souffle"].includes(x.m)).length],
  ["Une semaine à 4 jours actifs", "A week with 4 active days", 4, s => Math.max(0, ...semainesActives(s))],
  ["Les 3 défis d’une même semaine", "All 3 challenges in one week", 3, (s, D) => Math.max(0, ...D.map(d => d.filter(x => x.ok).length))],
  ["3 séances avant 9 h", "3 workouts before 9 am", 3, s => s.filter(x => x.hr < 9).length], ["4 séances de cardio ou de Tabata", "4 cardio or Tabata sessions", 4, s => s.filter(estCardio).length],
  ["6 séances de renfo ou de salle", "6 strength or gym sessions", 6, s => s.filter(x => ["seance", "salle"].includes(x.m)).length],
  ["6 échauffements", "6 warm-ups", 6, s => s.filter(x => x.m === "echauffement").length], ["20 jours actifs", "20 active days", 20, s => new Set(s.map(x => x.j)).size]];
const missionsDe = (k, s, D) => Array.from({ length: 6 }, (_, i) => { const n = (k * 5 + i * 2) % MISSIONS.length, [fr, en, cible, mes] = MISSIONS[n], v = Math.min(cible, mes(s, D)); return { fr, en, cible, v, ok: v >= cible, n }; });
// image 3D du jeu (js/images-moi.js) si elle existe déjà : sinon le dessin reste
const imJeu = (cat, id) => typeof imageMoi === "function" && imageMoi(cat, id);

/* --- Calcul d'une saison et de toute la carrière (mis en cache : la boutique le demande pour chaque article) --- */
function calcSaison(k, h, base, tr) {
  const I = infoSaison(k), auj = jourCle(), s = h.filter(x => x.j >= I.deb && x.j <= I.fin);
  const lundis = Array.from({ length: JOURS_SAISON / 7 }, (_, i) => decaler(I.deb, i * 7)).filter(l => l <= auj), D = lundis.map(l => defisSemaine(l, h)), ok = D.map(d => d.filter(x => x.ok).length);
  const badges = Object.values(tr).filter(d => d >= I.deb && d <= I.fin).length, M = missionsDe(k, s, D), jour = {};
  s.forEach(x => jour[x.j] = (jour[x.j] || 0) + Math.min(PR_SEANCE, xpSeance({ ...x, bx: 0 })));
  const B = combats(I, s, D), xp = s.reduce((t, x) => t + xpSeance(x), 0) + ok.reduce((t, n) => t + n * 50 + (n === 3 ? 50 : 0), 0) + badges * 40 + M.filter(m => m.ok).length * 150 + xpCombats(B);
  const gain = Object.values(jour).reduce((t, v) => t + Math.min(PR_JOUR, v), 0) + ok.reduce((t, n) => t + n * PR_DEFI, 0) + semainesActives(s).filter(n => n >= 3).length * PR_REGULIER;
  return { k, I, s, xp, etape: Math.floor(xp / ETAPE_XP), base, gain, pr: base + gain, idx: rangDe(base + gain), M, badges, B };
}
let RGC = { cle: "", v: null };
// saisons finies : leur bilan est figé dans « saisonsFinies », pour que l'historique raccourci (3000 séances au plus) ne retire jamais un rang ni une récompense
function etatJeu(h = histLu()) {
  assurerIles();
  const der = h[h.length - 1], tr = lire("trophees") || "", cle = [h.length, der ? der.j + der.s + der.m : "", h.reduce((t, x) => t + (x.s || 0), 0), jourCle(), tr.length, lire("saisonsFinies") || ""].join("|");
  if (RGC.cle === cle) return RGC.v;
  const T = lireJSON("trophees", {}), F = lireJSON("saisonsFinies", {}), kc = kCourant(), S = []; let base = 0, figer = false;
  for (let k = 1; k <= kc; k++) {
    const c = calcSaison(k, h, base, T), f = F[k];
    if (f) { (f.b || []).forEach(w => { const g = w === 7 ? c.B.F : c.B.G[w - 1]; if (g && !g.ko) Object.assign(g, { ko: true, d: g.pv }); }); c.xp = Math.max(c.xp, f.xp); c.etape = Math.floor(c.xp / ETAPE_XP); c.pr = Math.max(c.pr, f.pr); c.idx = rangDe(c.pr); }
    const b = vaincus(c.B);
    if (k < kc && h.length && (!f || f.xp < c.xp || f.pr < c.pr || (f.b || []).length < b.length)) { F[k] = { xp: c.xp, pr: c.pr, b }; figer = true; }
    S.push(c); base = SEUILS_PR[Math.max(0, c.idx - 6)];
  }
  if (figer) stocker("saisonsFinies", JSON.stringify(F));
  RGC = { cle, v: { S, cur: S[S.length - 1], best: Math.max(...S.map(c => c.idx)), etapeMax: Math.max(...S.map(c => c.etape)) } };
  return RGC.v;
}

/* --- Récompenses de l'île : article aux étapes clés, coffre toutes les 5 étapes, ◆ sinon ; au-delà de 30, un coffre de 15 ◆ tous les 300 XP --- */
const ETAPES_ART = { 3: "titre", 7: "aura", 9: "bas", 12: "mur", 14: "chaus", 18: "tee", 21: "sol", 24: "acc", 27: "titre2", 30: "relique" };
// coffres à rareté : tirage fixé par la saison et l'étape (le même à chaque calcul, impossible à relancer)
const RARETES = [["commun", "Commun", "Common", "#94A3B8", 30], ["rare", "Rare", "Rare", "#38BDF8", 50], ["epique", "Épique", "Epic", "#A855F7", 80], ["legendaire", "Légendaire", "Legendary", "#F5B301", 140]];
const rareteDe = (graine, min = 0) => { let v = Math.imul(graine ^ 0x9e3779b9, 0x85ebca6b); v ^= v >>> 13; v = Math.imul(v, 0xc2b2ae35); v ^= v >>> 16; const p = (v >>> 0) % 100; return Math.max(min, p < 50 ? 0 : p < 80 ? 1 : p < 95 ? 2 : 3); };
const coffreR = (rar, extra = {}) => ({ t: "coffre", rar, n: RARETES[rar][4], ...extra });
const recompense = (k, e) => ETAPES_ART[e] ? { t: "art", id: "S" + k + "_" + ETAPES_ART[e] } : e % 5 === 0 ? coffreR(rareteDe(k * 97 + e)) : { t: "pieces", n: 5 + e };
const bonusFin = c => c.xp > NB_ETAPES * ETAPE_XP ? Math.floor((c.xp - NB_ETAPES * ETAPE_XP) / 300) : 0;
function piecesIle(h = histLu()) {
  return etatJeu(h).S.reduce((t, c) => { for (let e = 1; e <= Math.min(NB_ETAPES, c.etape); e++) { const r = recompense(c.k, e); if (r.n) t += r.n; } return t + bonusFin(c) * 15 + piecesCombats(c.B); }, 0) + (typeof piecesFete === "function" ? piecesFete(h) : 0);
}
// les articles de chaque île, créés pour toutes les saisons jusqu'à la saison en cours (ils restent à toi pour toujours)
function articlesIle(k) {
  const I = infoSaison(k), [, , , de, en, c1, c2, c3, , , , tf, te] = I.M, p = "S" + k + "_", n = k > MONDES.length ? " " + (Math.floor((k - 1) / MONDES.length) + 1) : "", nom = (f, e) => [f + " " + de + n, en + " " + e + n];
  const A = [[p + "titre", "titre", tf + n, te + n, "x", c1], [p + "aura", "aura", ...nom("Aura", "aura"), "x", c1], [p + "bas", "bas", ...nom("Short", "shorts"), "x", c3, k % 2], [p + "mur", "mur", ...nom("Mur", "wall"), "x", k % 2 ? "neon" : "uni", c3, c1],
    [p + "chaus", "chaus", ...nom("Baskets", "trainers"), "x", c1, c2], [p + "tee", "tee", ...nom("Maillot", "jersey"), "x", c1, k % 3, 2], [p + "sol", "sol", ...nom("Sol", "floor"), "x", "dalles", c3, c1],
    [p + "acc", "acc", ...nom("Bandeau", "headband"), "x", "bandeau", c1], [p + "titre2", "titre", "Conquérant " + de + n, en + " conqueror" + n, "x", c2], [p + "relique", "obj", ...nom("Relique", "relic"), "x", 1]];
  A.forEach(x => { x.saison = k; x.etape = +Object.keys(ETAPES_ART).find(e => p + ETAPES_ART[e] === x[0]); EXPLOITS[x[0]] = [I.M[1] + n + " · étape " + x.etape, I.M[2] + n + " · step " + x.etape, h => { const c = etatJeu(h).S[k - 1]; return !!c && c.etape >= x.etape; }]; });
  const [, , , , tF, tE] = BOSS[I.M[0]], ko = h => { const c = etatJeu(h).S[k - 1]; return !!c && c.B.F.ko; };
  [[p + "tombeur", "titre", tF + n, tE + n, "x", c1], [p + "trophee", "obj", "Trophée · " + BOSS[I.M[0]][2] + n, BOSS[I.M[0]][3] + " trophy" + n, "x", 0]].forEach(x => { x.saison = k; x.boss = 1; A.push(x); EXPLOITS[x[0]] = ["Vaincre " + BOSS[I.M[0]][2] + n, "Defeat the " + BOSS[I.M[0]][3] + n, ko]; });
  // trophée de boss : la tête du boss sur un écusson, au mur
  OBJETS[p + "trophee"] = `<g transform="translate(246 92)"><path d="M6 0h52l-4 44-22 14-22-14z" fill="#5B3A1A" stroke="#3B2410" stroke-width="2"/><svg x="4" y="2" width="56" height="50" viewBox="30 40 180 170">${bossSvg(I.M, 1, "", true)}</svg></g>`;
  // relique : cristal flottant sur un socle, à la couleur de l'île, au premier plan à gauche
  OBJETS[p + "relique"] = `<g transform="translate(8 0)"><ellipse cx="34" cy="290" rx="26" ry="5" fill="#000" opacity=".3"/><path d="M14 262h40l-4 26H18z" fill="${c3}"/><rect x="10" y="256" width="48" height="8" rx="3" fill="${melange(c3, "#FFFFFF", .25)}"/>
    <ellipse cx="34" cy="226" rx="20" ry="20" fill="${c1}" opacity=".25"/><path d="M34 200l12 18-12 26-12-26z" fill="${c1}" stroke="${c2}" stroke-width="1.5" stroke-linejoin="round"/><path d="M34 200v44M22 218h24" stroke="${c2}" stroke-width="1" opacity=".7"/><path d="M28 210l6-8 3 6z" fill="#fff" opacity=".7"/></g>`;
  return A;
}
// récompenses de ligue : débloquées par le meilleur rang jamais atteint, toutes saisons confondues
const RECOMP_LIGUE = [[3, ["L1", "titre", "Argent", "Silver", "x", "#B8C2D0"]], [6, ["L2", "titre", "Or", "Gold", "x", "#F5B301"]], [6, ["L2b", "acc", "Bandeau de ligue d’or", "Gold league headband", "x", "bandeau", "#F5B301"]],
  [9, ["L3", "titre", "Cristal", "Crystal", "x", "#2DD4BF"]], [9, ["L3a", "aura", "Aura de cristal", "Crystal aura", "x", "#2DD4BF"]], [12, ["L4", "titre", "Diamant", "Diamond", "x", "#60A5FA"]], [12, ["L4a", "aura", "Aura de diamant", "Diamond aura", "x", "#60A5FA"]],
  [12, ["L4c", "chaus", "Baskets diamant", "Diamond trainers", "x", "#60A5FA", "#F8FAFC"]], [15, ["L5", "titre", "Titane", "Titanium", "x", "#C9F26B"]], [15, ["L5a", "aura", "Aura de titane", "Titanium aura", "x", "#C9F26B"]],
  [15, ["L5m", "mur", "Hangar titane", "Titanium hangar", "x", "neon", "#141619", "#C9F26B"]], [18, ["L6", "titre", "Légende", "Legend", "x", "#F43F5E"]], [18, ["L6a", "aura", "Aura de légende", "Legend aura", "x", "#F43F5E"]],
  [18, ["L6t", "tee", "Armure de légende", "Legend armour", "x", "#4C0519", 2, 2]], [18, ["L6s", "sol", "Arène de légende", "Legend arena", "x", "dalles", "#111827", "#BE123C"]]];
RECOMP_LIGUE.forEach(([i, x]) => { x.ligue = i; ARTICLES.push(x); EXPLOITS[x[0]] = ["Atteindre " + LIGUES[ligueDe(i)][1], "Reach " + LIGUES[ligueDe(i)][2], h => etatJeu(h).best >= i]; });
ARTICLES.push(["P1", "titre", "Pionnier", "Pioneer", "x", "#94A3B8"]); EXPLOITS.P1 = ["Une séance avant la saison 1", "A workout before season 1", h => h.some(x => x.j < SAISON0)];
// articles des îles créés à la demande : si l'appli reste ouverte au changement de saison, la nouvelle île a aussi les siens
let kCree = 0;
function assurerIles() { const kc = kCourant(); while (kCree < kc) ARTICLES.push(...articlesIle(++kCree)); }
// la boutique ne montre que l'île en cours, la fête qui approche, les maîtrises des sports pratiqués, et tout ce que tu as déjà gagné
const articleVisible = (x, B) => { assurerIles(); if (typeof assurerFete === "function") assurerFete(); const a = x.saison ? x.saison === kCourant() : x.fete ? x.fete === infoFete().an && feteVisible() : x.maitrise ? maitrises().some(m => m.c === x.maitrise) : true; return a || possede(x[0], B); };

/* --- Badges liés aux ligues et aux îles (js/progres.js) --- */
TROPHEES.push(["lgOr", "Ligue d’or", "Gold league", "Atteins le rang Or pendant une saison", "Reach Gold rank during a season", 2, "Or", S => etatJeu(S.h).best >= 6],
  ["lgDiam", "Diamant brut", "Rough diamond", "Atteins le rang Diamant", "Reach Diamond rank", 3, "◆", S => etatJeu(S.h).best >= 12],
  ["lgLeg", "Légende vivante", "Living legend", "Atteins le rang Légende", "Reach Legend rank", 3, "♛", S => etatJeu(S.h).best >= 18],
  ["ile10", "Explorateur", "Explorer", "Atteins l’étape 10 d’une île", "Reach step 10 on an isle", 1, "10", S => etatJeu(S.h).etapeMax >= 10],
  ["ile30", "Île conquise", "Isle conquered", "Termine les 30 étapes d’une île", "Complete all 30 steps of an isle", 3, "30", S => etatJeu(S.h).etapeMax >= 30],
  ["gard6", "Chasseur de gardiens", "Guardian hunter", "Bats les 6 gardiens d’une île", "Defeat all 6 guardians of an isle", 2, "6", S => etatJeu(S.h).S.some(c => c.B.G.every(g => g.ko))],
  ["boss1", "Tombeur de boss", "Boss slayer", "Bats le boss d’une île", "Defeat an isle boss", 3, "K.O.", S => etatJeu(S.h).S.some(c => c.B.F.ko)],
  ["mis6", "Mission accomplie", "Mission accomplished", "Réussis les 6 missions d’une saison", "Complete all 6 missions of a season", 2, "6/6", S => etatJeu(S.h).S.some(c => c.M.every(m => m.ok))]);
Object.assign(AVANCE, { lgOr: S => etatJeu(S.h).best / 6, lgDiam: S => etatJeu(S.h).best / 12, lgLeg: S => etatJeu(S.h).best / 18, ile10: S => etatJeu(S.h).etapeMax / 10, ile30: S => etatJeu(S.h).etapeMax / 30,
  mis6: S => Math.max(...etatJeu(S.h).S.map(c => c.M.filter(m => m.ok).length)) / 6, gard6: S => Math.max(...etatJeu(S.h).S.map(c => c.B.G.filter(g => g.ko).length)) / 6,
  boss1: S => Math.max(...etatJeu(S.h).S.map(c => c.B.F.d / c.B.F.pv)) });

/* --- Couleurs : mélange de deux couleurs hexadécimales (les dessins SVG n'acceptent pas color-mix partout) --- */
function melange(a, b, t) { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }

/* --- Icônes (trait 2 px, dans l'esprit des icônes de l'appli) --- */
const ICO_RG = { pieces: '<path d="M12 3l7 9-7 9-7-9z"/><path d="M12 3v18M5 12h14" opacity=".45"/>', coffre: '<path d="M4 10h16v10H4z"/><path d="M4 10V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2"/><path d="M10 10v4h4v-4"/>',
  tee: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>', bas: '<path d="M5 4h14l1 15h-6l-2-8-2 8H4z"/>', chaus: '<path d="M3 17c0-4 1-9 4-9 2 0 2 3 5 4s8 1 9 4v2H3z"/><path d="M3 19h18"/>',
  aura: '<path d="M12 3l2 6.5L20.5 12 14 14.5 12 21l-2-6.5L3.5 12 10 9.5z"/>', titre: '<path d="M3 4h10l8 8-8 8-10-10z"/><circle cx="8" cy="9" r="1.5"/>', mur: '<path d="M3 5h18v14H3zM3 12h18M8 5v7M16 5v7M12 12v7"/>',
  sol: '<path d="M3 15l9-5 9 5-9 5z"/><path d="M7.5 12.5l9 5M16.5 12.5l-9 5"/>', acc: '<path d="M4 12c0-4 4-7 8-7s8 3 8 7"/><path d="M3 12h18v3H3z"/>', obj: '<path d="M12 3l5 7-5 9-5-9z"/><path d="M7 21h10"/>',
  ligue: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', ile: '<path d="M3 18c3-2 6-2 9 0s6 2 9 0"/><path d="M8 15c0-4 2-8 4-9 2 1 4 5 4 9"/><path d="M12 6V3l3 1-3 1"/>',
  mission: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', vitrine: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  missions: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', boss: '<path d="M5 11a7 7 0 0 1 14 0v4l-2 2v3h-3v-2h-4v2H7v-3l-2-2z"/><circle cx="9.5" cy="11.5" r="1.5"/><circle cx="14.5" cy="11.5" r="1.5"/><path d="M5 7 3 3l5 2M19 7l2-4-5 2"/>',
  maitrise: '<circle cx="12" cy="9" r="6"/><path d="M12 6l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>', partage: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', verrou: '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', ok: '<path d="M5 12l5 5L20 7"/>', temps: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', badge: '<path d="M12 2l8 4.5v9L12 22l-8-6.5v-9z"/>' };
const icoRg = (n, cl = "") => `<svg class="ico-rg ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO_RG[n] || ICO_RG.pieces}</svg>`;

/* --- Emblèmes de ligue : une forme par ligue, plus riche à chaque palier ; les divisions en chevrons sous l'emblème --- */
let EMB_N = 0;
function embleme(i, cl = "") {
  const t = ligueDe(i), [, , , c1, c2, c3] = LIGUES[t], u = "e" + (++EMB_N), g = `url(#${u}g)`, gi = `url(#${u}i)`, sh = `url(#${u}s)`;
  const prisme = t === 6 ? `<linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F43F5E"/><stop offset=".3" stop-color="#F97316"/><stop offset=".5" stop-color="#FACC15"/><stop offset=".7" stop-color="#22D3EE"/><stop offset="1" stop-color="#A855F7"/></linearGradient>` : "";
  const defs = `<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
    <linearGradient id="${u}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c3}"/><stop offset="1" stop-color="${c1}"/></linearGradient><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>${prisme}</defs>`;
  const bouclier = "M60 22L90 32V58C90 81 76 95 60 103C44 95 30 81 30 58V32Z", miroir = x => x + `<g transform="translate(120 0) scale(-1 1)">${x}</g>`;
  const ailes = n => miroir(Array.from({ length: n }, (_, k) => `<path d="M36 ${36 + k * 12}Q${14 - k * 4} ${26 + k * 13} ${4 + k * 3} ${38 + k * 15}Q${20 - k * 2} ${46 + k * 13} 36 ${48 + k * 12}Z" fill="${g}" stroke="${c3}" stroke-width="1.4" stroke-linejoin="round" opacity="${1 - k * .14}"/>`).reverse().join(""));
  const laurier = miroir(Array.from({ length: 7 }, (_, k) => { const a = (112 + k * 21) * Math.PI / 180, x = (60 + Math.cos(a) * 45).toFixed(1), y = (66 + Math.sin(a) * 45).toFixed(1); return `<ellipse cx="${x}" cy="${y}" rx="8" ry="3.4" transform="rotate(${(112 + k * 21 + 90 + 28).toFixed(0)} ${x} ${y})" fill="${g}" stroke="${c3}" stroke-width="1"/>`; }).join(""));
  const reflet = `<path d="M34 34L60 25L86 34V52C74 46 46 46 34 54Z" fill="${sh}" opacity=".55"/>`;
  const div = i >= 18 ? `<path d="M60 104l4 8 9 1-6.5 6 1.6 8.6L60 123l-8.1 4.6 1.6-8.6L47 113l9-1z" fill="#FDE047" stroke="${c3}" stroke-width="1.2"/>`
    : Array.from({ length: 3 - i % 3 }, (_, k, nb = 3 - i % 3) => `<path d="M${60 - (nb - 1) * 9 + k * 18 - 7} 106l7 6 7-6" fill="none" stroke="${c2}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const corps = [
    `<circle cx="60" cy="62" r="38" fill="${g}" stroke="${c3}" stroke-width="3"/><circle cx="60" cy="62" r="28" fill="${gi}" stroke="${c2}" stroke-width="1.5" opacity=".9"/>${[0, 90, 180, 270].map(a => `<circle cx="${60 + Math.cos(a * Math.PI / 180) * 33}" cy="${62 + Math.sin(a * Math.PI / 180) * 33}" r="2.4" fill="${c2}"/>`).join("")}<path d="M60 44l5 11 12 1.5-9 8 2.5 12L60 71l-10.5 5.5 2.5-12-9-8 12-1.5z" fill="${c2}" stroke="${c3}" stroke-width="1.2"/><path d="M28 50a34 34 0 0 1 64 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`,
    `${ailes(2)}<path d="${bouclier}" fill="${g}" stroke="${c3}" stroke-width="3"/><path d="M60 32L80 39V58C80 74 71 84 60 90C49 84 40 74 40 58V39Z" fill="${gi}" opacity=".85"/><path d="M60 42l4 10 10 1-8 7 2.5 10L60 65l-8.5 5 2.5-10-8-7 10-1z" fill="${c2}"/>${reflet}`,
    `${laurier}<path d="M44 22l6 8 10-12 10 12 6-8 2 14H42z" fill="${g}" stroke="${c3}" stroke-width="1.5" stroke-linejoin="round"/><path d="${bouclier}" fill="${g}" stroke="${c3}" stroke-width="3" transform="translate(0 6) scale(1 .94)"/><path d="M60 40l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="${c2}" stroke="${c3}" stroke-width="1"/>${reflet}`,
    `<path d="M24 54l10-14 4 22-8 10zM96 54l-10-14-4 22 8 10z" fill="${g}" stroke="${c3}" stroke-width="1.5" stroke-linejoin="round" opacity=".9"/><path d="M60 12L86 34L80 92L60 108L40 92L34 34Z" fill="${g}" stroke="${c3}" stroke-width="3" stroke-linejoin="round"/>
     <path d="M60 12L60 108M34 34L60 52L86 34M40 92L60 72L80 92M60 52V72" fill="none" stroke="${c2}" stroke-width="1.3" opacity=".8"/><path d="M60 12L86 34L60 52L34 34Z" fill="${sh}" opacity=".6"/>`,
    `${ailes(3)}<path d="M28 42L42 26H78L92 42L60 102Z" fill="${g}" stroke="${c3}" stroke-width="3" stroke-linejoin="round"/><path d="M28 42H92M42 26L50 42L60 26L70 42L78 26M50 42L60 102L70 42" fill="none" stroke="${c2}" stroke-width="1.4" opacity=".85"/><path d="M42 26H78L92 42H28Z" fill="${sh}" opacity=".7"/>`,
    `<ellipse cx="60" cy="62" rx="56" ry="15" transform="rotate(-18 60 62)" fill="none" stroke="${c1}" stroke-width="4" opacity=".55"/><path d="M60 16L98 38V84L60 106L22 84V38Z" fill="${g}" stroke="${c3}" stroke-width="3" stroke-linejoin="round"/><path d="M60 30L86 45V77L60 92L34 77V45Z" fill="${gi}" opacity=".9"/>
     <circle cx="60" cy="61" r="13" fill="${c2}" opacity=".95"/><circle cx="60" cy="61" r="7" fill="${c1}"/><path d="M6.7 79.3A56 15 -18 0 0 113.3 44.7" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round"/><circle cx="113" cy="45" r="4.5" fill="${c2}"/><path d="M60 16L98 38L60 50L22 38Z" fill="${sh}" opacity=".55"/>`,
    `${Array.from({ length: 12 }, (_, k) => `<path d="M60 62L${(60 + Math.cos(k * Math.PI / 6) * (k % 2 ? 40 : 56)).toFixed(1)} ${(62 + Math.sin(k * Math.PI / 6) * (k % 2 ? 40 : 56)).toFixed(1)}L${(60 + Math.cos(k * Math.PI / 6 + .18) * 20).toFixed(1)} ${(62 + Math.sin(k * Math.PI / 6 + .18) * 20).toFixed(1)}Z" fill="url(#${u}p)" opacity=".85"/>`).join("")}
     <path d="M42 26l6 9 12-16 12 16 6-9 3 16H39z" fill="#FDE047" stroke="${c3}" stroke-width="1.5" stroke-linejoin="round"/><path d="${bouclier}" fill="url(#${u}p)" stroke="${c3}" stroke-width="3" transform="translate(0 8) scale(1 .92)"/><path d="M60 38c8 8 14 16 8 27-2 4-6 6-8 6 4-6 0-11-3-14 0 5-4 8-6 6-3-8 6-15 9-25z" fill="#fff" opacity=".9"/>${reflet}`][t];
  const im = typeof imageMoi === "function" && imageMoi("emblemes_ligue", LIGUES[t][0]);
  return `<svg class="rg-emb t-${LIGUES[t][0]} ${cl}" viewBox="0 0 120 130" role="img" aria-label="${nomRang(i)}">${defs}${im ? `<image href="${im}" x="-4" y="-2" width="128" height="112"/>` : corps}${div}</svg>`;
}

/* --- Sons et vibrations du jeu (respectent le volume, le mode muet et le réglage des vibrations) --- */
const SON_RG = {
  tap: () => bip(740, 50, .07, "triangle"),
  etape: () => { [784, 988, 1319].forEach((f, i) => bip(f, 140, .12, "triangle", i * .07)); vibrer([20, 30, 40]); },
  coffre: () => { glisse(260, 2600, 520, .16); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => bip(f, 240, .1, "sine", .38 + i * .055)); vibrer([30, 40, 30, 40, 120]); },
  impact: fort => { bip(62, fort ? 600 : 380, .42, "sine", 0, .002); bip(98, 300, .28, "triangle", 0, .002); glisse(2200, 90, fort ? 520 : 360, .24); vibrer(fort ? [120, 40, 60, 40, 220] : [80, 40, 120]); },
  fanfare: t => { const k = 1 + t * .045, A = [392, 494, 587, 784].map(f => f * k); A.forEach((f, i) => bip(f, 210, .13, "triangle", .5 + i * .11)); A.slice(1).forEach(f => [[1, .12], [2, .04]].forEach(([r, v]) => bip(f * r, 1300, v, "sine", .98, .02))); if (t >= 4) [1568, 2093, 2637].forEach((f, i) => bip(f * k, 500, .05, "sine", 1.3 + i * .09)); },
  // coffre : cliquetis pendant qu'il tremble, puis ouverture d'autant plus riche que la rareté est haute
  coffreRar: r => { const t0 = 1.1 + r * .25; for (let k = 0; k < 5 + r * 2; k++) bip(180 + (k % 2) * 40, 60, .1, "square", k * t0 / (5 + r * 2), .003);
    setTimeout(() => { glisse(300, 3000, 500 + r * 150, .18); [523, 659, 784, 1047, 1319, 1568, 2093].slice(0, 3 + r).forEach((f, i) => bip(f, 260, .11, "triangle", i * .06)); if (r >= 2) [1047, 1319, 1568].forEach(f => bip(f, 1400, .05, "sine", .4)); vibrer(r >= 3 ? [150, 50, 80, 50, 250] : [60, 40, 120]); }, t0 * 1000);
    vibrer(Array.from({ length: 5 + r * 2 }, (_, k) => k % 2 ? 60 : 30)); },
  coup: fort => { glisse(900, 120, 160, .22); bip(110, 160, .32, "square", 0, .002); bip(70, 260, .3, "sine", .02, .002); vibrer(fort ? [60, 30, 90] : [45]); },
  rugit: () => { glisse(260, 70, 900, .2); bip(82, 700, .18, "sawtooth", .05, .05); bip(123, 600, .1, "sawtooth", .1, .05); },
  ko: () => { glisse(1600, 60, 900, .24); [784, 659, 523, 392].forEach((f, i) => bip(f, 160, .1, "triangle", i * .1)); setTimeout(() => SON_RG.fanfare(3), 900); vibrer([200, 60, 120, 60, 300]); },
  saison: () => { glisse(180, 1400, 900, .14); [330, 440, 554, 659, 880].forEach((f, i) => bip(f, 600, .09, "sine", .3 + i * .16)); vibrer([40, 80, 40, 80, 160]); }
};

/* --- Combats de l'île : un gardien par semaine (semaines 1 à 6), puis le boss (semaines 7 et 8) ---
   Chaque séance inflige ses XP en dégâts, 150 au plus par jour (comme les PR : le repos ne coûte rien) ; chaque défi réussi, 50.
   Gardien K.O. : +100 XP de saison et un coffre (rare, épique ou légendaire). Chaque gardien vaincu retire 75 PV au boss. Boss K.O. : +300 XP, un coffre
   légendaire, un titre et son trophée pour le home gym. */
const PV_GARDIEN = 250, PV_BOSS = 1000, DEGATS_JOUR = 150;
// [gardien FR, EN, boss FR, EN, titre FR, EN]
const BOSS = { givre: ["Loup de givre", "Frost wolf", "Yéti des glaces", "Ice yeti", "Chasseur de yéti", "Yeti hunter"], braise: ["Salamandre", "Salamander", "Titan de lave", "Lava titan", "Briseur de titan", "Titan breaker"],
  orage: ["Corbeau d’orage", "Storm raven", "Hydre d’orage", "Storm hydra", "Tueur d’hydre", "Hydra slayer"], abysse: ["Méduse des abysses", "Abyss jellyfish", "Kraken", "Kraken", "Dompteur de kraken", "Kraken tamer"],
  solstice: ["Scarabée d’or", "Golden scarab", "Sphinx solaire", "Sun sphinx", "Vainqueur du sphinx", "Sphinx victor"], eclipse: ["Ombre errante", "Wandering shade", "Spectre d’obsidienne", "Obsidian wraith", "Chasseur d’ombres", "Shadow hunter"] };
// histoire de chaque gardien et de chaque boss (affichée sous la barre de vie)
const HISTOIRE = {
  givre: ["Il rôde dans les glaciers et ne lâche jamais sa proie : seule la régularité le fait reculer.", "It prowls the glaciers and never lets go: only consistency drives it back.", "Le gardien des neiges éternelles. Il se réveille quand l’île gèle et ne tombe que face à ceux qui bougent chaque semaine.", "Keeper of the eternal snow. It wakes when the isle freezes and only falls to those who move every week."],
  braise: ["Née dans la lave, elle se nourrit des journées passées assis.", "Born in lava, it feeds on days spent sitting.", "Un colosse de roche en fusion. Chaque séance fissure sa carapace un peu plus.", "A colossus of molten rock. Every workout cracks its shell a little more."],
  orage: ["Il annonce la tempête et fuit devant ceux qui gardent le rythme.", "It heralds the storm and flees from those who keep the pace.", "Trois têtes, trois éclairs : il faut frapper souvent pour l’atteindre.", "Three heads, three bolts: you have to strike often to reach it."],
  abysse: ["Elle dérive dans le noir et engourdit les sportifs distraits.", "It drifts in the dark and numbs distracted athletes.", "Il surgit des profondeurs et s’accroche : tiens bon semaine après semaine.", "It rises from the deep and holds on: keep going week after week."],
  solstice: ["Gardien des sables du temple, il teste ta patience.", "Guardian of the temple sands, it tests your patience.", "Le sphinx pose une seule énigme : es-tu revenu t’entraîner aujourd’hui ?", "The sphinx asks one riddle: did you come back to train today?"],
  eclipse: ["Une ombre qui grandit les jours sans mouvement.", "A shadow that grows on days without movement.", "Né de l’éclipse, il ne craint qu’une chose : la lumière d’une séance de plus.", "Born of the eclipse, it fears only one thing: the light of one more workout."] };
function combats(I, s, D) {
  const deg = (a, b) => { const j = {}; s.filter(x => x.j >= a && x.j <= b).forEach(x => j[x.j] = (j[x.j] || 0) + xpSeance({ ...x, bx: 0 })); return Object.values(j).reduce((t, v) => t + Math.min(DEGATS_JOUR, v), 0); };
  const defis = w => D[w] ? D[w].filter(x => x.ok).length * 50 : 0;
  const G = Array.from({ length: 6 }, (_, w) => { const l = decaler(I.deb, w * 7), d = deg(l, decaler(l, 6)) + defis(w); return { w: w + 1, l, f: decaler(l, 6), pv: PV_GARDIEN, d: Math.min(PV_GARDIEN, d), ko: d >= PV_GARDIEN, rar: Math.min(3, rareteDe(I.k * 7919 + w * 104729 + 1) + 1) }; });
  const pv = PV_BOSS - G.filter(g => g.ko).length * 75, l = decaler(I.deb, 42), d = deg(l, I.fin) + defis(6) + defis(7);
  return { G, F: { w: 7, l, f: I.fin, pv, d: Math.min(pv, d), ko: d >= pv, rar: 3, boss: 1 } };
}
const xpCombats = B => B.G.filter(g => g.ko).length * 100 + (B.F.ko ? 300 : 0);
const piecesCombats = B => B.G.reduce((t, g) => t + (g.ko ? RARETES[g.rar][4] : 0), 0) + (B.F.ko ? RARETES[3][4] : 0);
const vaincus = B => [...B.G.filter(g => g.ko).map(g => g.w), ...(B.F.ko ? [7] : [])];
const semaineDe = I => Math.min(8, Math.floor((numJ(jourCle()) - numJ(I.deb)) / 7) + 1);
const ennemi = c => { const w = semaineDe(c.I); return w <= 6 ? c.B.G[w - 1] : c.B.F; };
const nomEnnemi = (M, g) => g.boss ? L(BOSS[M[0]][2], BOSS[M[0]][3]) : L(BOSS[M[0]][0], BOSS[M[0]][1]);

/* --- Dessin des créatures : une silhouette commune (corps, bras, yeux lumineux, crocs) et des attributs propres à chaque île ;
   le gardien est plus petit, sans bras ; « ko » : yeux en croix ; « tete » : seulement la tête (trophée) --- */
let BOSS_N = 0;
function bossSvg(M, grand, cl = "", tete = false) {
  const im = !tete && imJeu("creatures", (grand ? "boss-" : "gardien-") + M[0]);
  if (im) return `<svg class="bs bs-img ${cl}" viewBox="0 0 240 220" aria-hidden="true"><ellipse cx="120" cy="208" rx="${grand ? 86 : 64}" ry="9" fill="#000" opacity=".35"/><g class="bs-corps"><image href="${im}" x="6" y="0" width="228" height="214" preserveAspectRatio="xMidYMax meet"/></g></svg>`;
  const [id, , , , , c1, c2, c3] = M, u = "b" + (++BOSS_N), peau = melange(c3, "#000000", .25), ventre = melange(c3, c1, .35), yeux = cl.includes("ko")
    ? [96, 144].map(x => `<path d="M${x - 8} 110l16 14M${x + 8} 110l-16 14" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>`).join("")
    : `<g class="bs-yeux">${[100, 140].map((x, k) => `<ellipse cx="${x}" cy="117" rx="12" ry="8.5" fill="${c1}" style="filter:drop-shadow(0 0 6px ${c1})"/><ellipse cx="${x + (k ? -2 : 2)}" cy="117" rx="3" ry="7" fill="#0B0508"/><path d="M${x - 15} ${k ? 109 : 100}L${x + 15} ${k ? 100 : 109}" stroke="#0B0508" stroke-width="5.5" stroke-linecap="round"/>`).join("")}</g>`;
  const T = {
    givre: `<path d="M64 86l8-22 10 16 10-24 12 20 12-26 12 26 12-20 10 24 10-16 8 22z" fill="#F1F5F9"/><path d="M40 112l-16-20 22 4zM200 112l16-20-22 4z" fill="${c1}" stroke="${c2}" stroke-width="1.5"/>${grand ? `<path d="M52 150l-10 8 12 2M188 150l10 8-12 2" stroke="#F1F5F9" stroke-width="5" stroke-linecap="round"/>` : ""}`,
    braise: `<g class="bs-flamme"><path d="M86 80c-6-20 8-26 6-44 14 12 12 24 18 30 2-16 12-22 10-40 18 18 16 34 14 48 6-8 8-16 6-24 14 14 12 26 6 34z" fill="${c1}"/><path d="M100 80c-2-12 6-16 6-26 8 8 8 16 12 20 2-10 8-12 8-22 10 12 8 20 6 28z" fill="#FACC15"/></g><path d="M76 140l14 10-4 16M164 138l-12 14 6 14M110 176l8 12" stroke="${c1}" stroke-width="3" fill="none" style="filter:drop-shadow(0 0 4px ${c1})"/>`,
    orage: `${grand ? `<path d="M64 120C20 70 6 104 2 140c18-14 30-10 40 6 4-20 14-22 26-14zM176 120c44-50 58-16 62 20-18-14-30-10-40 6-4-20-14-22-26-14z" fill="${melange(c3, "#000000", .45)}" stroke="${c1}" stroke-width="2"/>` : ""}<path d="M92 82l-10-30 12 8-6-22M148 82l10-30-12 8 6-22" stroke="${c2}" stroke-width="5" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px ${c1})"/>`,
    abysse: `<g class="bs-tentacules">${[54, 82, 110, 138, 166].map((x, k) => `<path d="M${x + 6} 196q${k % 2 ? 14 : -14} 14 ${k % 2 ? -4 : 4} 26" stroke="${peau}" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("")}</g><path d="M104 74l16-30 16 30M68 92l-18-12 8 20M172 92l18-12-8 20" fill="${c1}" opacity=".85"/>`,
    solstice: `<circle cx="120" cy="96" r="${grand ? 62 : 48}" fill="none" stroke="${c1}" stroke-width="6" opacity=".55" class="bs-disque"/><path d="M78 90l-14 50h24zM162 90l14 50h-24z" fill="#1D4ED8"/><path d="M78 90q42-30 84 0l-6-14q-36-22-72 0z" fill="${c1}"/><path d="M70 104h12M70 116h14M158 104h12M156 116h14" stroke="${c1}" stroke-width="5"/><path d="M114 70l6-12 6 12z" fill="${c1}"/>`,
    eclipse: `<path d="M50 206C48 120 70 64 120 58c50 6 72 62 70 148" fill="#0B0508" opacity=".85"/><path d="M84 76c-14-6-22-22-18-38 8 14 22 22 36 22M156 76c14-6 22-22 18-38-8 14-22 22-36 22" fill="${c1}" style="filter:drop-shadow(0 0 6px ${c1})"/><g class="bs-volutes" opacity=".6">${[60, 120, 180].map(x => `<path d="M${x} 210q-10-14 0-26t0-26" stroke="${c1}" stroke-width="3" fill="none"/>`).join("")}</g>` }[id];
  const oreilles = grand ? "" : `<path d="M78 112l-6-40 26 20zM162 112l6-40-26 20z" fill="${peau}" stroke="#000" stroke-opacity=".3" stroke-width="2"/><path d="M80 100l-3-18 12 10zM160 100l3-18-12 10z" fill="${c1}" opacity=".6"/>`;
  const corps = grand ? "M52 206C40 150 56 78 120 70C184 78 200 150 188 206Z" : "M66 206C56 156 72 92 120 86C168 92 184 156 174 206Z";
  const bras = grand ? [1, -1].map(s => `<path transform="translate(${s < 0 ? 240 : 0} 0) scale(${s} 1)" d="M58 128C30 136 22 176 34 198c10 6 20-2 24-18z" fill="${peau}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`).join("") : "";
  const bouche = `<path d="M94 148q26 18 52 0-26 9-52 0z" fill="#0B0508"/><path d="M100 150l4 9 4-8M132 150l4 8 4-9" fill="#F8FAFC"/>`;
  return `<svg class="bs ${cl}" viewBox="0 0 240 220" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${melange(c3, c1, .2)}"/><stop offset="1" stop-color="${peau}"/></linearGradient></defs>
    ${tete ? "" : `<ellipse cx="120" cy="208" rx="${grand ? 86 : 64}" ry="9" fill="#000" opacity=".35"/>`}<g class="bs-corps">${id === "orage" || id === "solstice" ? T : ""}${oreilles}${bras}<path d="${corps}" fill="url(#${u})" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
    <ellipse cx="120" cy="${grand ? 168 : 172}" rx="${grand ? 42 : 32}" ry="${grand ? 34 : 26}" fill="${ventre}" opacity=".7"/>${id !== "orage" && id !== "solstice" ? T : ""}${yeux}${bouche}</g></svg>`;
}
// coffre dessiné, couleur de la rareté ; il tremble puis s'ouvre (classes de .rg-fete)
function coffreSvg(rar) {
  const im = imJeu("coffres", RARETES[rar][0]), io = imJeu("coffres", RARETES[rar][0] + "-ouvert");
  if (im) { const cl = melange(RARETES[rar][3], "#FFFFFF", .45); return `<svg class="rg-cof cof-img" viewBox="0 0 160 150" aria-hidden="true"><g class="cof-lumiere">${[-50, -25, 0, 25, 50].map(a => `<path d="M80 70L${80 + Math.sin(a * Math.PI / 180) * 120 - 10} -40h20z" fill="${cl}" opacity=".55" transform="rotate(${a / 3} 80 70)"/>`).join("")}</g><g class="cof-corps"><image class="cof-f" href="${im}" x="8" y="6" width="144" height="138" preserveAspectRatio="xMidYMax meet"/>${io ? `<image class="cof-o" href="${io}" x="8" y="6" width="144" height="138" preserveAspectRatio="xMidYMax meet"/>` : ""}</g></svg>`; }
  const [, , , c] = RARETES[rar], u = "cf" + (++BOSS_N), clair = melange(c, "#FFFFFF", .45), fonce = melange(c, "#000000", .45);
  return `<svg class="rg-cof" viewBox="0 0 160 150" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${clair}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${fonce}"/></linearGradient></defs>
    <g class="cof-lumiere">${[-50, -25, 0, 25, 50].map(a => `<path d="M80 70L${80 + Math.sin(a * Math.PI / 180) * 120 - 10} -40h20z" fill="${clair}" opacity=".55" transform="rotate(${a / 3} 80 70)"/>`).join("")}</g>
    <ellipse cx="80" cy="132" rx="64" ry="9" fill="${c}" opacity=".45"/><g class="cof-corps"><rect x="22" y="66" width="116" height="62" rx="9" fill="url(#${u})" stroke="${fonce}" stroke-width="3"/><path d="M22 80h116" stroke="${fonce}" stroke-width="6"/>
      <rect x="38" y="66" width="10" height="62" fill="${fonce}" opacity=".55"/><rect x="112" y="66" width="10" height="62" fill="${fonce}" opacity=".55"/><rect x="70" y="80" width="20" height="22" rx="4" fill="#FCD34D" stroke="#92400E" stroke-width="2"/><path d="M80 88v8" stroke="#78350F" stroke-width="3" stroke-linecap="round"/></g>
    <g class="cof-couvercle"><path d="M22 70V52Q22 26 80 26T138 52V70Z" fill="url(#${u})" stroke="${fonce}" stroke-width="3"/><path d="M38 70V40M122 70V40" stroke="${fonce}" stroke-width="10" opacity=".55"/><path d="M34 40Q80 22 126 40" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></g>
    <g class="cof-pieces">${Array.from({ length: 8 + rar * 4 }, (_, k) => `<path d="M80 74l5 7-5 7-5-7z" fill="${k % 3 ? "#FDE68A" : clair}" style="--x:${((k * 47) % 140) - 70}px;--y:${-60 - (k * 31) % 70}px;--k:${k}"/>`).join("")}</g></svg>`;
}
// ouverture d'un coffre : il tremble (plus la rareté est haute, plus longtemps), s'ouvre dans un éclair, puis montre son contenu
function ouvrirCoffre({ rar, n, sur, apres }) {
  const R = RARETES[rar];
  fete({ visuel: coffreSvg(rar), c: R[3], fort: rar >= 2, sur, titre: L(R[1], R[2]) + " !", texte: L(`+${n} ◆ ajoutés à ton solde de la boutique.`, `+${n} ◆ added to your shop balance.`), choc: 1200, son: () => SON_RG.coffreRar(rar) });
  $("rgFete").classList.add("rg-coffre", "rar-" + R[0]); $("rgFete").style.setProperty("--attente", (1.1 + rar * .25) + "s");
  const scene = $("rgFete"), ok = $("rgOk"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  scene.style.setProperty("--effet", (.8 + rar*.4)+"s");
  scene.style.setProperty("--attente", "0s");
  scene.setAttribute("aria-label",L("Coffre "+R[1],R[2]+" chest")+" +"+n+" ◆");
  const ouvrir = document.createElement("button");
  ouvrir.className="primary"; ouvrir.textContent=L("Ouvrir","Open");
  ok.before(ouvrir); ok.hidden=true; ouvrir.focus();
  const montrer = () => {
    if (!ouvrir.isConnected) return;
    scene.classList.add("choc"); ouvrir.remove(); ok.hidden=false; ok.focus();
    const p=scene.querySelector("p"), fin=solde(), debut=performance.now();
    // les ◆ jaillissent du coffre et volent jusqu'au solde (pas d'animation si « moins d'animations »)
    const v=scene.querySelector(".rg-visuel"), a=v&&v.getBoundingClientRect(), z=p.getBoundingClientRect();
    if(!calme&&a&&Element.prototype.animate) for(let k=0;k<Math.min(14,4+rar*3);k++){
      const g=document.createElement("span"); g.className="rg-gemme"; g.textContent="◆"; g.style.color=R[3]; scene.appendChild(g);
      const x0=a.left+a.width/2, y0=a.top+a.height/2, dx=(Math.random()-.5)*160, x1=z.left+z.width/2, y1=z.top+z.height/2;
      g.animate([{transform:`translate(${x0}px,${y0}px) scale(.4)`,opacity:0},{transform:`translate(${x0+dx}px,${y0-90-Math.random()*60}px) scale(1.1)`,opacity:1,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(.6)`,opacity:.2}],{duration:900+k*70,easing:"cubic-bezier(.3,.7,.4,1)",fill:"forwards"}).onfinish=()=>g.remove();
    }
    const compter = t => {
      const f=calme?1:Math.min(1,Math.max(0,(t-debut)/(800+rar*400)));
      p.textContent="+"+n+" ◆ · "+L("Solde","Balance")+" "+(Math.max(0,fin-n)+Math.round(Math.min(n,fin)*f))+" ◆";
      if (f<1 && scene.isConnected) requestAnimationFrame(compter);
    };
    requestAnimationFrame(compter);
  };
  ouvrir.onclick=montrer;
  ouvrir.onkeydown=e=>{if(["Tab","Escape"].includes(e.key)){e.stopPropagation();e.preventDefault();if(e.key==="Escape") montrer();}};
  setTimeout(montrer,calme?0:1200);
  if (apres) $("rgOk").addEventListener("click", () => setTimeout(apres, 340));
}

/* --- Grande célébration plein écran : rayons, éclats, emblème qui tombe, secousse --- */
function fete({ visuel, sur, titre, texte, c = "#F5B301", fort = false, son = () => {}, choc = 520 }) {
  if ($("rgFete")) $("rgFete").remove();
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.insertAdjacentHTML("beforeend", `<div class="rg-fete${fort ? " fort" : ""}" id="rgFete" role="dialog" aria-modal="true" aria-label="${titre}" style="--c:${c}">
    <div class="rg-scene"><div class="rg-rayons" aria-hidden="true"></div><div class="rg-eclats" aria-hidden="true">${Array.from({ length: 28 }, (_, k) => `<i style="--a:${k * 360 / 28 + (k % 3) * 4}deg;--d:${110 + (k * 37) % 90}px;--k:${k % 7}"></i>`).join("")}</div>
      <div class="rg-visuel">${visuel}</div><small>${sur}</small><h2>${titre}</h2><p>${texte}</p><button class="primary" id="rgOk">${L("Continuer", "Continue")}</button></div><div class="rg-flash" aria-hidden="true"></div></div>`);
  son(); setTimeout(() => F.classList.add("choc"), calme ? 0 : choc);
  const avant = document.activeElement, F = $("rgFete");
  $("rgOk").focus({ preventScroll: true }); $("rgOk").onclick = () => { F.classList.add("sort"); setTimeout(() => { F.remove(); if (avant && avant.focus && document.contains(avant)) avant.focus({ preventScroll: true }); }, 320); };
  // Échap ferme ; Tab reste sur le seul bouton de la célébration
  F.onkeydown = e => { if (e.key === "Escape") $("rgOk").click(); else if (e.key === "Tab") { e.preventDefault(); $("rgOk").focus(); } };
}
function feterRang(i, pr, monte) {
  const t = ligueDe(i), nouvelle = monte === "ligue", G = LIGUES[t], R = RECOMP_LIGUE.filter(([j]) => j === i && nouvelle);
  fete({ visuel: embleme(i, "rg-xl"), c: G[3], fort: nouvelle, sur: L(nouvelle ? "Nouvelle ligue" : "Promotion", nouvelle ? "New league" : "Promotion"), titre: nomRang(i, pr),
    texte: (R.length ? L("Débloqué : ", "Unlocked: ") + R.map(([, x]) => L(x[2], x[3])).join(", ") + ". " : "") + L(`${fmt(pr)} points de rang cette saison.`, `${fmt(pr)} rank points this season.`), son: () => { SON_RG.impact(nouvelle); SON_RG.fanfare(t); } });
}

/* --- Carte de l'île : chemin de 30 étapes qui serpente vers le sommet, décor propre à chaque île --- */
const DY = 66, HC = NB_ETAPES * DY + 250, posEt = e => [Math.round(180 + 104 * Math.sin(e * .63)), HC - 70 - e * DY];
const DECORS = {   // [élément semé au bord du chemin, sommet]
  givre: [(x, y, M) => `<path d="M${x} ${y - 30}l-12 20h6l-9 14h30l-9-14h6z" fill="${melange(M[7], "#0F172A", .2)}"/><path d="M${x} ${y - 30}l-5 9h10zM${x - 6} ${y - 12}l-4 6h8zM${x + 6} ${y - 12}l-4 6h8z" fill="#fff"/><rect x="${x - 2}" y="${y + 4}" width="4" height="6" fill="#5B3A1A"/>`,
    M => `<g class="ar-aurore"><path d="M-10 60Q90 10 180 50T370 30" stroke="${M[5]}" stroke-width="26" fill="none" opacity=".35"/><path d="M-10 90Q100 40 190 80T370 60" stroke="#A7F3D0" stroke-width="16" fill="none" opacity=".3"/></g>
      <path d="M40 230L120 90L170 160L215 70L320 230Z" fill="${melange(M[7], "#94A3B8", .35)}"/><path d="M120 90L100 126l14-6 8 12 10-14zM215 70L196 108l12-4 9 10 8-14z" fill="#fff"/><path d="M40 230L120 90L132 112 92 230Z" fill="#fff" opacity=".18"/>`],
  braise: [(x, y, M) => `<path d="M${x - 16} ${y + 8}q2-20 16-22 16 2 16 22z" fill="#1C1917"/><path d="M${x - 8} ${y + 4}l5-10 3 6 4-9" stroke="${M[5]}" stroke-width="2" fill="none"/>`,
    M => `<g class="ar-fumee">${[0, 1, 2].map(k => `<circle cx="${180 + k * 14 - 14}" cy="${48 - k * 18}" r="${16 + k * 6}" fill="#57534E" opacity="${.5 - k * .12}"/>`).join("")}</g><ellipse cx="180" cy="88" rx="40" ry="14" fill="${M[5]}" opacity=".7" class="ar-lueur"/>
      <path d="M50 240L150 86H210L310 240Z" fill="#292524"/><path d="M150 86H210L196 104H164Z" fill="${M[5]}"/><path d="M172 104q-8 50-30 136M190 104q12 60 40 136" stroke="${M[5]}" stroke-width="7" fill="none" stroke-linecap="round" class="ar-lave"/>`],
  orage: [(x, y, M) => `<path d="M${x} ${y - 26}l9 16-9 22-9-22z" fill="${M[5]}" stroke="${M[6]}" stroke-width="1.2"/><path d="M${x} ${y - 26}v38" stroke="#fff" stroke-width="1" opacity=".6"/>`,
    M => `<g class="ar-nuage">${[[70, 46, 50], [170, 30, 64], [280, 48, 52], [120, 70, 40], [230, 66, 44]].map(([x, y, r], k) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .48}" fill="${k > 2 ? "#3B1A6E" : "#24104A"}"/>`).join("")}</g>
      <g stroke="${M[6]}" stroke-width="1.2" opacity=".25">${Array.from({ length: 18 }, (_, k) => `<path d="M${20 + k * 19} ${90 + (k * 13) % 30}l-6 16"/>`).join("")}</g>
      <path class="ar-eclair" d="M178 66l-20 52h17l-16 48 38-66h-19l15-34z" fill="${M[6]}" style="filter:drop-shadow(0 0 8px ${M[5]})"/>
      ${[[70, 150, .55], [290, 138, .6], [180, 186, 1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 0q80-34 160 0-24 44-80 62-56-18-80-62z" fill="${M[9]}"/><path d="M-80 0q80-34 160 0" fill="none" stroke="${M[5]}" stroke-width="3" opacity=".7"/><path d="M-40 20l8 26M10 30l4 34M44 16l-6 22" stroke="${M[10]}" stroke-width="3" stroke-linecap="round"/><path d="M-20 -8l6-22 8 20zM26 -6l10-26 8 24z" fill="${M[5]}" opacity=".85"/></g>`).join("")}`],
  abysse: [(x, y, M) => `<path d="M${x} ${y + 8}v-18M${x} ${y - 4}l-8-10M${x} ${y - 8}l7-12M${x} ${y - 16}l-4-8" stroke="${melange(M[5], "#F472B6", .5)}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    M => `<g class="ar-rayons-eau" opacity=".12">${[60, 130, 210, 290].map(x => `<path d="M${x} 0l${-22} 220h34z" fill="${M[6]}"/>`).join("")}</g>
      <g class="ar-bulles">${Array.from({ length: 14 }, (_, k) => `<circle cx="${40 + k * 22}" cy="${40 + (k * 53) % 160}" r="${2 + k % 4}" fill="none" stroke="${M[6]}" opacity=".7" style="--k:${k}"/>`).join("")}</g>
      <path d="M112 236c0-86 30-146 68-146s68 60 68 146h-28c0-58-16-106-40-106s-40 48-40 106z" fill="#F472B6"/><path d="M112 236c0-86 30-146 68-146 10 0 20 4 28 12-40-4-70 50-70 134z" fill="#FBCFE8" opacity=".35"/>
      ${[[70, "#FB7185"], [292, "#FDBA74"], [40, "#F472B6"], [322, "#C084FC"]].map(([x, c], k) => `<g class="ar-algue" stroke="${c}" stroke-width="${6 - k}" stroke-linecap="round" fill="none"><path d="M${x} 240v-${60 - k * 8}M${x} ${200 + k * 6}l-14-18M${x} ${190 + k * 6}l12-16M${x} ${212}l10-10"/></g>`).join("")}
      <path d="M250 120q14-8 26 0-12 8-26 0zM276 120l8-6v12z" fill="${M[5]}" class="ar-poisson"/><path d="M90 96q12-7 22 0-10 7-22 0zM112 96l7-5v10z" fill="#FDE68A" class="ar-poisson"/>`],
  solstice: [(x, y, M) => `<path d="M${x} ${y + 10}q2-22-4-38" stroke="#7C5A2E" stroke-width="4" fill="none"/><path d="M${x - 4} ${y - 28}q-16-4-22 6M${x - 4} ${y - 28}q14-8 22 0M${x - 4} ${y - 28}q-4-14-16-14M${x - 4} ${y - 28}q8-12 18-10" stroke="#3F7D2C" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    M => `<g class="ar-soleil"><circle cx="180" cy="70" r="40" fill="${M[5]}"/>${Array.from({ length: 12 }, (_, k) => `<path d="M180 70L${180 + Math.cos(k * Math.PI / 6) * 70} ${70 + Math.sin(k * Math.PI / 6) * 70}" stroke="${M[5]}" stroke-width="5" opacity=".5"/>`).join("")}</g>
      <path d="M100 240h160l-14-24H114zM118 216h124l-14-24H132zM136 192h88l-14-24h-60zM154 168h52v-24h-52z" fill="#D6B370" stroke="#8B6B2E" stroke-width="2"/><rect x="172" y="150" width="16" height="18" fill="#5B4520"/>`],
  eclipse: [(x, y, M) => `<path d="M${x - 14} ${y + 8}l6-22 10-8 8 12 4 18z" fill="#0B0B10" stroke="${M[5]}" stroke-width="1" stroke-opacity=".6"/>`,
    M => `<g class="ar-couronne"><circle cx="180" cy="74" r="56" fill="none" stroke="${M[5]}" stroke-width="14" opacity=".25"/><circle cx="180" cy="74" r="46" fill="${M[6]}" opacity=".9"/></g><circle cx="187" cy="70" r="43" fill="#0B0508"/>
      ${Array.from({ length: 9 }, (_, k) => { const x = 30 + k * 38, h = 30 + (k * 37) % 50; return `<path d="M${x - 14} 214l${10 + k % 3 * 2} -${h} ${10 + k % 2 * 4} ${h * .4} 6 ${h * .6}z" fill="#120810" stroke="${M[5]}" stroke-width="1" stroke-opacity=".5"/>`; }).join("")}
      <ellipse cx="180" cy="212" rx="120" ry="30" fill="#1A0A10" stroke="${M[5]}" stroke-width="2.5" stroke-opacity=".8" style="filter:drop-shadow(0 0 10px ${M[5]})"/><ellipse cx="180" cy="210" rx="86" ry="18" fill="${M[5]}" opacity=".35" class="ar-lueur"/>`]};
// tableau d'une île (présentation de saison, vitrine) : ciel étoilé, sommet propre à l'île, rivage et reflets au premier plan
function sceneIle(M) {
  const [id, , , , , c1, , , mer, terre, rivage] = M, im = imJeu("iles", id);
  if (im) return `<rect width="360" height="250" fill="${mer}"/><image href="${im}" width="360" height="250" preserveAspectRatio="xMidYMid slice"/>`;
  return `<defs><linearGradient id="ciel-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${melange(mer, "#000000", .55)}"/><stop offset=".72" stop-color="${mer}"/><stop offset="1" stop-color="${melange(mer, c1, .35)}"/></linearGradient></defs>
    <rect width="360" height="250" fill="url(#ciel-${id})"/>${Array.from({ length: 34 }, (_, k) => `<circle cx="${(k * 97) % 360}" cy="${(k * 41) % 150}" r="${k % 5 ? .8 : 1.6}" fill="#fff" opacity="${.3 + (k % 4) * .15}"/>`).join("")}${DECORS[id][1](M)}
    <path d="M0 222Q90 206 180 218T360 212V250H0z" fill="${melange(mer, "#000000", .25)}"/><ellipse cx="180" cy="246" rx="190" ry="26" fill="${rivage}"/><ellipse cx="180" cy="252" rx="176" ry="22" fill="${terre}"/>
    <g stroke="${melange(mer, "#FFFFFF", .3)}" stroke-width="1.5" stroke-linecap="round" opacity=".6"><path d="M40 228h26M250 226h40M120 232h18M300 233h14"/></g>`;
}
/* tête du personnage 3D (cadrée sur le visage, dans le cercle de la carte) ; null si le personnage n'est pas en 3D */
function tete3dCarte(a) {
  if (typeof perso3d !== "function" || !perso3d(a)) return null;
  const [cle, src] = persoImg3d({ ...a, _e: etatVita(vitalite())[0] }), { w, h } = IM3.perso, s = .62 * w;
  return `<clipPath id="arTeteClip"><circle r="19"/></clipPath><g clip-path="url(#arTeteClip)"><svg x="-19" y="-19" width="38" height="38" viewBox="${.19 * w} ${.015 * h} ${s} ${s}"><image data-p3="${cle}" href="${src}" width="${w}" height="${h}"/></svg></g>`;
}
function carteIle(c, ouverts) {
  const M = c.I.M, [, , , , , c1, c2, c3, mer, terre, rivage] = M, pts = Array.from({ length: NB_ETAPES + 1 }, (_, e) => posEt(e)), ligne = pts.map(p => p.join(",")).join(" ");
  const fait = Math.min(NB_ETAPES, c.etape), D = DECORS[M[0]], a = lireAvatar(), [dos, visage] = tetePerso(a, etatVita(vitalite())[0]), [ax, ay] = posEt(fait);
  // côte irrégulière : des disques de rayon variable le long du chemin, en 4 couches (haut-fond, rivage, terre, cœur plus clair)
  const cote = Array.from({ length: NB_ETAPES * 2 + 5 }, (_, k) => { const e = k / 2 - 1, [x, y] = posEt(e); return [x, y, 88 + 22 * Math.sin(e * 1.9) + 14 * Math.sin(e * .7 + 1)]; });
  const ilots = Array.from({ length: 9 }, (_, k) => { const [x, y] = posEt(k * 3.3 + 1.4); return [x > 180 ? 18 + (k * 7) % 22 : 342 - (k * 7) % 22, y + 30, 10 + (k * 5) % 12]; });
  const grain = Array.from({ length: 90 }, (_, k) => { const [x, y] = posEt(k / 3), dx = ((k * 53) % 120) - 60; return `<ellipse cx="${x + dx}" cy="${y + (k * 29) % 40 - 20}" rx="${2 + k % 4}" ry="${1 + k % 2}"/>`; }).join("");
  const deco = pts.slice(1).map(([x, y], e) => e % 2 ? "" : D[0](x > 180 ? x - 72 : x + 72, y + 22, M)).join("");
  const noeud = e => { const [x, y] = pts[e], r = recompense(c.k, e), ok = e <= fait, pret = ok && !ouverts.includes(e), gros = r.t !== "pieces", A = r.id && article(r.id);
    const ic = r.t === "coffre" ? "coffre" : r.t === "pieces" ? "pieces" : A[1] === "titre" ? "titre" : A[1] === "obj" ? "obj" : A[1];
    return `<g class="ar-n${ok ? " ok" : ""}${pret ? " pret" : ""}${e === fait + 1 ? " suivant" : ""}${gros ? " gros" : ""}${r.t === "coffre" ? " cf" : ""}" data-et="${e}" transform="translate(${x} ${y})"${r.t === "coffre" ? ` style="--rar:${RARETES[r.rar][3]}"` : ""} role="button" tabindex="0" aria-label="${L("Étape", "Step")} ${e} · ${nomRecomp(c.k, r)} · ${pret ? L("à ouvrir", "to open") : ok ? L("récupérée", "collected") : L("à atteindre", "to reach")}">
      <circle r="${gros ? 32 : 26}" fill="transparent"/>${pret ? `<circle r="${gros ? 31 : 25}" class="ar-halo"/>` : ""}<circle r="${gros ? 23 : 18}" class="ar-pastille"/><circle r="${gros ? 23 : 18}" class="ar-bord"/>
      <g transform="translate(${gros ? -11 : -9} ${gros ? -11 : -9}) scale(${gros ? .92 : .75})"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO_RG[ic]}</svg></g>
      <text y="${gros ? 38 : 32}" text-anchor="middle">${e}</text></g>`; };
  return `<svg class="ar-carte" viewBox="0 0 360 ${HC}" role="group" aria-label="${L("Carte de l’île", "Isle map")} ${c.I.nom}" style="--c1:${c1};--c2:${c2};--c3:${c3}">
    <defs><linearGradient id="arMer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${melange(mer, "#000000", .35)}"/><stop offset="1" stop-color="${mer}"/></linearGradient>
      <pattern id="arVague" width="44" height="26" patternUnits="userSpaceOnUse"><path d="M2 14q9-7 18 0t18 0" stroke="${melange(mer, "#FFFFFF", .22)}" stroke-width="1.6" fill="none"/></pattern></defs>
    ${(ter => ter ? `<defs><linearGradient id="arTerG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/></linearGradient><mask id="arTerM" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#arTerG)"/></mask></defs>
    <rect width="360" height="${HC}" fill="${M[8]}"/>${Array.from({ length: Math.ceil(HC / 490) }, (_, k) => `<image href="${ter}" y="${k * 490}" width="360" height="540" preserveAspectRatio="xMidYMid slice"${k ? ' mask="url(#arTerM)"' : ""}/>`).join("")}<polyline points="${ligne}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>` : `<rect width="360" height="${HC}" fill="url(#arMer)"/><rect width="360" height="${HC}" fill="url(#arVague)" class="ar-vagues"/>
    ${["eau", "rive", "terre", "coeur"].map((n, k) => `<g fill="${[melange(rivage, mer, .55), rivage, terre, melange(terre, "#FFFFFF", .1)][k]}"${k === 0 ? ' opacity=".55"' : k === 3 ? ' opacity=".5"' : ""}>${cote.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${Math.max(8, [r + 26, r + 11, r, r * .5][k]).toFixed(0)}"/>`).join("")}</g>`).join("")}
    ${ilots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 9}" fill="${melange(rivage, mer, .55)}" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r + 4}" fill="${rivage}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${terre}"/>`).join("")}
    <g fill="${melange(terre, "#000000", .18)}" opacity=".5">${grain}</g>
    <g transform="translate(0 0)">${D[1](M)}</g>${deco}`)(imJeu("iles", M[0] + "-terrain"))}
    <polyline points="${ligne}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="${ligne}" fill="none" stroke="${melange(terre, "#FFFFFF", .5)}" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>
    <polyline points="${pts.slice(0, fait + 1).map(p => p.join(",")).join(" ")}" fill="none" stroke="${c1}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" class="ar-trace"/>
    <g transform="translate(${pts[0][0]} ${pts[0][1] + 10})"><path d="M-30 8h60l-8 12h-44z" fill="#7C5A2E"/><path d="M0 8v-34l20 12-20 8" fill="${c1}" stroke="#fff" stroke-width="1.5"/><text y="36" text-anchor="middle" class="ar-dep">${L("Départ", "Start")}</text></g>
    ${Array.from({ length: NB_ETAPES }, (_, k) => noeud(NB_ETAPES - k)).join("")}
    <g class="ar-moi" transform="translate(${ax} ${ay - (fait ? 44 : 30)})"><circle r="21" fill="${c3}" stroke="${c1}" stroke-width="3"/>${tete3dCarte(a) || `<svg x="-19" y="-19" width="38" height="38" viewBox="26 12 68 68">${dos}${visage}</svg>`}<path d="M-6 20l6 9 6-9" fill="${c1}"/></g></svg>`;
}

/* --- Écran « Ligue et saison » (4 rayons) --- */
let arVue = "accueil";
const rayonsAr = () => [["ligue", L("Ligue", "League")], ["ile", L("Île", "Isle")], ["boss", L("Boss", "Boss")], ["missions", L("Quêtes", "Quests")], ["maitrise", L("Maîtrise", "Mastery")], ["vitrine", L("Vitrine", "Showcase")]];
const lireOuverts = k => (lireJSON("passVu", {})[k] || []);
const aOuvrir = c => Array.from({ length: Math.min(NB_ETAPES, c.etape) }, (_, i) => i + 1).filter(e => !lireOuverts(c.k).includes(e));
function ouvrirArene(vue) {
  arVue = vue || "accueil";
  const E = etatJeu(), c = E.cur, I = c.I, [, , , c1, c2, c3] = LIGUES[ligueDe(c.idx)], M = I.M, prochain = SEUILS_PR[c.idx + 1], dans = prochain ? prochain - c.pr : 0, pctR = prochain ? Math.round((c.pr - SEUILS_PR[c.idx]) / (prochain - SEUILS_PR[c.idx]) * 100) : 100;
  const reste = aOuvrir(c).length, coffres = coffresCombat(c), etP = Math.min(NB_ETAPES, c.etape), xpE = c.xp - etP * ETAPE_XP, pctE = c.etape >= NB_ETAPES ? Math.round((c.xp - NB_ETAPES * ETAPE_XP) % 300 / 3) : Math.round(xpE / ETAPE_XP * 100);
  const ban = imJeu("ligues", "banniere-" + LIGUES[ligueDe(c.idx)][0]), fondA = imJeu("fonds", "arene");
  const tete = `<div class="ar-tete${ban ? " ar-ban" : ""}" style="--t1:${c1};--t2:${c2};--t3:${c3}${ban ? `;--ban:url(${ban})` : ""}"><div class="ar-emb" id="arEmb">${embleme(c.idx, "rg-l")}</div>
    <div class="ar-id"><small>${L("Saison", "Season")} ${I.k} · ${I.nom}</small><strong>${nomRang(c.idx, c.pr)}</strong><span>${fmt(c.pr)}${L(" PR", " RP")}</span>
      <div class="ar-barre" role="progressbar" aria-label="${L("Vers le rang suivant", "Towards the next rank")}" aria-valuenow="${pctR}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(4, pctR)}%"></i></div>
      <em>${prochain ? L(`${fmt(dans)} PR avant ${nomRang(c.idx + 1)}`, `${fmt(dans)} RP to ${nomRang(c.idx + 1)}`) : L("Sommet atteint : chaque 500 PR ajoute une étoile.", "Peak reached: every 500 RP adds a star.")}</em></div></div>
    <p class="ar-chrono">${icoRg("temps")} ${L(`Fin de la saison dans ${I.reste} jour${I.reste > 1 ? "s" : ""}`, `Season ends in ${I.reste} day${I.reste > 1 ? "s" : ""}`)} · ${new Date(I.fin + "T12:00").toLocaleDateString(L("fr-FR", "en-GB"), { day: "numeric", month: "long" })}</p>`;
  const groupes = [["ile","boss","missions"],["ligue"],["vitrine","butin","maitrise"]];
  const titres = [L("Saison","Season"),L("Ligue","League"),L("Récompenses","Rewards")];
  const boutonAr = (k,t) => `<button data-arv="${k}" aria-pressed="${arVue===k}">${t}</button>`;
  const groupe = groupes.find(g=>g.includes(arVue)) || [];
  const onglets = arVue==="accueil" ? "" : `<nav class="ar-nav">${boutonAr("accueil",L("← Accueil de l’aventure","← Adventure home"))}
    <div role="group" aria-label="${L("Rubriques","Sections")}">${groupes.map((g,i)=>boutonAr(g===groupe?arVue:g[0],titres[i])).join("")}</div>
    ${groupe.length>1 ? "<div>"+groupe.map(k=>boutonAr(k,rayonsAr().find(r=>r[0]===k)?.[1] || L("Coffres","Chests"))).join("")+"</div>" : ""}</nav>`;
  const g = ennemi(c), jour = c.s.filter(x=>x.j===jourCle()).map(x=>xpSeance({...x,bx:0}));
  const gain = (max,cap)=>Math.max(0,Math.min(50,max-jour.reduce((s,x)=>s+Math.min(x,cap),0)));
  const prochainLot = etP<NB_ETAPES ? nomRecomp(c.k,recompense(c.k,etP+1)) : "15 ◆";
  const seuil = etP<NB_ETAPES ? ETAPE_XP-xpE : 300-xpE%300;
  const resume = `<div class="ar-bloc"><b>${prochainLot} · ${L("dans","in")} ${seuil} XP</b><small> · ≈ ${Math.ceil(seuil/50)} × 20 min</small><p>${L("Aujourd’hui, exemple de 20 min de sport sans bonus","Today, sample 20 min sport session without bonuses")} · +50 XP · +${gain(PR_JOUR,PR_SEANCE)} ${L("PR","RP")} · ${Math.min(g.pv-g.d,gain(DEGATS_JOUR,Infinity))} ${L("dégâts","damage")}</p></div>`;
  const cartes = [
    ["ile","🏝️",L("Ma saison","My season"),I.nom+" · "+etP+"/30 · "+nomEnnemi(M,g)+" "+(g.pv-g.d)+" "+L("PV","HP"),L("Tes séances te font avancer sur l’île et frappent le gardien de la semaine puis le boss.","Workouts advance your island journey and hit the weekly guardian, then the boss.")],
    ["ligue","🏆",L("Ma ligue","My league"),nomRang(c.idx,c.pr)+(dans?" → "+nomRang(c.idx+1):""),L("Ta régularité te fait monter de Bronze à Légende.","Consistency takes you from Bronze to Legend.")],
    ["butin","🎁",L("Mes récompenses","My rewards"),solde()+" ◆ · "+(reste+coffres.length)+L(" à ouvrir"," to open"),L("Les coffres donnent des ◆ pour la boutique de l’onglet Moi.","Chests give ◆ for the shop in Me.")]];
  // ⓘ des 5 compteurs : [titre, c'est quoi, comment on le gagne (exemple chiffré), comment le lire, que faire] ; fidèle aux règles de ce fichier
  const ex = `20 min ${L("de sport", "of sport")} : 20 × 2 + 10 = 50 XP`;
  const aides = [
    ["XP", L("Les points d’expérience gagnés à chaque séance. Ils font monter ton niveau, pour toujours.", "Experience points earned with every workout. They raise your level, for good."),
      ex + L(" ; un défi du jour ou de la semaine en ajoute. Chaque séance : 10 XP + ses minutes × son intensité.", "; a daily or weekly challenge adds more. Each workout: 10 XP + its minutes × its intensity."),
      L("Pas de plafond par jour, et le niveau ne baisse jamais, même quand tu dépenses des ◆.", "No daily cap, and your level never drops, even when you spend ◆."), L("Vise la régularité : quelques séances chaque semaine rapportent plus, sur la durée, qu’une grosse journée.", "Aim for consistency: a few workouts every week pay more over time than one big day.")],
    [L("XP de saison", "Season XP"), L("Les XP gagnés pendant la saison en cours (8 semaines). Ils font avancer ton personnage sur le chemin de l’île, étape par étape.", "The XP earned during the current season (8 weeks). They move your character along the island path, step by step."),
      `${ex} ; +40 ${L("par badge gagné pendant la saison", "per badge earned during the season")}, +150 ${L("par quête réussie", "per quest completed")}, +100 ${L("par gardien vaincu", "per guardian defeated")}. ${ETAPE_XP} XP = 1 ${L("étape", "step")} ; ${NB_ETAPES} ${L("étapes", "steps")}.`,
      L("Chaque étape donne une récompense (article, ◆ ou coffre toutes les 5 étapes). Une nouvelle île repart de zéro.", "Each step gives a reward (item, ◆ or a chest every 5 steps). A new island starts from zero."), L("Les quêtes de la saison font avancer le plus vite : regarde l’onglet Quêtes.", "Season quests move you fastest: check the Quests tab.")],
    [L("Points de rang (PR)", "Rank points (RP)"), L("Les points qui te font monter de ligue pendant la saison, de Bronze à Légende (3 divisions par ligue).", "The points that move you up the leagues during the season, from Bronze to Legend (3 divisions per league)."),
      `50 XP → 50 PR ; ${L("au plus", "at most")} ${PR_SEANCE} ${L("par séance et", "per workout and")} ${PR_JOUR} ${L("par jour", "per day")} ; +${PR_DEFI} ${L("par défi de la semaine", "per weekly challenge")}, +${PR_REGULIER} ${L("pour une semaine régulière", "for a consistent week")}.`,
      L("À la saison suivante, tu repars deux ligues plus bas (Bronze III au minimum). Ton meilleur rang, ses titres et ses auras restent acquis pour toujours.", "Next season you start two leagues lower (Bronze III at least). Your best rank, its titles and auras are kept forever."), L("Le plafond par jour récompense la régularité : mieux vaut une séance chaque jour prévu que tout le même jour.", "The daily cap rewards consistency: one workout on each planned day beats everything on one day.")],
    [L("Points de vie (PV)", "Health points (HP)"), L("La vie du gardien de la semaine (semaines 1 à 6) et du boss (semaines 7 et 8). Tes séances lui infligent des dégâts.", "The health of the week’s guardian (weeks 1 to 6) and of the boss (weeks 7 and 8). Your workouts deal damage to it."),
      `${L("Gardien", "Guardian")} ${PV_GARDIEN} PV, boss ${PV_BOSS} PV. ${ex} = 50 ${L("dégâts", "damage")} ; ${DEGATS_JOUR} ${L("au plus par jour", "max a day")} ; +50 ${L("par défi réussi", "per completed challenge")} ; ${L("chaque gardien vaincu retire 75 PV au boss", "each defeated guardian removes 75 HP from the boss")}.`,
      L("Gardien K.O. : +100 XP de saison et un coffre rare, épique ou légendaire. Boss K.O. : +300 XP de saison, un coffre légendaire et un titre.", "Guardian K.O.: +100 season XP and a rare, epic or legendary chest. Boss K.O.: +300 season XP, a legendary chest and a title."), L("Avec 5 séances de 20 min, ou 3 séances et 2 défis réussis dans la semaine, tu bats le gardien.", "Five 20-min workouts, or three workouts and two completed challenges in a week, beat the guardian.")],
    ["◆", L("La monnaie de la boutique de l’onglet Moi : tenues, home gym, effets.", "The currency of the shop in the Me tab: outfits, home gym, effects."),
      `${L("Solde", "Balance")} = XP + ◆ ${L("des étapes et des coffres de l’île", "from island steps and chests")} − ${L("achats", "purchases")} = ${fmt(solde())} ◆. ${L("Coffre", "Chest")} : ${RARETES.map(r => L(r[1], r[2]) + " " + r[4]).join(", ")} ◆.`,
      L("Dépenser des ◆ ne fait jamais baisser ton niveau ni ton rang.", "Spending ◆ never lowers your level or rank."), L("Ouvre tes coffres dans Récompenses, puis passe à la boutique de Moi.", "Open your chests in Rewards, then visit the shop in Me.")]];
  // « Comment ça marche ? » : le schéma de ce qui fait avancer quoi, puis les plafonds
  const boite = (ico, t, d) => `<div class="ar-sch-b"><b>${ico} ${t}</b>${d ? `<small>${d}</small>` : ""}</div>`, fl = `<i class="ar-sch-f" aria-hidden="true">↓</i>`;
  const aide = `<div class="ar-sch" role="img" aria-label="${L("Une séance donne des XP (niveau), des XP de saison (étapes de l’île, coffres, ◆, boutique), des points de rang (ligue) et des dégâts (gardien, boss).", "A workout gives XP (level), season XP (island steps, chests, ◆, shop), rank points (league) and damage (guardian, boss).")}">
      ${boite("⚡", L("1 séance", "1 workout"), ex)}${fl}
      <div class="ar-sch-l">${[[ "⭐", "XP", L("niveau, pour toujours", "level, for good")], ["🏝️", L("XP de saison", "Season XP"), L("étapes de l’île → coffres → ◆ → boutique", "island steps → chests → ◆ → shop")], ["🏆", "PR", L("ligue Bronze → Légende", "league Bronze → Legend")], ["⚔️", L("Dégâts", "Damage"), L("gardien de la semaine → boss", "weekly guardian → boss")]].map(([a, b, c]) => boite(a, b, c)).join("")}</div></div>
    <p class="sh-aide">${L("Plafonds par jour : PR", "Daily caps: RP")} ${PR_JOUR}, ${L("dégâts", "damage")} ${DEGATS_JOUR}. ${L("Les XP et les ◆ n’ont pas de plafond. Une journée de repos ne te retire aucun point.", "XP and ◆ have no cap. A rest day costs no points.")}</p>
    ${aides.map(([t, q], k) => `<button class="toggle contour ar-sch-i" data-compteur="${k}">ⓘ ${t}</button>`).join("")}`;
  const btnTout = `<button class="primary ar-tout" id="arTout">${icoRg("coffre")} ${L(`Ouvrir ${reste} récompense${reste > 1 ? "s" : ""}`, `Open ${reste} reward${reste > 1 ? "s" : ""}`)}</button>`;
  const vues = {
    accueil: () => `<div class="ar-nav">${infoFete().ouvert?boutonAr("fete",L("🎄 Village d’hiver","🎄 Winter village")):""}
      ${cartes.map(([k,i,t,v,d])=>boutonAr(k,`<strong>${i} ${t} →</strong><br>${v}<br><small>${d}</small>`)).join("")}
      <div>${boutonAr("missions",L("Quêtes","Quests"))}${boutonAr("maitrise",L("Maîtrise","Mastery"))}</div>
      <button id="arInfo">${L("Comment ça marche ?","How does it work?")}</button></div>`,
    // tout s'ouvre ici, sans repasser par l'île ni par le combat
    butin: () => `<div class="ar-bloc"><h3>${L("À ouvrir","To open")} · ${reste + coffres.length}</h3>
        ${reste ? btnTout : ""}
        ${coffres.map(x => `<button class="primary ar-large" data-coffre="${x.w}">${icoRg("coffre")} ${L("Coffre","Chest")} · ${nomEnnemi(M, x)}</button>`).join("")}
        ${reste ? `<div class="ar-butin">${aOuvrir(c).slice(0, 12).map(e => { const r = recompense(c.k, e); return `<div>${visuelRecomp(c.k, r)}<small>${L("Étape","Step")} ${e}</small></div>`; }).join("")}</div>` : ""}
        ${reste + coffres.length ? "" : `<p class="ar-aide">${L(`Tout est ouvert. Prochaine récompense dans ${seuil} XP de saison.`, `All opened. Next reward in ${seuil} season XP.`)}</p>`}</div>
      <div class="ar-nav"><button id="arBoutique">${L(`Dépenser mes ${fmt(solde())} ◆ dans la boutique`, `Spend my ${fmt(solde())} ◆ in the shop`)} →</button>${boutonAr("ile",L("Voir le chemin de l’île","See the island path")+" →")}</div>`,
    ligue: () => `<div class="ar-bloc"><h3>${L("XP, ◆, PR : à quoi ça sert ?", "XP, ◆, RP: what are they for?")}</h3><ul class="ar-regles ar-cles">
        <li><b>XP</b><span>${L("Chaque séance en donne : 10, plus 1 par minute (2 par minute en séance de sport ou de salle, 3 en Tabata), plus le bonus de ton home gym. Tes XP font monter ton niveau, qui ne baisse jamais et débloque des articles.", "Every workout gives XP: 10, plus 1 per minute (2 per minute for sport or gym workouts, 3 for Tabata), plus your home gym bonus. XP raises your level, which never drops and unlocks items.")}</span></li>
        <li><b>◆</b><span>${L("Ta monnaie dans la boutique Moi : tes XP, plus les ◆ gagnés sur l’île (étapes, coffres, boss). Acheter ne fait jamais baisser ton niveau.", "Your currency in the Me shop: your XP, plus the ◆ earned on the isle (steps, chests, bosses). Buying never lowers your level.")}</span></li>
        <li><b>${L("XP de saison", "Season XP")}</b><span>${L("Les XP de la saison en cours (séances, défis, badges, missions, gardiens et boss) : une étape du chemin de l’île tous les 100 XP, 30 étapes de récompenses. Elles repartent à zéro avec chaque nouvelle île.", "XP earned this season (workouts, challenges, badges, missions, guardians and bosses): one step on the isle path every 100 XP, 30 reward steps. They reset with each new isle.")}</span></li>
        <li><b>PR</b><span>${L("Tes points de rang : ils fixent ta ligue (7 ligues de 3 divisions) et récompensent la régularité.", "Your rank points: they set your league (7 leagues of 3 divisions) and reward consistency.")}</span></li></ul>
        <p class="ar-aide">${L("Seuils des ligues", "League thresholds")} : ${LIGUES.map((G, t) => `${L(G[1], G[2])} ${fmt(SEUILS_PR[t * 3])}`).join(" · ")} PR.</p></div>
      <div class="ar-bloc"><h3>${L("Gagner des points de rang (PR)", "Earning rank points (RP)")}</h3><ul class="ar-regles">
        <li><b>${L("Séance", "Workout")}</b><span>${L(`ses XP, ${PR_SEANCE} PR au plus`, `its XP, ${PR_SEANCE} RP at most`)}</span></li><li><b>${L("Par jour", "Per day")}</b><span>${L(`${PR_JOUR} PR au plus : ton corps a besoin de repos, en faire plus ne rapporte rien`, `${PR_JOUR} RP at most: your body needs rest, doing more earns nothing`)}</span></li>
        <li><b>${L("Défi de la semaine", "Weekly challenge")}</b><span>+${PR_DEFI}${L(" PR", " RP")}</span></li><li><b>${L("Semaine régulière", "Consistent week")}</b><span>${L(`3 jours actifs : +${PR_REGULIER} PR`, `3 active days: +${PR_REGULIER} RP`)}</span></li></ul>
        <p class="ar-aide">${L("Les PR ne baissent jamais pendant la saison : un jour de repos ne coûte rien. À la saison suivante, tu repars deux ligues plus bas (jamais sous Bronze III), et tu gardes pour toujours ce que ton meilleur rang a débloqué.", "RP never drop during the season: a rest day costs nothing. Next season you restart two leagues lower (never below Bronze III), and you keep forever what your best rank unlocked.")}</p></div>
      <div class="ar-bloc"><h3>${L("Les ligues", "Leagues")}</h3><ol class="ar-echelle">${LIGUES.map((G, t) => { const i0 = t * 3, ok = E.best >= i0, ici = ligueDe(c.idx) === t, R = RECOMP_LIGUE.filter(([j]) => ligueDe(j) === t);
        return `<li class="${ok ? "ok" : ""}${ici ? " ici" : ""}" style="--g:${G[3]}">${embleme(t === 6 ? 18 : i0 + 2, "rg-xs")}<div><strong>${L(G[1], G[2])}</strong><small>${t === 6 ? fmt(SEUILS_PR[18]) + L(" PR", " RP") : fmt(SEUILS_PR[i0]) + " – " + fmt(SEUILS_PR[i0 + 3] - 1) + L(" PR", " RP")}</small>
          ${R.length ? `<span class="ar-gains">${R.map(([, x]) => `<em class="${ok ? "ok" : ""}">${icoRg(x[1] === "titre" ? "titre" : x[1])}${L(x[2], x[3])}</em>`).join("")}</span>` : ""}</div>${ici ? `<b class="ar-ici">${L("Toi", "You")}</b>` : ok ? icoRg("ok", "ar-v") : icoRg("verrou", "ar-l")}</li>`; }).reverse().join("")}</ol></div>
      <button class="toggle contour ar-large" id="arNiveau">${L("Niveau, XP et récompenses de palier", "Level, XP and milestone rewards")}</button>`,
    ile: () => `${typeof carteFete === "function" ? carteFete() : ""}<div class="ar-bloc ar-ile-tete" style="--c1:${M[5]};--c2:${M[6]}"><div><small>${L("Saison", "Season")} ${I.k}</small><h3>${I.nom}</h3><p>${L(M[13], M[14])}</p></div>
        <div class="ar-et"><strong>${etP}<small>/${NB_ETAPES}</small></strong><span>${L("étapes", "steps")}</span></div>
        <div class="ar-barre"><i style="width:${Math.max(4, pctE)}%"></i></div><em>${c.etape >= NB_ETAPES ? L(`Île conquise ! Coffre bonus de 15 ◆ tous les 300 XP de saison (${bonusFin(c)} gagné${bonusFin(c) > 1 ? "s" : ""}).`, `Isle conquered! A 15 ◆ bonus chest every 300 season XP (${bonusFin(c)} earned).`) : L(`${fmt(c.xp)} XP de saison · encore ${ETAPE_XP - xpE} XP pour l’étape ${etP + 1}`, `${fmt(c.xp)} season XP · ${ETAPE_XP - xpE} XP to step ${etP + 1}`)}</em>
        ${reste ? btnTout : ""}</div>
      <div class="ar-cadre" id="arCadre">${carteIle(c, lireOuverts(c.k))}</div>
      <p class="ar-aide">${L("XP de saison : les XP de tes séances et de tes défis de la semaine, + 40 par badge gagné pendant la saison, + 150 par mission réussie. Une étape tous les 100 XP. Touche une étape pour voir sa récompense.", "Season XP: the XP of your workouts and weekly challenges, + 40 per badge earned during the season, + 150 per mission completed. One step every 100 XP. Tap a step to see its reward.")}</p>`,
    boss: () => vueBoss(c),
    maitrise: () => typeof vueMaitrise === "function" ? vueMaitrise() : "",
    fete: () => typeof vueFete === "function" ? vueFete() : "",
    missions: () => `<div class="ar-bloc"><h3>${L("Missions de l’île", "Isle missions")} · ${c.M.filter(m => m.ok).length}/6</h3><ul class="ar-missions">${c.M.map(m => `<li class="${m.ok ? "ok" : ""}">${(q => q ? `<span class="ar-q"><img src="${q}" alt="">${m.ok ? icoRg("ok") : ""}</span>` : `<span>${icoRg(m.ok ? "ok" : "mission")}</span>`)(imJeu("quetes", "q" + String(m.n + 1).padStart(2, "0")))}<div><b>${L(m.fr, m.en)}</b><i style="--p:${m.v / m.cible * 100}%"></i></div><small>${m.ok ? "+150 XP" : m.v + "/" + m.cible}</small></li>`).join("")}</ul>
        <p class="ar-aide">${L("Chaque mission réussie donne 150 XP de saison. Les 6 missions réussies débloquent le badge « Mission accomplie ».", "Each mission completed gives 150 season XP. All 6 unlock the “Mission accomplished” badge.")}</p></div>
      <div class="ar-bloc"><h3>${L("Tes défis de la semaine", "Your weekly challenges")}</h3>${listeDefis(defisSemaine())}<p class="ar-aide">${L(`Chaque défi : +50 XP de saison et +${PR_DEFI} PR. Les badges gagnés pendant la saison : +40 XP de saison chacun (${c.badges} cette saison).`, `Each challenge: +50 season XP and +${PR_DEFI} RP. Badges earned during the season: +40 season XP each (${c.badges} this season).`)}</p>
        <button class="toggle contour ar-large" id="arBadges">${icoRg("badge")} ${L("Voir mes badges", "See my badges")}</button></div>`,
    vitrine: () => `<button class="primary ar-large ar-carte-j" id="arCarteJ">${icoRg("partage")} ${L("Partager ma carte de joueur", "Share my player card")}</button><div class="ar-bloc ar-carriere"${imJeu("fonds", "vitrine") ? ` style="--vit:url(${imJeu("fonds", "vitrine")})"` : ""}><div>${embleme(E.best, "rg-m")}</div><div><small>${L("Meilleur rang de ta carrière", "Best rank of your career")}</small><strong>${nomRang(E.best)}</strong><span>${L(`${E.S.length} saison${E.S.length > 1 ? "s" : ""} · étape ${E.etapeMax} au plus loin`, `${E.S.length} season${E.S.length > 1 ? "s" : ""} · step ${E.etapeMax} at best`)}</span></div></div>
      <h3 class="ar-sec">${L("Tes îles", "Your isles")}</h3><div class="ar-iles">${[...E.S].reverse().map(s => { const m = s.I.M, fini = s.k < I.k; return `<div class="ar-ilot" style="--c1:${m[5]};--c3:${m[7]};--mer:${m[8]}">
        <svg viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneIle(m)}</svg><div class="ar-ilot-txt"><small>${L("Saison", "Season")} ${s.k} · ${fini ? L("terminée", "finished") : L("en cours", "ongoing")}</small><b>${s.I.nom}</b>
        <span>${Math.min(NB_ETAPES, s.etape)}/30 ${L("étapes", "steps")} · ${s.M.filter(x => x.ok).length}/6 missions · ${s.B.G.filter(g => g.ko).length}/6 ${L("gardiens", "guardians")}${s.B.F.ko ? " · " + L("boss vaincu", "boss defeated") : ""}</span></div><div class="ar-ilot-emb">${embleme(s.idx, "rg-xs")}<small>${nomRang(s.idx, s.pr)}</small></div></div>`; }).join("")}
        <div class="ar-ilot suivante"><div class="ar-ilot-txt"><small>${L("Prochaine île", "Next isle")} · ${L(`dans ${I.reste} jour${I.reste > 1 ? "s" : ""}`, `in ${I.reste} day${I.reste > 1 ? "s" : ""}`)}</small><b>${infoSaison(I.k + 1).nom}</b><span>${L("Nouveau décor, nouvelles missions, nouvelle tenue à gagner.", "New scenery, new missions, a new outfit to win.")}</span></div><div class="ar-ilot-emb">${icoRg("verrou")}</div></div></div>`
  };
  outil(L("Aventure", "Adventure"), L("Monte de rang, explore l’île de la saison et gagne des récompenses pour ton personnage.", "Climb the ranks, explore the season’s isle and win rewards for your character."),
    `<div class="arene${fondA ? " ar-fond" : ""}" style="--m1:${M[5]};--m2:${M[6]};--m3:${M[7]}${fondA ? `;--fond:url(${fondA})` : ""}">${tete}${arVue !== "accueil" ? "" : resume + `<div class="ar-nav"><div>${["XP",L("Saison","Season"),L("PR","RP"),L("PV","HP"),"◆"].map((t,i)=>`<button data-compteur="${i}" aria-label="${aides[i][0]}">ⓘ ${t}</button>`).join("")}</div></div>`}${onglets}<div class="ar-vue" id="arVue" role="region">${(vues[arVue] || vues.ligue)()}</div></div>`, () => ecran("menu"));
  brancherArene(c);
  const fiche = k => { const [titre, ...r] = aides[k]; ouvrirFeuilleInfo(titre, [L("C’est quoi ?", "What is it?"), L("Comment on le gagne ?", "How do I earn it?"), L("Comment le lire ?", "How to read it?"), L("Que faire ?", "What can I do?")].map((q, i) => `<h3>${q}</h3><p>${r[i]}</p>`).join("")); };
  $("oCorps").querySelectorAll("[data-compteur]").forEach(b => b.onclick = () => fiche(b.dataset.compteur));
  if ($("arInfo")) {
    $("arInfo").onclick = () => { ouvrirFeuilleInfo(L("Comment ça marche ?", "How does it work?"), aide); $("feuille").querySelectorAll("[data-compteur]").forEach(b => b.onclick = () => fiche(b.dataset.compteur)); };
    if (!lire("aventureIntro2","")) { stocker("aventureIntro2","1"); $("arInfo").click(); }
  }
  if (arVue === "boss") animerCombat(c);
  if (typeof brancherAventure === "function") brancherAventure();
  // la carte s'ouvre centrée sur ton personnage
  if (arVue === "ile") requestAnimationFrame(() => { const C = $("arCadre"); if (C) C.scrollTop = posEt(Math.min(NB_ETAPES, c.etape))[1] / HC * C.scrollHeight - C.clientHeight / 2; });
}
function brancherArene(c) {
  const Z = $("oCorps");
  Z.querySelectorAll("[data-arv]").forEach(b => b.onclick = () => { SON_RG.tap(); ouvrirArene(b.dataset.arv); Z.querySelector(`.ar-nav [data-arv="${arVue}"]`)?.focus(); });
  // flèches gauche/droite entre les onglets d'une même rangée de la navigation
  Z.querySelectorAll(".ar-nav > div").forEach(r => r.querySelectorAll("[data-arv]").forEach((b, i, T) => { b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); T[(i + d + T.length) % T.length].click(); } }; }));
  if ($("arNiveau")) $("arNiveau").onclick = ouvrirNiveau;
  if ($("arBadges")) $("arBadges").onclick = ouvrirProgres;
  if ($("arTout")) $("arTout").onclick = () => ouvrirButin(c, aOuvrir(c));
  if ($("arBoutique")) $("arBoutique").onclick = () => { essai = ""; ouvrirMoi(); };
  Z.querySelectorAll("[data-coffre]").forEach(b => b.onclick = () => prendreCoffre(c, coffresCombat(c).find(x => x.w === +b.dataset.coffre)));
  Z.querySelectorAll("[data-et]").forEach(n => { n.onclick = () => feuilleEtape(c, +n.dataset.et); n.onkeydown = e => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), feuilleEtape(c, +n.dataset.et)); });
  // le grand emblème s'incline au doigt, comme les badges
  const em = $("arEmb"); if (em && !matchMedia("(prefers-reduced-motion: reduce)").matches) { em.onpointermove = e => { const r = em.getBoundingClientRect(); em.style.transform = `perspective(500px) rotateX(${((.5 - (e.clientY - r.top) / r.height) * 30).toFixed(1)}deg) rotateY(${(((e.clientX - r.left) / r.width - .5) * 40).toFixed(1)}deg)`; }; em.onpointerleave = () => em.style.transform = ""; }
}
const nomRecomp = (k, r) => r.t === "art" ? L(article(r.id)[2], article(r.id)[3]) : r.t === "coffre" ? L(`Coffre ${RARETES[r.rar][1].toLowerCase()} · ${r.n} ◆`, `${RARETES[r.rar][2]} chest · ${r.n} ◆`) : `${r.n} ◆`;
const visuelRecomp = (k, r) => { const A = r.id && article(r.id), c = A ? (typeof A[5] === "string" && A[5][0] === "#" ? A[5] : A[6] && A[6][0] === "#" ? A[6] : infoSaison(k).M[5]) : r.t === "coffre" ? RARETES[r.rar][3] : "#38BDF8";
  // image 3D quand elle existe (aperçu de l'article, coffre, gemme), sinon l'icône dessinée
  const v = A ? (typeof vignetteArt === "function" && A[1] !== "titre" ? vignetteArt(A, c) : "") : r.t === "coffre" ? (imJeu("coffres", RARETES[r.rar][0]) ? `<img src="${imJeu("coffres", RARETES[r.rar][0])}" alt="" draggable="false">` : "") : imageMoi("fonds", "gemme") ? `<img src="${imageMoi("fonds", "gemme")}" alt="" draggable="false">` : "";
  return `<div class="ar-recomp ${r.t}${/<img/.test(v) ? " ar-recomp-img" : ""}" style="--c:${c}">${/<img/.test(v) ? v : icoRg(r.t === "art" ? (A[1] === "titre" ? "titre" : A[1]) : r.t)}</div>`; };
function marquerOuvert(k, l) { const P = lireJSON("passVu", {}); P[k] = [...new Set([...(P[k] || []), ...l])].sort((a, b) => a - b); stocker("passVu", JSON.stringify(P)); }
function equiper(id) { const a = lireAvatar(), B = lireBoutique(); mettre(id, a, B, true); ecrireProfil("avatar", a); stocker("boutique", JSON.stringify(B)); }
function feuilleEtape(c, e) {
  const r = recompense(c.k, e), ok = e <= c.etape, ouvert = lireOuverts(c.k).includes(e), A = r.id && article(r.id), R = A ? RARETE(A) : null;
  SON_RG.tap();
  ouvrirFeuilleInfo(L("Étape", "Step") + " " + e + " · " + c.I.nom, `<div class="ar-feuille${ok && !ouvert ? " ferme" : ""}" id="arF">${visuelRecomp(c.k, r)}<b>${nomRecomp(c.k, r)}</b>
      <small>${A ? L(R[1], R[2]) + " · " + L({ titre: "Titre", aura: "Aura", bas: "Bas", mur: "Mur du home gym", chaus: "Chaussures", tee: "Haut", sol: "Sol du home gym", acc: "Accessoire", obj: "Objet du home gym" }[A[1]], { titre: "Title", aura: "Aura", bas: "Bottoms", mur: "Home gym wall", chaus: "Shoes", tee: "Top", sol: "Home gym floor", acc: "Accessory", obj: "Home gym item" }[A[1]]) : L("À dépenser dans la boutique de l’onglet Moi", "To spend in the Me tab shop")}</small></div>
    <p class="sh-aide">${!ok ? L(`Encore ${fmt(e * ETAPE_XP - c.xp)} XP de saison pour l’atteindre.`, `${fmt(e * ETAPE_XP - c.xp)} more season XP to reach it.`) : ouvert ? L("Récompense récupérée.", "Reward collected.") : L("Étape atteinte : ouvre ta récompense !", "Step reached: open your reward!")}</p>
    ${ok && !ouvert ? `<button class="primary" id="arOuvrir">${L("Ouvrir", "Open")}</button>` : ""}${ok && A ? `<button class="toggle${porte(r.id) ? "" : " contour"}" id="arMettre"${porte(r.id) ? " disabled" : ""}>${porte(r.id) ? "✓ " + L("Équipé", "Equipped") : L("Équiper maintenant", "Equip now")}</button>` : ""}`);
  if ($("arOuvrir")) $("arOuvrir").onclick = () => { marquerOuvert(c.k, [e]);
    if (r.t === "coffre") { fermerFeuille(); return ouvrirCoffre({ rar: r.rar, n: r.n, sur: L("Étape", "Step") + " " + e + " · " + c.I.nom, apres: () => ouvrirArene(arVue) }); }
    $("arF").classList.replace("ferme", "ouvre"); (r.t === "pieces" ? SON_RG.etape : SON_RG.coffre)(); $("arOuvrir").remove(); setTimeout(() => ouvrirArene(arVue), 1400); };
  if ($("arMettre")) $("arMettre").onclick = () => { equiper(r.id); SON_RG.etape(); fermerFeuille(); if (typeof majVitalite === "function") majVitalite(); ouvrirArene(arVue); };
}
// « Tout ouvrir » : les récompenses apparaissent une à une, avec un son qui monte
function ouvrirButin(c, l) {
  if (!l.length) return; marquerOuvert(c.k, l);
  const total = l.reduce((t, e) => t + (recompense(c.k, e).n || 0), 0), arts = l.map(e => recompense(c.k, e)).filter(r => r.t === "art");
  fete({ visuel: `<div class="ar-butin">${l.map((e, k) => { const r = recompense(c.k, e); return `<div style="--k:${k}">${visuelRecomp(c.k, r)}<small>${r.n ? r.n + " ◆" : L("Étape", "Step") + " " + e}</small></div>`; }).join("")}</div>`, c: c.I.M[5],
    sur: c.I.nom, titre: L(`${l.length} récompense${l.length > 1 ? "s" : ""} !`, `${l.length} reward${l.length > 1 ? "s" : ""}!`),
    texte: (total ? L(`+${fmt(total)} ◆ ajoutés à ton solde de la boutique.`, `+${fmt(total)} ◆ added to your shop balance.`) + " " : "") + (arts.length ? L("Nouveau : ", "New: ") + arts.map(r => L(article(r.id)[2], article(r.id)[3])).join(", ") + L(" (onglet Moi).", " (Me tab).") : ""),
    son: () => { SON_RG.coffre(); l.slice(0, 12).forEach((_, k) => bip(880 * Math.pow(1.06, k), 90, .07, "triangle", .9 + k * .08)); } });
  const ok = $("rgOk"); if (ok) ok.addEventListener("click", () => setTimeout(() => ouvrirArene(arVue), 340));
}

/* --- Écran du combat : l'ennemi de la semaine dans le décor de l'île, sa barre de vie, la route des gardiens jusqu'au boss --- */
const lireCombats = k => lireJSON("bossVu", {})[k] || { d: {}, pris: [] };
// coffres des gardiens et du boss vaincus, pas encore ouverts
const coffresCombat = c => { const V = lireCombats(c.k); return [...c.B.G, c.B.F].filter(x => x.ko && !V.pris.includes(x.w)); };
const bossAVoir = c => { const g = ennemi(c), V = lireCombats(c.k); return V.d[g.w] === undefined || g.d > V.d[g.w] || [...c.B.G, c.B.F].some(x => x.ko && !V.pris.includes(x.w)); };
function vueBoss(c) {
  const M = c.I.M, g = ennemi(c), V = lireCombats(c.k), avant = Math.min(V.d[g.w] ?? 0, g.d), w = semaineDe(c.I), jours = Math.max(0, numJ(g.f) - numJ(jourCle()) + 1);
  const pc = d => Math.max(0, (g.pv - d) / g.pv * 100), tuile = x => { const etat = x.ko ? "ko" : x.w === g.w ? "ici" : x.f < jourCle() ? "fui" : "ombre", pr = x.ko && !V.pris.includes(x.w);
    return `<button class="ar-tuile ${etat}${x.boss ? " grand" : ""}${pr ? " pret" : ""}" data-gard="${x.w}" aria-label="${nomEnnemi(M, x)} · ${{ ko: L("vaincu", "defeated"), ici: L("en cours", "current"), fui: L("enfui", "escaped"), ombre: L("à venir", "upcoming") }[etat]}${pr ? " · " + L("coffre à ouvrir", "chest to open") : ""}">
      ${bossSvg(M, x.boss, x.ko ? "ko" : etat === "ombre" ? "ombre" : "")}<small>${x.boss ? "Boss" : L("Sem. ", "Wk ") + x.w}${etat === "fui" ? L(" · enfui", " · escaped") : ""}</small>${pr ? `<i class="ar-tuile-cf" style="--rar:${RARETES[x.rar][3]}">${icoRg("coffre")}</i>` : x.ko ? `<i class="ar-tuile-ok">${icoRg("ok")}</i>` : ""}</button>`; };
  return `<div class="ar-bloc ar-boss${g.boss ? " final" : ""}" style="--c1:${M[5]};--c2:${M[6]}">
      <div class="ar-arene-b"><svg class="ar-fond-b" viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneIle(M)}</svg><div class="ar-bete${V.d[g.w] === undefined ? " arrive" : ""}" id="arBete">${bossSvg(M, g.boss, g.ko && avant >= g.pv ? "ko" : "")}</div><div class="ar-degats" id="arDeg" aria-live="polite"></div></div>
      <div class="ar-pv"><div><small>${g.boss ? L("Boss de l’île · semaines 7 et 8", "Isle boss · weeks 7 and 8") : L(`Gardien · semaine ${w}/6`, `Guardian · week ${w}/6`)}</small><b>${nomEnnemi(M, g)}</b></div><span id="arPvTxt">${Math.round(g.pv - avant)}/${g.pv} ${L("PV", "HP")}</span></div>${HISTOIRE[M[0]] ? `<p class="ar-lore">${L(...HISTOIRE[M[0]].slice(g.boss ? 2 : 0, g.boss ? 4 : 2))}</p>` : ""}
      <div class="ar-pvb" role="progressbar" aria-label="${L("Points de vie", "Hit points")}" aria-valuenow="${Math.round(g.pv - g.d)}" aria-valuemin="0" aria-valuemax="${g.pv}"><i class="ar-pv-trace" id="arPvT" style="width:${pc(avant)}%"></i><i class="ar-pv-vie" id="arPv" style="width:${pc(avant)}%"></i></div>
      <p class="ar-aide">${g.ko ? L(`Vaincu ! +${g.boss ? 300 : 100} XP de saison et un coffre ${RARETES[g.rar][1].toLowerCase()}.`, `Defeated! +${g.boss ? 300 : 100} season XP and a ${RARETES[g.rar][2].toLowerCase()} chest.`) : L(`${fmt(g.d)} dégâts infligés · encore ${jours} jour${jours > 1 ? "s" : ""} pour le vaincre.`, `${fmt(g.d)} damage dealt · ${jours} day${jours > 1 ? "s" : ""} left to defeat it.`)}</p></div>
    <div class="ar-bloc"><h3>${L("La route du boss", "The road to the boss")} · ${c.B.G.filter(x => x.ko).length}/6</h3><div class="ar-route">${[...c.B.G, c.B.F].map(tuile).join("")}</div>
      <p class="ar-aide">${L(`Chaque gardien vaincu retire 75 PV au boss (${fmt(c.B.F.pv)} PV pour l’instant).`, `Each guardian defeated removes 75 HP from the boss (${fmt(c.B.F.pv)} HP for now).`)}</p></div>
    <div class="ar-bloc"><h3>${L("Le principe", "How it works")}</h3><p class="ar-aide ar-texte">${L(`Chaque île dure 8 semaines. Les semaines 1 à 6, un gardien différent arrive chaque lundi avec ${PV_GARDIEN} PV : tu as jusqu’au dimanche pour le battre, sinon il s’enfuit (sans pénalité). Les semaines 7 et 8, le boss de l’île arrive avec ${PV_BOSS} PV, moins 75 PV par gardien vaincu : plus tu as battu de gardiens, plus il est faible.`, `Each isle lasts 8 weeks. In weeks 1 to 6, a new guardian arrives every Monday with ${PV_GARDIEN} HP: you have until Sunday to beat it, otherwise it escapes (no penalty). In weeks 7 and 8, the isle boss arrives with ${PV_BOSS} HP, minus 75 HP per guardian defeated: the more guardians you beat, the weaker it is.`)}</p>
      <p class="ar-aide ar-texte">${L(`Tu frappes simplement en t’entraînant : les XP de chaque séance deviennent des dégâts, au plus ${DEGATS_JOUR} par jour. Ce plafond est voulu : le boss récompense la régularité (bouger souvent), pas une séance épuisante.`, `You strike just by training: each workout’s XP becomes damage, up to ${DEGATS_JOUR} per day. The cap is on purpose: the boss rewards consistency (moving often), not one exhausting session.`)}</p></div>
    <div class="ar-bloc"><h3>${L("Comment frapper", "How to hit")}</h3><ul class="ar-regles"><li><b>${L("Séance", "Workout")}</b><span>${L("ses XP en dégâts", "its XP as damage")}</span></li><li><b>${L("Par jour", "Per day")}</b><span>${L(`${DEGATS_JOUR} dégâts au plus : le repos ne coûte rien`, `${DEGATS_JOUR} damage at most: rest costs nothing`)}</span></li>
      <li><b>${L("Défi réussi", "Challenge done")}</b><span>${L("50 dégâts", "50 damage")}</span></li><li><b>${L("Gardien K.O.", "Guardian K.O.")}</b><span>${L("+100 XP de saison, coffre rare à légendaire", "+100 season XP, rare to legendary chest")}</span></li><li><b>${L("Boss K.O.", "Boss K.O.")}</b><span>${L(`+300 XP, coffre légendaire, titre « ${BOSS[M[0]][4]} » et son trophée`, `+300 XP, legendary chest, “${BOSS[M[0]][5]}” title and its trophy`)}</span></li></ul></div>`;
}
// à l'ouverture : l'ennemi apparaît (rugissement) ou encaisse les dégâts gagnés depuis la dernière visite, puis K.O. éventuel
function animerCombat(c) {
  const g = ennemi(c), P = lireJSON("bossVu", {}), V = P[c.k] = P[c.k] || { d: {}, pris: [] }, avant = Math.min(V.d[g.w] ?? 0, g.d), neuf = V.d[g.w] === undefined, calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  V.d[g.w] = g.d; stocker("bossVu", JSON.stringify(P));
  document.querySelectorAll("[data-gard]").forEach(b => b.onclick = () => { const x = b.dataset.gard === "7" ? c.B.F : c.B.G[b.dataset.gard - 1]; if (x.ko && !V.pris.includes(x.w)) prendreCoffre(c, x); else feuilleGardien(c, x); });
  if (neuf && !g.ko) setTimeout(SON_RG.rugit, 300);
  if (g.d <= avant) return;
  const coups = Math.min(4, Math.ceil((g.d - avant) / 60)), pas = (g.d - avant) / coups;
  for (let k = 1; k <= coups; k++) setTimeout(() => { const d = Math.round(avant + pas * k), B = $("arBete"); if (!B) return;
    $("arPv").style.width = Math.max(0, (g.pv - d) / g.pv * 100) + "%"; $("arPvTxt").textContent = `${Math.round(g.pv - d)}/${g.pv} ${L("PV", "HP")}`; setTimeout(() => $("arPvT") && ($("arPvT").style.width = $("arPv").style.width), 450);
    $("arDeg").insertAdjacentHTML("beforeend", `<b style="--x:${(k * 37) % 60 - 30}px">−${Math.round(pas)}</b>`); B.classList.remove("touche"); void B.offsetWidth; B.classList.add("touche"); SON_RG.coup(k === coups);
    if (k === coups && g.ko) setTimeout(() => { B.innerHTML = bossSvg(c.I.M, g.boss, "ko"); B.classList.add("tombe"); SON_RG.ko(); setTimeout(() => !$("rgFete") && prendreCoffre(c, g, true), 1300); }, 500);
  }, (calme ? 100 : 650) + k * (calme ? 100 : 520));
}
function prendreCoffre(c, x, ko) {
  const P = lireJSON("bossVu", {}), V = P[c.k] = P[c.k] || { d: {}, pris: [] }; if (V.pris.includes(x.w)) return;
  V.pris.push(x.w); stocker("bossVu", JSON.stringify(P));
  ouvrirCoffre({ rar: x.rar, n: RARETES[x.rar][4], sur: (ko ? "K.O. ! " : "") + nomEnnemi(c.I.M, x), apres: () => ouvrirArene(arVue) });
}
function feuilleGardien(c, x) {
  SON_RG.tap();
  ouvrirFeuilleInfo(nomEnnemi(c.I.M, x), `<div class="ar-fiche-b" style="--c1:${c.I.M[5]}">${bossSvg(c.I.M, x.boss, x.ko ? "ko" : x.l > jourCle() ? "ombre" : "")}</div>
    <p class="sh-aide">${x.boss ? L(`Boss de l’île, du ${dateCourte(x.l)} au ${dateCourte(x.f)} · ${x.pv} PV`, `Isle boss, ${dateCourte(x.l)} to ${dateCourte(x.f)} · ${x.pv} HP`) : L(`Gardien de la semaine ${x.w}, du ${dateCourte(x.l)} au ${dateCourte(x.f)} · ${x.pv} PV`, `Week ${x.w} guardian, ${dateCourte(x.l)} to ${dateCourte(x.f)} · ${x.pv} HP`)}<br>
    ${x.ko ? L("Vaincu.", "Defeated.") : x.l > jourCle() ? L("Il n’est pas encore arrivé.", "Not arrived yet.") : x.f < jourCle() ? L(`S’est enfui avec ${x.pv - x.d} PV.`, `Escaped with ${x.pv - x.d} HP.`) : L(`${x.d} dégâts infligés.`, `${x.d} damage dealt.`)} ${L("Coffre :", "Chest:")} ${L(RARETES[x.rar][1], RARETES[x.rar][2]).toLowerCase()}.</p>`);
}

/* --- Accueil, fin de séance, Moi et Mes progrès --- */
const miniRang = () => { const c = etatJeu().cur; return `<span class="niv-ligue" aria-hidden="true">${embleme(c.idx, "rg-xs")}</span>`; };
function banniereSaison() {
  const c = etatJeu().cur, n = aOuvrir(c).length + coffresCombat(c).length, f = typeof banniereFete === "function" ? banniereFete() : ""; if (!n) return f;
  return `<button class="ar-banniere" data-arene="butin" style="--c1:${c.I.M[5]};--c3:${c.I.M[7]}">${icoRg("coffre")}<span><b>${L(`${n} récompense${n > 1 ? "s" : ""} t’attend${n > 1 ? "ent" : ""}`, `${n} reward${n > 1 ? "s" : ""} waiting`)}</b><small>${c.I.nom} · ${L("étape", "step")} ${Math.min(NB_ETAPES, c.etape)}/30</small></span>›</button>` + f;
}
function carteLigue() {
  const c = etatJeu().cur;
  const ban = imJeu("ligues", "banniere-" + LIGUES[ligueDe(c.idx)][0]);
  return `<button class="carte ar-resume${ban ? " ar-ban" : ""}" data-arene="accueil"${ban ? ` style="--ban:url(${ban})"` : ""}>${embleme(c.idx, "rg-m")}<span><small>${L("Saison", "Season")} ${c.I.k} · ${c.I.nom}</small><strong>${nomRang(c.idx, c.pr)}</strong><em>${fmt(c.pr)}${L(" PR", " RP")} · ${L("étape", "step")} ${Math.min(NB_ETAPES, c.etape)}/30 · ${c.M.filter(m => m.ok).length}/6 missions</em></span>›</button>`;
}
// bloc de fin de séance : PR gagnés, étapes franchies, missions réussies ; la montée de rang est fêtée après les confettis du niveau
function blocLigue(av, h) {
  const A = etatJeu(av), Bk = etatJeu(h), a = A.cur, b = Bk.cur; if (a.k !== b.k) return "";
  const dPr = b.pr - a.pr, dEt = Math.min(NB_ETAPES, b.etape) - Math.min(NB_ETAPES, a.etape), mis = b.M.filter((m, k) => m.ok && !a.M[k].ok), G = LIGUES[ligueDe(b.idx)];
  if (b.idx > a.idx) setTimeout(() => { if (!$("rgFete")) { feterRang(b.idx, b.pr, ligueDe(b.idx) > ligueDe(a.idx) ? "ligue" : "div"); stocker("rangVu", b.k + ":" + b.idx); } }, 3300);
  else if (dEt > 0) setTimeout(SON_RG.etape, 2600);
  const pctDe = (i, pr) => SEUILS_PR[i + 1] ? Math.round((pr - SEUILS_PR[i]) / (SEUILS_PR[i + 1] - SEUILS_PR[i]) * 100) : 100, pctR = pctDe(b.idx, b.pr);
  return `<button class="nouveau-trophee rg-gain" data-arene="ligue" style="--c:${G[3]}">${embleme(b.idx, "rg-xs")}<div><small>+<span data-compte="0,${dPr}">0</span>${L(" PR", " RP")}${b.idx > a.idx ? " · " + L("promotion !", "promoted!") : ""}</small><b>${L("Ligue", "League")} ${nomRang(b.idx, b.pr)}</b><span class="ar-barre" data-barre="${pctDe(a.idx, a.pr)},${Math.max(4, pctR)},${b.idx - a.idx}"><i style="width:${Math.max(4, pctR)}%"></i></span><span class="gain-total">${fmt(b.pr)} PR${SEUILS_PR[b.idx + 1] ? " · " + L(`encore ${fmt(SEUILS_PR[b.idx + 1] - b.pr)} PR pour ${nomRang(b.idx + 1)}`, `${fmt(SEUILS_PR[b.idx + 1] - b.pr)} RP to ${nomRang(b.idx + 1)}`) : ""}</span></div></button>`
    + (dEt > 0 ? `<button class="nouveau-trophee rg-gain" data-arene="ile" style="--c:${b.I.M[5]}"><b class="xp-rond ok" style="background:${b.I.M[5]}">${icoRg("ile")}</b><div><small>+${dEt} ${L(dEt > 1 ? "étapes" : "étape", dEt > 1 ? "steps" : "step")} · ${b.I.nom}</small><b>${L("Étape", "Step")} <span data-compte="${Math.min(NB_ETAPES, a.etape)},${Math.min(NB_ETAPES, b.etape)}">${Math.min(NB_ETAPES, a.etape)}</span>/30</b><span>${L("Touche pour ouvrir tes récompenses", "Tap to open your rewards")}</span></div></button>` : "")
    + ((ga, gb) => gb.w === ga.w && gb.d > ga.d ? `<button class="nouveau-trophee rg-gain" data-arene="boss" style="--c:${gb.ko ? "#34D399" : "#E11D48"}"><b class="xp-rond ok" style="background:${gb.ko ? "#059669" : "#BE123C"}">${icoRg("boss")}</b><div><small>${gb.ko ? L("K.O. ! Coffre à ouvrir", "K.O.! Chest to open") : L(`−${gb.d - ga.d} PV · reste ${gb.pv - gb.d}`, `−${gb.d - ga.d} HP · ${gb.pv - gb.d} left`)}</small><b>${nomEnnemi(b.I.M, gb)}</b><span class="ar-barre ar-pvmini" data-barre="${Math.max(2, (ga.pv - ga.d) / ga.pv * 100)},${Math.max(2, (gb.pv - gb.d) / gb.pv * 100)},0"><i style="width:${Math.max(2, (gb.pv - gb.d) / gb.pv * 100)}%"></i></span></div></button>` : "")(ennemi(a), ennemi(b))
    + mis.map(m => `<div class="nouveau-trophee"><b class="xp-rond ok">${icoRg("mission")}</b><div><small>${L("Mission réussie · +150 XP de saison", "Mission complete · +150 season XP")}</small><b>${L(m.fr, m.en)}</b></div></div>`).join("")
    + (typeof blocAventure === "function" ? blocAventure(av, h) : "");
}
// à l'arrivée sur l'accueil : présente une nouvelle île (avec le bilan de la précédente), ou fête une montée de rang pas encore vue
function verifierSaison() {
  if ($("rgFete") || $("feuille") || (typeof visite !== "undefined" && visite) || ecranCourant !== "menu") return;
  const E = etatJeu(), c = E.cur, vu = lire("saisonVue"), rv = (lire("rangVu") || "").split(":").map(Number);
  if (!lireHist().length) return;
  if (vu === null) { stocker("saisonVue", String(c.k)); stocker("rangVu", c.k + ":" + c.idx); if (c.k >= 1) presenterIle(c, null); return; }
  if (+vu < c.k) { stocker("saisonVue", String(c.k)); stocker("rangVu", c.k + ":" + c.idx); return presenterIle(c, E.S[c.k - 2]); }
  if (rv[0] === c.k && c.idx > rv[1]) { stocker("rangVu", c.k + ":" + c.idx); feterRang(c.idx, c.pr, ligueDe(c.idx) > ligueDe(rv[1]) ? "ligue" : "div"); }
  else if (rv[0] !== c.k || isNaN(rv[1])) stocker("rangVu", c.k + ":" + c.idx);
}
function presenterIle(c, prec) {
  const M = c.I.M;
  fete({ visuel: `<svg class="rg-ile" viewBox="0 0 360 250" aria-hidden="true">${sceneIle(M)}</svg>`, c: M[5], fort: true,
    sur: L("Saison", "Season") + " " + c.k + (prec ? "" : L(" · nouveau !", " · new!")), titre: c.I.nom,
    texte: (prec ? L(`Saison ${prec.k} terminée en ${nomRang(prec.idx, prec.pr)}, étape ${Math.min(NB_ETAPES, prec.etape)}/30 : son insigne rejoint ta vitrine. Tu démarres en ${nomRang(c.idx, c.pr)}. `, `Season ${prec.k} finished at ${nomRang(prec.idx, prec.pr)}, step ${Math.min(NB_ETAPES, prec.etape)}/30: its insignia joins your showcase. You start at ${nomRang(c.idx, c.pr)}. `)
      : L("Ligues de Bronze à Légende, 30 étapes de récompenses, 6 missions : chaque séance te fait avancer. ", "Leagues from Bronze to Legend, 30 reward steps, 6 missions: every workout moves you forward. ")) + L(M[13], M[14]),
    son: SON_RG.saison });
  $("rgOk").textContent = L("Explorer l’île", "Explore the isle"); $("rgOk").addEventListener("click", () => setTimeout(() => ouvrirArene("ile"), 340));
}
// les boutons « data-arene » (fin de séance, Mes progrès, Moi) ouvrent l'écran sur le bon rayon
document.addEventListener("click", e => { const b = e.target.closest("[data-arene]"); if (b) { e.stopPropagation(); ouvrirArene(b.dataset.arene);
  // depuis la bannière de l'accueil, le bouton « Ouvrir » doit être sous le pouce sans défiler
  if (b.dataset.arene === "butin") setTimeout(() => $("arVue")?.scrollIntoView({ block: "center" }), 60); } }, true);
// en dernier : les articles des îles ont besoin des boss et des dessins déclarés plus haut
assurerIles();
