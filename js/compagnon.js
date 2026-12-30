/* ============ COMPAGNON ET BESTIAIRE : deux vues de l'espace Saison (js/rangs.js) ============
   Uniquement dans Saison : rien pendant une séance, ni de nouveau à la fin. Le bestiaire se déduit des combats déjà gagnés.
   Compagnon : un gardien vaincu peut être adopté. « compagnon » = { id, de: 1er jour compté, j: { espèce: jours déjà passés ensemble } } ; il grandit avec les jours actifs
   (pas les séances : en faire dix le même jour n'avance à rien). Son bonus est figé dans la séance quand elle se termine (« cp » : espèce, « cb » : points), comme celui du
   home gym : changer de compagnon ne réécrit jamais le passé. Il ne touche ni aux XP de niveau, ni aux PR (ligue, classement du club). */
const STADES = [[0, "Petit", "Cub", 5], [10, "Jeune", "Young", 8], [30, "Adulte", "Adult", 10]], RECUP_CP = ["calme", "souffle", "echauffement"];
// [ce que le bonus augmente, texte FR, EN, séances concernées (x, historique avant elle)]
const BOOST = {
  givre: ["pv", "de dégâts dès 3 jours actifs dans la semaine", "damage from 3 active days in the week", (x, h) => { const l = lundiDe(x.j); return new Set([...h.filter(y => y.j >= l && y.j <= x.j).map(y => y.j), x.j]).size >= 3; }],
  braise: ["pv", "de dégâts avec tes séances de cardio", "damage with your cardio workouts", x => !!(estCardio(x) || x.ca)],
  orage: ["pieces", "de ses XP en ◆ à chaque séance", "of each workout’s XP as ◆", () => true],
  abysse: ["pv", "de dégâts avec la mobilité et la récupération", "damage with mobility and recovery", x => RECUP_CP.includes(x.m)],
  solstice: ["xp", "d’XP de saison à chaque séance", "season XP with every workout", () => true],
  eclipse: ["pv", "de dégâts contre les boss", "damage against bosses", () => semaineDe(infoSaison()) > 6]
};
const mondeDe = id => MONDES.find(M => M[0] === id), bonusCp = (x, type) => x.cb && BOOST[x.cp] && BOOST[x.cp][0] === type ? x.cb : 0;
const lireCp = () => { const C = lireJSON("compagnon", {}); return { id: BOOST[C.id] ? C.id : "", de: C.de || "", j: C.j || {} }; };
const joursCp = (id, C = lireCp()) => (+C.j[id] || 0) + (C.id === id ? new Set(histLu().filter(x => x.j >= C.de).map(x => x.j)).size : 0);
const stadeCp = n => n >= STADES[2][0] ? 2 : n >= STADES[1][0] ? 1 : 0;
// fin de séance (js/jeu.js) : bonus calculé sur 150 XP par jour au plus, le même plafond que les dégâts
function compagnonSeance(x, avant) {
  const { id } = lireCp(); if (!id || !BOOST[id][3](x, avant)) return;
  const pur = y => xpSeance({ ...y, bx: 0 }), reste = DEGATS_JOUR - avant.filter(y => y.j === x.j).reduce((t, y) => t + pur(y), 0), n = Math.round(Math.min(Math.max(0, reste), pur(x)) * STADES[stadeCp(joursCp(id))][3] / 100);
  if (n) { x.cp = id; x.cb = n; }
}
function choisirCp(id) {
  const C = lireCp(), auj = jourCle(); if (C.id === id) return;
  if (C.id) C.j[C.id] = joursCp(C.id, C);
  // un jour déjà compté pour l'ancien compagnon ne compte pas une 2e fois (même après une mise au repos)
  const de = C.id && histLu().some(x => x.j === auj) ? decaler(auj, 1) : auj;
  stocker("compagnon", JSON.stringify({ id, de: C.de > de ? C.de : de, j: C.j }));
}

/* --- Bestiaire : ce que les saisons racontent de chaque espèce --- */
const FORMES = [0, 2, 1];   // gardien, second gardien, boss
function ficheBete(id, forme) {
  const auj = jourCle(), S = etatJeu().S.filter(s => s.I.M[0] === id && (s.s.length || s.k === kCourant())), T = S.flatMap(s => [...s.B.G, s.B.F]).filter(g => formeDe(g) === forme), K = T.filter(g => g.ko);
  return { vu: T.some(g => g.l <= auj), n: K.length, prem: K.length ? K.map(g => g.l).sort()[0] : "" };
}
const adoptables = () => MONDES.map(M => M[0]).filter(id => ficheBete(id, 0).n);
/* Créatures d'événement : [id de l'image (img/moi/creatures), nom FR, EN, événement FR, EN, début, fin (mois-jour), jours actifs à faire, couleur, histoire FR, EN].
   Une espèce n'apparaît que lorsque son image existe ; l'onglet aussi : rien d'inachevé n'est montré. */
const EVENEMENTS = [
  ["ev-hiver", "Renne des neiges", "Snow reindeer", "Village d’hiver", "Winter village", "12-20", "01-03", 6, "#38BDF8", "Il ne quitte la forêt que pour ceux qui bougent même pendant les fêtes.", "It only leaves the forest for those who keep moving during the holidays."],
  ["ev-nouvelan", "Phénix du renouveau", "Renewal phoenix", "Nouvelle année", "New Year", "01-04", "01-18", 5, "#F97316", "Il renaît chaque année et préfère les reprises en douceur aux grandes résolutions.", "It is reborn every year and prefers gentle restarts to big resolutions."],
  ["ev-carnaval", "Renard de carnaval", "Carnival fox", "Carnaval", "Carnival", "02-01", "02-28", 8, "#A855F7", "Il défile paré d’or et de plumes, et adore ceux qui varient les plaisirs.", "It parades in gold and feathers, and loves those who mix things up."],
  ["ev-printemps", "Cerf en fleurs", "Blossom stag", "Printemps", "Spring", "03-20", "04-05", 6, "#22C55E", "Ses bois fleurissent quand tu sors de l’hiver.", "Its antlers bloom when you come out of winter."],
  ["ev-ete", "Tortue des lagons", "Lagoon turtle", "Été", "Summer", "06-21", "07-05", 5, "#14B8A6", "Elle avance sans se presser, tôt le matin, à l’abri de la chaleur.", "It moves without rushing, early in the morning, away from the heat."],
  ["ev-halloween", "Chauve-souris citrouille", "Pumpkin bat", "Halloween", "Halloween", "10-24", "10-31", 3, "#F59E0B", "Elle vole autour des derniers sportifs de la soirée.", "It flies around the last athletes of the evening."]];
const evenementsPrets = () => EVENEMENTS.filter(e => imJeu("creatures", e[0]));
// jours actifs de la meilleure édition ; une fenêtre à cheval sur le Nouvel An finit l'année suivante
function ficheEvenement([, , , , , deb, fin, cible]) {
  const H = [...new Set(histLu().map(x => x.j))], auj = jourCle(), an = +auj.slice(0, 4), E = []; let a = Math.min(an, ...H.map(j => +j.slice(0, 4))) - 1;
  for (; a <= an; a++) { const d = a + "-" + deb, f = (fin < deb ? a + 1 : a) + "-" + fin; E.push({ n: H.filter(j => j >= d && j <= f).length, d, f }); }
  const ok = E.filter(e => e.n >= cible), ici = E.find(e => auj >= e.d && auj <= e.f);
  return { ok: ok.length, an: ok.length ? ok[0].d.slice(0, 4) : "", ici };
}

/* --- Vues --- */
// image du compagnon à un stade donné ; sans elle, celle du gardien
const imCp = (id, s) => imJeu("creatures", "gardien-" + id + ["-petit", "", "-adulte"][s]) || imJeu("creatures", "gardien-" + id), dessinCp = (M, s, ombre) => { const im = imCp(M[0], s); return im ? `<img class="${ombre ? "ombre" : ""}" src="${im}" alt="">` : bossSvg(M, 0, ombre ? "ombre" : ""); };
let cpVu = "", btVu = "givre", btOng = "iles";
const M3 = M => `--m1:${M[5]};--m3:${M[7]}`;
function vueCompagnon() {
  const C = lireCp(), A = adoptables(), id = cpVu || C.id || A[0] || infoSaison().M[0], M = mondeDe(id), ok = A.includes(id) || C.id === id, n = joursCp(id, C), s = stadeCp(n), suiv = STADES[s + 1], actif = C.id === id;
  return `<div class="cp-scene" style="${M3(M)}"><div class="cp-bete s${s}">${dessinCp(M, s, !ok)}</div><strong>${ok ? nomForme(id, 0) : L("Pas encore vaincu", "Not beaten yet")}</strong>
      <p>${!ok ? L("Bats ce gardien sur son île pour pouvoir l’adopter.", "Beat this guardian on its isle to adopt it.") : !actif && !n ? L("Vaincu, prêt à te rejoindre.", "Beaten and ready to join you.") : suiv ? L(`${n} jour${n > 1 ? "s" : ""} de sport ensemble, encore ${suiv[0] - n} avant le stade ${suiv[1].toLowerCase()}`, `${n} active day${n === 1 ? "" : "s"} together, ${suiv[0] - n} more to ${suiv[2].toLowerCase()}`) : L(`${n} jours de sport ensemble`, `${n} active days together`)}</p></div>
    <ol class="cp-stades">${STADES.map(([j, f, e, p], k) => `<li class="${ok && k === s ? "ici" : ""}">${dessinCp(M, k, !ok || k > s)}<b>${L(f, e)}</b><small>${j ? j + L(" jours", " days") : L("dès l’adoption", "on adoption")}</small><span>+${p}${L(" %", "%")}</span></li>`).join("")}</ol>
    ${ok ? `<div class="ar-bloc"><b class="cp-boost">+${STADES[s][3]}${L(" % ", "% ")}${L(BOOST[id][1], BOOST[id][2])}</b><p class="ar-aide">${L("Un bonus de jeu seulement : il ne change ni tes séances, ni ta ligue, ni le classement du club.", "A game bonus only: it changes neither your workouts, nor your league, nor the club leaderboard.")}</p></div>` : ""}
    <div class="cp-choix" role="group" aria-label="${L("Choisir un compagnon", "Pick a companion")}">${MONDES.map(M => { const k = M[0], a = A.includes(k) || C.id === k; return `<button data-cp="${k}" aria-pressed="${k === id}" aria-label="${a ? nomForme(k, 0) : L("Pas encore vaincu", "Not beaten yet")}" style="${M3(M)}">${bossSvg(M, 0, a ? "" : "ombre")}</button>`; }).join("")}</div>
    ${ok ? actif ? `<button class="toggle contour ar-large" id="cpRepos">${L("Le laisser au repos", "Let it rest")}</button>` : `<button class="primary" id="cpOk">${n ? L("Reprendre ce compagnon", "Bring it back") : L("Adopter", "Adopt")}</button>` : ""}
    <p class="ar-aide">${L("Il grandit avec tes jours de sport, un par jour au plus. Un jour de repos ne lui fait rien perdre.", "It grows with your active days, one a day at most. A rest day costs it nothing.")}</p>`;
}
function vueBestiaire() {
  const Ev = evenementsPrets(); if (!Ev.length) btOng = "iles";
  const iles = btOng === "iles", B = iles ? MONDES.flatMap(M => FORMES.map(forme => ({ cle: M[0] + (forme || ""), M, forme, f: ficheBete(M[0], forme) }))) : Ev.map(e => ({ cle: e[0], e, f: ficheEvenement(e) }));
  const x = B.find(b => b.cle === btVu) || B[0], vu = b => b.e ? b.f.ok : b.f.vu, dessin = b => b.e ? `<img class="${b.f.ok ? "" : "ombre"}" src="${imJeu("creatures", b.e[0])}" alt="">` : bossSvg(b.M, b.forme, b.f.vu ? "" : "ombre"), nom = b => !vu(b) ? "???" : b.e ? L(b.e[1], b.e[2]) : nomForme(b.M[0], b.forme);
  const coul = b => b.e ? `--m1:${b.e[8]};--m3:${melange(b.e[8], "#000000", .6)}` : M3(b.M), jour = md => dateCourte("2027-" + md), f = x.f;
  const titre = vu(x) ? nom(x) : x.e ? L(x.e[3], x.e[4]) : L("Créature inconnue", "Unknown creature"),
    texte = x.e ? (f.ok ? L(x.e[9], x.e[10]) : L("Une créature qui ne se montre que pendant cet événement.", "A creature that only shows up during this event.")) : f.vu ? histoireDe(x.M[0], x.forme) : L("Tu ne l’as pas encore croisée. Continue d’explorer les îles.", "You have not met it yet. Keep exploring the isles."),
    etat = x.e ? (f.ok ? L(`Rencontrée en ${f.an}`, `Met in ${f.an}`) + (f.ok > 1 ? L(`, ${f.ok} fois en tout`, `, ${f.ok} times in all`) : "") : f.ici ? L(`En ce moment : ${f.ici.n} jour${f.ici.n > 1 ? "s" : ""} actif${f.ici.n > 1 ? "s" : ""} sur ${x.e[7]}`, `Right now: ${f.ici.n} of ${x.e[7]} active days`) : L(`Bouge ${x.e[7]} jours, du ${jour(x.e[5])} au ${jour(x.e[6])}`, `Be active ${x.e[7]} days, ${jour(x.e[5])} to ${jour(x.e[6])}`))
      : f.n ? L(`Battu ${f.n} fois, la première la semaine du ${dateCourte(f.prem)}`, `Beaten ${f.n} time${f.n > 1 ? "s" : ""}, first in the week of ${dateCourte(f.prem)}`) : f.vu ? L("Croisé, pas encore battu", "Met, not beaten yet") : "";
  return `${Ev.length ? `<div class="chips bt-ong" role="group">${[["iles", "Îles", "Isles"], ["ev", "Événements", "Events"]].map(([k, a, b]) => `<button class="toggle" data-btong="${k}" aria-pressed="${btOng === k}">${L(a, b)}</button>`).join("")}</div>` : ""}
    <p class="bt-compte">${L(`${B.filter(vu).length} créature${B.filter(vu).length > 1 ? "s" : ""} sur ${B.length}`, `${B.filter(vu).length} of ${B.length} creatures`)}</p>
    <div class="bt-fiche" style="${coul(x)}" aria-live="polite"><div>${dessin(x)}</div><div><small>${x.e ? L(x.e[3], x.e[4]) : x.forme === 1 ? "Boss" : L("Gardien", "Guardian")}</small><strong>${titre}</strong><p>${texte}</p>${etat ? `<b>${etat}</b>` : ""}</div></div>
    <div class="bt-grille">${B.map(b => `<button class="${vu(b) ? "vu" : ""}" data-bt="${b.cle}" aria-pressed="${b === x}" aria-label="${vu(b) ? nom(b) : L("Créature inconnue", "Unknown creature")}" style="${coul(b)}">${dessin(b)}<small>${nom(b)}</small>${!b.e && b.f.n ? `<i>×${b.f.n}</i>` : ""}</button>`).join("")}</div>`;
}
// tuiles de la page « Ma ligue, mes missions » ; le compagnon marche aussi à côté du personnage sur la carte de l'île
const tuilesBetes = tuile => { const C = lireCp(), A = adoptables(), Ev = evenementsPrets(), vus = MONDES.flatMap(M => FORMES.map(f => ficheBete(M[0], f).vu)).filter(Boolean).length + Ev.filter(e => ficheEvenement(e).ok).length, s = C.id ? stadeCp(joursCp(C.id, C)) : 0, M = infoSaison().M[0];
  return tuile("compagnon", imCp(C.id || A[0] || M, C.id ? s : 1), L("Compagnon", "Companion"), C.id ? L(STADES[s][1], STADES[s][2]) : A.length ? L("à adopter", "to adopt") : L("bats un gardien", "beat a guardian")) + tuile("bestiaire", imJeu("creatures", "boss-" + M), L("Bestiaire", "Bestiary"), vus + "/" + (MONDES.length * 3 + Ev.length)); };
function compagnonCarte() { const { id } = lireCp(), s = stadeCp(joursCp(id)), im = id && imCp(id, s), t = im ? [38, 46, 54][s] : 0; return im ? `<image class="ar-cp" href="${im}" x="20" y="${34 - t}" width="${t}" height="${t}" preserveAspectRatio="xMidYMax meet"/>` : ""; }
/* --- Onglet Moi : le compagnon choisi se tient devant le personnage (et sur l'image à partager) ; « boutique.sansCp » le masque, « boutique.pos.cp » garde sa place --- */
function compagnonMoi(B) {
  const { id } = lireCp(), s = stadeCp(joursCp(id)), im = id && !B.sansCp && imCp(id, s), t = [84, 100, 116][s];
  return im ? `<g data-obj="cp" transform="translate(${posObj(B, "cp").join(" ")})"><ellipse cx="${10 + t / 2}" cy="288" rx="${t * .36}" ry="6" fill="#000" opacity=".25"/><image href="${im}" x="10" y="${290 - t}" width="${t}" height="${t}" preserveAspectRatio="xMidYMax meet"/></g>` : "";
}
function rayonCompagnon(B) {
  const C = lireCp(), A = adoptables();
  return `<div class="articles cp-rayon">${MONDES.map(M => { const k = M[0], actif = C.id === k, ok = actif || A.includes(k), s = stadeCp(joursCp(k, C));
      return `<button class="article${actif ? " mis" : ""}" data-cpm="${k}" style="--rc:${M[5]}"${ok ? ` aria-pressed="${actif}"` : " disabled"}><span class="vt">${dessinCp(M, ok ? s : 1, !ok)}</span><b>${ok ? nomForme(k, 0) : "???"}</b><small>${actif ? "✓ " + L("Avec toi", "With you") : ok ? L("Appuie pour le choisir", "Tap to pick it") : L("Bats-le sur son île", "Beat it on its isle")}</small>${ok ? `<em>${L(STADES[s][1], STADES[s][2])} · +${STADES[s][3]}${L(" %", "%")}</em>` : ""}</button>`; }).join("")}</div>
    ${C.id ? `<div class="cp-boutons"><button class="toggle" data-cpvoir="1" aria-pressed="${!B.sansCp}">${L("Visible ici", "Shown here")}</button><button class="toggle contour" data-cpm="0">${L("Le laisser au repos", "Let it rest")}</button></div>` : ""}
    <p class="sh-aide">${L("C’est le même compagnon que dans Saison : il grandit avec tes jours de sport. Le masquer ici ne change pas son bonus ; au repos, il n’en donne plus et garde ses jours.", "It is the same companion as in Season: it grows with your active days. Hiding it here does not change its bonus; at rest it gives none and keeps its days.")} <button class="lien" data-arene="compagnon">${L("Voir son évolution", "See how it grows")}</button></p>`;
}
function brancherBetes(Z) {
  const revoir = () => { const y = scrollY; ouvrirArene(arVue); scrollTo(0, y); }, sur = (id, f) => { if ($(id)) $(id).onclick = f; };
  Z.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => { cpVu = b.dataset.cp; SON_RG.tap(); revoir(); });
  Z.querySelectorAll("[data-bt]").forEach(b => b.onclick = () => { btVu = b.dataset.bt; SON_RG.tap(); revoir(); });
  Z.querySelectorAll("[data-btong]").forEach(b => b.onclick = () => { btOng = b.dataset.btong; revoir(); });
  sur("cpOk", () => { choisirCp(cpVu || adoptables()[0]); SON_RG.etape(); revoir(); }); sur("cpRepos", () => { cpVu = lireCp().id; choisirCp(""); revoir(); });
}
// le calcul des saisons a pu être fait avant le chargement de ce fichier : on le refait avec les bonus
RGC.cle = "";
