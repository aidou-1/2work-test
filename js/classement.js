/* ============ CLASSEMENT DE CLUB : podium du top 3, puis une carte de joueur décorée par membre ============
   Activé par le coach (clubs/<c>.clst), puis chacun choisit d'y apparaître : une fiche par participant (clubs/<c>/classement/<uid>),
   effacée dès qu'il se retire. Points = points de rang (PR) de la semaine, avec les mêmes plafonds que les ligues : ils ne poussent pas à en faire trop.
   La fiche garde aussi les PR de la semaine passée, qui donnent le cadre « podium » au top 3 pendant 7 jours.
   Sur ce téléphone : « clsOn » { club: dernière carte envoyée }, présent seulement si on participe depuis ce téléphone. */
const clsOn = () => lireJSON("clsOn", {}), clsGarder = (c, car) => { const o = clsOn(); if (car === null) delete o[c]; else o[c] = car; stocker("clsOn", JSON.stringify(o)); };
let clsMode = "w", clsListe = [];

/* --- Ma carte : l'équipement de l'onglet Moi, en une courte ligne de texte. Relue avec méfiance : elle vient du téléphone d'un autre membre --- */
const cadreMax = () => ligueDe(etatJeu().best), cadreDe = B => Math.min(cadreMax(), B.cadre ?? 9);
const maCarte = (a = lireAvatar(), B = lireBoutique()) => [a.g === "f" ? "f" : "g", a.peau, a.chev, a.coupe || 0, lonDe(a), a.yeux || 0, a.tee || "t0", a.bas || "b0", a.chaus || "c0", (a.acc || []).slice(0, 12).join(","), a.pose && a.pose !== "auto" ? a.pose : "debout", B.mur, B.aura, B.titre, cadreDe(B), +a.barbe || 0, +a.rouss || 0].join("|");
function lireCarte(t) {
  const [g, peau, chev, coupe, lon, yeux, tee, bas, chaus, acc = "", pose, mur, aura, titre, cadre, barbe, rouss] = String(t || "").split("|");
  const n = (v, max, d = 0) => /^\d$/.test(v) && +v <= max ? +v : d, art = (id, f, d) => (article(id) || [])[1] === f ? id : d;
  return { a: { g: g === "f" ? "f" : "g", peau: n(peau, 4, 1), chev: n(chev, CHEVEUX.length - 1, 1), coupe: n(coupe, COUPES.length - 1), lon: n(lon, 2), yeux: n(yeux, YEUX.length - 1), barbe: n(barbe, 3), rouss: n(rouss, 1), tee: art(tee, "tee", "t0"), bas: art(bas, "bas", "b0"), chaus: art(chaus, "chaus", "c0"), acc: acc.split(",").filter(x => art(x, "acc")) },
    pose: Object.hasOwn(POSES_PERSO, pose) ? pose : "debout", mur: art(mur, "mur", "m0"), aura: art(aura, "aura", "u0"), titre: art(titre, "titre", "n0"), cadre: n(cadre, 6) };
}
const METAUX = [["#F5B301", "#FFF1B8"], ["#AEBBCB", "#FFFFFF"], ["#C9773B", "#FFD9B5"]];
const metalDe = (c, place) => place ? METAUX[place - 1] : [LIGUES[c.cadre][3], LIGUES[c.cadre][4]];
const fondMur = id => { const im = imageMoi("murs", id), x = article(id); return im ? `url(${im})` : `linear-gradient(${x[6]}, ${x[7]})`; };
const titreCarte = c => c.titre === "n0" ? "" : L(article(c.titre)[2], article(c.titre)[3]);
const persoCarte = (c, pose = c.pose) => persoSvg(c.a, pose === "victoire" ? "feu" : "forme", pose);
// grande carte (la mienne en cours de réglage, ou celle d'un membre)
function grandeCarte(m) {
  const { c } = m, u = article(c.aura), [m1, m2] = metalDe(c, m.place), au = imageMoi("auras", "aura-blanche"), pl = imageMoi("titres", "plaque-titre");
  return `<div class="ct-carte" style="--m1:${m1};--m2:${m2};--mur:${fondMur(c.mur)}"><div>${u[0] !== "u0" && au ? `<i class="ct-aura" style="--aura:${u[5]};--im:url(${au})"></i>` : ""}
    <svg class="ct-pied" viewBox="-8 0 136 232" aria-hidden="true">${persoCarte(c)}</svg>${embleme(m.r)}${m.rang ? `<b class="ct-rang">${rangTxt(m.rang)}</b>` : ""}
    <p>${titreCarte(c) ? `<span${pl ? ` style="--plaque:url(${pl})"` : ""}>${titreCarte(c)}</span>` : ""}<strong>${echap(m.pseudo)}</strong><small>${nomRang(m.r)}${m.val !== undefined ? ` · ${fmt(m.val)} ${L("PR", "RP")}` : ""}</small>${m.place ? `<small>🏆 ${L("Podium de la semaine passée", "Last week’s podium")}</small>` : ""}</p></div></div>`;
}
const rangTxt = n => LANGUE === "en" ? n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th") : n === 1 ? "1er" : n + "e";

/* --- Mes points --- */
function pointsSemaine(l, h = lireHist()) { const s = h.filter(x => x.j >= l && x.j <= decaler(l, 6)); return s.length ? prGagnes(s, [defisSemaine(l, h).filter(x => x.ok).length]) : 0; }
const LIM_S = 1230, LIM_K = 9840;   // plafonds d'une semaine (7 × 150 + 3 × 40 + 60) et d'une saison de 8 semaines : les mêmes que firestore.rules
// pw : seulement si je participais déjà la semaine passée (s'inscrire un mercredi ne change pas le podium déjà joué)
function maFiche(d, car) {   // d : fiche déjà en ligne ; on ne baisse jamais un score de la même semaine (second téléphone, historique plus court)
  const l = lundiDe(), E = etatJeu(), memeS = d && d.s === l, memeK = d && d.k === E.cur.k;
  return { s: l, w: Math.min(LIM_S, Math.max(pointsSemaine(l), memeS ? d.w : 0)), pw: memeS ? d.pw : d && d.s === decaler(l, -7) ? Math.min(LIM_S, Math.max(pointsSemaine(d.s), d.w)) : 0,
    k: E.cur.k, sa: Math.min(LIM_K, Math.max(E.cur.gain, memeK ? d.sa : 0)), r: Math.max(E.cur.idx, memeK ? d.r : 0), car };
}
// met ma fiche à jour si quelque chose a changé ; renvoie la fiche en ligne, ou null si je ne participe plus (retiré ailleurs, exclu, classement fermé)
async function clsSync(c, d) {
  if (d === undefined) d = await SV.monClassement(c);
  if (!d) { clsGarder(c, null); return null; }
  const env = clsOn()[c], moi = maCarte(), v = maFiche(d, env !== undefined && env !== moi ? moi : d.car);
  // nouveau téléphone : la carte en ligne reste, et ce téléphone prend le relais pour les séances suivantes
  const neuf = Object.keys(v).some(k => v[k] !== d[k]); if (neuf) await SV.majClassement(c, CL.u.pseudo, v);
  clsGarder(c, moi); return neuf ? { ...d, ...v } : d;
}
// après une séance, et au passage sur l'accueil : seulement les clubs où je participe depuis ce téléphone
async function clsSyncTout() { const l = Object.keys(clsOn()); if (l.length && lire("clubCompte") && await serveurPret()) for (const c of l) await clsSync(c).catch(() => {}); }

/* --- Calcul du classement --- */
function clsCalcul() {
  const l = lundiDe(), av = decaler(l, -7), kc = etatJeu().cur.k, num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0;
  // fiche déjà passée au lundi suivant (membre dans un fuseau en avance) : sa semaine en cours est dans « pw »
  const T = clsListe.map(d => ({ id: d.id, pseudo: d.pseudo, r: Math.min(18, Math.floor(num(d.r))), c: lireCarte(d.car), val: clsMode === "s" ? (d.k === kc ? num(d.sa) : 0) : d.s === l ? num(d.w) : d.s === decaler(l, 7) ? num(d.pw) : 0, prec: d.s === l ? num(d.pw) : d.s === av ? num(d.w) : 0 }));
  // cadre du podium : il faut avoir devancé quelqu'un (à 2 classés, seul le 1er l'a)
  const P = T.filter(m => m.prec);
  T.forEach(m => { const x = 1 + P.filter(y => y.prec > m.prec).length; m.place = x <= 3 && P.some(y => y.prec < m.prec) ? x : 0; m.rang = m.val ? 1 + T.filter(y => y.val > m.val).length : 0; });
  // un membre sans point sur la période affichée n'est pas montré aux autres : personne n'est affiché en dernier pour une semaine de repos
  return T.filter(m => m.val || m.id === CL.u.uid).sort((a, b) => b.val - a.val || a.pseudo.localeCompare(b.pseudo));
}

/* --- Onglet Classement --- */
async function ongClassement(Z, cb) {
  if (!cb.clst) { Z.innerHTML = `<div class="carnet cl-form ct-vide"><h3>🏆 ${L("Classement du club", "Club leaderboard")}</h3><p>${L("Un podium et des cartes de joueur, remis à zéro chaque lundi. Chaque membre choisit d’y apparaître ou non, et les points sont plafonnés par jour pour ne pas pousser à en faire trop.", "A podium and player cards, reset every Monday. Each member chooses whether to appear, and points are capped per day so nobody is pushed to overdo it.")}</p>
      ${cb.role === "coach" ? `<p class="cl-erreur" id="ctErr"></p><button class="primary" id="ctOn">${L("Activer pour le club", "Turn on for the club")}</button>` : `<p class="sh-aide">${L("Le coach peut l’activer ici.", "The coach can turn it on here.")}</p>`}</div>`;
    if ($("ctOn")) $("ctOn").onclick = async () => { $("ctOn").disabled = true; try { await SV.reglerClassement(cb.id, true); cb.clst = true; rendu(); } catch (x) { $("ctErr").textContent = msgErr(x); $("ctOn").disabled = false; } };
    return; }
  Z.innerHTML = `<p class="vide">…</p>`;
  try { clsListe = await SV.lireClassement(cb.id); } catch (x) { if (Z.isConnected) Z.innerHTML = `<p class="vide">${msgErr(x)}</p>`; return; }
  const i = clsListe.findIndex(d => d.id === CL.u.uid);
  if (i >= 0) clsListe[i] = await clsSync(cb.id, clsListe[i]).catch(() => clsListe[i]); else clsGarder(cb.id, null);
  if (Z.isConnected) clsDessin(Z, cb);
}
function clsDessin(Z, cb) {
  const T = clsCalcul(), moi = T.find(m => m.id === CL.u.uid), top = T.filter(m => m.rang).slice(0, 3), reste = T.slice(top.length), PR = L("PR", "RP"), arene = imageMoi("fonds", "arene");
  const marche = (m, i) => m ? `<button class="ct-marche p${i + 1}" data-m="${echap(m.id)}" style="--m1:${METAUX[m.rang - 1 > 2 ? 2 : m.rang - 1][0]}"><svg viewBox="-8 0 136 232" aria-hidden="true">${persoCarte(m.c, i ? undefined : "victoire")}</svg><span><strong>${echap(m.pseudo)}</strong><b>${fmt(m.val)} ${PR}</b><small>${rangTxt(m.rang)}</small></span></button>` : `<i></i>`;
  const egal = moi && moi.rang === 1 && T.some(m => m !== moi && m.rang === 1), devant = moi && moi.rang > 1 && T.filter(m => m.val > moi.val).pop(), suiv = moi && moi.rang === 1 && T.find(m => m.val < moi.val && m.val);
  const phrase = !moi ? "" : !moi.rang ? L("Ta première séance te fait entrer au classement", "Your first workout puts you on the board") : devant ? L(`Encore ${fmt(devant.val - moi.val + 1)} PR pour dépasser `, `${fmt(devant.val - moi.val + 1)} RP to overtake `) + echap(devant.pseudo) : egal ? L("À égalité en tête", "Tied for the lead") : suiv ? L(`En tête, ${fmt(moi.val - suiv.val)} PR d’avance`, `In the lead by ${fmt(moi.val - suiv.val)} RP`) : L("En tête du classement", "Top of the board");
  Z.innerHTML = `${moi ? "" : `<div class="carnet cl-form ct-invite"><b>🏆 ${L("Entre dans le classement", "Join the leaderboard")}</b><p>${L("Tu choisis. Sans ton accord, aucun point ne part de ton téléphone.", "You choose. Without your consent, no points leave your phone.")}</p><button class="primary" id="ctEntrer">${L("Participer", "Take part")}</button></div>`}
    <div class="chips ct-modes" role="group" aria-label="${L("Période", "Period")}">${[["w", "Semaine", "Week"], ["s", "Saison", "Season"]].map(([k, f, e]) => `<button class="toggle" data-mode="${k}" aria-pressed="${clsMode === k}">${L(f, e)}</button>`).join("")}</div>
    ${top.length ? `<div class="ct-podium"${arene ? ` style="--arene:url(${arene})"` : ""}>${marche(top[1], 1)}${marche(top[0], 0)}${marche(top[2], 2)}</div>` : `<p class="vide">${L("Personne n’a encore marqué de point. La première séance ouvre le podium.", "No one has scored yet. The first workout opens the podium.")}</p>`}
    ${moi ? `<div class="ct-moi"><b>${moi.rang ? rangTxt(moi.rang) : "–"}</b><p><strong>${phrase}</strong>${devant ? `<small>${enSeances(devant.val - moi.val + 1)}</small>` : ""}</p><button class="toggle" id="ctGo">${L("M’entraîner", "Train")}</button></div>` : ""}
    <ol class="ct-liste" start="${top.length + 1}">${reste.map(m => { const [m1, m2] = metalDe(m.c, m.place); return `<li><button data-m="${echap(m.id)}" style="--m1:${m1};--m2:${m2};--mur:${fondMur(m.c.mur)}"><b>${m.rang || "–"}</b><span><strong>${echap(m.pseudo)}${m === moi ? ` <em>${L("toi", "you")}</em>` : ""}</strong>${titreCarte(m.c) ? `<small>${titreCarte(m.c)}</small>` : ""}<span>${embleme(m.r)}<i>${fmt(m.val)} ${PR}</i>${m.place ? "🏆" : ""}</span></span><svg data-perso="${echap(m.id)}" viewBox="-8 2 136 102" preserveAspectRatio="xMidYMin meet" aria-hidden="true"></svg></button></li>`; }).join("")}</ol>
    <p class="sh-aide">${clsMode === "w" ? L("Remise à zéro chaque lundi. Le top 3 porte le cadre du podium toute la semaine suivante.", "Reset every Monday. The top 3 wear the podium frame for the whole following week.") : L("PR gagnés depuis le début de la saison (8 semaines).", "RP earned since the start of the season (8 weeks).")} ${L("150 PR par jour au plus.", "150 RP a day at most.")}</p>
    ${moi ? `<div class="partage-btns"><button class="toggle" id="ctCarte">${L("Personnaliser ma carte", "Customise my card")}</button><button class="toggle contour" id="ctSortir">${L("Ne plus apparaître", "Stop appearing")}</button></div>` : ""}<p class="cl-erreur" id="ctErr"></p>
    ${cb.role === "coach" ? `<button class="lien" id="ctOff">${L("Fermer le classement du club", "Close the club leaderboard")}</button>` : ""}`;
  // personnages de la liste assemblés seulement quand leur carte approche de l'écran (chacun demande plusieurs images)
  const O = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; O.unobserve(e.target); const m = T.find(x => x.id === e.target.dataset.perso); if (m) e.target.innerHTML = persoCarte(m.c); }), { rootMargin: "300px" });
  Z.querySelectorAll("[data-perso]").forEach(s => O.observe(s)); desab.push(() => O.disconnect());
  Z.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const m = T.find(x => x.id === b.dataset.m); if (m === moi) return clsEditeur(Z, cb, m); ouvrirFeuilleInfo(echap(m.pseudo), grandeCarte(m)); });
  Z.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { clsMode = b.dataset.mode; clsDessin(Z, cb); });
  const sur = (id, f) => { if ($(id)) $(id).onclick = f; };
  // retrait et fermeture effacent des données en ligne : un second appui confirme
  const confirmer = (id, txt, f) => sur(id, async () => { const b = $(id); if (!b.dataset.conf) { b.dataset.conf = 1; b.textContent = txt; return; } b.disabled = true; try { await f(); rendu(); } catch (x) { $("ctErr").textContent = msgErr(x); b.disabled = false; } });
  sur("ctEntrer", () => clsParticiper(cb)); sur("ctCarte", () => clsEditeur(Z, cb, moi)); sur("ctGo", () => { stop(); ecran("menu", () => scrollTo(0, 0)); });
  confirmer("ctSortir", L("Confirmer : effacer mon score", "Confirm: erase my score"), async () => { await SV.sortirClassement(cb.id); clsGarder(cb.id, null); });
  confirmer("ctOff", L("Confirmer : effacer tous les scores", "Confirm: erase every score"), async () => { await SV.reglerClassement(cb.id, false); cb.clst = false; });
}

/* --- Participer : accord séparé de celui du compte, case décochée ; sous 15 ans, un parent est d'accord aussi --- */
function clsParticiper(cb) {
  const m15 = monAge() !== null && monAge() < 15;
  ouvrirFeuilleInfo(L("Entre dans le classement", "Join the leaderboard"), `<div class="ct-infos"><p><b>${L("Les membres du club verront", "Club members will see")}</b>${L("Ton pseudo, ta carte (personnage, tenue, décor, cadre, aura, titre), ta ligue et tes points de la semaine, de la semaine passée et de la saison.", "Your username, your card (character, outfit, background, frame, aura, title), your league and your points for this week, last week and the season.")}</p>
    <p><b>${L("Ils ne verront jamais", "They will never see")}</b>${L("Ta forme, tes douleurs, ton âge et le détail de tes séances.", "Your fitness check-in, your pain, your age or the details of your workouts.")}</p></div>
    <label class="cl-case"><input type="checkbox" id="cpOk"><span>${L("J’accepte d’apparaître dans le classement de ", "I agree to appear on the leaderboard of ")}${echap(cb.nom)}.</span></label>
    ${m15 ? `<label class="cl-case"><input type="checkbox" id="cpParent"><span>${L("J’ai moins de 15 ans : un parent (ou mon responsable légal) a lu ceci avec moi et est d’accord.", "I am under 15: a parent (or legal guardian) has read this with me and agrees.")}</span></label>` : ""}
    <p class="sh-aide">${L("Tu peux arrêter quand tu veux : ton score est alors effacé.", "You can stop whenever you like: your score is then erased.")}</p><p class="cl-erreur" id="cpErr"></p><button class="primary" id="cpGo">${L("Apparaître dans le classement", "Appear on the leaderboard")}</button>`);
  $("cpGo").onclick = async () => {
    if (!$("cpOk").checked || (m15 && !$("cpParent").checked)) return $("cpErr").textContent = m15 ? L("Coche les deux cases pour continuer.", "Tick both boxes to continue.") : L("Coche la case pour continuer.", "Tick the box to continue.");
    $("cpGo").disabled = true; const car = maCarte();
    try { await SV.entrerClassement(cb.id, CL.u.pseudo, maFiche(null, car), m15); clsGarder(cb.id, car); fermerFeuille(); rendu(); } catch (x) { $("cpErr").textContent = msgErr(x); $("cpGo").disabled = false; } };
}

/* --- Personnaliser ma carte : aperçu immédiat, articles verrouillés à essayer ; même équipement que l'onglet Moi --- */
function clsEditeur(Z, cb, moi) {
  const a = lireAvatar(), B = lireBoutique(); a.acc = [...(a.acc || [])]; B.cadre = cadreDe(B); let ong = "tenue";
  const ONG = [["tenue", "Tenue", "Outfit", ["tee", "bas", "chaus", "acc"]], ["decor", "Décor", "Scene", ["mur"]], ["cadre", "Cadre", "Frame", []], ["aura", "Aura", "Aura", ["aura"]], ["titre", "Titre", "Title", ["titre"]]], max = cadreMax();
  const manque = x => { const p = x[4]; return p === "x" ? "🏆 " + L(...EXPLOITS[x[0]]) : p < 0 ? "🔒 " + L("Niveau", "Level") + " " + -p : "◆ " + p; };
  const verrou = () => { const x = [a.tee, a.bas, a.chaus, ...a.acc, B.mur, B.aura, B.titre].map(article).find(x => x && !possede(x[0], B)); return x ? L(x[2], x[3]) + " : " + manque(x) : B.cadre > max ? L("Cadre à débloquer : ligue ", "Frame to unlock: league ") + L(LIGUES[B.cadre][1], LIGUES[B.cadre][2]) : ""; };
  ouvrirFeuilleInfo(L("Ma carte", "My card"), `<div class="ct-editeur"><div id="ceVue"></div><div class="ct-ong" role="group">${ONG.map(([k, f, e]) => `<button class="toggle" data-ong="${k}">${L(f, e)}</button>`).join("")}</div><div class="articles" id="ceListe"></div><p class="cl-erreur" id="ceErr"></p><button class="primary" id="ceOk"></button></div>`);
  $("feuille").firstElementChild.classList.add("ct-sombre");
  const F = $("ceListe").parentElement;
  const dessin = () => {
    $("ceVue").innerHTML = grandeCarte({ ...moi, c: { ...lireCarte(maCarte(a, B)), cadre: B.cadre } });
    F.querySelectorAll("[data-ong]").forEach(b => b.setAttribute("aria-pressed", b.dataset.ong === ong));
    const y = $("ceListe").scrollTop, fam = ONG.find(o => o[0] === ong)[3];
    $("ceListe").innerHTML = ong === "cadre" ? LIGUES.map((G, i) => `<button class="article" data-cadre="${i}" aria-pressed="${B.cadre === i}"><span class="vt ct-metal" style="--m1:${G[3]};--m2:${G[4]}"></span><b>${L(G[1], G[2])}</b><small>${i <= max ? L("À toi", "Owned") : "🔒 " + L("Ligue", "League")}</small></button>`).join("")
      : ARTICLES.filter(x => fam.includes(x[1]) && (possede(x[0], B) || articleVisible(x, B))).map((x, i) => [x, possede(x[0], B), i]).sort((p, q) => q[1] - p[1] || p[2] - q[2]).map(([x, ok]) => { const c = [x[5], x[6]].find(v => typeof v === "string" && v[0] === "#") || "#EA580C";
        return `<button class="article f-${x[1]}" data-art="${x[0]}" aria-pressed="${porte(x[0], a, B)}"><span class="vt" style="--c:${c}">${vignetteArt(x, c)}</span><b>${L(x[2], x[3])}</b><small>${ok ? L("À toi", "Owned") : manque(x)}</small></button>`; }).join("");
    $("ceListe").scrollTop = y; const v = verrou(); $("ceOk").disabled = !!v; $("ceOk").textContent = v || L("Afficher cette carte au club", "Show this card to the club");
  };
  F.onclick = e => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.ong) { ong = d.ong; $("ceListe").scrollTop = 0; } else if (d.cadre) B.cadre = +d.cadre; else if (d.art) mettre(d.art, a, B); else return;
    dessin(); };
  $("ceOk").onclick = async e => { e.stopPropagation(); $("ceOk").disabled = true;
    // cadre de ma meilleure ligue : noté 9, pour suivre les prochaines ligues au lieu de rester figé
    // achats et décor relus au moment d'écrire : seuls les réglages de la carte changent dans « boutique »
    ecrireProfil("avatar", a); stocker("boutique", JSON.stringify({ ...lireBoutique(), mur: B.mur, aura: B.aura, titre: B.titre, cadre: B.cadre === max ? 9 : B.cadre })); majVitalite();
    if (clsOn()[cb.id] === undefined) clsGarder(cb.id, "");
    try { await clsSync(cb.id); fermerFeuille(); rendu(); } catch (x) { $("ceErr").textContent = msgErr(x); $("ceOk").disabled = false; } };
  dessin();
}
