/* 2 WORK · service worker : l'appli fonctionne hors ligne.
   - Coquille (page, polices, icônes) : mise en cache à l'installation ; la page est servie « réseau d'abord » pour recevoir les mises à jour.
   - Vidéos : cache séparé « 2work-videos », rempli à la demande depuis Réglages → « Vidéos hors ligne », conservé entre les versions.
   - Vignettes des listes (vignettes/*.webp) : cache « 2work-vignettes », rempli au fil de l'affichage, conservé entre les versions.
   - Images 3D de l'onglet Moi (img/moi/, adresse versionnée par empreinte) : cache « 2work-moi », rempli au fil de l'affichage, conservé entre les versions.
   - Voix 2 WORK (voix/<langue>/*.mp3) : cache « 2work-voix », rempli au fil des séances, conservé entre les versions.
   Changer V à chaque mise en ligne d'une nouvelle version. */
const V = "2work-v2026-12-30c", VIDEOS = "2work-videos", VIGNETTES = "2work-vignettes", ETAT = "2work-etat", VOIX = "2work-voix", MOI = "2work-moi";
const COQUILLE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-64.png", "./icons/logo.png", "./icons/qr.png", "./consignes.js?v=2026-12-30c", "./js/donnees.js?v=2026-12-30c", "./js/seance.js?v=2026-12-30c", "./js/volume.js?v=2026-12-30c", "./js/progres.js?v=2026-12-30c", "./js/catalogue.js?v=2026-12-30c", "./js/profil.js?v=2026-12-30c", "./js/anatomie.js?v=2026-12-30c", "./js/evenements.js?v=2026-12-30c", "./js/outils.js?v=2026-12-30c", "./js/cardio.js?v=2026-12-30c", "./js/chronos.js?v=2026-12-30c", "./js/sports.js?v=2026-12-30c", "./js/sport.js?v=2026-12-30c", "./js/boxe.js?v=2026-12-30c", "./js/foot.js?v=2026-12-30c", "./js/course.js?v=2026-12-30c", "./js/trail.js?v=2026-12-30c", "./js/athle.js?v=2026-12-30c", "./js/basket.js?v=2026-12-30c", "./js/tennis.js?v=2026-12-30c", "./js/padel.js?v=2026-12-30c", "./js/handball.js?v=2026-12-30c", "./js/volley.js?v=2026-12-30c", "./js/cyclisme.js?v=2026-12-30c", "./js/natation.js?v=2026-12-30c", "./js/escalade.js?v=2026-12-30c", "./js/ski.js?v=2026-12-30c", "./js/surf.js?v=2026-12-30c", "./js/pilates.js?v=2026-12-30c", "./js/equitation.js?v=2026-12-30c", "./js/etirements.js?v=2026-12-30c", "./js/nouveaux.js?v=2026-12-30c", "./js/recherche.js?v=2026-12-30c", "./js/muscles.js?v=2026-12-30c", "./js/mobilite.js?v=2026-12-30c", "./js/guidage.js?v=2026-12-30c", "./js/jeu.js?v=2026-12-30c", "./js/images-moi.js?v=2026-12-30c", "./js/moi.js?v=2026-12-30c", "./js/rangs.js?v=2026-12-30c", "./js/aventure.js?v=2026-12-30c", "./js/compagnon.js?v=2026-12-30c", "./js/looks.js?v=2026-12-30c", "./js/forme.js?v=2026-12-30c", "./js/masemaine.js?v=2026-12-30c", "./js/suivi.js?v=2026-12-30c", "./js/apercus.js?v=2026-12-30c", "./js/guide.js?v=2026-12-30c", "./js/clubs.js?v=2026-12-30c", "./js/classement.js?v=2026-12-30c", "./js/coach.js?v=2026-12-30c", "./js/semaine1.js?v=2026-12-30c", "./js/planete.js?v=2026-12-30c", "./js/serveur.js?v=2026-12-30c", "./fonds/chaud.webp", "./fonds/titane.webp", "./fonds/polaire-pic.webp", "./fonds/polaire-anneaux.webp", "./fonds/polaire-lac.webp", "./fonds/astre.webp", "./fonds/eclat1.webp", "./fonds/eclat2.webp", "./fonds/eclat3.webp", "./fonds/eclat4.webp", "./fonds/eclat5.webp", "./fonds/eclat6.webp", "./fonds/vert.webp", "./fonds/bleu.webp",
  ...["barlow-latin-400", "barlow-latin-500", "barlow-latin-600", "barlow-latin-700", "barlow-condensed-latin-600", "barlow-condensed-latin-700", "barlow-condensed-latin-800"].map(f => `./fonts/${f}-normal.woff2`)];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(COQUILLE.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));   // « reload » : jamais la copie du cache HTTP, toujours le serveur
// anciennes versions : seules les copies de ce site partent. Le vrai site et le site test partagent les caches du même domaine ; sans ce tri, ouvrir l'un cassait l'autre hors ligne
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => ![V, VIDEOS, VIGNETTES, ETAT, VOIX, MOI].includes(n)).map(async n => {
  const c = await caches.open(n), k = await c.keys(), moi = k.filter(r => r.url.startsWith(self.registration.scope));
  return moi.length === k.length ? caches.delete(n) : Promise.all(moi.map(r => c.delete(r))); }))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.endsWith(".mp4")) return e.respondWith(video(r));
  if (/\/voix\/[a-z]+\.json$/.test(u.pathname))   // liste des phrases enregistrées : réseau d'abord (elle change avec les versions)
    return e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VOIX).then(x => x.put(r, c)); } return res; }).catch(() => caches.match(r)));
  const cache = u.pathname.includes("/img/moi/") ? MOI : u.pathname.includes("/vignettes/") ? VIGNETTES : u.pathname.includes("/voix/") ? VOIX : V;
  if (r.mode === "navigate" || u.pathname.endsWith("/index.html"))
    return e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put("./index.html", c)); } return res; }).catch(() => caches.match("./index.html")));
  e.respondWith(caches.match(r).then(m => m || fetch(r, { cache: "no-cache" }).then(res => { if (res.ok && res.type === "basic") { const c = res.clone(); caches.open(cache).then(x => x.put(r, c)); } return res; })));
});
async function video(r) {   // vidéo en cache : réponse partielle (206) pour Safari, qui lit les vidéos par morceaux
  const m = await (await caches.open(VIDEOS)).match(r.url);
  if (!m) return fetch(r);
  const plage = r.headers.get("range");
  if (!plage) return m;
  const buf = await m.arrayBuffer(), p = /bytes=(\d*)-(\d*)/.exec(plage) || [], deb = +p[1] || 0, fin = p[2] ? Math.min(+p[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(deb, fin + 1), { status: 206, headers: { "Content-Type": "video/mp4", "Content-Range": `bytes ${deb}-${fin}/${buf.byteLength}`, "Content-Length": String(fin - deb + 1), "Accept-Ranges": "bytes" } });
}
/* Rappels : la page dépose « rappel.json » dans le cache ETAT (planning, heure, séance faite ou non). Sur Android, appli installée,
   le navigateur réveille ce service worker quelques fois par jour (Periodic Background Sync) : il notifie si une séance prévue est due. */
self.addEventListener("periodicsync", e => { if (e.tag === "rappel") e.waitUntil(rappel()); });
async function rappel() {
  const c = await caches.open(ETAT), url = new URL("rappel.json", self.registration.scope).href, m = await c.match(url); if (!m) return;
  const R = await m.json(), d = new Date(), p2 = n => String(n).padStart(2, "0"), j = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`, t = R.jours[(d.getDay() + 6) % 7];
  if (!R.actif || R.fait === j) return;
  const opt = (body, cle, data) => ({ body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "2work-" + cle + "-" + j, data });
  if (t && R.envoye !== j && hm >= R.heure) { await self.registration.showNotification(R.titre, opt(t, "rappelEnvoye", "./?go=semaine")); R.envoye = j; }
  else if (R.envoyeSoir !== j && hm >= "19:00") {   // le soir, sans séance : vitalité de l'avatar (même calcul que dans l'appli), 5 minutes pour la recharger
    const auj = new Date(j), v = Math.min(100, Math.round((R.hist || []).reduce((t, [jj, sec]) => { const n = Math.round((auj - new Date(jj)) / 864e5); return n >= 0 && n < 14 ? t + 26 * Math.min(1, sec / 300) * Math.pow(.78, n) : t; }, 0)));
    if (v >= 70) return;
    await self.registration.showNotification(R.soir[0].replace("{v}", v), opt(R.soir[1], "rappelSoir", "./?go=express5")); R.envoyeSoir = j; }
  else return;
  await c.put(url, new Response(JSON.stringify(R)));
}
self.addEventListener("notificationclick", e => { e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window" }).then(l => l.length ? l[0].navigate(e.notification.data || "./").then(c => c && c.focus()) : self.clients.openWindow(e.notification.data || "./"))); });
