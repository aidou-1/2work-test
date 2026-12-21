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
function feuilleSuivi() { ouvrirMesStats(2); }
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
    ${rep.length ? `<div class="carte stat-forme"><h2>${L("Répartition · 4 semaines", "Breakdown · 4 weeks")}</h2><ul class="fm-barres">${rep.slice(0, 8).map(([k, m]) => `<li><span>${k}</span><i style="--p:${m / mR * 100}%"></i><b>${Math.round(m / totR * 100)} %</b></li>`).join("")}</ul><p class="sh-aide">${Math.round(totR / 60 * 10) / 10} h ${L("au total", "in total")}</p></div>` : ""}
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
function ouvrirMesStats(i=0,retourStats=ouvrirMoi) {
  const titres=[L("Activité","Activity"),L("Forme","Fitness"),L("Charge","Load"),L("Progrès","Progress"),L("Sports","Sports"),L("Jeu","Game")];
  const h=lireHist(), j=jourCle(), f=lireForme(), J=Object.keys(f).filter(d=>d>=decaler(j,-13)&&d<=j).sort();
  const n=niveauXp(), c=etatJeu().cur, s=series(h), a=chargeEntre(h,decaler(j,-6),j), b=chargeEntre(h,decaler(j,-27),j), r=ratioCharge(j,h);
  const recent=k=>h.filter(x=>x.j>=decaler(j,-6-k)&&x.j<=decaler(j,-k));
  const infos=[], vide=L("Termine une séance pour voir tes données.","Complete a workout to see your data.");
  function carte(t,v,calcul,lecture,action,delta) {
    const k=infos.push([t+" · "+v,calcul,lecture,action])-1;
    return `<div class="carte stat-forme"><h2>${t} <button class="toggle contour" style="min-width:44px;min-height:44px" data-exp="${k}" aria-label="${t} · ${L("Explication","Explanation")}">ⓘ</button></h2><strong style="font-size:1.55rem">${v}</strong>
      ${delta==null?"":`<small style="color:${delta<0?"var(--rouge)":"var(--feu-vert)"}"> ${delta<0?"▼":delta>0?"▲":"="} ${Math.abs(delta)} ${L("par rapport aux 7 jours précédents","vs previous 7 days")}</small>`}</div>`;
  }
  const repos=L("Garde des jours de repos.","Keep rest days in your schedule."), contexte=L("Compare des périodes de même durée.","Compare periods of equal length.");
  let contenu="";
  if(i===0) {
    const u=recent(0),v=recent(7);
    contenu=carte(L("Séances dans l’appli · 7 jours","App workouts · 7 days"),u.length,L("Entrées de l’historique sur 7 jours","History entries over 7 days")+" = "+u.length,contexte,repos,u.length-v.length)
      +carte(L("Minutes · 7 jours","Minutes · 7 days"),minutes(u),u.reduce((t,x)=>t+x.s,0)+" s ÷ 60 ≈ "+minutes(u)+" min",contexte,repos,minutes(u)-minutes(v))
      +carte(L("Série actuelle / record","Current / best streak"),s.cur+" / "+s.best,L("Jours actifs distincts, avec un jour de pause permis par semaine.","Distinct active days, allowing one day off per week.")+" "+s.cur+" / "+s.best,L("Le record conserve la plus longue série.","Your record keeps the longest streak."),repos)
      +activiteStats()+suiviStats(true)+blocsForme(0);
  }
  if(i===1) {
    const B=J.length?batterie(J.at(-1),f,h):null, dl=J.filter(d=>f[d].dl).length;
    contenu=carte(L("Dernière batterie du matin · 14 jours","Latest morning battery · 14 days"),B?B.v+"/100":"—",B?B.parts.map(p=>p[0]+" "+p[1].toFixed(1)).join(" · ")+" ≈ "+B.v:L("Remplis le questionnaire du matin.","Complete a morning check-in."),L("Somme des contributions, limitée à 0–100. Une baisse peut signaler de la fatigue.","Sum of contributions limited to 0–100. A drop can suggest fatigue."),repos)
      +carte(L("Douleur ou gêne · 14 jours","Pain or discomfort · 14 days"),dl+" / "+J.length,L("Matins avec une gêne ou douleur parmi les réponses.","Mornings with reported pain or discomfort among check-ins.")+" "+dl+" / "+J.length,L("Les jours sans réponse sont exclus.","Missing days are excluded."),L("Évite les gestes douloureux.","Avoid painful movements."))+blocsForme(1)+graphiquesStats(1);
  }
  if(i===2) contenu=carte(L("Charge des 7 jours / moyenne hebdomadaire","7-day load / weekly average"),r==null?"—":"× "+r.toFixed(2),a+" ÷ ("+b+" ÷ 4) "+(r==null?L("· 4 semaines et moyenne ≥ 20 requises","· needs 4 weeks and average ≥ 20"):"≈ "+r.toFixed(2)),L("Sous 0,8 en baisse, de 0,8 à 1,3 habituelle, au-delà hausse à surveiller.","Below 0.8 lower, 0.8–1.3 usual, above 1.3 watch the increase."),repos)+suiviStats()+graphiquesStats(2);
  if(i===3) {
    const rec=recordsPerso();
    contenu=carte(L("Records personnels","Personal records"),rec.length,rec.length?rec[0].join(" · "):vide,L("Chaque ligne conserve ta meilleure performance enregistrée.","Each row keeps your best recorded performance."),L("Refais le même test dans les mêmes conditions.","Repeat the same test under the same conditions."))+graphiquesStats(3)+sectionCharges()+`<button class="primary" id="stTests">${L("Tests de forme","Fitness tests")}</button><button class="primary" id="stCorps">${L("Suivi du corps","Body tracking")}</button>`;
  }
  if(i===4) {
    const m=maitrises()[0];
    contenu=carte(L("Maîtrise par sport","Sport mastery"),m?m.xp+" XP":"—",m?L("XP cumulés, maximum 150 par sport et par jour.","Total XP, up to 150 per sport per day.")+" "+m.n+L(" séances → "," workouts → ")+m.xp+" XP":vide,L("Le sport en tête a le plus de points.","The top sport has the most points."),L("Explore la fiche du sport.","Explore the sport details."))+vueMaitrise()+blocsForme(4);
  }
  if(i===5) contenu=carte(L("Niveau","Level"),n.n+" · "+n.xp+" XP","75 × "+n.n+" × "+(n.n-1)+" = "+seuilXp(n.n)+" XP",L("Seuil du niveau actuel. Le niveau ne baisse pas si tu dépenses des ◆.","Current level threshold. Spending ◆ never reduces your level."),L("Ouvre l’aventure pour voir les défis.","Explore Adventure for challenges."))
    +carte(L("Rang de saison","Season rank"),nomRang(c.idx,c.pr),c.base+" + "+c.gain+" = "+c.pr,L("Points de départ et gains de saison.","Starting points plus seasonal gains."),repos)
    +carte(L("◆ gagnés","◆ earned"),n.xp+piecesIle(),n.xp+" XP + "+piecesIle()+" ◆",L("Avant achats. Solde actuel","Before purchases. Current balance")+" "+solde(),L("Consulte la boutique dans Moi.","Visit the shop in Me."))+`<button class="primary" data-arene="accueil">${L("Aventure","Adventure")}</button><button class="toggle contour" id="stBadges">${L("Badges","Badges")} · ${Object.keys(lireJSON("trophees",{})).length}</button>`;
  outil(L("Mes statistiques","My statistics"),titres[i],`<nav style="display:flex;gap:6px;overflow:auto;padding:6px">${titres.map((t,k)=>`<button class="toggle ${k===i?"":"contour"}" style="flex:none;min-height:44px" data-rub="${k}" aria-pressed="${i===k}">${t}</button>`).join("")}</nav>${contenu}`,retourStats);
  const z=$("oCorps");
  z.querySelectorAll("[data-rub]").forEach(el=>el.onclick=()=>ouvrirMesStats(+el.dataset.rub,retourStats));
  z.querySelector('[aria-pressed=true]')?.scrollIntoView({block:"nearest",inline:"center"});
  // Chaque graphique conserve ses unités et sa période dans la fiche de lecture.
  const expGraph=(el,definition,exemple,lire,agir)=>{
    if(!el)return;
    const k=infos.push([definition,exemple,lire,agir])-1;
    const b=document.createElement("button");
    b.dataset.exp=k; b.className="toggle contour"; b.textContent="ⓘ";
    b.style.cssText="min-width:44px;min-height:44px";
    b.setAttribute("aria-label",el.textContent+" · "+L("Explication","Explanation"));
    el.appendChild(b);
  };
  const aideChart=(sel,d,x,l=contexte,act=repos)=>expGraph(z.querySelector(sel),d,x,l,act);
  const somme=(v,unite)=>v.join(" + ")+" = "+v.reduce((t,y)=>t+y,0)+" "+unite;
  const jours=(fin,n)=>Array.from({length:n},(_,k)=>decaler(fin,k+1-n));
  const arrondi=x=>Math.round(x*10)/10;
  const minutesJour=d=>minutes(h.filter(x=>x.j===d));
  const nouveau=L("Ajoute une séance pour commencer.","Log a workout to get started.");
  if(i===0) {
    const sem=jours(decaler(lundiDe(),6),7).map(minutesJour);
    const calendrier=jours(decaler(lundiDe(),6),126).filter(d=>minutesJour(d));
    const reg=z.querySelector(".stat-forme .fm-duo");
    const nb=reg?.querySelector("small")?.textContent.split(" ").slice(0,3).join(" ");
    const intro=L("Minutes des séances terminées par jour.","Minutes of completed workouts per day.");
    aideChart(".carte:has(.barres) h2",intro,somme(sem,"min"));
    aideChart(".carte:has(.chaleur) h2",intro,calendrier.slice(-3).map(d=>d+" · "+minutesJour(d)+" min").join(", ")||vide,L("Plus la case est foncée, plus tu as bougé.","Darker cells mean more minutes."));
    z.querySelector(".chaleur")?.setAttribute("aria-label",calendrier.map(d=>d+" "+minutesJour(d)+" min").join(", ")||vide);
    z.querySelector(".barres")?.setAttribute("aria-label",sem.join(", ")+" min");
    aideChart(".stat-forme:has(.fm-duo) h2",L("Part des séances prévues et confirmées comme faites.","Share of planned sessions confirmed as completed."),nb?nb+" × 100 ≈ "+reg.querySelector("b").textContent:nouveau,L("Les séances sans réponse ne comptent pas.","Unanswered sessions are excluded."),L("Valide tes séances le lendemain.","Confirm your workouts the following day."));
    aideChart(".stat-forme:has(.barres) h2",L("Nombre de séances par jour de la semaine.","Workouts by weekday."),L("Séances en 56 jours","Workouts in 56 days")+" · "+h.filter(x=>x.j>=decaler(j,-55)).length);
  }
  if(i===1) {
    const p=h.filter(x=>f[x.j]&&effortX(x)!=null),court=p.filter(x=>f[x.j].h<7);
    const matins=J.map(d=>d+" · "+f[d].h+" h · "+batterie(d,f,h).v+"/100");
    z.querySelector(".fm-courbe")?.setAttribute("aria-label",matins.join(", "));
    aideChart(".carte:has(.fm-courbe) h2",L("Sommeil déclaré et batterie au réveil.","Reported sleep and morning battery."),matins.slice(-2).join(" · "),L("Les mesures manquantes sont exclues.","Missing values are excluded."),L("Note ton sommeil au réveil.","Log your sleep on waking."));
    const titresForme=[...z.querySelectorAll(".stat-forme h2")].filter(x=>!x.querySelector("button"));
    expGraph(titresForme.at(-1),L("Effort moyen après moins de 7 h ou au moins 7 h de sommeil.","Average effort after less than or at least 7 hours of sleep."),L("Séances associées à une nuit courte / plus longue","Workouts paired with a shorter / longer night")+" · "+court.length+" / "+(p.length-court.length),L("Au moins trois séances par groupe. Ce lien ne prouve pas une cause.","At least three per group. An association does not establish cause."),repos);
    const ef=h.filter(x=>x.ef!==undefined).slice(-12).map(x=>x.ef);
    aideChart(".carte:has(svg.courbe:not(.fm-courbe)) h2",L("Effort enregistré sur les douze dernières séances notées.","Effort for up to twelve rated workouts."),ef.length?"("+ef.join(" + ")+") ÷ "+ef.length+" ≈ "+arrondi(moyenne(ef)):vide);
  }
  if(i===2) {
    const details=jours(j,7).map(d=>chargeEntre(h,d,d)),semaines=[3,2,1,0].map(t=>chargeEntre(h,decaler(j,-7*t-6),decaler(j,-7*t)));
    const charge=L("Charge des séances dans l’appli, en club et hors appli.","Combined load from app, club and outside workouts.");
    z.querySelectorAll(".sv-col").forEach((g,k)=>expGraph(g.previousElementSibling,charge,somme(k?semaines:details,""),contexte,repos));
    const mois=h.filter(x=>x.j>=decaler(j,-27));
    aideChart(".carte:has(.fm-barres) h2",L("Minutes par activité, club et appli compris.","Minutes by activity including clubs and app workouts."),L("Dans l’appli","In the app")+" · "+mois.length+" → "+minutes(mois)+" min");
    const valeurs=Array.from({length:8},(_,k)=>statsSemaine(decaler(lundiDe(),(k-7)*7),h).charge);
    aideChart(".carte:has(.b8) h2",L("Charge des séances dans l’appli uniquement, du lundi au dimanche.","App-only workout load, Monday to Sunday."),L("XP par séance moins 10, additionnés par semaine","Workout XP minus 10, summed by week")+" · "+valeurs.join(", "));
    z.querySelector(".b8")?.setAttribute("aria-label",valeurs.join(", "));
  }
  if(i===4) {
    const m=h.filter(x=>x.j>=decaler(j,-27)),x=exosMaitrises()[0];
    const g=z.querySelectorAll(".stat-forme:has(.fm-barres) h2");
    if(g.length===2) expGraph(g[0],L("Groupes musculaires associés aux exercices enregistrés.","Muscle groups associated with logged exercises."),L("Somme des contributions sur 28 jours, exercices enregistrés","Sum of contributions over 28 days, exercises logged")+" · "+m.flatMap(q=>q.e||[]).length,L("Une occurrence peut solliciter plusieurs groupes.","One occurrence may involve multiple groups."),L("Alterne les zones travaillées.","Alternate muscle groups."));
    expGraph([...g].at(-1),L("Minutes de séances dans l’appli par activité.","App workout minutes per activity."),m.length+" → "+minutes(m)+" min",contexte,repos);
    if(x) aideChart(".ar-sec:last-of-type",L("Exercices les plus fréquents de l’historique.","Most frequent exercises in your history."),EXERCICES[x[0]].nom+" × "+x[1]);
  }
  z.querySelectorAll("[data-exp]").forEach(el=>el.onclick=()=>{
    const v=infos[el.dataset.exp];
    ouvrirFeuilleInfo(echap(v[0]),[L("C’est quoi ?","What is it?"),L("Comment c’est calculé ?","How is it calculated?"),L("Comment la lire ?","How to read it?"),L("Que faire ?","What can I do?")].map((t,k)=>`<h3>${t}</h3><p>${echap(String(v[k]))}</p>`).join(""));
  });
  z.querySelectorAll("[data-v]").forEach(el=>el.textContent=el.dataset.v);
  z.querySelectorAll("[data-ch]").forEach(el=>el.onclick=()=>courbeCharge(el.dataset.ch));
  if(i===1) brancherForme();
  if(i===2) brancherSuiviStats();
  if(i===3) { $("stTests").onclick=()=>ouvrirTests(); $("stCorps").onclick=ouvrirCorps; }
  if(i===4) brancherAventure();
  if(i===5) $("stBadges").onclick=ouvrirProgres;
}
