/* ============ ACCOMPAGNEMENT VOCAL ============
   La voix ne se contente plus d'annoncer : elle compte le tempo des premières répétitions, dit quel muscle doit travailler, comment respirer,
   jusqu'où aller dans la série, puis guide le repos (séries restantes, récupération, mise en place). Tout est calculé d'avance, par secondes
   restantes : le même texte est dit en direct et enregistré dans la piste « écran éteint ». Réglages → « Accompagnement pas à pas ».
   Les phrases sont courtes et découpées aux points : chaque morceau a son fichier dans la voix 2 WORK (outils/voix). */
let guidageActif = true; try { guidageActif = localStorage.getItem("guidage") !== "0"; } catch (e) {}
const GV_MU = { pecs: ["tes pectoraux", "your chest"], dos: ["ton dos", "your back"], epaules: ["tes épaules", "your shoulders"], biceps: ["tes biceps", "your biceps"], triceps: ["tes triceps", "your triceps"], abdos: ["tes abdos", "your abs"], obliques: ["tes obliques", "your obliques"],
  fessiers: ["tes fessiers", "your glutes"], quads: ["l’avant de tes cuisses", "your quads"], ischios: ["l’arrière de tes cuisses", "your hamstrings"], adducteurs: ["l’intérieur de tes cuisses", "your inner thighs"], mollets: ["tes mollets", "your calves"], avantbras: ["tes avant-bras", "your forearms"] };
const GV_SENS = { D: [["Descends", "Remonte"], ["Down", "Up"]], P: [["Pousse", "Reviens"], ["Push", "Back"]], M: [["Monte", "Redescends"], ["Lift", "Lower"]], T: [["Tire", "Reviens"], ["Pull", "Back"]], G: [["Serre", "Reviens"], ["Squeeze", "Back"]], O: [["Ouvre", "Reviens"], ["Open", "Back"]] };
const GV_AIR = { D: ["Inspire en descendant, souffle en remontant.", "Breathe in on the way down, out on the way up."], P: ["Souffle en poussant, inspire en revenant.", "Breathe out as you push, in on the way back."], M: ["Souffle en montant, inspire en redescendant.", "Breathe out as you lift, in as you lower."],
  T: ["Souffle en tirant, inspire en revenant.", "Breathe out as you pull, in on the way back."], G: ["Souffle en serrant, inspire en revenant.", "Breathe out as you squeeze, in on the way back."], O: ["Souffle en ouvrant, inspire en revenant.", "Breathe out as you open, in on the way back."] };
const GV = {
  mu: [m => [`Sens ${m[0]} travailler.`, `Feel ${m[1]} working.`], m => [`Concentre-toi sur ${m[0]}.`, `Focus on ${m[1]}.`]], tenir: m => [`Contracte ${m[0]} au maximum.`, `Squeeze ${m[1]} as hard as you can.`], etire: m => [`L’étirement se sent dans ${m[0]}.`, `Feel the stretch in ${m[1]}.`],
  rir: [["Va presque au bout, sans tricher sur le geste.", "Go almost to the limit, without cheating on form."], ["Arrête-toi quand il t’en reste une.", "Stop when you have one rep left."], ["Arrête-toi quand il t’en reste deux.", "Stop when you have two reps left."], ["Garde trois répétitions en réserve.", "Keep three reps in reserve."]],
  fac: { n: ["Rythme régulier, sans élan.", "Steady pace, no momentum."], l: ["Freine bien le retour, c’est lui qui construit le muscle.", "Control the way back, that is what builds the muscle."], p: ["Marque l’arrêt, trois secondes sans relâcher.", "Hold the pause, three seconds without letting go."],
    d: ["Une répétition et demie. Remonte à moitié, redescends, puis remonte en entier.", "One and a half reps. Come halfway up, go back down, then all the way up."], e: ["Une répétition et demie. Redescends à moitié, remonte, puis redescends en entier.", "One and a half reps. Come halfway down, go back up, then all the way down."], s: ["Garde le sac bien serré contre ton dos.", "Keep the bag tight against your back."] },
  vif: [["Explose à chaque répétition, puis réceptionne en douceur.", "Explode on every rep, then land softly."], ["Arrête-toi dès que tu ralentis.", "Stop as soon as you slow down."]],
  tenue: [["Respire, ne bloque pas ton souffle.", "Breathe, don’t hold your breath."], ["Reste immobile et gainé.", "Stay still and braced."], ["La moitié est faite, ne relâche rien.", "Half done, don’t let go."]],
  fin: [["Finisseur. Autant de répétitions propres que possible.", "Finisher. As many clean reps as you can."], ["Pose-toi dix secondes, souffle.", "Rest ten seconds, breathe."], ["On repart, jusqu’au bout.", "Go again, all the way."]],
  doux: [["Sans forcer, l’amplitude vient petit à petit.", "No forcing, the range comes little by little."], ["Respire normalement, relâche les épaules.", "Breathe normally, relax your shoulders."]],
  fort: [["Souffle à chaque effort.", "Breathe out on every effort."], ["Garde le même rythme jusqu’à la fin.", "Keep the same pace to the end."], ["Un geste propre vaut mieux qu’un geste de plus.", "One clean rep beats one more rep."]],
  calme: [["Inspire par le nez, sans bouger.", "Breathe in through your nose, without moving."], ["Souffle lentement, et laisse le muscle s’allonger.", "Breathe out slowly, and let the muscle lengthen."], ["Relâche la mâchoire et les épaules.", "Relax your jaw and shoulders."]],
  bloc: { appr: ["Le même geste, en plus facile.", "The same movement, easier."], doux: ["On prépare le corps.", "Let’s get your body ready."], calme: ["On redescend en douceur.", "Let’s bring it down gently."] },
  recup: { haut: [["Relâche les bras et respire lentement.", "Relax your arms and breathe slowly."], ["Secoue les bras, épaules basses.", "Shake your arms, shoulders low."], ["Souffle longuement par la bouche.", "Breathe out long through your mouth."]], bas: [["Marche un peu et respire lentement.", "Walk a little and breathe slowly."], ["Secoue les jambes, reste debout.", "Shake your legs, stay standing."], ["Souffle longuement par la bouche.", "Breathe out long through your mouth."]] },
  avis: ["Trop facile ou trop dur ? Dis-le à l’écran, la suite s’adapte.", "Too easy or too hard? Tap the screen, the next set adapts."], boire: ["Bois une gorgée d’eau.", "Take a sip of water."], moitie: ["Tu es à la moitié de la séance.", "You’re halfway through the workout."],
  une: ["Plus qu’une série.", "One set to go."], unTour: ["Plus qu’un tour.", "One round to go."],
  place: ["Mets-toi en place.", "Get into position."], pret: ["Prépare-toi.", "Get ready."], derniere: ["Dernière série.", "Last set."], dernTour: ["Dernier tour.", "Last round."], fond: ["Donne ce qu’il te reste.", "Give what you have left."], repart: ["Même rythme.", "Same pace."]
};
const GV_RESTE = { serie: n => [`Encore ${n} séries.`, `${n} sets to go.`], tour: n => [`Encore ${n} tours.`, `${n} rounds to go.`] };
Object.assign(COACH.fr, { mu: ["Dix secondes. Les dernières répétitions comptent le plus.", "Encore dix secondes, reste propre.", "Dix secondes, ne lâche pas maintenant."] });
Object.assign(COACH.en, { mu: ["Ten seconds. The last reps count the most.", "Ten more seconds, stay clean.", "Ten seconds, don’t let go now."] });
const gv = t => t[langueVoix === "fr" ? 0 : 1], gvN = (l, n) => gv(l[((n % l.length) + l.length) % l.length]);
const gvNum = e => (e.serie || e.t || 1) - 1, gvGraine = e => [...(e.id || "")].reduce((s, c) => s + c.charCodeAt(0), 0) + gvNum(e);   // choix fixe pour une série donnée : identique en direct et écran éteint
const gvMuscle = e => GV_MU[e.g && e.g.m || muDe(e.id)];
const finDe = e => { const t = tonPhase(e); return t !== "fort" ? t + "Fin" : guidageActif && e.g && !posture(e.id) ? "mu" : "fin"; };
// tempo d'une répétition, un mot par seconde : « Descends, 2, 3, tiens, remonte »
function gvTempo(e) {
  const S = MU_SENS[e.id], g = e.g || {}, W = S && GV_SENS[S][langueVoix === "fr" ? 0 : 1], tiens = langueVoix === "fr" ? "Tiens" : "Hold"; if (!W || g.f === "t" || g.f === "f") return [];
  const T = g.tp ? g.tp.split("-").map(x => x === "X" ? 1 : +x) : { n: [2, 0, 1], l: [3, 1, 1], s: [3, 1, 1], p: [2, 3, 1], d: [2, 0, 1] }[g.f] || [2, 0, 1], suite = (m, n) => n > 0 ? [m, ...Array.from({ length: n - 1 }, (_, i) => String(i + 2))] : [];
  if (g.f === "d") return langueVoix === "fr" ? S === "D" ? ["Descends", "2", "À moitié", "Redescends", "Remonte"] : [W[0], "À moitié", "Remonte", W[1], "2"] : S === "D" ? ["Down", "2", "Halfway", "Down", "Up"] : [W[0], "Halfway", "Up", W[1], "2"];
  return S === "D" ? [...suite(W[0], T[0]), ...suite(tiens, T[1]), ...suite(W[1], T[2])] : [...suite(W[0], T[2]), ...suite(tiens, T[1]), ...suite(W[1], T[0])];
}
/* Pendant l'effort : { secondes restantes: texte }. dejaDit : le placement a suivi l'annonce du repos ; apres : secondes déjà prises par une explication. */
function guideEffort(e, dejaDit, apres = 0) {
  const plan = {}, d = e.duree, c = consignes(e.id), g = e.g, n = gvNum(e), gr = gvGraine(e), ton = tonPhase(e), ch = instantsCh(e), w = ch.length ? d - ch[0] : d, dire1 = (t, x) => { const r = Math.round(d - t); if (r > 0 && x && !(r in plan)) plan[r] = x; };
  if (d < 12) return plan;
  // cale des phrases tous les 7 s au moins entre deux instants, dans l'ordre d'importance donné
  const caler = (de, a, l) => { l = l.filter(Boolean); const k = Math.min(l.length, Math.floor((a - de) / 7) + 1), pas = k > 1 ? Math.min(11, (a - de) / (k - 1)) : 0; if (a >= de) l.slice(0, k).forEach((x, i) => dire1(de + i * pas, x)); };
  const debut = Math.max(3, apres, Math.ceil(1.2 + annonce(e, liste[liste.indexOf(e) - 1]).length / 14));   // l'annonce du nom d'abord
  if (g && g.f === "f") { dire1(debut, gv(GV.fin[0])); if (d <= 50) { dire1(d * .5, gv(GV.fin[1])); dire1(d * .5 + 10 > d - 11 ? d - 11 : d * .5 + 10, gv(GV.fin[2])); } return plan; }
  if (g && ton === "fort") {
    const m = gvMuscle(e), tenue = g.f === "t" || posture(e.id), T = gvTempo(e), t0 = debut, reps = !T.length ? 0 : n || apres ? 1 : 2;
    for (let i = 0; i < reps; i++) T.forEach((x, k) => t0 + i * T.length + k < w - 14 && dire1(t0 + i * T.length + k, x));
    const de = t0 + reps * T.length + 1, S = MU_SENS[e.id], fac = g.f === "d" && S !== "D" ? GV.fac.e : GV.fac[g.f] || null, air = S && gv(GV_AIR[S]), effort = g.rir != null && !tenue && gv(GV.rir[Math.min(3, g.rir)]), sens = m && gv(GV.mu[n % 2](m));
    if (INTENSE_AJ.test(e.id)) return caler(de, w - 15, [gv(GV.vif[0]), c[n % 2 ? 2 : 1], gv(GV.vif[1])]), plan;   // sauts : la vitesse, jamais l'épuisement
    caler(de, w - 15, tenue ? [m && gv(GV.tenir(m)), gv(GV.tenue[n % 2]), c[2], gv(GV.tenue[2])] : n === 0 ? [g.f !== "n" && fac && gv(fac), sens, effort, !apres && c[2], air] : [[effort, c[2], air], [sens, effort, gv(GV.fac.n)], [air, effort, sens]][(n - 1) % 3]);
    if (w < d) caler(w + 5, d - 15, [sens || air, effort || air]);
    return plan;
  }
  // autres blocs : placement, geste et vigilance comme avant, puis la respiration ou l'amplitude dans les silences de plus de 13 s
  Object.assign(plan, apres ? {} : consignesDe(e, dejaDit)); const long = d > 90 || /^(c|rn|na|cy|es)_/.test(e.id), l = long ? [] : ton === "calme" && !e.etir ? [GV.calme[2], GV.doux[1]] : GV[ton], m = !long && e.etir && ton === "calme" && gvMuscle(e), pool = [m && gv(GV.etire(m)), ...l.map((_, i) => gvN(l, gr + i))].filter(Boolean), pris = [d - Math.max(3, apres), ...Object.keys(plan).map(Number), ...ch, 11].sort((a, b) => b - a); let k = 0;
  for (let i = 0; i < pris.length - 1; i++) { const r = Math.round((pris[i] + pris[i + 1]) / 2); if (pris[i] - pris[i + 1] >= 15 && k < pool.length && !ch.some(x => Math.abs(x - r) < 5)) plan[r] = pool[k++]; }
  return plan;
}
/* Repos : première phrase, puis { secondes restantes: texte } */
const gvBloc = e => GV.bloc[/approche|warm-up sets/i.test(e.bn || "") ? "appr" : tonPhase(e)];
const gvSuite = (e, p) => p && e.id === p.id && !e.autreCote && (e.serie ? e.serie === p.serie + 1 : e.t > 1 && e.t === p.t + 1);   // même exercice, série suivante
const gvMoitie = i => { const s = liste.map(e => e.duree + (e.r || 0)), tot = s.reduce((a, b) => a + b, 0); let t = 0, k = 0; for (; k < s.length && t + s[k] < tot / 2; k++) t += s[k]; return k === i; };
function gvRepos(e, p, d) {   // phrase dite au début du repos (e : exercice suivant, p : celui qui vient de finir)
  const n = e.serie ? e.series - e.serie + 1 : 0, tour = p && p.ft && e.tt ? e.tt - e.t + 1 : 0, repos = PH("repos").split(". ")[0] + ". ";
  const duo = e.g && e.g.bv && e.tt && MU_ID[e.g.m], compte = duo ? "" : tour > 1 ? gv(GV_RESTE.tour(tour)) + " " : n > 1 && e.serie > 1 ? gv(GV_RESTE.serie(n)) + " " : tour === 1 ? gv(GV.unTour) + " " : n === 1 && e.serie > 1 ? gv(GV.une) + " " : "";
  if (gvSuite(e, p)) return repos + compte.trim();
  const c0 = consigneRepos(e, d); return repos + compte + PH("repos").split(". ")[1] + annonce(e, p, true) + (c0 ? ". " + c0 : "");
}
function guideRepos(e, p, d, i = index) {
  const plan = {}, memes = gvSuite(e, p), c = consignes(e.id), gr = gvGraine(p || e), Z = p && p.g && MU_ID[p.g.m] && MU_ID[p.g.m][3] === "bas" ? "bas" : "haut", fond = e.g && e.g.rir <= 1 && !barreLourde(e.id) && !INTENSE_AJ.test(e.id) ? " " + gv(GV.fond) : "", serie = e.serie || e.g && e.g.bv, der = e.serie ? e.serie === e.series && e.series > 1 : e.tt > 1 && e.t === e.tt && p && p.ft; if (d < 20 || tonPhase(e) === "calme") return plan;
  const dire1 = (r, x) => { if (x && r > 4 && r < d - 3) plan[Math.round(r)] = x; }, k1 = p && p.g && !liste.slice(0, i).some(x => x.g);
  dire1(d >= 45 ? 12 : 8, der ? gv(serie ? GV.derniere : GV.dernTour) + fond : (memes ? gv(GV.pret) + (e.serie ? " " + (langueVoix === "fr" ? "Série " : "Set ") + e.serie + "." : "") : gv(GV.place)));
  if (d < 40) return plan;
  const t = memes ? 7 : 12;   // laisse finir la première phrase
  dire1(d - t, k1 ? gv(GV.avis) : gvMoitie(i) ? gv(GV.moitie) : gvN(GV.recup[Z], gr));
  const f = !memes && gvNum(e) === 0 && e.g && ["l", "p", "d", "s"].includes(e.g.f) && gv(e.g.f === "d" && MU_SENS[e.id] !== "D" ? GV.fac.e : GV.fac[e.g.f]);   // nouvelle façon de faire : expliquée avant de commencer
  if (d >= 55) dire1(d - t - 13, f || conseilsActifs && c[memes ? 2 : 1]);
  if (d >= 85) dire1(d - t - 30, f ? conseilsActifs && c[1] : (gr % 3) ? gvN(GV.recup[Z], gr + 1) : gv(GV.boire));
  return plan;
}
let planReposV = {};
function direRepos(r) { const t = planReposV[r]; if (!t) return; $("conseil").textContent = t; parler(t, 0, 1); delete planReposV[r]; }   // dite une fois, même après « +15 s »
// toutes les phrases ci-dessus, pour les enregistrer avec la voix 2 WORK (outils/voix/recolte.js) : paires [FR, EN]
function phrasesGuidage() {
  const out = [], f = o => { if (!o) return; if (typeof o === "function") return Object.values(GV_MU).forEach(m => f(o(m))); if (Array.isArray(o) && typeof o[0] === "string") return out.push(o); Object.values(o).forEach(f); };
  f(GV); f(GV_AIR); Object.values(GV_SENS).forEach(([a, b]) => a.forEach((x, i) => out.push([x, b[i]]))); out.push(["Tiens", "Hold"], ["À moitié", "Halfway"], ["Finisseur", "Finisher"]); for (let n = 2; n <= 10; n++) out.push(GV_RESTE.serie(n), GV_RESTE.tour(n)); MU.forEach(m => out.push([m[1], m[2]])); return out;
}
$("guidageBtn").onclick = () => { guidageActif = !guidageActif; stocker("guidage", guidageActif ? "1" : "0"); majGuidage(); };
const majGuidage = () => { $("guidageBtn").textContent = T(guidageActif ? "Activé" : "Coupé"); $("guidageBtn").setAttribute("aria-pressed", guidageActif); }; majGuidage();
