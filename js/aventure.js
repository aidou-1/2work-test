/* ============ AVENTURE : Village d'hiver (événement des fêtes), maîtrise par sport, carte de joueur ============
   Même principe que js/rangs.js : tout se déduit de l'historique ; seule « feteVu » ({ année: [cases ouvertes] }) retient ce qui a été déballé. */

/* --- Village d'hiver : du 20 décembre au 3 janvier, chaque jour actif ouvre une case du calendrier (12 cases) ;
   n'importe quelle séance compte, même 5 minutes de retour au calme : on récompense la présence, pas la quantité --- */
const NB_CASES = 12, FETE0 = 2026;
function infoFete(j = jourCle()) {
  const a = +j.slice(0, 4), md = j.slice(5), an = md <= "01-03" ? a - 1 : a, deb = an + "-12-20", fin = an + 1 + "-01-03";
  return { an, deb, fin, ouvert: j >= deb && j <= fin, dans: numJ(deb) - numJ(j), reste: Math.max(0, numJ(fin) - numJ(j) + 1) };
}
const joursFete = (an, h = histLu()) => { const F = infoFete(an + "-12-25"); return Math.min(NB_CASES, new Set(h.filter(x => x.j >= F.deb && x.j <= F.fin && x.j <= jourCle()).map(x => x.j)).size); };
// contenu des 12 cases : 7 articles, 2 lots de ◆, 3 coffres (le dernier épique au moins)
const CASES = ["bonnet", 30, "pull", "c1", "aura", 40, "mur", "c1", "chaus", "sol", "c2", "sapin"];
const caseFete = (an, i) => { const v = CASES[i - 1]; return typeof v === "number" ? { t: "pieces", n: v } : /^c\d$/.test(v) ? coffreR(rareteDe(an * 13 + i, +v[1])) : { t: "art", id: "N" + an + "_" + v }; };
const piecesFete = (h = histLu()) => { let t = 0; for (let an = FETE0; an <= infoFete().an; an++) for (let i = 1; i <= joursFete(an, h); i++) t += caseFete(an, i).n || 0; return t; };
function articlesFete(an) {
  const n = an > FETE0 ? " " + an : "", p = "N" + an + "_", A = [[p + "bonnet", "acc", "Bonnet des fêtes" + n, "Holiday hat" + n, "x", "bonnet", "#DC2626"], [p + "pull", "tee", "Pull des fêtes" + n, "Holiday sweater" + n, "x", "#B91C1C", 2, 2],
    [p + "aura", "aura", "Aura de neige" + n, "Snow aura" + n, "x", "#E0F2FE"], [p + "mur", "mur", "Mur à guirlandes" + n, "Fairy-light wall" + n, "x", "neon", "#14532D", "#FACC15"],
    [p + "chaus", "chaus", "Baskets des fêtes" + n, "Holiday trainers" + n, "x", "#7F1D1D", "#F8FAFC"], [p + "sol", "sol", "Sol enneigé" + n, "Snowy floor" + n, "x", "dalles", "#E2E8F0", "#94A3B8"],
    [p + "sapin", "obj", "Sapin des fêtes" + n, "Holiday tree" + n, "x", 1], [p + "titre", "titre", "Esprit des fêtes" + n, "Holiday spirit" + n, "x", "#DC2626"]];
  A.forEach(x => { const i = x[0].endsWith("titre") ? NB_CASES : CASES.indexOf(x[0].slice(p.length)) + 1; x.fete = an; EXPLOITS[x[0]] = [`Village d’hiver ${an} · case ${i}`, `Winter village ${an} · box ${i}`, h => joursFete(an, h) >= i]; });
  // sapin : guirlande, boules, étoile et cadeaux, au premier plan à droite
  OBJETS[p + "sapin"] = `<g><ellipse cx="314" cy="292" rx="34" ry="5" fill="#000" opacity=".3"/><rect x="309" y="270" width="10" height="20" fill="#7C4A1E"/><path d="M314 190l-22 32h10l-17 26h12l-18 26h70l-18-26h12l-17-26h10z" fill="#166534" stroke="#14532D" stroke-width="2" stroke-linejoin="round"/>
    <path d="M298 228q16 8 32-2M292 254q22 10 44-2M286 280q28 8 56-2" stroke="#FACC15" stroke-width="2" fill="none"/>${[[302, 236, "#DC2626"], [322, 244, "#38BDF8"], [296, 262, "#FACC15"], [330, 268, "#DC2626"], [314, 214, "#A855F7"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`).join("")}
    <path d="M314 180l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#FACC15" style="filter:drop-shadow(0 0 4px #FACC15)"/><rect x="280" y="276" width="18" height="16" fill="#DC2626"/><path d="M289 276v16M280 284h18" stroke="#FACC15" stroke-width="2.5"/><rect x="330" y="280" width="16" height="12" fill="#2563EB"/><path d="M338 280v12" stroke="#F8FAFC" stroke-width="2.5"/></g>`;
  return A;
}
let anCree = FETE0 - 1;
// articles de la fête créés jusqu'à l'édition en cours (ou celle qui approche) ; on ne les montre que pendant la fête, 14 jours avant, ou une fois gagnés
function assurerFete() { const an = infoFete().an; while (anCree < an) ARTICLES.push(...articlesFete(++anCree)); }
assurerFete();
const feteVisible = () => { const F = infoFete(); return F.ouvert || (F.dans > 0 && F.dans <= 14); };
const lireCases = an => lireJSON("feteVu", {})[an] || [];

// décor du village : ciel de nuit, aurore, montagnes, maisons aux fenêtres allumées, grand sapin et neige
function villageSvg() {
  const im = imJeu("village", "village");
  if (im) return `<svg class="ar-village" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="${im}" width="360" height="220" preserveAspectRatio="xMidYMid slice"/></svg>`;
  return `<svg class="ar-village" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="vCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050A1F"/><stop offset="1" stop-color="#1E3A5F"/></linearGradient></defs>
    <rect width="360" height="220" fill="url(#vCiel)"/>${Array.from({ length: 30 }, (_, k) => `<circle cx="${(k * 89) % 360}" cy="${(k * 37) % 110}" r="${k % 6 ? .8 : 1.5}" fill="#fff" opacity=".7"/>`).join("")}
    <g class="ar-aurore"><path d="M-10 70Q100 20 200 60T370 40" stroke="#4ADE80" stroke-width="22" fill="none" opacity=".25"/><path d="M-10 95Q110 50 210 85T370 70" stroke="#38BDF8" stroke-width="12" fill="none" opacity=".25"/></g>
    <path d="M0 150L60 96l40 34 50-56 60 62 40-30 50 40 60-46V220H0z" fill="#334155"/><path d="M60 96l-14 13 9-2 5 6 6-8zM150 74l-16 18 10-3 6 7 8-10zM310 98l-12 12 8-2 6 6 4-8z" fill="#F8FAFC"/>
    <path d="M0 178q90-20 180-6t180-4V220H0z" fill="#E2E8F0"/>
    ${[[34, 160, 1], [92, 166, .85], [250, 164, .9], [312, 158, 1.05]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0V-24L0-42 22-24V0z" fill="#7C2D12"/><path d="M-26-22L0-46 26-22" stroke="#F8FAFC" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="-14" y="-20" width="10" height="10" fill="#FCD34D" class="ar-fenetre"/><rect x="4" y="-20" width="10" height="10" fill="#FCD34D" class="ar-fenetre"/><rect x="-5" y="-10" width="10" height="10" fill="#451A03"/></g>`).join("")}
    <g transform="translate(180 176)"><path d="M0-96l-26 34h11l-20 30h13l-24 32h92l-24-32h13l-20-30h11z" fill="#166534" stroke="#14532D" stroke-width="2"/><rect x="-6" y="0" width="12" height="10" fill="#7C4A1E"/>
      ${[[-12, -54, "#DC2626"], [10, -46, "#38BDF8"], [-18, -22, "#FACC15"], [16, -14, "#A855F7"], [0, -70, "#F43F5E"], [-30, 0, "#FACC15"], [28, -2, "#DC2626"]].map(([x, y, c], k) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" class="ar-boule" style="--k:${k}"/>`).join("")}<path d="M0-106l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="#FACC15" class="ar-etoile"/></g></svg>`;
}
function carteFete() {
  assurerFete(); const A = aOuvrirFete(); if (!feteVisible() && !A.length) return "";
  const F = infoFete(), an = F.ouvert ? F.an : (A[0] || [F.an])[0], n = joursFete(an), a = A.length, fin = !F.ouvert && a;
  return `<button class="ar-bloc ar-fete-carte" data-arene="fete">${villageSvg()}<span><small>${F.ouvert ? L(`Événement · encore ${F.reste} jour${F.reste > 1 ? "s" : ""}`, `Event · ${F.reste} day${F.reste > 1 ? "s" : ""} left`) : fin ? L("Terminé : ouvre tes dernières cases", "Over: open your last boxes") : L(`Ouvre dans ${F.dans} jour${F.dans > 1 ? "s" : ""}`, `Opens in ${F.dans} day${F.dans > 1 ? "s" : ""}`)}</small><b>${L("Village d’hiver", "Winter village")}</b>
    <em>${F.ouvert || a ? L(`${n}/${NB_CASES} cases${a ? ` · ${a} à ouvrir` : ""}`, `${n}/${NB_CASES} boxes${a ? ` · ${a} to open` : ""}`) : L("Du 20 décembre au 3 janvier : un calendrier de 12 cases à ouvrir.", "From 20 December to 3 January: a 12-box calendar to open.")}</em></span>›</button>`;
}
// cases gagnées et pas encore ouvertes, toutes éditions confondues (la plus ancienne d'abord)
const aOuvrirFete = () => { const F = infoFete(), l = []; for (let an = FETE0; an <= F.an; an++) { const vu = lireCases(an); for (let i = 1; i <= joursFete(an); i++) if (!vu.includes(i)) l.push([an, i]); } return l; };
function vueFete() {
  // après le 3 janvier, on montre encore l'édition passée tant qu'il reste des cases à ouvrir
  const F = infoFete(), an = F.ouvert ? F.an : (aOuvrirFete()[0] || [F.an])[0], fini = an < F.an || (!F.ouvert && F.dans < 0), n = joursFete(an), vu = lireCases(an);
  const caseH = i => { const r = caseFete(an, i), ok = i <= n, ouvert = vu.includes(i);
    return `<button class="ar-case${ok ? " ok" : ""}${ok && !ouvert ? " pret" : ""}${ouvert ? " ouvert" : ""}" data-case="${i}" data-an="${an}" style="--k:${i}" aria-label="${L("Case", "Box")} ${i} · ${ouvert ? nomRecomp(0, r) : ok ? L("à ouvrir", "to open") : L("verrouillée", "locked")}">
      ${ouvert ? visuelRecomp(0, r) : `<b>${i}</b>`}${ok && !ouvert ? `<i class="ar-noeud" aria-hidden="true"></i>` : ""}</button>`; };
  const cf = imJeu("village", "case-fermee"), co = imJeu("village", "case-ouverte");
  return `<div class="ar-bloc ar-fete${cf ? " ar-cases-img" : ""}"${cf ? ` style="--case-f:url(${cf});--case-o:url(${co || cf})"` : ""}>${villageSvg()}<div class="ar-neige" aria-hidden="true">${Array.from({ length: 26 }, (_, k) => `<i style="--x:${(k * 37) % 100}%;--d:${4 + k % 5}s;--k:${k}"></i>`).join("")}</div>
      <div class="ar-fete-txt"><small>${F.ouvert ? L(`Encore ${F.reste} jour${F.reste > 1 ? "s" : ""}`, `${F.reste} day${F.reste > 1 ? "s" : ""} left`) : fini ? L("Terminé : ouvre tes dernières cases", "Over: open your last boxes") : L(`Ouvre le 20 décembre, dans ${F.dans} jour${F.dans > 1 ? "s" : ""}`, `Opens on 20 December, in ${F.dans} day${F.dans > 1 ? "s" : ""}`)}</small><h3>${L("Village d’hiver", "Winter village")} ${an}</h3>
      <p>${L("Du 20 décembre au 3 janvier, chaque jour où tu bouges ouvre une case. Une séance courte suffit, même un retour au calme : profite des fêtes, garde le rythme.", "From 20 December to 3 January, every day you move opens a box. A short session is enough, even a cool-down: enjoy the holidays, keep the rhythm.")}</p></div></div>
    <div class="ar-bloc"><h3>${L("Calendrier", "Calendar")} · ${n}/${NB_CASES}</h3><div class="ar-avent">${Array.from({ length: NB_CASES }, (_, i) => caseH(i + 1)).join("")}</div>
      <p class="ar-aide">${L("À gagner : bonnet, pull, aura de neige, mur à guirlandes, baskets, sol enneigé, sapin pour le home gym, le titre « Esprit des fêtes », des ◆ et 3 coffres.", "To win: hat, sweater, snow aura, fairy-light wall, trainers, snowy floor, a tree for the home gym, the “Holiday spirit” title, ◆ and 3 chests.")}</p></div>
    <button class="toggle contour ar-large" data-arv="ile">${L("Retour à l’île", "Back to the isle")}</button>`;
}
function ouvrirCase(an, i) {
  const r = caseFete(an, i), P = lireJSON("feteVu", {}); P[an] = [...new Set([...(P[an] || []), i])]; stocker("feteVu", JSON.stringify(P));
  if (r.t === "coffre") return ouvrirCoffre({ rar: r.rar, n: r.n, sur: L("Village d’hiver · case ", "Winter village · box ") + i, apres: () => ouvrirArene("fete") });
  const A = r.id && article(r.id), titre = A ? L(A[2], A[3]) : `+${r.n} ◆`;
  fete({ visuel: `<div class="ar-cadeau">${visuelRecomp(0, r)}</div>`, c: "#DC2626", sur: L("Village d’hiver · case ", "Winter village · box ") + i, titre,
    texte: A ? L(`Nouveau dans l’onglet Moi${i === NB_CASES ? ", avec le titre « Esprit des fêtes »" : ""}.`, `New in the Me tab${i === NB_CASES ? ", with the “Holiday spirit” title" : ""}.`) : L("Ajoutés à ton solde de la boutique.", "Added to your shop balance."), son: SON_RG.coffre });
  if (A) { $("rgOk").insertAdjacentHTML("beforebegin", `<button class="toggle contour" id="rgMettre">${L("Équiper maintenant", "Equip now")}</button>`); $("rgMettre").onclick = () => { equiper(r.id); SON_RG.etape(); $("rgOk").click(); }; }
  $("rgOk").addEventListener("click", () => setTimeout(() => ouvrirArene("fete"), 340));
}
const banniereFete = () => { const a = aOuvrirFete().length; return a && infoFete().ouvert ? `<button class="ar-banniere fete" data-arene="fete" style="--c1:#DC2626;--c3:#14532D">${icoRg("coffre")}<span><b>${L(`Village d’hiver : ${a} case${a > 1 ? "s" : ""} à ouvrir`, `Winter village: ${a} box${a > 1 ? "es" : ""} to open`)}</b><small>${L("Un jour actif = une case", "One active day = one box")}</small></span>›</button>` : ""; };

/* --- Maîtrise par sport : un niveau par sport à partir des XP de ses séances, titres de spécialiste et de maître pour l'onglet Moi,
   étoiles sur les exercices les plus faits (10, 30 et 60 fois) --- */
const seuilM = n => 60 * n * (n - 1), nivM = xp => { let n = 1; while (xp >= seuilM(n + 1)) n++; return n; };
const TITRES_M = [[5, "Initié", "Initiate"], [10, "Spécialiste", "Specialist"], [20, "Maître", "Master"], [30, "Grand maître", "Grandmaster"]];
const titreM = n => [...TITRES_M].reverse().find(t => n >= t[0]);
const nomSport = c => (CATS[c] ? CATS[c].titre : c).split(" · ")[0];
let MAC = { cle: "", v: [] };
function maitrises(h = histLu()) {
  const cle = h.length + "|" + h.reduce((t, x) => t + (x.s || 0), 0) + "|" + (h.length ? h[h.length - 1].j : ""); if (MAC.cle === cle) return MAC.v;
  // XP de maîtrise plafonnés à 150 par jour et par sport, comme les PR et les dégâts : enchaîner les séances ne fait pas progresser plus vite
  const M = {}, J = {}; h.forEach(x => { if (x.c && CATS[x.c]) { const m = M[x.c] = M[x.c] || { c: x.c, xp: 0, n: 0, s: 0 }, d = x.c + x.j, v = Math.min(xpSeance(x), Math.max(0, DEGATS_JOUR - (J[d] || 0))); J[d] = (J[d] || 0) + v; m.xp += v; m.n++; m.s += x.s || 0; } });
  return (MAC = { cle, v: Object.values(M).map(m => ({ ...m, niv: nivM(m.xp) })).sort((a, b) => b.xp - a.xp) }).v;
}
const nivSport = (c, h) => (maitrises(h).find(m => m.c === c) || { niv: 0 }).niv;
Object.keys(CATS).forEach(c => [10, 20].forEach(n => { const t = TITRES_M.find(x => x[0] === n), A = ["M_" + c + "_" + n, "titre", t[1] + " · " + nomSport(c), t[2] + " · " + nomSport(c), "x", CATS[c].couleur || "#38BDF8"];
  A.maitrise = c; ARTICLES.push(A); EXPLOITS[A[0]] = [`Maîtrise ${nomSport(c)} niveau ${n}`, `${nomSport(c)} mastery level ${n}`, h => nivSport(c, h) >= n]; }));
function medailleM(c, n, pct) {
  const col = (CATS[c] && CATS[c].couleur) || "#38BDF8", t = TITRES_M.filter(x => n >= x[0]).length, u = "m" + (++BOSS_N);
  // médaille 3D du palier (base, initié, spécialiste, maître, grand maître) : l'appli y écrit le niveau et trace l'anneau de progression du sport
  const im = imJeu("maitrise", ["base", "initie", "specialiste", "maitre", "grand-maitre"][Math.min(4, t)]);
  if (im) return `<svg class="ar-med" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle cx="50" cy="50" r="46" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(pct * 289).toFixed(0)} 289" transform="rotate(-90 50 50)"/>
    <image href="${im}" x="14" y="12" width="72" height="76" preserveAspectRatio="xMidYMid meet"/><circle cx="50" cy="50" r="15" fill="${melange(col, "#000000", .35)}" opacity=".85"/><text x="50" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${n}</text></svg>`;
  return `<svg class="ar-med" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${melange(col, "#FFFFFF", .35)}"/><stop offset="1" stop-color="${melange(col, "#000000", .4)}"/></linearGradient></defs>
    <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/><circle cx="50" cy="50" r="46" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(pct * 289).toFixed(0)} 289" transform="rotate(-90 50 50)" style="filter:drop-shadow(0 0 4px ${col})"/>
    <path d="M50 14l31 18v36L50 86 19 68V32z" fill="url(#${u})" stroke="${melange(col, "#000000", .5)}" stroke-width="2"/><path d="M50 14l31 18L50 44 19 32z" fill="#fff" opacity=".18"/>
    <text x="50" y="60" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" font-family="Barlow Condensed, sans-serif">${n}</text>${Array.from({ length: t }, (_, k) => `<path d="M${50 - (t - 1) * 7 + k * 14} 72l2 4 4.5.5-3.3 3 .9 4.5-4.1-2.3-4.1 2.3.9-4.5-3.3-3 4.5-.5z" fill="#FDE047"/>`).join("")}</svg>`;
}
const etoilesExo = n => n >= 60 ? 3 : n >= 30 ? 2 : n >= 10 ? 1 : 0;
function exosMaitrises(h = histLu()) { const C = {}; h.forEach(x => (x.e || []).forEach(id => { if (EXERCICES[id]) C[id] = (C[id] || 0) + 1; })); return Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 12); }
function vueMaitrise() {
  const L1 = maitrises(), X = exosMaitrises();
  if (!L1.length) return `<div class="ar-bloc"><h3>${L("Maîtrise par sport", "Mastery by sport")}</h3><p class="ar-aide">${L("Fais une séance d’un sport (boxe, foot, course…) pour lancer sa maîtrise.", "Do a workout of a sport (boxing, football, running…) to start its mastery.")}</p></div>`;
  const m0 = L1[0], t0 = TITRES_M.find(t => m0.niv < t[0]);
  return `<div class="ar-bloc ar-m-tete">${medailleM(m0.c, m0.niv, (m0.xp - seuilM(m0.niv)) / (seuilM(m0.niv + 1) - seuilM(m0.niv)))}<div><small>${L("Ton sport n° 1", "Your #1 sport")}</small><b>${nomSport(m0.c)}</b><span>${L("Niveau", "Level")} ${m0.niv}${titreM(m0.niv) ? " · " + L(titreM(m0.niv)[1], titreM(m0.niv)[2]) : ""}</span>
      <em>${t0 ? L(`${t0[1]} au niveau ${t0[0]}`, `${t0[2]} at level ${t0[0]}`) : L("Tous les titres obtenus !", "Every title earned!")}</em></div></div>
    <div class="ar-maitrises">${L1.map(m => { const p = (m.xp - seuilM(m.niv)) / (seuilM(m.niv + 1) - seuilM(m.niv)); return `<button class="ar-m" data-mait="${m.c}" style="--g:${(CATS[m.c] && CATS[m.c].couleur) || "#38BDF8"}">${medailleM(m.c, m.niv, p)}<b>${nomSport(m.c)}</b><small>${m.n} ${L("séances", "workouts")} · ${Math.round(m.s / 60)} min</small></button>`; }).join("")}</div>
    ${X.length ? `<div class="ar-bloc"><h3>${L("Exercices maîtrisés", "Mastered exercises")}</h3><ul class="ar-exos">${X.map(([id, n]) => { const e = etoilesExo(n), cible = [10, 30, 60][e]; return `<li><span>${vignette(id)}</span><div><b>${EXERCICES[id].nom}</b><i style="--p:${cible ? n / cible * 100 : 100}%"></i></div><em aria-label="${e} ${L("étoiles", "stars")}">${"★".repeat(e)}<s>${"★".repeat(3 - e)}</s></em></li>`; }).join("")}</ul>
      <p class="ar-aide">${L("Une étoile à 10 séances avec l’exercice, deux à 30, trois à 60.", "One star at 10 workouts with the exercise, two at 30, three at 60.")}</p></div>` : ""}
    <p class="ar-aide">${L("Chaque séance d’un sport fait monter sa maîtrise avec ses XP (150 au plus par jour). Titres « Spécialiste » au niveau 10 et « Maître » au niveau 20, à porter dans l’onglet Moi.", "Each workout of a sport raises its mastery with its XP (150 at most per day). “Specialist” titles at level 10 and “Master” at level 20, to wear in the Me tab.")}</p>`;
}
function feuilleMaitrise(c) {
  const m = maitrises().find(x => x.c === c); if (!m) return; SON_RG.tap();
  ouvrirFeuilleInfo(nomSport(c), `<div class="ar-fiche-m">${medailleM(c, m.niv, (m.xp - seuilM(m.niv)) / (seuilM(m.niv + 1) - seuilM(m.niv)))}</div><p class="sh-aide">${L(`Niveau ${m.niv} · ${fmt(m.xp)} XP · encore ${fmt(seuilM(m.niv + 1) - m.xp)} XP pour le niveau ${m.niv + 1}.`, `Level ${m.niv} · ${fmt(m.xp)} XP · ${fmt(seuilM(m.niv + 1) - m.xp)} XP to level ${m.niv + 1}.`)}</p>
    <ul class="list">${TITRES_M.map(([n, f, e]) => `<li><span>${m.niv >= n ? "✓" : "🔒"}</span><div><b>${L(f, e)}</b><small>${L("Niveau", "Level")} ${n}${n === 10 || n === 20 ? L(" · titre pour l’onglet Moi", " · title for the Me tab") : ""}</small></div></li>`).join("")}</ul>`);
}

/* --- Badges et fin de séance --- */
TROPHEES.push(["maitre10", "Spécialiste", "Specialist", "Atteins le niveau 10 de maîtrise dans un sport", "Reach mastery level 10 in a sport", 2, "10", S => maitrises(S.h).some(m => m.niv >= 10)],
  ["polyv", "Touche-à-tout", "All-rounder", "Atteins le niveau 3 de maîtrise dans 4 sports", "Reach mastery level 3 in 4 sports", 1, "4", S => maitrises(S.h).filter(m => m.niv >= 3).length >= 4],
  ["fete12", "Esprit des fêtes", "Holiday spirit", "Ouvre les 12 cases du Village d’hiver", "Open all 12 boxes of the Winter village", 2, "12", S => { for (let an = FETE0; an <= infoFete().an; an++) if (joursFete(an, S.h) >= NB_CASES) return true; return false; }]);
Object.assign(AVANCE, { maitre10: S => Math.max(0, ...maitrises(S.h).map(m => m.niv)) / 10, polyv: S => maitrises(S.h).filter(m => m.niv >= 3).length / 4, fete12: S => joursFete(infoFete().an, S.h) / NB_CASES });
function blocAventure(av, h) {
  const x = h[h.length - 1], a = x && x.c && CATS[x.c] ? [nivSport(x.c, av), nivSport(x.c, h)] : [0, 0], F = infoFete(), f = F.ouvert ? [joursFete(F.an, av), joursFete(F.an, h)] : [0, 0];
  return (a[1] > a[0] ? `<button class="nouveau-trophee rg-gain" data-arene="maitrise" style="--c:${CATS[x.c].couleur || "#38BDF8"}">${medailleM(x.c, a[1], 0)}<div><small>${L("Maîtrise en hausse", "Mastery up")}</small><b>${nomSport(x.c)} · ${L("niveau", "level")} ${a[1]}</b></div></button>` : "")
    + (f[1] > f[0] ? `<button class="nouveau-trophee rg-gain" data-arene="fete" style="--c:#DC2626"><b class="xp-rond ok" style="background:#B91C1C">${icoRg("coffre")}</b><div><small>${L("Village d’hiver", "Winter village")}</small><b>${L(`Case ${f[1]} à ouvrir !`, `Box ${f[1]} to open!`)}</b></div></button>` : "");
}

/* --- Carte de joueur à partager : emblème, rang, île, niveau, personnage et chiffres clés (image 1080 × 1350) --- */
async function carteJoueur() {
  const E = etatJeu(), c = E.cur, G = LIGUES[ligueDe(c.idx)], N = niveauXp(), p = lireProfil(), m0 = maitrises()[0], nT = Object.keys(lireJSON("trophees", {})).length;
  const img = (s, w, hh) => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.replace(/^<svg /, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" `)); });
  const [ile, emb, perso] = await Promise.all([img(`<svg viewBox="0 0 360 250" preserveAspectRatio="xMidYMid slice">${sceneIle(c.I.M)}</svg>`, 1080, 750), (im => im ? new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = im; }) : img(embleme(c.idx), 400, 433))(typeof imageMoi === "function" && imageMoi("emblemes_ligue", LIGUES[ligueDe(c.idx)][0])), (perso3d(lireAvatar()) ? persoPret(lireAvatar()).then(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; })) : img(`<svg viewBox="0 0 120 232">${persoSvg()}</svg>`, 300, 580))]);
  const { c: cv, x, T1, T2 } = toileCarte(1350, [[0, G[5]], [.45, melange(G[5], "#07080C", .7)], [1, "#07080C"]], []);
  if (ile) { x.globalAlpha = .4; x.drawImage(ile, 0, 0, 1080, 750); x.globalAlpha = 1; const g = x.createLinearGradient(0, 400, 0, 760); g.addColorStop(0, "rgba(7,8,12,0)"); g.addColorStop(1, "#07080C"); x.fillStyle = g; x.fillRect(0, 400, 1080, 360); }
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `800 72px ${T1}`; x.fillText("2 WORK", 540, 120);
  // l'image de l'île a recouvert l'en-tête et le pied dessinés par toileCarte : on les remet au-dessus
  // emblème dans sa boîte de 400 × 433 sans le déformer (les images n'ont pas toutes la même forme)
  if (emb) { const k = Math.min(400 / emb.width, 433 / emb.height); x.drawImage(emb, 60 + (400 - emb.width * k) / 2, 190 + (433 - emb.height * k) / 2, emb.width * k, emb.height * k); } if (perso) x.drawImage(perso, 700, 170, 300, 580);
  x.textAlign = "left"; x.font = `600 40px ${T2}`; x.fillStyle = G[4]; x.fillText((L("Saison ", "Season ") + c.k + " · " + c.I.nom).toUpperCase(), 60, 700);
  x.fillStyle = "#fff"; x.font = `800 120px ${T1}`; x.fillText(nomRang(c.idx, c.pr), 60, 820); x.font = `600 46px ${T2}`; x.fillStyle = "rgba(255,255,255,.8)";
  x.fillText((p.nom ? p.nom + " · " : "") + L("Niveau ", "Level ") + N.n + " · " + fmt(c.pr) + L(" PR", " RP"), 60, 890);
  [[L("Étape", "Step"), Math.min(NB_ETAPES, c.etape) + "/30"], [L("Gardiens", "Guardians"), c.B.G.filter(g => g.ko).length + "/6"], [L("Badges", "Badges"), nT], [m0 ? nomSport(m0.c) : L("Sport", "Sport"), m0 ? L("niv. ", "lvl ") + m0.niv : "—"]].forEach(([t, v], k) => {
    const X = 60 + (k % 2) * 490, Y = 950 + Math.floor(k / 2) * 150; x.fillStyle = "rgba(255,255,255,.08)"; x.beginPath(); x.roundRect ? x.roundRect(X, Y, 470, 130, 28) : x.rect(X, Y, 470, 130); x.fill();
    x.fillStyle = "rgba(255,255,255,.65)"; x.font = `600 34px ${T2}`; x.fillText(String(t).toUpperCase(), X + 30, Y + 50); x.fillStyle = "#fff"; x.font = `800 58px ${T1}`; x.fillText(String(v), X + 30, Y + 108); });
  cv.toBlob(b => envoyer(b, "2work-carte-joueur.jpg", "image/jpeg", L(`Je suis ${nomRang(c.idx, c.pr)} sur 2 WORK (saison ${c.k}, ${c.I.nom}) 🏆 Gratuit et sans pub, viens me défier : `, `I’m ${nomRang(c.idx, c.pr)} on 2 WORK (season ${c.k}, ${c.I.nom}) 🏆 Free and ad-free, come and challenge me: `) + location.origin + location.pathname), "image/jpeg", .92);
}

/* --- Branchements de l'écran Ligue et saison (js/rangs.js les appelle après chaque affichage) --- */
function brancherAventure() {
  const Z = $("oCorps");
  Z.querySelectorAll("[data-case]").forEach(b => b.onclick = () => { const i = +b.dataset.case; if (b.classList.contains("pret")) ouvrirCase(+b.dataset.an, i); else { SON_RG.tap(); b.classList.remove("non"); void b.offsetWidth; b.classList.add("non"); } });
  Z.querySelectorAll("[data-mait]").forEach(b => b.onclick = () => feuilleMaitrise(b.dataset.mait));
  if ($("arCarteJ")) $("arCarteJ").onclick = () => { SON_RG.tap(); carteJoueur(); };
}
