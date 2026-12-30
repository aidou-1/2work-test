/* ============ PERSONNAGE VIVANT ET LOOKS (onglet Moi) ============
   Vivant : la figurine respire, réagit quand on la touche et fête un nouveau record ; rien ne bouge si le téléphone demande moins d'animations.
   Looks : 5 tenues complètes au plus, « looks » = [{ n: nom, t: { tee, bas, chaus, acc, pose }, u: aura, s: [sports] }]. Un sport n'a qu'un look ;
   le personnage l'enfile quand une séance de ce sport se termine (lookSeance, appelée une seule fois par séance dans js/jeu.js). Rien pendant la séance. */
const LOOKS_MAX = 5, lireLooks = () => { const l = lireJSON("looks", []); return Array.isArray(l) ? l.filter(k => k && k.t).slice(0, LOOKS_MAX) : []; }, garderLooks = l => stocker("looks", JSON.stringify(l));
const nomLook = (k, i) => propreLien(k.n || "") || "Look " + (i + 1);
const lookPorte = (n, s = []) => { const a = lireAvatar(); return { n, t: { tee: a.tee || "", bas: a.bas || "", chaus: a.chaus || "", acc: a.acc || [], pose: a.pose || "auto" }, u: lireBoutique().aura, s }; };
// vide : la tenue de départ du personnage (t-shirt noir) ; une pièce perdue de vue (sauvegarde ancienne) est remplacée par celle de base
const tenueLook = (k, B = lireBoutique()) => { const ok = (id, d) => article(id) && possede(id, B) ? id : d, t = k.t; return { tee: t.tee && ok(t.tee, "t0"), bas: t.bas && ok(t.bas, "b0"), chaus: t.chaus && ok(t.chaus, "c0"), acc: (t.acc || []).filter(id => ok(id)), pose: NOMS_POSES.some(p => p[0] === t.pose) ? t.pose : "auto" }; };
const memeLook = k => { const a = lookPorte(), cle = x => JSON.stringify([x.t.tee, x.t.bas, x.t.chaus, [...x.t.acc].sort(), x.t.pose, x.u]); return cle(a) === cle({ t: tenueLook(k), u: k.u }); };
function porterLook(k) {
  const B = lireBoutique(); ecrireProfil("avatar", { ...lireAvatar(), ...tenueLook(k, B) });
  if (article(k.u) && possede(k.u, B)) { B.aura = k.u; stocker("boutique", JSON.stringify(B)); }
}
const sportsLook = () => [...Object.keys(CATS).filter(c => c !== "salle").map(c => [c, nomSport(c)]), ["salle", L("Salle", "Gym")]];
function lookSeance(x) { const c = x.k === "combat" ? "boxe" : x.m === "salle" ? "salle" : x.c, k = c && lireLooks().find(k => (k.s || []).includes(c)); if (k) porterLook(k); }

function rayonLooks() {
  const l = lireLooks(), a = lireAvatar();
  return `<section class="looks" aria-label="${L("Mes looks", "My looks")}"><span class="champ-titre">${L("Mes looks", "My looks")} <small>${l.length}/${LOOKS_MAX}</small></span><div class="looks-l">${l.map((k, i) => { const t = tenueLook(k), sp = sportsLook().filter(s => (k.s || []).includes(s[0])).map(s => s[1]).join(", ");
      return `<div class="look${memeLook(k) ? " mis" : ""}"><button data-look="${i}" aria-pressed="${memeLook(k)}" aria-label="${L("Porter", "Wear")} ${nomLook(k, i)}"><svg viewBox="0 0 120 232" aria-hidden="true">${persoSvg({ ...a, ...t }, "forme", t.pose === "auto" ? "debout" : t.pose)}</svg><b>${nomLook(k, i)}</b>${sp ? `<small>${sp}</small>` : ""}</button><button class="look-regl" data-lookregl="${i}" aria-label="${L("Régler", "Edit")} ${nomLook(k, i)}">⋯</button></div>`; }).join("")}
    ${l.length < LOOKS_MAX ? `<button class="look look-plus" data-lookplus="1"><i aria-hidden="true">＋</i><b>${L("Garder ma tenue", "Save my outfit")}</b></button>` : ""}</div>
    ${l.length ? "" : `<p class="sh-aide">${L("Garde jusqu’à 5 tenues avec leur aura et leur pose, puis change en un appui. Tu peux en lier une à un sport.", "Keep up to 5 outfits with their aura and pose, then switch in one tap. You can link one to a sport.")}</p>`}</section>`;
}
const moiSurPlace = () => { const y = scrollY; ouvrirMoi(); scrollTo(0, y); majVitalite(); };
function reglerLook(i) {
  const l = lireLooks(), k = l[i]; if (!k) return; const s = new Set(k.s || []);
  ouvrirFeuilleInfo(nomLook(k, i), `<label class="champ"><span>${L("Nom", "Name")}</span><input id="lkNom" maxlength="16" value="${nomLook(k, i)}"></label>
    <span class="champ-titre">${L("Le porter après une séance de…", "Wear it after a workout of…")}</span><p class="sh-aide">${L("Facultatif. Ton personnage l’enfile quand la séance est finie, et le garde jusqu’à ce que tu changes.", "Optional. Your character puts it on when the workout is over and keeps it until you change.")}</p>
    <div class="looks-sports">${sportsLook().map(([c, n]) => `<button class="toggle" data-lks="${c}" aria-pressed="${s.has(c)}">${n}</button>`).join("")}</div>
    <button class="primary ar-large" id="lkOk">${L("Enregistrer", "Save")}</button><div class="partage-btns"><button class="toggle contour" id="lkMaj">${L("Y mettre ma tenue", "Use my outfit")}</button><button class="toggle contour" id="lkSup">${L("Supprimer", "Delete")}</button></div>`);
  document.querySelectorAll("[data-lks]").forEach(b => b.onclick = () => { const c = b.dataset.lks; if (!s.delete(c)) s.add(c); b.setAttribute("aria-pressed", s.has(c)); });
  const fin = () => { garderLooks(l); fermerFeuille(); moiSurPlace(); };
  const regler = () => { k.n = propreLien($("lkNom").value).trim().slice(0, 16); k.s = [...s]; l.forEach(o => { if (o !== k) o.s = (o.s || []).filter(c => !s.has(c)); }); };   // un sport n'a qu'un look
  $("lkOk").onclick = () => { regler(); fin(); };
  $("lkMaj").onclick = () => { regler(); Object.assign(k, lookPorte(k.n, k.s)); fin(); };
  $("lkSup").onclick = e => { if (!e.target.dataset.conf) { e.target.dataset.conf = 1; return e.target.textContent = L("Toucher encore", "Tap again"); } l.splice(i, 1); fin(); };
}
$("moiCorps").addEventListener("click", e => {
  const b = e.target.closest("[data-look],[data-lookregl],[data-lookplus]"); if (!b) return; const d = b.dataset, l = lireLooks();
  if (d.lookregl) return reglerLook(+d.lookregl);
  essai = "";
  if (d.lookplus) garderLooks([...l, lookPorte("")]); else if (l[+d.look]) { porterLook(l[+d.look]); bip(784, 90, .08, "triangle"); }
  moiSurPlace(); if (d.look) reagir("saut");
});

/* --- Réactions --- */
const REACTIONS = [["saut", "victoire"], ["gonfle", "flex"], ["tour", null]]; let reacK = 0, reacT = 0;
const animer = (el, n) => { if (!el) return; el.classList.remove("r-saut", "r-gonfle", "r-tour"); void el.getBoundingClientRect(); el.classList.add("r-" + n); };
const sautCompagnon = () => animer(document.querySelector("#moiCorps .scene-devant [data-obj=cp] image"), "saut");
async function reagir(n, pose) {
  const F = $("moiFig"), a = FIG.av; if (!F || !a) return; clearTimeout(reacT);
  const mettreImg = u => F.querySelectorAll("image[data-p3]").forEach(i => i.setAttribute("href", u));
  // la pose est préparée avant le mouvement ; si elle tarde ou manque (hors ligne), il bouge sans changer de pose
  const u = pose && perso3d(a) && await Promise.race([persoPret({ ...a, _p: pose, _e: "feu" }), new Promise(r => setTimeout(r, 700))]);
  if (!F.isConnected) return;
  if (u) { mettreImg(u); reacT = setTimeout(() => F.isConnected && mettreImg(persoImg3d({ ...a, _p: posePerso(a) === "debout" ? null : posePerso(a), _e: etatVita(vitalite())[0] })[1]), 1500); }
  animer(F, n); setTimeout(sautCompagnon, 140);
}
const toucherPerso = () => { const [n, p] = REACTIONS[reacK++ % REACTIONS.length]; vibrer(20); reagir(n, p); };
// record battu depuis la dernière visite de Moi : une fête, une seule fois (la première visite sert de point de départ)
function feterRecord() {
  const R = Object.fromEntries(recordsPerso().map(([v, n]) => [n, parseFloat(String(v).replace(",", "."))])), av = lireJSON("recMoi", null), neuf = av && Object.keys(R).find(n => av[n] !== undefined && R[n] > av[n]);
  stocker("recMoi", JSON.stringify(R)); if (!neuf) return;
  document.querySelector("#moiCorps .moi-scene").insertAdjacentHTML("beforeend", `<span class="moi-essai moi-record" role="status">🏅 ${L("Record battu", "New record")} : ${neuf}</span>`);
  setTimeout(() => reagir("saut", "victoire"), 500);
}
