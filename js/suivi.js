/* ============ SUIVI SPORTIF : séances à valider, activités hors appli, ressenti, charge et graphiques ============
   « activites » : [{ id, j, src, sp, t, min, ef, pl, dl, z, no, km, dp, fc }]. src : "hors" (ajoutée à la main), "plan" (séance perso prévue, faite sans l'appli),
     "coach" (séance du coach cochée), "club" (ressenti d'une séance de club : sa charge vient de clubJournal, pas d'ici, pour ne pas la compter deux fois).
     ef effort 1-10, pl plaisir 1-5, dl 0 rien / 1 gêne / 2 douleur, z zones, no note libre, km, dp dénivelé positif (m), fc fréquence cardiaque moyenne.
     Gardé un an sur le téléphone et hors sauvegarde en ligne, comme clubJournal : la gêne est une donnée de santé. D'un fichier GPX, seul le résumé est gardé, jamais la trace.
   « suiviPrevu » : { "AAAA-MM-JJ": { t, c, ef, st } } la séance perso prévue de chaque jour, figée une fois le jour passé (Ma semaine ne garde que la semaine en cours) ;
     « AAAA-MM-JJ|<id> » : { st } une séance du coach marquée « pas faite ». st : "" à valider, "app" faite avec l'appli, "ok", "mod" (modifiée), "non".
   Une séance prévue (club comprise) sans réponse après 7 jours sort de la régularité : ni faite, ni manquée. La charge garde un club prévu avec son effort
   habituel tant qu'il n'est pas noté « pas eu lieu » : l'en retirer fausserait la comparaison 7 jours / 4 semaines (fausse surcharge). */
const SV_JOURS = 7, lirePrevu = () => lireJSON("suiviPrevu", {});
const stockerActs = l => stocker("activites", JSON.stringify(l.filter(a => a.j >= decaler(jourCle(), -365)).slice(-1500)));
const SV_AUTRES = [["marche", "Marche", "Walk"], ["rando", "Randonnée", "Hike"], ["velo", "Vélo (trajet, balade)", "Bike ride"], ["muscu", "Musculation", "Gym"], ["autre", "Autre", "Other"]];
const nomSpSv = sp => SP[sp] ? L(...SP[sp].nom) : L(...(SV_AUTRES.find(x => x[0] === sp) || SV_AUTRES[4]).slice(1));
const nomAct = a => a.sp ? nomSpSv(a.sp) : L("Séances prévues", "Planned sessions");
const SV_DIST = /^(course|trail|athle|cyclisme|natation|marche|rando|velo|equitation)$/;   // sports avec distance, dénivelé et import GPX
const efDe = s => { const m = String(s.s || "").match(/effort (\d+)(?:[–-](\d+))?/); return m ? Math.round((+m[1] + +(m[2] || m[1])) / 2) : s.dur ? 7 : 4; };
const dateSv = j => { const auj = jourCle(); return j === auj ? L("Aujourd’hui", "Today") : j === decaler(auj, -1) ? L("Hier", "Yesterday") : new Date(j + "T12:00").toLocaleDateString(L("fr-FR", "en-GB"), { weekday: "long", day: "numeric", month: "short" }); };
const nomItem = e => e.type === "club" ? nomSpSv(e.sp) + " · " + L(...e.c.nom) + " (club)" : e.type === "coach" ? "📣 " + echap(e.s.titre) : echap(e.s.t);
const svAct = (e, l = lireActs()) => e.type === "hors" && !e.act ? undefined : l.find(a => e.act ? a.id === e.act.id : a.j === e.j && a.src === e.type && (e.type !== "club" || a.sp === e.sp) && (e.type !== "coach" || a.ref === e.s.id));

// fige la séance perso prévue de chaque jour passé de la semaine (et celle d'aujourd'hui, encore modifiable)
function memoPrevu() {
  const Q = lirePlanning(); if (!Q || !((Q.jours || []).length || modeComplet(lirePlan()))) return;
  const P = lirePrevu(), auj = jourCle();
  semaineComplete().jours.forEach(x => {
    const s = x.perso && x.perso.s, o = P[x.j];
    if (!s || x.perso.src === "leger" || s.facultatif || s.passe || x.retire || x.dep) { if (o && !o.st) delete P[x.j]; return; }
    const st = x.ok ? (o && ["ok", "mod", "non"].includes(o.st) ? o.st : "app") : o && o.st !== "app" ? o.st : "";
    P[x.j] = { t: s.t, c: s.c, ef: efDe(s), st };
  });
  const lim = decaler(auj, -40);
  stocker("suiviPrevu", JSON.stringify(Object.fromEntries(Object.entries(P).filter(([k]) => k.slice(0, 10) >= lim))));
}
// séances prévues des 7 derniers jours (hier d'abord) encore sans réponse : clubs, séances perso, séances du coach
function aValider() {
  // à la première ouverture, on ne remonte que 2 jours : pas une semaine entière de clubs à valider d'un coup
  if (!lire("suiviDebut")) stocker("suiviDebut", decaler(jourCle(), -2));
  const auj = jourCle(), d0 = decaler(auj, -SV_JOURS), de = lire("suiviDebut") > d0 ? lire("suiviDebut") : d0, P = lirePrevu(), l = [];
  for (let j = decaler(auj, -1); j >= de; j = decaler(j, -1)) {
    clubsDu(j).filter(c => !c.note).forEach(c => l.push({ type: "club", j, sp: c.sp, c }));
    if (P[j] && P[j].st === "") l.push({ type: "plan", j, s: P[j] });
  }
  (lireJSON("clubSemaine", {}).clubs || []).forEach(c => (c.seances || []).forEach(s => { if (s.date >= de && s.date < auj && !(c.faits || {})[s.id] && !P[s.date + "|" + s.id]) l.push({ type: "coach", j: s.date, cid: c.id, s, club: c.nom }); }));
  return l.sort((a, b) => a.j < b.j ? 1 : a.j > b.j ? -1 : 0);
}
const majSv = () => { majForme(); if ($("plSemaine") && $("plSemaine").isConnected) listeSemaine(); };

// carte en tête de l'accueil : une séance à la fois, « Plus tard » la masque jusqu'à demain
$("semaineCarte").insertAdjacentHTML("beforebegin", `<div class="semaine-carte sv-valid" id="validCarte"></div>`);
function carteAValider() {
  const Z = $("validCarte"); if (!Z) return;
  try { memoPrevu(); if (lireActs().some(a => a.j < decaler(jourCle(), -365))) stockerActs(lireActs()); } catch (x) {}   // conservation d'un an, même sans nouvelle saisie
  const l = lire("validPlusTard") === jourCle() ? [] : aValider(), e = l[0];
  if (!e) { Z.innerHTML = ""; return; }
  Z.innerHTML = `<div class="sv-carte" style="--c:${e.type === "club" ? "var(--brand)" : e.type === "coach" ? "var(--coach)" : e.s.c}"><div class="sv-tete"><strong>✅ ${L("Séance à valider", "Session to confirm")}${l.length > 1 ? " · " + l.length : ""}</strong><button class="toggle contour" id="svTard">${L("Plus tard", "Later")}</button></div>
    <p><b>${dateSv(e.j)} · ${nomItem(e)}</b><small>${L("Tu l’as faite ? Ton suivi, ta charge et ta batterie en tiennent compte.", "Did you do it? Your tracking, load and battery take it into account.")}</small></p>
    <div class="sv-btns"><button class="primary" data-sv="ok">${L("Faite comme prévu", "Done as planned")}</button><button class="toggle contour" data-sv="mod">${L("Modifiée", "Changed")}</button><button class="toggle contour" data-sv="non">${L("Pas faite", "Not done")}</button></div></div>`;
  $("svTard").onclick = () => { stocker("validPlusTard", jourCle()); Z.innerHTML = ""; };
  Z.querySelectorAll("[data-sv]").forEach(b => b.onclick = () => repondre(e, b.dataset.sv));
}
function repondre(e, r) {
  if (r === "mod") return feuilleValid(e, "mod");
  marquer(e, r);
  // faite comme prévu : comptée tout de suite dans la charge (durée par défaut, modifiable dans le ressenti) ; un club passe par son journal
  if (r === "ok" && e.type !== "club" && !svAct(e)) stockerActs([...lireActs(), { id: Date.now().toString(36), j: e.j, src: e.type, ...(e.type === "coach" ? { ref: e.s.id, t: e.s.titre } : { t: e.s.t }), min: 45, ef: e.type === "plan" ? e.s.ef : 6 }]);
  majSv();
  if (r === "ok") feuilleValid(e, "ok"); else bulleMs(L("C’est noté.", "Noted."));
}
// enregistre la réponse : journal du club, séance perso (et sa coche dans Ma semaine), séance du coach
function marquer(e, st, a = {}) {
  if (e.type === "club") { const c = e.c || {}; return noterClub(e.j, { sp: e.sp, t: st === "non" ? "non" : a.t || c.t, ef: a.ef || c.ef || 6, min: a.min }); }
  const P = lirePrevu();
  if (e.type === "coach") { P[e.j + "|" + e.s.id] = { st }; if (st !== "non") cocherSeanceCoach(e.cid, e.s, true).catch(() => {}); }
  if (e.type === "plan" && P[e.j]) { P[e.j].st = st;
    if (e.j >= jourCle(lundi())) { const Q = lirePlan(); Q.fait = { ...Q.fait, [e.j]: st === "non" ? 0 : 1 }; stocker("planning", JSON.stringify(Q)); } }
  stocker("suiviPrevu", JSON.stringify(P));
}

/* --- Feuille de saisie. mode : "ok" (ressenti seul, facultatif), "mod" (ce qui a vraiment été fait), "hors" (nouvelle activité), "edit" (activité enregistrée) --- */
function feuilleValid(e, mode, apres = majSv) {
  const club = e.type === "club", libre = mode === "hors" || (mode === "edit" ? e.act.src === "hors" : mode === "mod" && !club), x0 = svAct(e) || e.act || {}, C = club ? clubJour(e.sp, e.j) : null;
  if (club && !e.c) { const t0 = Object.keys(typesClub(e.sp))[0]; e.c = C || { t: t0, ef: typesClub(e.sp)[t0][2], nom: typesClub(e.sp)[t0].slice(0, 2), min: spPref(e.sp).clubMin || 90 }; }
  const v = { sp: x0.sp || e.sp || "", t: x0.t || (!e.s ? "" : e.type === "plan" ? e.s.t : e.type === "coach" ? e.s.titre : ""), j: x0.j || e.j || jourCle(), ct: club ? (C || e.c).t : "", min: x0.min || (club ? (C || e.c).min : e.type === "plan" ? 45 : ""),
    ef: x0.ef || (club ? (C || e.c).ef : e.type === "plan" && e.s ? e.s.ef : 0), pl: x0.pl || 0, dl: x0.dl || 0, z: [...(x0.z || [])], no: x0.no || "", km: x0.km || "", dp: x0.dp || "", fc: x0.fc || "" };
  const sports = [...Object.keys(SP).map(k => [k, nomSpSv(k)]).sort((a, b) => a[1].localeCompare(b[1])), ...SV_AUTRES.map(([k, f, en]) => [k, L(f, en)])];
  const n = (id, val, max, txt, step = 1) => `<label><span>${txt}</span><input type="number" inputmode="decimal" id="${id}" min="0" max="${max}" step="${step}" value="${val}"></label>`;
  const titre = mode === "hors" ? L("Ajouter une activité", "Add an activity") : mode === "edit" ? L("Modifier l’activité", "Edit activity") : dateSv(e.j) + " · " + (club ? nomSpSv(e.sp) + " (club)" : mode === "ok" ? L("Ton ressenti", "How it felt") : L("Ce que tu as vraiment fait", "What you actually did"));
  ouvrirFeuilleInfo(titre, `${mode === "ok" ? `<p class="sh-aide">✓ ${L("Séance validée. Ajoute ton ressenti si tu veux : tout est facultatif.", "Session confirmed. Add how it felt if you like: everything is optional.")}</p>` : ""}
    <div class="carnet cl-form sv-form">
      ${libre ? `<label><span>${L("Sport ou activité", "Sport or activity")}</span><select id="svSp"><option value="">${L("Choisir…", "Choose…")}</option>${sports.map(([k, t]) => `<option value="${k}"${k === v.sp ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label><span>${L("Titre (facultatif)", "Title (optional)")}</span><input id="svT" maxlength="60" value="${echap(v.t)}" placeholder="${L("ex. Footing au parc", "e.g. Park run")}"></label>` : ""}
      ${mode === "hors" || (mode === "edit" && !club) ? `<label><span>${L("Date", "Date")}</span><input type="date" id="svJ" value="${v.j}" min="${decaler(jourCle(), -30)}" max="${jourCle()}"></label>` : ""}
      ${club && mode === "mod" ? `<span>${L("Type de séance", "Session type")}</span>${choixFm("svCt", [...Object.entries(typesClub(e.sp)).map(([k, [f, en]]) => [k, f, en]), ["non", "Pas eu lieu", "Didn’t happen"]], v.ct)}` : ""}
      <div id="svCorps">${n("svMin", v.min, 600, L("Durée (min)", "Duration (min)"))}
        <span>${L("Effort ressenti sur 10", "Perceived effort out of 10")}</span>${choixFm("svEf", Array.from({ length: 10 }, (_, i) => [i + 1, String(i + 1), String(i + 1)]), v.ef)}<small class="sh-aide">${L("1 très facile · 5 modéré · 8 très dur · 10 maximum", "1 very easy · 5 moderate · 8 very hard · 10 maximum")}</small>
        <span>${L("Plaisir", "Enjoyment")}</span>${choixFm("svPl", ["😖", "🙁", "😐", "🙂", "🤩"].map((m, i) => [i + 1, m, m]), v.pl)}
        <span>${L("Gêne ou douleur", "Discomfort or pain")}</span>${choixFm("svDl", [[0, "Aucune", "None"], [1, "Gêne", "Discomfort"], [2, "Douleur", "Pain"]], v.dl)}<div class="corps-boite" id="svZ" ${v.dl ? "" : "hidden"}>${carteCorps(v.z)}</div>
        <div id="svDist" class="sv-grille">${n("svKm", v.km, 400, "km", .01)}${n("svDp", v.dp, 9000, L("D+ (m)", "Elev. gain (m)"))}${n("svFc", v.fc, 230, L("FC moy.", "Avg HR"))}
          <button class="toggle contour" id="svGpx">📂 ${L("Importer un fichier GPX", "Import a GPX file")}</button><small class="sh-aide" id="svGpxI">${L("Exporté depuis ta montre ou ton appli de course : seuls la distance, le dénivelé, la durée et la FC moyenne sont gardés, jamais ton parcours.", "Exported from your watch or running app: only distance, elevation, duration and average HR are kept, never your route.")}</small></div>
        <label><span>${L("Note (facultatif)", "Note (optional)")}</span><textarea id="svNo" class="choixVoix" rows="2" maxlength="280">${echap(v.no)}</textarea></label></div></div>
    <p class="sh-aide" id="svErr" role="alert"></p><button class="primary" id="svOk">${L("Enregistrer", "Save")}</button>${mode === "edit" ? `<button class="toggle contour cl-danger" id="svSup">🗑 ${L("Supprimer", "Delete")}</button>` : ""}`);
  const vis = () => { $("svCorps").hidden = v.ct === "non"; $("svDist").hidden = !SV_DIST.test(v.sp); };
  if ($("svSp")) $("svSp").onchange = x => { v.sp = x.target.value; vis(); };
  if ($("svCt")) brancherFm("svCt", t => { v.ct = t; if (t !== "non") { v.ef = typesClub(e.sp)[t][2]; $("svEf").querySelectorAll("[data-v]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === v.ef)); } vis(); });
  brancherFm("svEf", x => v.ef = +x); brancherFm("svPl", x => v.pl = +x);
  brancherFm("svDl", x => { v.dl = +x; $("svZ").hidden = !v.dl; if (!v.dl) { v.z.length = 0; $("svZ").innerHTML = carteCorps(v.z); brancherCorps($("svZ"), v.z); } });
  brancherCorps($("svZ"), v.z); vis();
  $("svGpx").onclick = () => { const i = document.createElement("input"); i.type = "file"; i.accept = ".gpx,application/gpx+xml,application/xml";
    i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const G = lireGpx(String(r.result));
      if (!G) { $("svGpxI").textContent = "⚠️ " + L("Fichier GPX illisible.", "Unreadable GPX file."); return; }
      [["svKm", G.km], ["svDp", G.dp], ["svFc", G.fc], ["svMin", G.min]].forEach(([id, x]) => { if (x) $(id).value = x; });
      if (G.j && $("svJ") && G.j >= $("svJ").min && G.j <= $("svJ").max) $("svJ").value = G.j;
      $("svGpxI").textContent = "✓ " + L("Fichier lu : vérifie les valeurs avant d’enregistrer.", "File read: check the values before saving."); }; r.readAsText(f); };
    i.click(); };
  const num = id => { const x = parseFloat(String($(id).value).replace(",", ".")); return x > 0 ? Math.round(x * 100) / 100 : 0; };
  $("svOk").onclick = () => {
    if (libre) v.t = $("svT").value.trim().slice(0, 60);
    if ($("svJ")) v.j = $("svJ").value || v.j;
    const min = Math.round(num("svMin")), non = v.ct === "non";
    if (libre && !v.sp) return $("svErr").textContent = L("Choisis le sport ou l’activité.", "Choose the sport or activity.");
    if ((libre || mode === "mod") && !non && !min) return $("svErr").textContent = L("Indique la durée.", "Enter the duration.");
    if ($("svJ") && (v.j > jourCle() || v.j < decaler(jourCle(), -30))) return $("svErr").textContent = L("Date des 30 derniers jours seulement.", "Dates within the last 30 days only.");
    if (mode === "ok" || mode === "mod") marquer(e, non ? "non" : mode, { t: v.ct, ef: v.ef, min });
    else if (mode === "edit" && club) noterClub(e.j, { sp: e.sp, t: (clubJour(e.sp, e.j) || {}).t || v.ct, ef: v.ef || 6, min });
    const a = Object.fromEntries(Object.entries({ id: x0.id || Date.now().toString(36), j: v.j, src: e.act ? e.act.src : mode === "hors" ? "hors" : e.type, ref: x0.ref || (e.type === "coach" && e.s ? e.s.id : undefined), sp: v.sp || e.sp, t: v.t || undefined,
      min: min || undefined, ef: v.ef || undefined, pl: v.pl || undefined, dl: v.dl || undefined, z: v.dl && v.z.length ? v.z : undefined, no: $("svNo").value.trim().slice(0, 280) || undefined,
      km: SV_DIST.test(v.sp) ? num("svKm") || undefined : undefined, dp: SV_DIST.test(v.sp) ? Math.round(num("svDp")) || undefined : undefined, fc: Math.round(num("svFc")) || undefined }).filter(([, x]) => x !== undefined));
    // un club noté sans ressenti en plus n'a pas besoin d'entrée ici : son journal suffit
    const l = lireActs().filter(y => y !== svAct(e, [y]) && y.id !== a.id), vide = a.src === "club" && (non || !(a.pl || a.dl || a.no || a.km || a.fc));
    stockerActs(vide ? l : [...l, a]); fermerFeuille(); apres(); alerteCharge();
  };
  if ($("svSup")) $("svSup").onclick = () => { if (!confirm(L("Supprimer cette activité ?", "Delete this activity?"))) return; stockerActs(lireActs().filter(y => y.id !== x0.id));
    // une séance prévue dont on supprime l'activité redevient « à valider » (dans les 7 jours)
    const P = lirePrevu(), k = x0.src === "plan" ? x0.j : x0.src === "coach" ? x0.j + "|" + x0.ref : ""; if (P[k]) { if (x0.src === "plan") P[k].st = ""; else delete P[k]; stocker("suiviPrevu", JSON.stringify(P)); } fermerFeuille(); apres(); };
}
// message après un enregistrement : alerte si la charge des 7 derniers jours bondit par rapport à l'habitude
function alerteCharge() {
  const r = ratioCharge(), x = r && r.toFixed(1).replace(".", L(",", "."));
  bulleMs(r >= 1.5 ? `⚠️ ${L(`Charge en forte hausse (× ${x} ton habitude) : prévois 1 à 2 jours légers.`, `Load rising sharply (× ${x} your usual): plan 1 to 2 easy days.`)}`
    : r > 1.3 ? L(`Enregistré. Semaine chargée (× ${x}) : garde un jour de récupération.`, `Saved. Heavy week (× ${x}): keep a recovery day.`) : L("Enregistré : ton suivi est à jour.", "Saved: your tracking is up to date."));
}
// résumé d'un fichier GPX : distance (haversine), dénivelé positif (seuil de 3 m contre le bruit du GPS), durée, FC moyenne, date du départ
function lireGpx(txt) {
  const d = new DOMParser().parseFromString(txt, "application/xml"), p = [...d.getElementsByTagName("trkpt"), ...d.getElementsByTagName("rtept")];
  if (p.length < 2) return null;
  const rad = x => x * Math.PI / 180, ll = q => [+q.getAttribute("lat"), +q.getAttribute("lon")], hr = [], t = [];
  let m = 0, up = 0, e0 = null;
  p.forEach((q, i) => {
    if (i) { const [a, b] = ll(p[i - 1]), [c, f] = ll(q), s = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(f - b) / 2) ** 2; if (s >= 0) m += 12742e3 * Math.asin(Math.sqrt(Math.min(1, s))); }
    const el = q.getElementsByTagName("ele")[0], tm = q.getElementsByTagName("time")[0], f = q.getElementsByTagNameNS("*", "hr")[0];
    if (el) { const v = +el.textContent; if (e0 === null || v < e0) e0 = v; else if (v - e0 >= 3) { up += v - e0; e0 = v; } }
    if (tm) { const x = Date.parse(tm.textContent); if (x) t.push(x); }
    if (f && +f.textContent > 0) hr.push(+f.textContent);
  });
  if (!(m > 0)) return null;
  return { km: Math.round(m / 10) / 100, dp: Math.round(up), min: t.length > 1 ? Math.round((t[t.length - 1] - t[0]) / 6e4) : 0, fc: hr.length ? Math.round(hr.reduce((a, b) => a + b, 0) / hr.length) : 0, j: t.length ? jourCle(new Date(t[0])) : "" };
}

/* --- « Mon suivi » : charge des 7 jours et des 4 semaines, régularité, répartition par sport, activités enregistrées --- */
// « Mon suivi » = rubrique Charge des statistiques ; le retour ramène là d'où on l'a ouvert (accueil, Ma semaine ou Moi)
let retourSuivi = ouvrirMoi;
function feuilleSuivi() {
  if (ecranCourant !== "outil") retourSuivi = ecranCourant === "moi" ? ouvrirMoi : ecranCourant === "planning" ? () => ouvrirPlanning("menu") : () => ecran("menu");
  ouvrirMesStats(2, retourSuivi);
}
function suiviStats(activite=false) {
  const auj = jourCle(), h = lireHist(), A = lireActs(), Pv = lirePrevu(), C = lireClubs(), r = ratioCharge(auj, h), w = L(",", ".");
  const jours = Array.from({ length: 7 }, (_, k) => decaler(auj, k - 6)), chJ = jours.map(j => chargeEntre(h, j, j)), mJ = Math.max(1, ...chJ);
  const sem = [3, 2, 1, 0].map(k => chargeEntre(h, decaler(auj, -7 * k - 6), decaler(auj, -7 * k))), mS = Math.max(1, ...sem);
  // régularité sur 28 jours : une séance prévue sans réponse depuis plus de 7 jours n'est pas comptée
  let fa = 0, ma = 0, at = 0;
  for (let j = decaler(auj, -28); j < auj; j = decaler(j, 1)) {
    const d = (new Date(j + "T12:00").getDay() + 6) % 7, recent = j >= decaler(auj, -SV_JOURS);
    sportsClub(C, 1).forEach(sp => { const nc = noteClub(C, j, sp); if (!spPref(sp).jours.includes(d)) return; if (nc) nc.t === "non" ? ma++ : fa++; else if (recent) at++; });
    Object.entries(Pv).filter(([k]) => k === j || k.startsWith(j + "|")).forEach(([, o]) => o.st === "non" ? ma++ : o.st ? fa++ : recent ? at++ : 0);
  }
  // répartition par sport sur 28 jours, en minutes
  const R = {}, add = (k, m) => { if (m > 0) R[k] = (R[k] || 0) + m; }, de = decaler(auj, -27);
  h.filter(x => x.j >= de).forEach(x => add(L("Séances 2 WORK", "2 WORK workouts"), x.s / 60));
  clubsEntre(de, auj).forEach(c => add(nomSpSv(c.sp) + " (club)", c.min));
  A.filter(x => x.j >= de && x.src !== "club").forEach(x => add(nomAct(x), x.min));
  const rep = Object.entries(R).sort((a, b) => b[1] - a[1]), mR = Math.max(1, ...rep.map(x => x[1])), totR = rep.reduce((t, x) => t + x[1], 0);
  const zone = r === null ? null : r < .8 ? [L("En baisse", "Dropping"), "var(--muted)"] : r <= 1.3 ? [L("Zone idéale", "Sweet spot"), "var(--feu-vert)"] : r <= 1.5 ? [L("Attention", "Careful"), "var(--ambre)"] : [L("Surcharge", "Overload"), "var(--rouge)"];
  const colonnes = (l, mx, lab) => `<div class="sv-col" role="img" aria-label="${l.map((x, i) => lab[i] + " " + x).join(", ")}">${l.map((x, i) => `<div><b>${x || ""}</b><i style="--h:${Math.round(x / mx * 100)}%"></i><small>${lab[i]}</small></div>`).join("")}</div>`;
  const liste = A.filter(x => x.j >= decaler(auj, -30)).sort((a, b) => a.j < b.j ? 1 : -1);
  if (activite) return `    <div class="carte stat-forme"><h2>${L("Régularité · 4 semaines", "Consistency · 4 weeks")}</h2>${fa + ma ? `<div class="fm-duo"><div><b>${Math.round(fa / (fa + ma) * 100)} %</b><small>${fa} / ${fa + ma} ${L("séances prévues faites", "planned sessions done")}</small></div><div><b>${at}</b><small>${L("en attente de validation", "awaiting confirmation")}</small></div></div>` : `<p class="sh-aide">${L("Valide tes séances prévues (clubs, Ma semaine) pour voir ta régularité.", "Confirm your planned sessions (clubs, My week) to see your consistency.")}</p>`}
      <p class="sh-aide">${L("Seules les séances prévues avec une réponse comptent ; sans réponse après 7 jours, elles sortent des statistiques.", "Only planned sessions with an answer count; with no answer after 7 days, they leave the statistics.")}</p></div>
`;
  return `    <div class="carte stat-forme"><h2>${L("Charge · 7 derniers jours", "Load · last 7 days")}</h2>${colonnes(chJ, mJ, jours.map(j => JOURS_LONGS()[(new Date(j + "T12:00").getDay() + 6) % 7].slice(0, 3)))}
      ${zone ? `<p><b style="color:${zone[1]}">× ${r.toFixed(2).replace(".", w)} · ${zone[0]}</b> ${L("par rapport à ta moyenne des 4 semaines", "vs your 4-week average")}</p>` : `<p class="sh-aide">${L("Le ratio avec ton habitude apparaît après 4 semaines de suivi.", "The ratio with your usual load appears after 4 weeks of tracking.")}</p>`}
      <p class="sh-aide"><b>${L("Pourquoi ?", "Why?")}</b> ${L("Dans l’appli, minutes × 3 en Tabata, × 2 en sport ou salle, × 1 sinon. Club et activités hors appli : minutes × effort / 4. Ce sont les hausses brutales (au-delà de × 1,3 à 1,5) qui exposent le plus aux blessures.", "App minutes × 3 for Tabata, × 2 for sport or gym, × 1 otherwise. Clubs and outside activities use minutes × effort / 4. Sudden jumps (beyond × 1.3 to 1.5) are what expose you most to injury.")}</p></div>
    <div class="carte stat-forme"><h2>${L("Charge · 4 semaines", "Load · 4 weeks")}</h2>${colonnes(sem, mS, [L("S-3", "W-3"), L("S-2", "W-2"), L("S-1", "W-1"), L("Cette sem.", "This wk")])}
      <p class="sh-aide">${L("Chaque colonne = 7 jours glissants. Monte de semaine en semaine sans dépasser +10 à 20 %, avec une semaine plus légère toutes les 3 à 4 semaines.", "Each bar = 7 rolling days. Build week by week by no more than +10 to 20%, with a lighter week every 3 to 4 weeks.")}</p></div>
    ${rep.length ? `<div class="carte stat-forme"><h2>${L("Répartition · 4 semaines", "Breakdown · 4 weeks")}</h2><ul class="fm-barres">${rep.slice(0, 8).map(([k, m]) => `<li><span>${k}</span><i style="--p:${m / mR * 100}%"></i><b>${Math.round(m / totR * 100)} %</b></li>`).join("")}</ul><p class="sh-aide">${virgule(totR / 60)} h ${L("au total", "in total")}</p></div>` : ""}
    <h2 class="sec">${L("Activités notées · 30 jours", "Logged activities · 30 days")}</h2>
    ${liste.length ? `<ul class="list sv-liste">${liste.map(a => `<li><button class="jr-opt" data-act="${echap(a.id)}"><span><b>${echap(a.t || nomAct(a))}${a.src === "club" ? " (club)" : ""}</b><small>${dateSv(a.j)}${a.min ? " · " + a.min + " min" : ""}${a.km ? " · " + String(a.km).replace(".", w) + " km" : ""}${a.ef ? " · " + L("effort", "effort") + " " + a.ef + "/10" : ""}${a.pl ? " · " + ["😖", "🙁", "😐", "🙂", "🤩"][a.pl - 1] : ""}${a.dl ? " · 🩹" : ""}</small></span><i aria-hidden="true">›</i></button></li>`).join("")}</ul>` : `<p class="vide">${L("Rien pour l’instant.", "Nothing yet.")}</p>`}
    <button class="primary" id="svAjout">+ ${L("Ajouter une activité faite sans l’appli", "Add an activity done without the app")}</button>`;

}
function brancherSuiviStats() {
  const auj=jourCle(), A=lireActs();
  $("svAjout").onclick = () => feuilleValid({ type: "hors", j: auj }, "hors", feuilleSuivi);
  document.querySelectorAll("[data-act]").forEach(b => b.onclick = () => { const a = A.find(x => x.id === b.dataset.act); feuilleValid({ type: a.src, j: a.j, sp: a.sp, act: a }, "edit", () => { majSv(); feuilleSuivi(); }); });
}

// Les cartes utilisent les mêmes calculs que les bilans et la fiche du personnage.
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-stats]");
  if (b) ouvrirMesStats(+b.dataset.stats,ecranCourant==="progres"?ouvrirProgres:ouvrirMoi);
});
/* Explication de chaque statistique (bouton ⓘ) : [c'est quoi, comment la lire, que faire] en FR puis EN ; « comment c'est calculé » est écrit
   avec les chiffres de l'utilisateur au moment où il ouvre la fiche. Textes fidèles aux calculs (series, batterie, chargeEntre, ratioCharge, niveauXp…). */
const INFO_ST = {
  seances: ["Le nombre de séances terminées dans 2 WORK ces 7 derniers jours, aujourd’hui compris.", "La flèche compare aux 7 jours d’avant. Plus n’est pas toujours mieux : c’est la régularité, semaine après semaine, qui fait progresser.", "Choisis un nombre de séances que tu peux tenir chaque semaine. Tes clubs et tes activités hors appli sont comptés dans la rubrique Charge.",
    "The number of workouts completed in 2 WORK over the last 7 days, today included.", "The arrow compares with the 7 days before. More isn’t always better: consistency, week after week, is what makes you progress.", "Pick a number of workouts you can keep up every week. Your clubs and outside activities are counted in the Load section."],
  minutes: ["Le temps total des séances terminées dans l’appli ces 7 derniers jours.", "La flèche compare aux 7 jours d’avant. Une hausse de plus de 10 à 20 % d’un coup augmente le risque de blessure.", "Augmente ton volume peu à peu et garde au moins un jour de repos par semaine.",
    "The total time of workouts completed in the app over the last 7 days.", "The arrow compares with the 7 days before. A jump of more than 10–20% at once raises the risk of injury.", "Build your volume gradually and keep at least one rest day a week."],
  serie: ["Le nombre de jours d’affilée avec au moins une séance dans l’appli. Un joker par semaine pardonne un jour sans séance. Le record est ta plus longue série.", "La série compte les jours, pas l’intensité : une séance courte la prolonge. Elle repart à zéro après deux jours sans séance (ou un seul si le joker de la semaine est déjà pris).", "Les jours de repos, une courte séance de mobilité ou de retour au calme garde ta série sans te fatiguer.",
    "The number of days in a row with at least one workout in the app. One joker a week forgives a day without a workout. Your record is your longest streak.", "The streak counts days, not intensity: a short workout keeps it going. It resets after two days without a workout (or one if this week’s joker is used).", "On rest days, a short mobility or cool-down session keeps your streak without tiring you."],
  regularite: ["La part des séances prévues (clubs, Ma semaine, séances du coach) que tu as validées comme faites, sur les 4 dernières semaines.", "Au-dessus de 80 %, tu es très régulier. Les séances sans réponse depuis plus de 7 jours ne comptent ni comme faites ni comme manquées.", "Valide tes séances le lendemain, sur l’accueil. Si tu en rates souvent, prévois moins de séances, mais tiens-les.",
    "The share of planned sessions (clubs, My week, coach workouts) you confirmed as done, over the last 4 weeks.", "Above 80%, you are very consistent. Sessions with no answer for more than 7 days count neither as done nor as missed.", "Confirm your sessions the next day, on the home screen. If you often miss some, plan fewer sessions, but stick to them."],
  semaine: ["Les minutes de séances dans l’appli pour chaque jour de la semaine en cours, du lundi au dimanche.", "Un jour vide est un jour sans séance dans l’appli. Les clubs et les activités hors appli sont dans la rubrique Charge.", "Évite d’enchaîner deux jours durs : alterne avec une séance légère ou du repos.",
    "Minutes of app workouts for each day of the current week, Monday to Sunday.", "An empty day is a day without an app workout. Clubs and outside activities are in the Load section.", "Avoid two hard days in a row: alternate with a light session or rest."],
  calendrier: ["Le calendrier des 18 dernières semaines : une case par jour.", "Plus la case est foncée, plus tu as fait de minutes ce jour-là. Les longues zones claires montrent les coupures.", "Après une coupure de plus de deux semaines, reprends plus court et plus léger qu’avant.",
    "The calendar of the last 18 weeks: one cell per day.", "The darker the cell, the more minutes you did that day. Long pale stretches show breaks.", "After a break of more than two weeks, restart shorter and lighter than before."],
  jours: ["Le nombre de séances faites chaque jour de la semaine, sur les 8 dernières semaines.", "Les jours les plus hauts sont tes habitudes : c’est là que tu tiens le mieux.", "Place tes séances prévues dans Ma semaine sur ces jours-là.",
    "The number of workouts done on each weekday over the last 8 weeks.", "The highest days are your habits: that is when you stick to it best.", "Put your planned sessions in My week on those days."],
  batterie: ["Une note de 0 à 100 de ta forme du matin. Elle vient du questionnaire (sommeil, énergie, courbatures, stress, douleur), comparé à TA normale des 28 derniers jours, et de ta charge récente.", "75 et plus : feu vert, séance intense possible. 55 à 74 : séance normale. 35 à 54 : séance légère. Moins de 35 : récupération.", "Suis le conseil d’effort de la carte Ma forme. Une batterie basse plusieurs matins de suite demande de réduire la charge.",
    "A 0–100 score of your morning form. It comes from the check-in (sleep, energy, soreness, stress, pain), compared with YOUR normal over the last 28 days, and from your recent load.", "75 and above: green light, a hard session is on. 55–74: normal session. 35–54: light session. Below 35: recovery.", "Follow the effort advice on the My fitness card. A low battery several mornings in a row means cutting back the load."],
  douleur: ["Le nombre de matins où tu as noté une gêne ou une douleur, parmi les matins où tu as répondu, sur 14 jours.", "Une gêne qui revient plusieurs matins de suite au même endroit est un signal à prendre au sérieux.", "Note les zones sur la carte du corps : l’appli propose une option qui ménage la zone. Si la douleur dure ou augmente, consulte un professionnel de santé.",
    "The number of mornings you reported discomfort or pain, among the mornings you answered, over 14 days.", "Discomfort that comes back several mornings in a row in the same place is a signal to take seriously.", "Mark the areas on the body map: the app offers an option that spares them. If the pain lasts or gets worse, see a health professional."],
  sommeil: ["Tes heures de sommeil déclarées et ta batterie de chaque matin, sur 14 jours.", "Si la batterie baisse quand le sommeil baisse, ton sommeil pèse sur ta forme.", "Garde des horaires de coucher réguliers ; après une nuit courte, préfère une séance légère.",
    "Your reported hours of sleep and your battery each morning, over 14 days.", "If your battery drops when your sleep drops, sleep is weighing on your form.", "Keep regular bedtimes; after a short night, choose a lighter session."],
  effortSommeil: ["L’effort ressenti moyen de tes séances après une nuit de moins de 7 h, comparé aux nuits de 7 h ou plus.", "Il faut au moins 3 séances dans chaque groupe. Un écart ne prouve pas que le sommeil en est la cause.", "Si tes séances te paraissent plus dures après des nuits courtes, garde les séances difficiles pour les lendemains de bonne nuit.",
    "The average perceived effort of your workouts after a night under 7 h, compared with nights of 7 h or more.", "Each group needs at least 3 workouts. A gap does not prove that sleep is the cause.", "If workouts feel harder after short nights, keep the hard ones for the days after a good night."],
  effort: ["L’effort ressenti sur 10 que tu as noté à la fin de tes 12 dernières séances.", "Une courbe qui monte pour des séances semblables peut signaler de la fatigue.", "Note ton effort à chaque fin de séance. Plusieurs séances de suite à 9 ou 10 : prévois une séance légère.",
    "The perceived effort out of 10 you rated at the end of your last 12 workouts.", "A rising line for similar workouts can be a sign of fatigue.", "Rate your effort after every workout. Several workouts in a row at 9 or 10: plan a light one."],
  ratio: ["Ta charge des 7 derniers jours comparée à ta charge moyenne d’une semaine sur les 4 dernières semaines.", "Moins de 0,8 : en baisse. 0,8 à 1,3 : zone idéale. 1,3 à 1,5 : attention. Plus de 1,5 : surcharge, le risque de blessure augmente. Il apparaît après 4 semaines de suivi.", "En surcharge, prévois 1 à 2 jours légers. En baisse depuis longtemps, reprends progressivement.",
    "Your load over the last 7 days compared with your average weekly load over the last 4 weeks.", "Below 0.8: dropping. 0.8–1.3: sweet spot. 1.3–1.5: careful. Above 1.5: overload, injury risk rises. It appears after 4 weeks of tracking.", "In overload, plan 1–2 easy days. If it has been dropping for a long time, build back up gradually."],
  charge7: ["La charge de chaque jour des 7 derniers jours : séances de l’appli, clubs et activités hors appli.", "Les colonnes hautes sont tes jours durs. Plusieurs jours hauts de suite, sans jour bas entre eux, fatiguent.", "Alterne jours chargés et jours légers ou de repos.",
    "The load of each of the last 7 days: app workouts, clubs and outside activities.", "Tall bars are your hard days. Several tall days in a row with no low day between them are tiring.", "Alternate hard days with light or rest days."],
  charge4: ["La charge totale de chaque bloc de 7 jours, sur les 4 dernières semaines.", "D’une semaine à l’autre, évite de monter de plus de 10 à 20 %.", "Une semaine plus légère toutes les 3 à 4 semaines aide le corps à assimiler l’entraînement.",
    "The total load of each 7-day block over the last 4 weeks.", "From one week to the next, avoid increasing by more than 10–20%.", "A lighter week every 3–4 weeks helps your body absorb the training."],
  repartition: ["Tes minutes par activité sur 4 semaines : séances 2 WORK, clubs et activités hors appli.", "Montre où passe ton temps d’entraînement.", "Si un seul sport prend presque tout, ajoute du renforcement et de la mobilité pour équilibrer ton corps.",
    "Your minutes per activity over 4 weeks: 2 WORK workouts, clubs and outside activities.", "Shows where your training time goes.", "If one sport takes almost everything, add strength and mobility work to balance your body."],
  charges: ["Pour chaque exercice de salle noté, ta force maximale estimée (formule d’Epley : charge × (1 + répétitions ÷ 30)) et la charge de ta dernière série, séance après séance.", "Une courbe qui monte : tu deviens plus fort. Elle peut baisser un peu un jour de fatigue : regarde la tendance sur plusieurs séances.", "Touche un exercice pour voir sa courbe. Ajoute 2,5 à 5 % de charge quand toutes tes séries passent avec 1 à 2 répétitions en réserve.",
    "For each gym exercise you log, your estimated max strength (Epley formula: load × (1 + reps ÷ 30)) and the load of your last set, workout after workout.", "A rising line: you are getting stronger. It can dip a little on a tired day: look at the trend over several workouts.", "Tap an exercise to see its curve. Add 2.5–5% load when all your sets go with 1–2 reps in reserve."],
  charge8: ["Ta charge totale (appli, clubs et activités hors appli), par semaine du lundi au dimanche, sur 8 semaines.", "Sert à voir ta tendance sur deux mois. La semaine en cours est plus basse tant qu’elle n’est pas finie.", "Une progression en marches d’escalier, avec une semaine plus basse de temps en temps, est la bonne forme.",
    "Your total load (app, clubs and outside activities), per week from Monday to Sunday, over 8 weeks.", "Shows your two-month trend. The current week looks lower until it is over.", "A staircase shape, with a lower week now and then, is the right pattern."],
  records: ["Tes meilleures marques : séance la plus longue, meilleure semaine, meilleure série, fréquence cardiaque maximale, meilleure vitesse estimée au test navette.", "Un record ne se compare qu’au même test fait dans les mêmes conditions.", "Refais tes tests de forme une fois par mois, à la même heure et au même endroit.",
    "Your best marks: longest workout, best week, best streak, max heart rate, best estimated speed in the shuttle test.", "A record only compares with the same test done in the same conditions.", "Redo your fitness tests once a month, at the same time and place."],
  maitrise: ["Les XP gagnés dans chaque sport. Ils montent ton niveau de maîtrise : titre « Spécialiste » au niveau 10, « Maître » au niveau 20.", "Au plus 150 XP par sport et par jour : enchaîner les séances le même jour ne fait pas progresser plus vite.", "Varie tes sports pour progresser partout, ou concentre-toi sur ton sport principal avant une compétition.",
    "The XP earned in each sport. They raise your mastery level: “Specialist” title at level 10, “Master” at level 20.", "At most 150 XP per sport per day: stacking workouts on the same day doesn’t make you progress faster.", "Mix sports to progress everywhere, or focus on your main sport before a competition."],
  muscles: ["Les groupes musculaires sollicités par les exercices de tes séances sur 28 jours.", "Un exercice peut compter pour plusieurs groupes. Un groupe très bas depuis longtemps peut créer un déséquilibre.", "Ajoute une séance qui cible le groupe le moins travaillé.",
    "The muscle groups worked by the exercises in your workouts over 28 days.", "One exercise can count for several groups. A group that stays very low can create an imbalance.", "Add a workout that targets the least-worked group."],
  activites: ["Tes minutes de séances dans l’appli par type d’activité sur 28 jours.", "Montre tes habitudes dans l’appli.", "Si une catégorie manque (mobilité, retour au calme), ajoute-la : quelques minutes suffisent.",
    "Your app workout minutes per activity type over 28 days.", "Shows your habits in the app.", "If a category is missing (mobility, cool-down), add it: a few minutes are enough."],
  exos: ["Les exercices que tu as faits le plus souvent dans tout ton historique.", "Une étoile s’allume à 10, 30 et 60 fois.", "Essaie les variantes proposées dans les séances pour ne pas toujours solliciter les mêmes zones.",
    "The exercises you have done most often across your history.", "A star lights up at 10, 30 and 60 times.", "Try the variants offered in workouts so you don’t always load the same areas."],
  niveau: ["Ton niveau 2 WORK, gagné avec les XP de toutes tes séances et de tes défis. Chaque séance rapporte 10 XP, plus ses minutes multipliées par son intensité.", "Le niveau ne baisse jamais, même quand tu dépenses des ◆ dans la boutique.", "Les défis du jour et de la semaine rapportent des XP en plus.",
    "Your 2 WORK level, earned with the XP from all your workouts and challenges. Each workout earns 10 XP, plus its minutes multiplied by its intensity.", "Your level never goes down, even when you spend ◆ in the shop.", "Daily and weekly challenges give extra XP."],
  rang: ["Ton rang de la saison (Bronze → Légende), gagné avec les points de rang : les XP de chaque séance (100 au plus), +40 par défi de la semaine, +60 pour une semaine régulière, 150 par jour au plus.", "À la saison suivante, tu repars deux ligues plus bas, mais ton meilleur rang reste acquis pour toujours.", "La régularité rapporte plus que les grosses journées : le plafond par jour l’empêche.",
    "Your season rank (Bronze → Legend), earned with rank points: each workout’s XP (100 max), +40 per weekly challenge, +60 for a consistent week, 150 a day max.", "Next season you start two leagues lower, but your best rank is kept forever.", "Consistency pays more than big days: the daily cap prevents it."],
  diamants: ["Le total des ◆ gagnés : ton XP plus les ◆ trouvés sur l’île de la saison, avant tes achats.", "Ton solde actuel est ce total moins ce que tu as acheté.", "Dépense-les dans la boutique de l’onglet Moi : tenues, home gym, effets.",
    "The total ◆ earned: your XP plus the ◆ found on this season’s island, before your purchases.", "Your current balance is this total minus what you bought.", "Spend them in the shop in the Me tab: outfits, home gym, effects."]
};
// date lisible (16 déc.) plutôt que le format machine
const dCourte = j => new Date(j + "T12:00").toLocaleDateString(L("fr-FR", "en-GB"), { day: "numeric", month: "short" });
function ouvrirMesStats(i=0,retourStats=ouvrirMoi) {
  const titres=[L("Activité","Activity"),L("Forme","Fitness"),L("Charge","Load"),L("Progrès","Progress"),L("Sports","Sports"),L("Jeu","Game")];
  const h=lireHist(), j=jourCle(), f=lireForme(), J=Object.keys(f).filter(d=>d>=decaler(j,-13)&&d<=j).sort();
  const n=niveauXp(), c=etatJeu().cur, s=series(h), a=chargeEntre(h,decaler(j,-6),j), b=chargeEntre(h,decaler(j,-27),j), r=ratioCharge(j,h);
  const recent=k=>h.filter(x=>x.j>=decaler(j,-6-k)&&x.j<=decaler(j,-k));
  const infos=[], vide=L("Termine une séance pour voir tes données.","Complete a workout to see your data.");
  const nomM = c => SP[c] ? L(...SP[c].nom) : CATS[c] ? CATS[c].titre : c;
  const fx = x => String(Math.round(x * 100) / 100).replace(".", L(",", "."));
  // carte chiffrée avec son ⓘ (texte de INFO_ST[cle]) ; delta : écart avec les 7 jours précédents (▲ ▼ =)
  function carte(cle, t, v, calcul, delta) {
    const k = infos.push([v === "—" ? t : t + " · " + v, cle, calcul]) - 1;
    return `<div class="carte stat-forme"><h2>${t} <button class="toggle contour" style="min-width:44px;min-height:44px" data-exp="${k}" aria-label="${t} · ${L("Explication","Explanation")}">ⓘ</button></h2><strong style="font-size:1.55rem">${v}</strong>
      ${delta==null?"":`<small style="color:${delta<0?"var(--rouge)":delta>0?"var(--feu-vert)":"var(--muted)"}"> ${delta<0?"▼":delta>0?"▲":"="} ${Math.abs(delta)} ${L("par rapport aux 7 jours précédents","vs previous 7 days")}</small>`}</div>`;
  }
  let contenu="";
  if(i===0) {
    const u=recent(0),v=recent(7), su=u.reduce((t,x)=>t+x.s,0);
    contenu=carte("seances",L("Séances dans l’appli · 7 jours","App workouts · 7 days"),u.length,u.length+L(" séances terminées du "," workouts completed from ")+dCourte(decaler(j,-6))+L(" au "," to ")+dCourte(j)+L(" ; 7 jours d’avant : "," ; 7 days before: ")+v.length,u.length-v.length)
      +carte("minutes",L("Minutes · 7 jours","Minutes · 7 days"),minutes(u),Math.round(su)+" s ÷ 60 ≈ "+minutes(u)+" min"+L(" ; 7 jours d’avant : "," ; 7 days before: ")+minutes(v)+" min",minutes(u)-minutes(v))
      +activiteStats()+suiviStats(true)+blocsForme(0);
  }
  if(i===1) {
    const B=J.length?batterie(J.at(-1),f,h):null, dl=J.filter(d=>f[d].dl).length;
    contenu=carte("batterie",L("Dernière batterie du matin","Latest morning battery"),B?B.v+" / 100":"—",B?B.parts.map(p=>p[0]+" "+(p[1]>=0?"+":"")+fx(p[1])).join(" ; ")+" → "+B.v+L(" (borné entre 0 et 100)"," (kept between 0 and 100)"):L("Remplis le questionnaire du matin (carte Ma forme de l’accueil) pour voir ta batterie.","Fill in the morning check-in (My fitness card on the home screen) to see your battery."))
      +carte("douleur",L("Douleur ou gêne · 14 jours","Pain or discomfort · 14 days"),dl+" / "+J.length,J.length?dl+L(" matins avec une gêne ou une douleur, sur "," mornings with discomfort or pain, out of ")+J.length+L(" matins où tu as répondu"," mornings you answered"):L("Aucun questionnaire du matin ces 14 derniers jours.","No morning check-in over the last 14 days."))+blocsForme(1)+graphiquesStats(1);
  }
  if(i===2) contenu=carte("ratio",L("Charge · 7 jours comparés à l’habitude","Load · 7 days vs usual"),r==null?"—":"× "+fx(r),r==null?L("Charge des 7 derniers jours ","Load of the last 7 days ")+a+L(" ; le ratio apparaît après 4 semaines de suivi, avec une moyenne d’au moins 20 par semaine."," ; the ratio appears after 4 weeks of tracking, with an average of at least 20 a week."):a+" ÷ ("+b+" ÷ 4) ≈ "+fx(r)+L(" : charge des 7 derniers jours divisée par la moyenne d’une semaine sur 4 semaines."," : load of the last 7 days divided by the average week over 4 weeks."))+suiviStats()+graphiquesStats(2);
  if(i===3) {
    const rec=recordsPerso();
    contenu=(rec.length?graphiquesStats(3):`<div class="carte"><h2>${L("Records personnels","Personal records")}</h2><p class="vide">${L("Termine une séance pour voir tes premiers records.","Complete a workout to see your first records.")}</p></div>`)+sectionCharges()+`<button class="primary" id="stTests">${L("Tests de forme","Fitness tests")}</button><button class="primary" id="stCorps">${L("Suivi du corps","Body tracking")}</button>`;
  }
  if(i===4) {
    const m=maitrises()[0];
    contenu=carte("maitrise",L("Maîtrise par sport","Sport mastery"),m?nomM(m.c)+" · "+m.xp+" XP":"—",m?m.n+L(" séances de "," workouts of ")+nomM(m.c)+" → "+m.xp+L(" XP (150 au plus par jour) → niveau "," XP (150 max a day) → level ")+m.niv:L("Termine une séance de sport pour commencer ta maîtrise.","Complete a sport workout to start your mastery."))+vueMaitrise()+blocsForme(4);
  }
  if(i===5) contenu=carte("niveau",L("Niveau","Level"),n.n+" · "+n.xp+" XP",L("Niveau ","Level ")+n.n+L(" atteint à 75 × "," reached at 75 × ")+n.n+" × "+(n.n-1)+" = "+seuilXp(n.n)+" XP ; "+L("niveau ","level ")+(n.n+1)+L(" à "," at ")+seuilXp(n.n+1)+" XP")
    +carte("rang",L("Rang de saison","Season rank"),nomRang(c.idx,c.pr),c.base+L(" PR de départ + "," starting RP + ")+c.gain+L(" PR gagnés cette saison = "," RP earned this season = ")+c.pr+" PR")
    +carte("diamants",L("◆ gagnés","◆ earned"),n.xp+piecesIle(),n.xp+" XP + "+piecesIle()+L(" ◆ de l’île = "," ◆ from the island = ")+(n.xp+piecesIle())+" ◆ ; "+L("solde actuel ","current balance ")+solde()+" ◆")+`<button class="primary" data-arene="accueil">${L("Aventure","Adventure")}</button><button class="toggle contour" id="stBadges">${L("Badges","Badges")} · ${Object.keys(lireJSON("trophees",{})).length}</button>`;
  outil(L("Mes statistiques","My statistics"),titres[i],`<nav style="display:flex;gap:6px;overflow:auto;padding:6px">${titres.map((t,k)=>`<button class="toggle ${k===i?"":"contour"}" style="flex:none;min-height:44px" data-rub="${k}" aria-pressed="${i===k}">${t}</button>`).join("")}</nav>${contenu}`,retourStats);
  const z=$("oCorps");
  z.querySelectorAll("[data-rub]").forEach(el=>el.onclick=()=>ouvrirMesStats(+el.dataset.rub,retourStats));
  z.querySelector('[aria-pressed=true]')?.scrollIntoView({block:"nearest",inline:"center"});
  // ⓘ des graphiques : même fiche que les cartes, avec les valeurs affichées
  const expGraph=(el,cle,calcul)=>{
    if(!el||el.querySelector("[data-exp]"))return;
    const k=infos.push([el.textContent.trim(),cle,calcul])-1, b=document.createElement("button");
    b.dataset.exp=k; b.className="toggle contour"; b.textContent="ⓘ"; b.style.cssText="min-width:44px;min-height:44px";
    b.setAttribute("aria-label",el.textContent.trim()+" · "+L("Explication","Explanation"));
    el.appendChild(b);
  };
  const aide=(sel,cle,calcul)=>expGraph(z.querySelector(sel),cle,calcul);
  // la grande carte de la série porte elle-même son ⓘ (elle remplaçait déjà une carte chiffrée identique)
  aide(".hero-serie > span:last-of-type","serie",s.cur+L(" jours d’affilée aujourd’hui, record ",  " days in a row today, record ")+s.best+L(" jours"," days")+(s.joker?L(" (joker de la semaine déjà utilisé)"," (this week’s joker already used)"):""));
  const somme=(v,unite)=>v.join(" + ")+" = "+v.reduce((t,y)=>t+y,0)+(unite?" "+unite:"");
  const jours=(fin,n)=>Array.from({length:n},(_,k)=>decaler(fin,k+1-n));
  const minutesJour=d=>minutes(h.filter(x=>x.j===d));
  const aucune=L("Pas encore de données sur cette période.","No data for this period yet.");
  if(i===0) {
    const sem=jours(decaler(lundiDe(),6),7).map(minutesJour), cal=jours(decaler(lundiDe(),6),126).filter(d=>minutesJour(d)), reg=z.querySelector(".stat-forme .fm-duo");
    aide(".carte:has(.barres) h2","semaine",L("Lundi → dimanche : ","Monday → Sunday: ")+somme(sem,"min"));
    aide(".carte:has(.chaleur) h2","calendrier",cal.length?cal.length+L(" jours actifs sur 18 semaines ; derniers : "," active days over 18 weeks; latest: ")+cal.slice(-3).map(d=>dCourte(d)+" · "+minutesJour(d)+" min").join(", "):aucune);
    z.querySelector(".chaleur")?.setAttribute("aria-label",cal.map(d=>dCourte(d)+" "+minutesJour(d)+" min").join(", ")||aucune);
    z.querySelector(".barres")?.setAttribute("aria-label",sem.join(", ")+" min");
    expGraph([...z.querySelectorAll(".stat-forme h2")].find(e=>/Régularité|Consistency/.test(e.textContent)),"regularite",reg?reg.querySelector("small").textContent+" → "+reg.querySelector("b").textContent:L("Aucune séance prévue validée sur 4 semaines.","No planned session confirmed over 4 weeks."));
    aide(".stat-forme:has(.barres) h2","jours",h.filter(x=>x.j>=decaler(j,-55)).length+L(" séances en 8 semaines"," workouts in 8 weeks"));
  }
  if(i===1) {
    const p=h.filter(x=>f[x.j]&&effortX(x)!=null), court=p.filter(x=>f[x.j].h<7), matins=J.map(d=>d+" · "+f[d].h+" h · "+batterie(d,f,h).v+"/100");
    z.querySelector(".fm-courbe")?.setAttribute("aria-label",matins.join(", ")||aucune);
    aide(".carte:has(.fm-courbe) h2","sommeil",matins.length?matins.slice(-3).join(" ; "):aucune);
    expGraph([...z.querySelectorAll(".stat-forme h2")].filter(x=>!x.querySelector("button")).at(-1),"effortSommeil",court.length+L(" séances après une nuit de moins de 7 h, "," workouts after a night under 7 h, ")+(p.length-court.length)+L(" après 7 h ou plus"," after 7 h or more"));
    const ef=h.filter(x=>x.ef!==undefined).slice(-12).map(x=>x.ef);
    aide(".carte:has(svg.courbe:not(.fm-courbe)) h2","effort",ef.length?"("+ef.join(" + ")+") ÷ "+ef.length+" ≈ "+fx(moyenne(ef))+L(" de moyenne"," on average"):aucune);
  }
  if(i===2) {
    const det=jours(j,7).map(d=>chargeEntre(h,d,d)), sems=[3,2,1,0].map(t=>chargeEntre(h,decaler(j,-7*t-6),decaler(j,-7*t)));
    const regle=L(" (appli : minutes × 3 en Tabata, × 2 en sport ou salle, × 1 sinon ; club et hors appli : minutes × effort ÷ 4)"," (app: minutes × 3 for Tabata, × 2 for sport or gym, × 1 otherwise; club and outside: minutes × effort ÷ 4)");
    z.querySelectorAll(".sv-col").forEach((g,k)=>expGraph(g.previousElementSibling,k?"charge4":"charge7",somme(k?sems:det,"")+regle));
    const mois=h.filter(x=>x.j>=decaler(j,-27));
    aide(".carte:has(.fm-barres) h2","repartition",L("Dans l’appli : ","In the app: ")+mois.length+L(" séances, "," workouts, ")+minutes(mois)+L(" min ; clubs et activités hors appli ajoutés à leurs minutes"," min; clubs and outside activities added at their minutes"));
    const val=Array.from({length:8},(_,k)=>chargeSemaine(decaler(lundiDe(),(k-7)*7),h));
    aide(".carte:has(.b8) h2","charge8",L("Appli : minutes × 1 à 3 selon le type ; clubs et activités : minutes × effort ÷ 4. Par semaine : ","App: minutes × 1 to 3 by type; clubs and activities: minutes × effort ÷ 4. Per week: ")+val.join(", "));
    z.querySelector(".b8")?.setAttribute("aria-label",val.join(", "));
  }
  if(i===3) {
    const rec=recordsPerso(), ch=lireCharges();
    expGraph(z.querySelector(".carte h2"),"records",rec.length?rec.map(x=>x[1]+" : "+x[0]).join(" ; "):L("Aucun record pour l’instant : ils apparaissent après ta première séance.","No records yet: they appear after your first workout."));
    expGraph([...z.querySelectorAll("h2.sec")].find(x=>/charges|weights/i.test(x.textContent)),"charges",ch.length+L(" séries notées sur "," sets logged across ")+new Set(ch.map(x=>x.id)).size+L(" exercices ; exemple : 60 kg × 8 → 60 × (1 + 8 ÷ 30) ≈ 76 kg"," exercises; example: 60 kg × 8 → 60 × (1 + 8 ÷ 30) ≈ 76 kg"));
  }
  if(i===4) {
    const m=h.filter(x=>x.j>=decaler(j,-27)), x=exosMaitrises()[0], g=z.querySelectorAll(".stat-forme:has(.fm-barres) h2");
    if(g.length===2) expGraph(g[0],"muscles",m.flatMap(q=>q.e||[]).length+L(" exercices notés sur 28 jours, chacun compté pour ses groupes musculaires"," exercises logged over 28 days, each counted for its muscle groups"));
    expGraph([...g].at(-1),"activites",m.length+L(" séances, "," workouts, ")+minutes(m)+" min");
    if(x) expGraph([...z.querySelectorAll("h3")].find(e=>/Exercices maîtrisés|Mastered exercises/.test(e.textContent)),"exos",EXERCICES[x[0]].nom+" × "+x[1]+L(" (le plus fait)"," (most done)"));
  }
  z.querySelectorAll("[data-exp]").forEach(el=>el.onclick=()=>{
    const [t,cle,calcul]=infos[el.dataset.exp], I=INFO_ST[cle], e=LANGUE==="en"?3:0;
    ouvrirFeuilleInfo(echap(t),[[L("C’est quoi ?","What is it?"),I[e]],[L("Comment c’est calculé ?","How is it calculated?"),calcul],[L("Comment la lire ?","How to read it?"),I[e+1]],[L("Que faire ?","What can I do?"),I[e+2]]].map(([q,r])=>`<h3>${q}</h3><p>${echap(String(r))}</p>`).join(""));
  });
  z.querySelectorAll("[data-v]").forEach(el=>el.textContent=el.dataset.v);
  z.querySelectorAll("[data-ch]").forEach(el=>el.onclick=()=>courbeCharge(el.dataset.ch));
  if(i===1) brancherForme();
  if(i===2) brancherSuiviStats();
  if(i===3) { $("stTests").onclick=()=>ouvrirTests(); $("stCorps").onclick=ouvrirCorps; }
  if(i===4) brancherAventure();
  if(i===5) $("stBadges").onclick=ouvrirProgres;
}
