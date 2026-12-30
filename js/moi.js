/* ============ MOI : personnage, boutique et home gym ============
   Le personnage en pied reprend l'avatar du profil (genre, peau, cheveux) et porte une tenue ; il vit dans un home gym à décorer.
   L'apparence est gratuite. Tenues et décors s'achètent avec les points d'expérience gagnés en séance :
   solde = XP total − prix des articles possédés (le niveau, lui, ne baisse jamais).
   Données : tenue portée dans profil.avatar (tee, bas, chaus, acc[], coupe) ; achats et décor dans « boutique » { a: possédés, mur, sol, obj[] }. */
// [id, famille, nom FR, EN, prix, …données] ; un prix négatif = récompense de palier, offerte à partir de ce niveau (−6 → niveau 6) — tee : couleur, coupe (0 t-shirt, 1 débardeur, 2 sweat), motif (0 uni, 1 bande, 2 étoile, 3 numéro)
const ARTICLES = [
  ["t0", "tee", "T-shirt orange", "Orange T-shirt", 0, "#EA580C", 0, 0], ["t1", "tee", "T-shirt blanc", "White T-shirt", 40, "#F8FAFC", 0, 0], ["t2", "tee", "Débardeur noir", "Black tank top", 60, "#1F2937", 1, 0], ["t3", "tee", "T-shirt bleu à bande", "Blue striped T-shirt", 90, "#2563EB", 0, 1],
  ["t4", "tee", "Débardeur rouge de boxe", "Red boxing tank", 120, "#DC2626", 1, 1], ["t5", "tee", "Sweat gris à capuche", "Grey hoodie", 160, "#64748B", 2, 0], ["t6", "tee", "Maillot vert numéro 10", "Green number 10 jersey", 200, "#16A34A", 0, 3], ["t7", "tee", "Sweat noir étoilé", "Black star hoodie", 280, "#111827", 2, 2], ["t8", "tee", "Maillot or de champion", "Champion gold jersey", 500, "#F5B301", 0, 2],
  ["t9", "tee", "Maillot violet du Motivé", "Motivated purple jersey", -3, "#7C3AED", 0, 2], ["t10", "tee", "Tenue noire de Légende", "Legend black kit", -15, "#0B0B14", 0, 3],
  // bas : couleur, long (0 short, 1 jogging)
  ["b0", "bas", "Short noir", "Black shorts", 0, "#1F2937", 0], ["b1", "bas", "Short bleu", "Blue shorts", 40, "#1D4ED8", 0], ["b2", "bas", "Short rouge de boxe", "Red boxing shorts", 90, "#B91C1C", 0], ["b3", "bas", "Jogging gris", "Grey joggers", 110, "#6B7280", 1], ["b4", "bas", "Jogging noir", "Black joggers", 140, "#111827", 1], ["b5", "bas", "Short or", "Gold shorts", 350, "#EAB308", 0],
  // chaussures : couleur, semelle
  ["c0", "chaus", "Baskets blanches", "White trainers", 0, "#F1F5F9", "#94A3B8"], ["c1", "chaus", "Baskets noires", "Black trainers", 50, "#111827", "#F8FAFC"], ["c2", "chaus", "Baskets rouges", "Red trainers", 90, "#DC2626", "#F8FAFC"], ["c3", "chaus", "Chaussures de boxe", "Boxing boots", 180, "#1E3A8A", "#FACC15"], ["c4", "chaus", "Baskets fluo", "Neon trainers", 240, "#A3E635", "#0F172A"],
  // accessoires : type, couleur (plusieurs à la fois)
  ["a1", "acc", "Bandeau", "Headband", 50, "bandeau", "#DC2626"], ["a2", "acc", "Serviette", "Towel", 40, "serviette", "#E2E8F0"], ["a3", "acc", "Casquette", "Cap", 90, "casquette", "#1D4ED8"], ["a4", "acc", "Lunettes", "Glasses", 110, "lunettes", "#111827"], ["a5", "acc", "Casque audio", "Headphones", 150, "casque", "#111827"], ["a6", "acc", "Gants de boxe", "Boxing gloves", 220, "gants", "#DC2626"], ["a7", "acc", "Ceinture de champion", "Champion belt", 600, "ceinture", "#F5B301"], ["a8", "acc", "Couronne", "Crown", -9, "couronne", "#F5B301"], ["a9", "acc", "Auréole", "Halo", -21, "aureole", "#FDE047"],
  // murs : genre, couleur 1, couleur 2
  ["m0", "mur", "Mur clair", "Light wall", 0, "uni", "#E7E5E4", "#D6D3D1"], ["m1", "mur", "Mur bleu nuit", "Night-blue wall", 80, "uni", "#1E293B", "#0F172A"], ["m2", "mur", "Béton brut", "Raw concrete", 110, "beton", "#9CA3AF", "#6B7280"], ["m3", "mur", "Briques", "Brick wall", 160, "brique", "#B45309", "#7C2D12"], ["m4", "mur", "Salle néon", "Neon room", 320, "neon", "#0B0B14", "#F97316"], ["m5", "mur", "Coucher de soleil", "Sunset wall", -6, "uni", "#F97316", "#7C3AED"],
  // sols : genre, couleur 1, couleur 2
  ["s0", "sol", "Parquet", "Wooden floor", 0, "parquet", "#D6A77A", "#B9875A"], ["s1", "sol", "Dalles caoutchouc", "Rubber tiles", 100, "dalles", "#334155", "#1E293B"], ["s2", "sol", "Tatami", "Tatami mats", 140, "dalles", "#2563EB", "#DC2626"], ["s3", "sol", "Gazon d’entraînement", "Training turf", 180, "parquet", "#16A34A", "#15803D"], ["s4", "sol", "Podium noir et or", "Black and gold podium", -18, "dalles", "#111827", "#CA8A04"],
  // objets du home gym : devant (1) ou derrière (0) le personnage
  ["o1", "obj", "Tapis de sol", "Exercise mat", 40, 0], ["o2", "obj", "Plante verte", "Green plant", 50, 0], ["o3", "obj", "Poster motivation", "Motivation poster", 60, 0], ["o4", "obj", "Horloge murale", "Wall clock", 70, 0], ["o5", "obj", "Kettlebell", "Kettlebell", 80, 1], ["o6", "obj", "Rack d’haltères", "Dumbbell rack", 100, 0],
  ["o7", "obj", "Enceinte", "Speaker", 100, 1], ["o8", "obj", "Miroir", "Mirror", 120, 0], ["o9", "obj", "Fenêtre", "Window", 150, 0], ["o10", "obj", "Banc de musculation", "Weight bench", 160, 0], ["o11", "obj", "Sac de frappe", "Punching bag", 220, 0], ["o12", "obj", "Étagère à trophées", "Trophy shelf", 260, 0], ["o13", "obj", "Cage à squat", "Squat rack", 320, 0], ["o14", "obj", "Néon 2WORK", "2WORK neon sign", 380, 0], ["o15", "obj", "Trophée géant", "Giant trophy", -12, 1]];
ARTICLES.push(["t11", "tee", "Maillot braise", "Ember jersey", "x", "#9F1239", 0, 2], ["t12", "tee", "Veste de coach", "Coach jacket", "x", "#0F766E", 2, 1], ["a10", "acc", "Cape de champion", "Champion cape", "x", "cape", "#B91C1C"], ["a11", "acc", "Médaille d’or", "Gold medal", "x", "medaille", "#F5B301"]);
// Articles d'exploit (prix « x ») : ni achetables ni liés au niveau, ils se gagnent par un exploit précis — [condition FR, EN, test sur l'historique]
const EXPLOITS = { t11: ["14 jours d’affilée", "14-day streak", h => series(h).best >= 14], t12: ["28 séances de programme", "28 programme sessions", h => h.filter(x => x.k === "prog").length >= 28],
  a10: ["10 séances en mode combat", "10 fight-mode sessions", h => h.filter(x => x.k === "combat").length >= 10], a11: ["100 séances terminées", "100 workouts done", h => h.length >= 100],
  n2: ["Une séance avant 8 h", "A workout before 8 am", h => h.some(x => x.hr < 8)], n3: ["Une séance après 22 h", "A workout after 10 pm", h => h.some(x => x.hr >= 22)], n4: ["10 séances de souffle ou de retour au calme", "10 breathing or cool-down sessions", h => h.filter(x => ["calme", "souffle"].includes(x.m)).length >= 10],
  n5: ["30 jours d’affilée", "30-day streak", h => series(h).best >= 30], n6: ["100 séances terminées", "100 workouts done", h => h.length >= 100] };
// Auras (lueur autour du personnage) et titres (sous ton nom) : [id, famille, FR, EN, prix, couleur] ; rangés dans « boutique » (aura, titre) comme le mur et le sol
ARTICLES.push(["u0", "aura", "Sans aura", "No aura", 0, "#475569"], ["u1", "aura", "Braise", "Ember", 60, "#F97316"], ["u2", "aura", "Givre", "Frost", 150, "#38BDF8"], ["u3", "aura", "Éclair violet", "Violet spark", 300, "#A855F7"], ["u4", "aura", "Or", "Gold", -24, "#FACC15"], ["u5", "aura", "Prisme", "Prism", -27, "#F472B6"],
  ["n0", "titre", "Sans titre", "No title", 0, "#475569"], ["n1", "titre", "Sportif", "Athlete", 50, "#EA580C"], ["n2", "titre", "Lève-tôt", "Early bird", "x", "#F59E0B"], ["n3", "titre", "Oiseau de nuit", "Night owl", "x", "#6366F1"], ["n4", "titre", "Maître zen", "Zen master", "x", "#10B981"], ["n5", "titre", "Inarrêtable", "Unstoppable", "x", "#BE123C"], ["n6", "titre", "Centurion", "Centurion", "x", "#CA8A04"]);
// Rareté affichée sur chaque article : déduite du prix (exploit et palier élevé = les plus rares)
const RARETE = x => x.boss ? ["ligue", "Boss", "Boss"] : x.saison ? ["ile", "Île " + x.saison, "Isle " + x.saison] : x.ligue !== undefined ? ["ligue", "Ligue", "League"] : x.fete ? ["fete", "Fêtes " + x.fete, "Holidays " + x.fete] : x.maitrise ? ["ligue", "Maîtrise", "Mastery"] : RARETE_PRIX(x);
const RARETE_PRIX = ({ 4: p }) => p === "x" || p < 0 ? (p <= -15 ? ["mythique", "Mythique", "Mythic"] : ["legende", "Légendaire", "Legendary"]) : p >= 300 ? ["epique", "Épique", "Epic"] : p >= 100 ? ["rare", "Rare", "Rare"] : ["commun", "Commun", "Common"];
// Bonus d'XP des objets installés dans le home gym : [% en plus, séances concernées, libellé FR, EN] ; cumulables jusqu'à 25 %, figés dans la séance au moment où elle se termine (« bx »)
const renfoX = x => ["seance", "salle"].includes(x.m), recupX = x => ["calme", "souffle", "echauffement"].includes(x.m);
const BONUS = { o1: [10, recupX, "mobilité et récupération", "mobility and recovery"], o2: [5, recupX, "mobilité et récupération", "mobility and recovery"], o5: [5, renfoX, "renfo et salle", "strength and gym"], o6: [5, renfoX, "renfo et salle", "strength and gym"], o10: [5, x => x.m === "salle", "salle", "gym"],
  o13: [10, x => x.m === "salle", "salle", "gym"], o11: [10, x => x.c === "boxe" || x.k === "combat", "boxe", "boxing"], o7: [5, () => true, "toutes les séances", "every workout"], o15: [5, () => true, "toutes les séances", "every workout"] };
const bonusGym = (x, B = lireBoutique()) => Math.round((xpSeance({ ...x, bx: 0 })) * Math.min(25, B.obj.reduce((t, id) => t + (BONUS[id] && BONUS[id][1](x) ? BONUS[id][0] : 0), 0)) / 100);
const article = id => ARTICLES.find(a => a[0] === id);
const lireBoutique = () => ({ a: [], mur: "m0", sol: "s0", aura: "u0", titre: "n0", obj: [], pos: {}, p3: {}, ...lireJSON("boutique", {}) });
// historique relu seulement s'il a changé : la boutique teste un exploit par article
const histLu = (() => { let s, h = []; return () => { const t = lire("historique"); if (t !== s) { s = t; try { h = JSON.parse(t) || []; } catch (e) { h = []; } } return h; }; })();
const possede = (id, B = lireBoutique()) => { const A = article(id); if (!A) return false; const p = A[4]; return p === "x" ? EXPLOITS[id][2](histLu()) : p < 0 ? niveauXp().n >= -p : !p || B.a.includes(id); };
const solde = (B = lireBoutique()) => xpTotal() + (typeof piecesIle === "function" ? piecesIle() : 0) - B.a.reduce((t, id) => t + (article(id) ? Math.max(0, +article(id)[4] || 0) : 0), 0);
const COUPES = [["Classique", "Classic"], ["Rasé", "Buzz cut"], ["Crête", "Spiky"], ["Chignon", "Bun"], ["Afro", "Afro"], ["Tresses", "Braids"], ["Dreads", "Locs"], ["Queue-de-cheval", "Ponytail"], ["Dégradé", "Fade"]];
const BARBES = [["Sans", "None"], ["Courte", "Short"], ["Fournie", "Full"], ["Bouc", "Goatee"]];

/* --- Dessin : la tête (partagée avec la carte de vitalité), le corps et sa tenue, puis la pièce --- */
function tetePerso(a, e = "forme") {   // → [cheveux de derrière, visage et cheveux de devant]
  const p = PEAUX[a.peau] || PEAUX[1], c = CHEVEUX[a.chev] || CHEVEUX[1], f = a.g === "f", lon = lonDe(a), k = +a.coupe || 0;
  const dos = (k === 4 ? `<circle cx="60" cy="46" r="37" fill="${c}"/>` : "") + (lon === 2 ? `<path d="M30 52C26 20 94 20 90 52c0 22 6 40 2 62H28c-4-22 2-40 2-62z" fill="${c}"/>` : lon === 1 ? `<path d="M31 52C27 22 93 22 89 52c0 12 3 22 1 32H30c-2-10 1-20 1-32z" fill="${c}"/>` : "");
  const yeux = e === "plat" ? `<path d="M46 60h10M64 60h10" stroke="#2B1D14" stroke-width="2.6" stroke-linecap="round"/>` : `<circle cx="51" cy="60" r="3.2" fill="#2B1D14"/><circle cx="69" cy="60" r="3.2" fill="#2B1D14"/>${f ? `<path d="M45 55l-3-2M75 55l3-2" stroke="#2B1D14" stroke-width="1.6" stroke-linecap="round"/>` : ""}`;
  const bouche = e === "plat" ? "M53 76q7-4 14 0" : e === "baisse" ? "M54 75h12" : e === "feu" ? "M50 72q10 11 20 0z" : "M52 73q8 7 16 0";
  const dessus = k === 1 ? `<path d="M34 50C32 26 88 26 86 50c-6-8-14-12-26-12s-20 4-26 12z" fill="${c}" opacity=".5"/>` : `<path d="${f || lon ? "M32 56C28 22 92 22 88 56c-6-12-16-20-30-20-12 0-22 8-26 20z" : "M33 52C30 24 90 24 87 52c-5-9-12-14-27-14S38 43 33 52z"}" fill="${c}"/>`
    + (k === 2 ? `<path d="M44 36l5-17 5 12 5-17 5 17 5-12 5 17z" fill="${c}"/>` : k === 3 ? `<circle cx="60" cy="22" r="11" fill="${c}"/>` : "");
  return [dos, `<ellipse cx="60" cy="60" rx="27" ry="31" fill="${p}"/><ellipse cx="33" cy="62" rx="4" ry="6" fill="${p}"/><ellipse cx="87" cy="62" rx="4" ry="6" fill="${p}"/>${dessus}${yeux}<path d="${bouche}" fill="${e === "feu" ? "#7F1D1D" : "none"}" stroke="#7A3B2A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`];
}
const POSES_PERSO = { debout: [10, 30, 11, 62], garde: [14, 24, 1, -6], flex: [19, -2, 13, -30], victoire: [13, -12, 19, -46], halteres: [12, 28, 20, -4], ballon: [22, 26, 8, 50] };   // coude puis main, par rapport à l'épaule (x vers l'extérieur du corps)
const NOMS_POSES = [["auto", "Auto", "Auto"], ["debout", "Debout", "Standing"], ["garde", "En garde", "Guard up"], ["flex", "Biceps", "Flex"], ["victoire", "Victoire", "Victory"], ["halteres", "Haltères", "Dumbbells"], ["ballon", "Ballon", "Ball"]];
const SPORTS_BALLON = ["foot", "basket", "handball", "volley"];
function posePerso(a = lireAvatar()) {   // « auto » : la pose du dernier sport (garde, ballon, haltères ; gants, serviette et cape n'existent pas avec un objet en main), biceps quand la vitalité est haute, debout sinon
  if (a.pose && a.pose !== "auto") return a.pose; const h = lireHist(), x = h[h.length - 1];
  const libre = !(a.acc || []).some(id => ACC_POSE.includes(id));
  return x && (x.c === "boxe" || x.k === "combat") ? "garde" : x && libre && SPORTS_BALLON.includes(x.c) ? "ballon" : x && libre && (x.m === "salle" || x.c === "renfo") ? "halteres" : vitalite() >= 80 ? "flex" : "debout";
}
/* ===== Images 3D de l'onglet Moi (js/images-moi.js, produit par outils/images-moi.py) =====
   Le personnage 3D est assemblé dans un canvas : image de base, puis pour chaque pièce portée (chaussures, bas, haut,
   accessoires) son masque efface la zone et son calque la remplace (mélange pondéré : destination-out puis lighter).
   Une pièce sans image 3D garde l'apparence de base. */
const IM3 = typeof IMAGES_MOI === "object" ? IMAGES_MOI : { perso: null, calques: {}, images: {} };
// récompenses de saison : S7_tee prend l'image de son île (givre_tee) ou de sa première saison (S1_tee) ; fêtes : N2027_pull prend celle de N2026
function alias3d(id) {
  const s = /^S(\d+)_(.+)$/.exec(id), n = /^N\d+_(.+)$/.exec(id); if (n) return [id, "N2026_" + n[1]]; if (!s) return [id];
  const k = ((+s[1] - 1) % 6 + 6) % 6; return [id, (typeof MONDES !== "undefined" ? MONDES[k][0] : "") + "_" + s[2], "S" + (k + 1) + "_" + s[2]];
}
const calque3d = id => id && alias3d(id).find(i => IM3.calques[i]);
// hors ligne : seules les images déjà gardées par le téléphone sont proposées ; les autres laissent la place au dessin (pas d'image vide)
let MOI_GARDEES = null;
const majGardees = () => { try { if (self.caches) caches.open("2work-moi").then(c => c.keys()).then(k => { MOI_GARDEES = new Set(k.map(r => r.url)); }).catch(() => {}); } catch (e) {} };
majGardees(); addEventListener("offline", majGardees);
const horsLigneSans = u => !navigator.onLine && MOI_GARDEES && !MOI_GARDEES.has(new URL(u, location.href).href);
const imageMoi = (cat, id) => { const i = alias3d(id).find(i => IM3.images[cat + "/" + i] || (cat === "calque" && IM3.calques[i])), u = i && (IM3.images[cat + "/" + i] || IM3.calques[i].p); return u && !horsLigneSans(u) ? u : null; };
// toujours en 3D : l'ancien réglage « rendu » reste enregistré mais n'est plus lu ; le dessin ne sert qu'en secours, si les images manquent
const teteFille = a => [pk(a), 1, 2, 0, 3, 4].map(k => "_fille" + k).find(i => IM3.calques[i]);
const perso3d = a => !!IM3.perso && !horsLigneSans(reglages3d(a).base) && (a.g !== "f" || (!!teteFille(a) && !horsLigneSans(IM3.calques[teteFille(a)].p)));   // hors ligne sans le corps gardé : le dessin
const IMG_CACHE = {}, P3D = {}, P3P = {}, P3B = {};   // P3B : fichier de chaque tenue assemblée (la page n'a pas le droit de relire une adresse blob: avec fetch)
// une image qui n'a pas pu se charger (hors ligne) est redemandée la fois suivante
const chargeImg = src => IMG_CACHE[src] || (IMG_CACHE[src] = new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = e => { delete IMG_CACHE[src]; ko(e); }; i.src = src; }));
// couleur des yeux (nouveau réglage ; marron = celle des images)
const YEUX = ["#6B3F1D", "#9A6B2F", "#3E8E5A", "#3B82C4", "#7C8A99", "#8B5CF6", "#14B8A6", "#F5A70A"];
// coiffure 3D d'après les réglages du dessin (longueur et coupe) ; chaque personnage a sa coiffure de référence, déjà dans son image
// crête, chignon et afro existent en trois longueurs (la longueur moyenne du chignon et de l'afro, et la crête courte, sont les images d'origine)
// longueur de cheveux : choisie, sinon mi-longs pour la fille (sa coiffure de base) et courts pour le garçon
const lonDe = a => a.lon != null ? +a.lon || 0 : a.g === "f" ? 1 : 0;
// une fille enregistrée en « courts » avant que cette longueur existe vraiment pour elle retrouve sa coiffure mi-longue (une seule fois)
try { const av = lireProfil().avatar; if (av?.g === "f" && !av.lonV) ecrireProfil("avatar", { ...av, lon: +av.lon || 1, lonV: 1 }); } catch (e) {}
const coiffure3d = a => { const lon = lonDe(a), c = [, "rase", "crete", "chignon", "afro", "tresses", "dreads", "queue", "degrade"][+a.coupe || 0];
  if (!c) return ["courts", "milongs", "longs"][lon]; if (c === "rase" || +a.coupe > 4) return c;
  const v = c + ({ crete: ["", "-milongs", "-longs"], chignon: ["-courts", "", "-longs"], afro: ["-courts", "", "-longs"] }[c][lon]);
  return IM3.calques[`h_${a.g === "f" ? "fille" : "garcon"}_${v}`] ? v : c; };
// fille : corps du garçon affiné (affine3d), sa tête (« _fille » + teinte) passe sur les vêtements ; un accessoire de tête n'est porté que dans sa version fille (f_…)
const TETE3D = /^(a1|a3|a4|a5|a8|a9|L2b|N\d+_bonnet|S\d+_acc|[a-z]+_acc)$/;
const pk = a => Math.min(4, Math.max(0, +a.peau || 0));
// pose 3D (a._p) : le haut du corps de la pose remplace le haut debout ; gants, serviette et cape existent dans chaque pose
const ACC_POSE = ["a6", "a2", "a10"];
function piecesPortees(a) {
  const f = a.g === "f", acc = a.acc || [], c = coiffure3d(a), tf = teteFille(a), g = f ? "fille" : "garcon";
  const h = c !== (f ? "milongs" : "courts") && `h_${g}_${c}`, p = a._p && IM3.calques["P_" + a._p] ? a._p : null, tee = calque3d(a.tee);
  const haut = p ? (tee && IM3.calques[`P_${p}_${tee}`] ? `P_${p}_${tee}` : "P_" + p) : tee;
  const corps = acc.filter(id => !TETE3D.test(id)).map(id => p && ACC_POSE.includes(id) ? (IM3.calques[`P_${p}_${id}`] ? `P_${p}_${id}` : null) : calque3d(id));
  // expression du visage selon la vitalité (« plein d'énergie » = l'image d'origine)
  const x = a._e && a._e !== "forme" && IM3.calques[`x_${g}_${a._e}`] ? `x_${g}_${a._e}` : null;
  // ordre : vêtements et accessoires du corps, tête (fille), visage, coiffure, puis accessoires de tête par-dessus les cheveux
  const devant = p ? [haut, ...corps].filter(Boolean).map(id => ">" + id) : [];   // en pose, bras et haut repassent devant les cheveux (« > » : posé dessus, sans rien effacer)
  return [calque3d(a.chaus), calque3d(a.bas), haut, ...corps, f && tf, x, +a.rouss && "taches", !f && [, "b_courte", "b_fournie", "b_bouc"][+a.barbe || 0], h, ...devant,
    ...acc.filter(id => TETE3D.test(id)).map(id => f ? alias3d(id).map(i => "f_" + i).find(i => IM3.calques[i]) : calque3d(id))].filter(id => id && IM3.calques[id.replace(">", "")]);
}
// réglages qui changent les couleurs : teinte de peau (des calques peints à la teinte de référence), cheveux, yeux
// couleur des cheveux : 1 (châtain) est celle des images ; 0 (noir) est une vraie couleur
const hc = a => CHEVEUX[+a.chev] ? +a.chev : 1, ye = a => YEUX[+a.yeux] ? +a.yeux : 0;
const reglages3d = a => { const B = IM3.perso.bases; return { base: B ? B[pk(a)] : IM3.perso.base, A: B && IM3.perso.aff[pk(a)], A1: B && (IM3.perso.aff1 || [])[pk(a)], ch: hc(a) !== 1 && CHEVEUX[hc(a)], ye: ye(a) ? YEUX[ye(a)] : null }; };
const cle3d = a => [IM3.perso.bases ? pk(a) : "", hc(a), ye(a), ...piecesPortees(a)].join("+");
// recolore une couleur d'après sa luminosité (cheveux, iris) : la couleur cible garde les ombres et les reflets de l'image
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// ombres : la couleur cible assombrie ; reflets : elle s'éclaircit vers le blanc (sans virer au vert ni saturer)
// une couleur claire (blond, gris) garde dans ses ombres un peu du brun d'origine : sinon elle vire à l'olive
const BRUN = [90, 58, 34];
const couleurIm = (h, nat) => { const c = hexRgb(h); c.brun = nat && c[0] + c[1] > 260; return c; };   // nat : couleur naturelle (les cheveux colorés gardent des ombres pures)
const teinte = (D, i, c, t) => { const cl = c.brun; for (let k = 0; k < 3; k++) D[i + k] = t <= 1 ? (cl ? (c[k] * t + BRUN[k] * (1 - t)) * t : c[k] * t) : c[k] + (255 - c[k]) * Math.min(1, (t - 1) / 2.2); };
function retouche(src, fl, o, peau) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(fl, 0, 0); const F = x.getImageData(0, 0, c.width, c.height).data; x.clearRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0);
  const I = x.getImageData(0, 0, c.width, c.height), D = I.data, A = peau && o.A, ch = o.ch && couleurIm(o.ch, CHEVEUX.indexOf(o.ch) < 6), ye = o.ye && couleurIm(o.ye, YEUX.indexOf(o.ye) < 5);
  for (let i = 0; i < D.length; i += 4) {
    if (!D[i + 3] || !F[i + 3]) continue;
    const r = D[i], g = D[i + 1], b = D[i + 2];
    if (A && F[i] < 128) { const R = r / 255, G = g / 255, B = b / 255; for (let k = 0; k < 3; k++) D[i + k] = 255 * (A[k][0] * R + A[k][1] * G + A[k][2] * B + A[k][3]); }
    else if (ch && F[i + 2] < 128) teinte(D, i, ch, (.3 * r + .59 * g + .11 * b) / 62);
    else if (ye && F[i + 1] < 128) teinte(D, i, ye, (.3 * r + .59 * g + .11 * b) / 70);
  }
  x.putImageData(I, 0, 0); return c;
}
// silhouette de la fille : le corps habillé est celui du garçon, affiné par un champ de déplacement par pose (rouge : x, vert : y, 6 par pixel) ;
// une seule petite image par pose suffit donc pour toutes les tenues. La tête, posée ensuite, ne bouge pas
function affine3d(c, champ) {
  const w = c.width, h = c.height, x = c.getContext("2d"), t = document.createElement("canvas"); t.width = w; t.height = h; const y = t.getContext("2d", { willReadFrequently: true }); y.drawImage(champ, 0, 0, w, h);
  const F = y.getImageData(0, 0, w, h).data, I = x.getImageData(0, 0, w, h), S = I.data, D = new Uint8ClampedArray(S);
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
    const u = (F[i] - 128) / 6, v = (F[i + 1] - 128) / 6; if (Math.abs(u) + Math.abs(v) < .2) continue;
    const px = Math.min(w - 1.001, Math.max(0, k + u)), py = Math.min(h - 1.001, Math.max(0, j + v)), a = px | 0, b = py | 0, fx = px - a, fy = py - b; let r = 0, g = 0, bl = 0, al = 0;
    for (let q = 0; q < 4; q++) { const n = ((b + (q >> 1)) * w + a + (q & 1)) * 4, p = (q & 1 ? fx : 1 - fx) * (q >> 1 ? fy : 1 - fy) * S[n + 3]; r += S[n] * p; g += S[n + 1] * p; bl += S[n + 2] * p; al += p; }
    if (al) { D[i] = r / al; D[i + 1] = g / al; D[i + 2] = bl / al; } D[i + 3] = al;
  }
  I.data.set(D); x.putImageData(I, 0, 0);
}
// au plus 24 tenues assemblées gardées en mémoire (essayages) : les plus anciennes, plus affichées, sont libérées
function oublie3d(garde) { const l = Object.keys(P3D); for (const k of l.slice(0, Math.max(0, l.length - 24))) if (k !== garde && !document.querySelector(`image[data-p3="${k}"]`)) { URL.revokeObjectURL(P3D[k]); delete P3B[P3D[k]]; delete P3D[k]; } }
// tenue assemblée une seule fois (même si l'écran se redessine pendant le chargement), gardée en fichier en mémoire (blob) plutôt qu'en texte
function persoPret(a) {
  const P = piecesPortees(a), Q = P.map(id => IM3.calques[id.replace(">", "")]), cle = cle3d(a), o = reglages3d(a), fb = IM3.perso.f;
  if (P3D[cle]) return Promise.resolve(P3D[cle]); if (!P.length && !o.ch && !o.ye) return Promise.resolve(o.base);
  const sf = a.g === "f" && IM3.perso.sf, corps = sf ? P.findIndex(id => id.startsWith("_fille")) : -1;
  return P3P[cle] || (P3P[cle] = Promise.all([chargeImg(o.base), fb ? chargeImg(fb) : null, sf ? chargeImg(sf[a._p] || sf.debout) : null, ...Q.flatMap(k => [chargeImg(k.m), chargeImg(k.p)])]).then(([base, fbi, champ, ...l]) => new Promise(ok => {
    const toile = () => { const c = document.createElement("canvas"); c.width = IM3.perso.w; c.height = IM3.perso.h; return c; }, c = toile(), x = c.getContext("2d");
    x.drawImage(fbi && (o.ch || o.ye) ? retouche(base, fbi, o, false) : base, 0, 0);
    // un calque est recoloré seulement si un réglage le touche (peau d'un calque peint à la teinte de référence, cheveux, yeux) ; la tête de la fille est déjà à la bonne teinte
    const coupe = P.some(id => id.startsWith("h_fille"));
    P.forEach((id, k) => { if (champ && k === corps) affine3d(c, champ); const [rx, ry] = Q[k].r, sur = id[0] === ">", peau = !id.startsWith("_fille"), re = (peau && o.A) || o.ch || o.ye;
      // fille avec une autre coiffure : sous le menton, sa coiffure de base n'est pas dessinée (la nouvelle y est complète)
      x.save(); if (coupe && !peau) { x.beginPath(); x.rect(0, 0, c.width, IM3.cou); x.clip(); }
      if (!sur) { x.globalCompositeOperation = "destination-out"; x.drawImage(l[2 * k], rx, ry); x.globalCompositeOperation = "lighter"; } const piece = re ? retouche(l[2 * k + 1], l[2 * k], { ...o, A: Q[k].t ? o.A1 : o.A, ch: /^>?P_/.test(id) ? null : o.ch }, peau) : l[2 * k + 1];   // t : calque peint à la teinte 1 ; une pose ne contient pas de cheveux
      if (champ && sur) { const d = toile(); d.getContext("2d").drawImage(piece, rx, ry); affine3d(d, champ); x.drawImage(d, 0, 0); } else x.drawImage(piece, rx, ry); x.restore(); });
    c.toBlob(b => { P3D[cle] = URL.createObjectURL(b); P3B[P3D[cle]] = b; delete P3P[cle]; oublie3d(cle); document.querySelectorAll(`image[data-p3="${cle}"]`).forEach(i => i.setAttribute("href", P3D[cle])); ok(P3D[cle]); }, "image/webp", .92);
  })).catch(() => { delete P3P[cle]; if (!a._p) return o.base;   // pose absente hors ligne : la même tenue, debout
    return persoPret({ ...a, _p: null }).then(u => { document.querySelectorAll(`image[data-p3="${cle}"]`).forEach(i => i.setAttribute("href", u)); return u; }); }));
}
// → [clé, image à afficher tout de suite] : l'image de base en attendant l'assemblage, qui remplace ensuite toutes les images de cette tenue
function persoImg3d(a) { const cle = cle3d(a), o = reglages3d(a); if (P3D[cle]) return [cle, P3D[cle]]; persoPret(a); return [cle, o.base]; }
// hors ligne juste après une mise à jour : les images de base (personnage, tenue portée, badges, emblèmes, pièce de départ) sont mises en cache tôt
// (rien d'avance si l'économiseur de données est activé)
setTimeout(() => { if (!IM3.perso || !navigator.onLine || navigator.connection?.saveData) return; const a = lireAvatar(), I = IM3.images, p = posePerso(a), S = IM3.perso.sf;
  [reglages3d(a).base, IM3.perso.f, ...(a.g === "f" && S ? [S.debout, S[p] || S.debout] : []), ...[...piecesPortees(a), ...(p === "debout" ? [] : piecesPortees({ ...a, _p: p }))].map(id => IM3.calques[id.replace(">", "")]).flatMap(k => [k.p, k.m]), ...Object.keys(I).filter(k => /^(badges|emblemes_ligue|auras|titres)\//.test(k) || /^(murs\/m0|sols\/s0)$/.test(k)).map(k => I[k])].forEach(u => fetch(u).catch(() => {})); }, 6000);
// les images régénérées changent de ?v= : les anciennes versions sortent du cache « 2work-moi » (sinon il grossirait à chaque mise à jour)
setTimeout(async () => { try { if (!IM3.perso || !self.caches) return; const c = await caches.open("2work-moi"), o = IM3.perso;
  const vues = new Set([o.base, o.f, ...(o.bases || []), ...Object.values(o.sf || {}), ...Object.values(IM3.images), ...Object.values(IM3.calques).flatMap(k => [k.p, k.m])].filter(Boolean).map(u => new URL(u, location.href).href));
  for (const r of await c.keys()) if (!vues.has(r.url)) c.delete(r); } catch (e) {} }, 15000);
function persoSvg(a = lireAvatar(), e = etatVita(vitalite())[0], pose = posePerso(a)) {   // personnage en pied, dans un repère 120 × 232
  if (perso3d(a)) { const [cle, src] = persoImg3d({ ...a, _p: pose !== "debout" ? pose : null, _e: e }); return `<image data-p3="${cle}" href="${src}" x="-8" y="2" width="136" height="230" preserveAspectRatio="xMidYMax meet"/>`; }
  const p = PEAUX[a.peau] || PEAUX[1], T = article(a.tee) || article("t0"), B = article(a.bas) || article("b0"), C = article(a.chaus) || article("c0"), acc = (a.acc || []).map(article).filter(Boolean), a2 = t => acc.find(x => x[5] === t);
  const [dos, visage] = tetePerso(a, e), [, , , , , tc, tt, tm] = T, sombre = /^#(0|1|2|3)/.test(tc), enc = sombre ? "#F8FAFC" : "#0F172A", g = a2("gants"), manche = tt === 2 ? 60 : tt === 1 ? 0 : 24;
  const [ex, ey, hx, hy] = POSES_PERSO[pose] || POSES_PERSO.debout, trait = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bras = x => { const s = x < 60 ? -1 : 1, C = [x + s * ex, 104 + ey], H = [x + s * hx, 104 + hy], P = k => [C[0] + (H[0] - C[0]) * k, C[1] + (H[1] - C[1]) * k];   // épaule → coude → main
    return trait(`M${x} 104L${C}L${H}`, p, 11) + (manche === 60 ? trait(`M${x} 104L${C}L${P(.8)}`, tc, 13) : manche ? trait(`M${x} 104L${[x + s * ex * .7, 104 + ey * .7]}`, tc, 13) : "")
      + (g ? `<circle cx="${H[0]}" cy="${H[1]}" r="10" fill="${g[6]}"/><circle cx="${P(.72)[0]}" cy="${P(.72)[1]}" r="6" fill="#F8FAFC"/>` : `<circle cx="${H[0]}" cy="${H[1]}" r="6.5" fill="${p}"/>`); };
  const jambe = x => `<rect x="${x}" y="182" width="17" height="36" rx="7" fill="${B[6] ? B[5] : p}"/><path d="M${x - 3} 222q0-9 11-9t13 6q3 5-1 7h-21q-2-1-2-4z" fill="${C[5]}"/><rect x="${x - 3}" y="223" width="25" height="4" rx="2" fill="${C[6]}"/>${C[0] === "c3" ? `<rect x="${x}" y="204" width="17" height="12" fill="${C[5]}"/>` : ""}`;
  const motif = tm === 1 ? `<rect x="36" y="124" width="48" height="9" fill="${enc}" opacity=".85"/>` : tm === 2 ? `<path d="M60 116l3.6 7.6 8.2 1-6 5.8 1.5 8.2-7.3-4-7.3 4 1.5-8.2-6-5.8 8.2-1z" fill="${T[0] === "t8" ? "#7C2D12" : "#FACC15"}"/>` : tm === 3 ? `<text x="60" y="140" text-anchor="middle" font-size="24" font-weight="800" font-family="Barlow Condensed, Arial Narrow, sans-serif" fill="${enc}">10</text>` : "";
  return `${a2("cape") ? `<path d="M36 100q-20 62-12 116h72q8-54-12-116z" fill="${a2("cape")[6]}"/><path d="M36 100q24 12 48 0l3 8H33z" fill="#FACC15"/>` : ""}${dos}${tt === 2 ? `<path d="M36 100q24-22 48 0v10H36z" fill="${tc}" opacity=".85"/>` : ""}${jambe(40)}${jambe(63)}
    <path d="M37 160h46l3 30H63l-3-14-3 14H34z" fill="${B[5]}"/>
    <path d="M50 90h20v12q-10 8-20 0z" fill="${p}"/><path d="M34 102q10-6 16-4 10 8 20 0 6-2 16 4l-2 60H36z" fill="${tc}"/>${motif}
    ${a2("medaille") ? `<path d="M50 100l10 26 10-26" fill="none" stroke="#2563EB" stroke-width="4"/><circle cx="60" cy="130" r="8" fill="${a2("medaille")[6]}" stroke="#B45309" stroke-width="1.500"/>` : ""}${bras(34)}${bras(86)}
    ${a2("ceinture") ? `<rect x="35" y="154" width="50" height="11" rx="3" fill="#7C2D12"/><ellipse cx="60" cy="159.500" rx="11" ry="9" fill="${a2("ceinture")[6]}" stroke="#B45309" stroke-width="1.500"/>` : ""}
    ${a2("serviette") ? `<path d="M40 98q20 14 40 0l5 6v26h-11v-20q-14 8-28 0v20H35v-26z" fill="${a2("serviette")[6]}"/>` : ""}${visage}
    ${a2("bandeau") ? `<path d="M33 47q27-11 54 0v8q-27-11-54 0z" fill="${a2("bandeau")[6]}"/>` : ""}${a2("bonnet") ? `<path d="M33 49C33 22 72 10 92 28l7 12-8 4-6-8C76 30 64 32 87 49z" fill="${a2("bonnet")[6]}"/><path d="M31 47q29-11 58 0v9q-29-11-58 0z" fill="#F8FAFC"/><circle cx="96" cy="43" r="6" fill="#F8FAFC"/>` : ""}${a2("lunettes") ? `<g fill="none" stroke="${a2("lunettes")[6]}" stroke-width="2.4"><rect x="42" y="53" width="15" height="12" rx="4"/><rect x="63" y="53" width="15" height="12" rx="4"/><path d="M57 58h6M42 58l-8-2M78 58l8-2"/></g>` : ""}
    ${a2("casquette") ? `<path d="M32 47C31 18 89 18 88 47z" fill="${a2("casquette")[6]}"/><path d="M84 41h20q4 8-20 8z" fill="${a2("casquette")[6]}"/>` : ""}${a2("couronne") ? `<path d="M40 34l4-18 8 10 8-14 8 14 8-10 4 18z" fill="${a2("couronne")[6]}" stroke="#B45309" stroke-width="1.500" stroke-linejoin="round"/><circle cx="60" cy="27" r="2.500" fill="#DC2626"/>` : ""}${a2("aureole") ? `<ellipse cx="60" cy="14" rx="22" ry="6" fill="none" stroke="${a2("aureole")[6]}" stroke-width="4" style="filter:drop-shadow(0 0 4px ${a2("aureole")[6]})"/>` : ""}${a2("casque") ? `<path d="M30 60C28 14 92 14 90 60" fill="none" stroke="${a2("casque")[6]}" stroke-width="5"/><rect x="25" y="52" width="10" height="20" rx="5" fill="${a2("casque")[6]}"/><rect x="85" y="52" width="10" height="20" rx="5" fill="${a2("casque")[6]}"/>` : ""}`;
}
const OBJETS = {   // repère de la pièce (360 × 300, sol à partir de y = 205) ; le personnage occupe x 132 à 228 : aucun objet n'y est placé, sauf le tapis sous ses pieds
  o1: `<ellipse cx="180" cy="268" rx="96" ry="18" fill="#7C3AED"/><ellipse cx="180" cy="268" rx="96" ry="18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`,
  o2: `<path d="M322 205h24l-4 28h-16z" fill="#B45309"/><path d="M334 205q-20-30-8-54 8 24 8 54zM334 205q2-40 20-48-2 28-20 48zM334 205q-26-14-26-36 20 10 26 36z" fill="#16A34A"/>`,
  o3: `<rect x="264" y="40" width="38" height="52" rx="3" fill="#0F172A" stroke="#F8FAFC" stroke-width="3"/><path d="M270 80l9-18 6 9 5-6 7 15z" fill="#F97316"/><circle cx="292" cy="54" r="5" fill="#FACC15"/>`,
  o4: `<circle cx="283" cy="19" r="13" fill="#F8FAFC" stroke="#0F172A" stroke-width="3"/><path d="M283 19v-8M283 19l6 4" stroke="#0F172A" stroke-width="2.500" stroke-linecap="round"/>`,
  o5: `<g transform="translate(188 0)"><path d="M94 264a14 14 0 1 1 28 0 14 14 0 0 1-28 0z" fill="#1F2937"/><path d="M100 252q-4-16 8-16t8 16" fill="none" stroke="#1F2937" stroke-width="5"/><circle cx="108" cy="264" r="5" fill="#EA580C"/></g>`,
  o6: `<path d="M10 234h74M10 214h74" stroke="#64748B" stroke-width="5"/><path d="M14 207v40M80 207v40" stroke="#475569" stroke-width="5"/>${[24, 47, 70].map((x, k) => `<g fill="${["#DC2626", "#2563EB", "#16A34A"][k]}"><rect x="${x - 7}" y="202" width="5" height="12" rx="2"/><rect x="${x + 6}" y="202" width="5" height="12" rx="2"/><rect x="${x - 7}" y="222" width="5" height="12" rx="2"/><rect x="${x + 6}" y="222" width="5" height="12" rx="2"/></g><path d="M${x - 3} 208h10M${x - 3} 228h10" stroke="#CBD5E1" stroke-width="3"/>`).join("")}`,
  o7: `<rect x="318" y="246" width="32" height="44" rx="6" fill="#111827"/><circle cx="334" cy="259" r="5.500" fill="#64748B"/><circle cx="334" cy="276" r="9" fill="#64748B"/><circle cx="334" cy="276" r="4" fill="#EA580C"/>`,
  o8: `<rect x="10" y="52" width="36" height="124" rx="6" fill="#BAE6FD" stroke="#F8FAFC" stroke-width="4"/><path d="M17 150l20-80M27 166l14-56" stroke="#fff" stroke-opacity=".75" stroke-width="4"/>`,
  o9: `<rect x="54" y="40" width="42" height="52" rx="4" fill="#7DD3FC" stroke="#F8FAFC" stroke-width="5"/><path d="M75 40v52M54 66h42" stroke="#F8FAFC" stroke-width="4"/><circle cx="86" cy="53" r="6" fill="#FDE047"/>`,
  o10: `<rect x="250" y="216" width="62" height="10" rx="4" fill="#DC2626"/><path d="M258 226v20M304 226v20M251 246h14M297 246h14" stroke="#475569" stroke-width="5" stroke-linecap="round"/>`,
  o11: `<path d="M326 0v40" stroke="#CBD5E1" stroke-width="3"/><rect x="311" y="40" width="30" height="100" rx="14" fill="#B91C1C"/><rect x="311" y="62" width="30" height="8" fill="#FCA5A5"/><rect x="311" y="112" width="30" height="8" fill="#FCA5A5"/>`,
  o12: `<rect x="262" y="126" width="44" height="6" rx="2" fill="#92400E"/>${[271, 284, 297].map((x, k) => `<path d="M${x - 5} 106h10v7q0 7-5 7t-5-7zM${x - 3} 126h6l-1-6h-4z" fill="${["#F5B301", "#E2E8F0", "#D97706"][k]}"/>`).join("")}`,
  o13: `<path d="M120 62v178M240 62v178M112 240h18M232 240h18" stroke="#475569" stroke-width="7" stroke-linecap="round"/><path d="M110 112h22M228 112h22" stroke="#CBD5E1" stroke-width="5"/><rect x="103" y="97" width="8" height="30" rx="3" fill="#DC2626"/><rect x="249" y="97" width="8" height="30" rx="3" fill="#DC2626"/>`,
  o14: `<text x="60" y="27" text-anchor="middle" font-size="24" font-weight="800" font-family="Barlow Condensed, Arial Narrow, sans-serif" fill="#FDBA74" stroke="#F97316" stroke-width="1.200" style="filter:drop-shadow(0 0 6px #F97316)">2WORK</text>`,
  o15: `<path transform="translate(78 52) scale(.8)" d="M22 236h36v14q0 20-18 20t-18-20zM14 240h8v10q-8 0-8-10zM58 240h8q0 10-8 10zM35 270h10l2 12H33zM26 282h28v8H26z" fill="#F5B301" stroke="#92400E" stroke-width="1.500" stroke-linejoin="round"/>` };
// emplacement des objets 3D dans la pièce (360 × 300, sol à y = 205 ; le personnage occupe x 120 à 240) : [x, y, largeur, hauteur, devant]
// les récompenses de saison se rangent par leur nom (S1_trophee → trophee)
const SPOTS = { o14: [12, 8, 112, 30, 0], o9: [42, 44, 74, 74, 0], o8: [4, 66, 32, 132, 0], o3: [254, 30, 50, 64, 0], o4: [318, 8, 34, 34, 0], o11: [312, 40, 44, 134, 0], o12: [232, 104, 72, 44, 0],
  o13: [110, 58, 140, 172, 0], trophee: [50, 124, 62, 76, 0], o6: [4, 204, 88, 60, 0], o10: [238, 212, 74, 54, 0], o2: [314, 148, 44, 82, 0], sapin: [86, 138, 50, 90, 0],
  o1: [58, 264, 82, 30, 1], o15: [6, 230, 48, 64, 1], o5: [238, 262, 30, 32, 1], relique: [268, 234, 36, 60, 1], o7: [306, 244, 46, 52, 1] };
const spot = id => imageMoi("objets", id) && SPOTS[id in SPOTS ? id : id.split("_").pop()];
// décalage choisi au doigt : à part pour la pièce en 3D (p3), pour garder intact celui du dessin (pos)
const posObj = (B, id) => (spot(id) ? (B.p3 || {})[id] : B.pos[id]) || [0, 0];
// objet du home gym : son image 3D à son emplacement (ou, sans emplacement prévu, à la place du dessin), sinon le dessin
const BOITES = {};
function objetSvg(id) {
  const im = imageMoi("objets", id), S = spot(id); if (!im) return OBJETS[id];
  if (S) return `<image href="${im}" x="${S[0]}" y="${S[1]}" width="${S[2]}" height="${S[3]}" preserveAspectRatio="xMidYMax meet"/>`;
  if (!BOITES[id]) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden"); s.innerHTML = `<g>${OBJETS[id]}</g>`; document.body.appendChild(s);
    try { const b = s.firstChild.getBBox(); BOITES[id] = [b.x, b.y, b.width, b.height]; } catch (e) { BOITES[id] = [0, 0, 0, 0]; } s.remove(); }
  const [x, y, w, h] = BOITES[id], k = 1.15;
  return w ? `<image href="${im}" x="${x - w * (k - 1) / 2}" y="${y - h * (k - 1)}" width="${w * k}" height="${h * k}" preserveAspectRatio="xMidYMax meet"/>` : OBJETS[id];
}
function sceneSvg(a = lireAvatar(), B = lireBoutique(), part = "") {   // part : "" = tout (image à partager), "fond" = pièce sans le personnage ni le premier plan, "devant" = premier plan seul
  const M = article(B.mur) || article("m0"), S = article(B.sol) || article("s0"), o = B.obj.map(article).filter(Boolean), des = d => o.filter(x => (spot(x[0]) ? spot(x[0])[4] : x[5]) === d).map(x => `<g data-obj="${x[0]}" transform="translate(${posObj(B, x[0]).join(" ")})">${objetSvg(x[0])}</g>`).join("") + (d && typeof compagnonMoi === "function" ? compagnonMoi(B) : "");   // le compagnon se tient au premier plan
  const imMur = imageMoi("murs", M[0]), imSol = imageMoi("sols", S[0]);
  const mur = M[5] === "brique" ? `<pattern id="pMur" width="36" height="20" patternUnits="userSpaceOnUse"><rect width="36" height="20" fill="${M[6]}"/><path d="M0 10h36M0 0h36M18 0v10M0 10v10M36 10v10" stroke="${M[7]}" stroke-width="2"/></pattern>`
    : M[5] === "beton" ? `<pattern id="pMur" width="90" height="70" patternUnits="userSpaceOnUse"><rect width="90" height="70" fill="${M[6]}"/><path d="M0 69h90M89 0v70" stroke="${M[7]}" stroke-width="1.500"/><circle cx="12" cy="12" r="2" fill="${M[7]}"/><circle cx="76" cy="12" r="2" fill="${M[7]}"/></pattern>`
    : M[5] === "neon" ? `<pattern id="pMur" width="360" height="205" patternUnits="userSpaceOnUse"><rect width="360" height="205" fill="${M[6]}"/><path d="M0 150h360M0 100h360" stroke="${M[7]}" stroke-width="3" opacity=".9" style="filter:drop-shadow(0 0 5px ${M[7]})"/><path d="M0 125h360" stroke="#22D3EE" stroke-width="2" opacity=".8"/></pattern>`
    : `<linearGradient id="pMur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M[6]}"/><stop offset="1" stop-color="${M[7]}"/></linearGradient>`;
  const sol = S[5] === "dalles" ? `<pattern id="pSol" width="60" height="48" patternUnits="userSpaceOnUse"><rect width="60" height="48" fill="${S[6]}"/><rect x="30" width="30" height="24" fill="${S[7]}"/><rect y="24" width="30" height="24" fill="${S[7]}"/></pattern>`
    : `<pattern id="pSol" width="80" height="24" patternUnits="userSpaceOnUse"><rect width="80" height="24" fill="${S[6]}"/><path d="M0 23h80M30 0v12M62 12v12" stroke="${S[7]}" stroke-width="2"/></pattern>`;
  if (part === "devant") return `<svg class="scene scene-devant" viewBox="0 0 360 300" aria-hidden="true"><g class="detoure">${des(1)}</g></svg>`;
  return `<svg class="scene" viewBox="0 0 360 300" role="img" aria-label="${L("Ton personnage dans son home gym", "Your character in their home gym")}"><defs>${mur}${sol}</defs>
    <rect width="360" height="205" fill="url(#pMur)"/>${imMur ? `<image href="${imMur}" width="360" height="205" preserveAspectRatio="xMidYMid slice"/>` : ""}<rect y="205" width="360" height="95" fill="url(#pSol)"/>${imSol ? `<image href="${imSol}" y="205" width="360" height="95" preserveAspectRatio="xMidYMid slice"/>` : ""}<rect y="200" width="360" height="7" fill="#0F172A" opacity=".35"/>
    <g class="detoure">${des(0)}</g><ellipse cx="180" cy="270" rx="40" ry="7" fill="#000" opacity=".25"/>${part ? "" : `<g class="detoure"><g transform="translate(114 18) scale(1.1)"><g class="perso">${persoSvg(a)}</g></g></g><g class="detoure">${des(1)}</g>`}</svg>`;
}

// aperçu à l'image du joueur (fille, teinte, coiffure, yeux) : son personnage qui porte la pièce, cadré comme l'aperçu préparé ;
// l'aperçu générique s'affiche d'abord, puis chaque vignette est remplacée à la suite, une fois par tenue
const CADRE_AP = { tee: [237, 383], bas: [448, 400], chaus: [578, 322], acc: [-21, 692] }, VIGN = {}, VIGN_FILE = [];
let vignEnCours = false;
function apercuJoueur(x) {
  const a = lireAvatar(), f = CADRE_AP[x[1]]; if (!f || !perso3d(a) || !calque3d(x[0])) return null;
  const b = { ...a, tee: undefined, bas: undefined, chaus: undefined, acc: [], [x[1]]: x[1] === "acc" ? [x[0]] : x[0] }, cle = "v" + cle3d(b);
  if (!VIGN[cle] && !VIGN_FILE.some(v => v[0] === cle)) { VIGN_FILE.push([cle, b, f]); filerVign(); }
  return cle;
}
async function filerVign() {
  if (vignEnCours) return; vignEnCours = true;
  try { while (VIGN_FILE.length) { const [cle, b, [y, s]] = VIGN_FILE.shift();
    try { const u = await persoPret(b); if (u === reglages3d(b).base) continue;   // calque introuvable (hors ligne) : l'aperçu générique reste
      // image chargée hors du cache commun (sinon chaque assemblage resterait en mémoire), dessinée entière avec un décalage (anciens Safari)
      const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; }), c = document.createElement("canvas"), k = 320 / s, { w, h } = IM3.perso;
      c.width = c.height = 320; c.getContext("2d").drawImage(im, -(w / 2 - s / 2) * k, -y * k, w * k, h * k);
      VIGN[cle] = await new Promise((ok, ko) => c.toBlob(bl => bl ? ok(URL.createObjectURL(bl)) : ko(), "image/webp", .9));
      document.querySelectorAll(`img[data-vign="${CSS.escape(cle)}"]`).forEach(i => { i.src = VIGN[cle]; i.removeAttribute("data-vign"); }); } catch (e) {}
    await new Promise(r => setTimeout(r, 30)); } }   // rend la main entre deux vignettes (téléphones modestes)
  finally { vignEnCours = false; }
}
// vignette d'un article : son image 3D, l'aura blanche teintée, la plaque avec le titre, sinon une pastille de sa couleur
function vignetteArt(x, c) {
  const im = imageMoi({ mur: "murs", sol: "sols", obj: "objets" }[x[1]] || "calque", x[0]), au = imageMoi("auras", "aura-blanche"), pl = imageMoi("titres", "plaque-titre");
  // vêtement ou accessoire : aperçu du personnage qui le porte, cadré sur la pièce (préparé par outils/images-moi.py)
  const ap = imageMoi("apercus", x[0]); if (ap) { const v = apercuJoueur(x); return `<img src="${v && VIGN[v] || ap}"${v && !VIGN[v] ? ` data-vign="${v}"` : ""} alt="" loading="lazy" draggable="false">`; }
  if (im) return `<img src="${im}" alt="" loading="lazy" draggable="false">`;
  if (x[1] === "aura" && au) return x[0] === "u0" ? `<i class="vt-pas" style="--c:${c}"></i>` : `<i class="vt-aura" style="--aura:${c};--aura-im:url(${au})"></i>`;
  if (x[1] === "titre" && pl) return `<i class="vt-titre" style="--c:${c};--plaque:url(${pl})">${x[0] === "n0" ? "—" : L(x[2], x[3])}</i>`;
  return `<i class="vt-pas" style="--c:${c}"></i>`;
}
/* --- Écran « Moi » : la scène, le solde, puis trois rayons (Apparence, Tenue, Home gym). Un appui essaie l'article, un second l'achète. --- */
let moiVue = "tenue", essai = "";
const moiCat = {};   // catégorie ouverte dans chaque rayon (Hauts, Murs…)
const PIECE = /^(mur|sol|aura|titre)$/;   // familles rangées dans « boutique » (une seule à la fois)
const FAMILLES = { tenue: [["tee", "Hauts", "Tops"], ["bas", "Bas", "Bottoms"], ["chaus", "Chaussures", "Shoes"], ["acc", "Accessoires", "Accessories"]], style: [["aura", "Auras", "Auras"], ["titre", "Titres", "Titles"]], decor: [["mur", "Murs", "Walls"], ["sol", "Sols", "Floors"], ["obj", "Équipement et déco", "Equipment and decoration"]] };
const porte = (id, a = lireAvatar(), B = lireBoutique()) => { const f = article(id)[1]; return f === "acc" ? (a.acc || []).includes(id) : f === "obj" ? B.obj.includes(id) : PIECE.test(f) ? B[f] === id : (a[f] || { tee: "t0", bas: "b0", chaus: "c0" }[f]) === id; };
function mettre(id, a, B, forcer) {   // porte ou pose l'article (les accessoires et les objets se cumulent, un second appui les retire)
  const f = article(id)[1];
  if (f === "acc") a.acc = (a.acc || []).includes(id) ? (forcer ? a.acc : a.acc.filter(x => x !== id)) : [...(a.acc || []), id];
  else if (f === "obj") B.obj = B.obj.includes(id) ? (forcer ? B.obj : B.obj.filter(x => x !== id)) : [...B.obj, id];
  else if (PIECE.test(f)) B[f] = id; else a[f] = id;
}
function ouvrirMoi() {
  const a = lireAvatar(), B = lireBoutique(), N = niveauXp(), pts = solde(B), aE = { ...a, acc: [...(a.acc || [])] }, bE = { ...B, obj: [...B.obj] }, p = lireProfil();
  if (essai) mettre(essai, aE, bE, true);
  const carte = x => { const [id, , fr, en, prix] = x, ok = possede(id, B), mis = porte(id, a, B), R = RARETE(x), couleur = typeof x[5] === "string" && x[5][0] === "#" ? x[5] : x[6] && x[6][0] === "#" ? x[6] : "#EA580C";
    return `<button class="article f-${x[1]} r-${R[0]}${mis ? " mis" : ""}${essai === id ? " essai" : ""}" data-art="${id}"><span class="vt" style="--c:${couleur}">${vignetteArt(x, couleur)}</span><span class="rar">${L(R[1], R[2])}</span><b>${L(fr, en)}</b><small>${mis ? "✓ " + L(/obj|mur|sol/.test(x[1]) ? "Installé" : "Porté", /obj|mur|sol/.test(x[1]) ? "Installed" : "Worn") : ok ? L("À toi", "Owned") : prix === "x" ? "🏆 " + L(...EXPLOITS[id]) : prix < 0 ? "🔒 " + L("Niveau", "Level") + " " + -prix : essai === id ? (pts >= prix ? L("Acheter", "Buy") + " · ◆ " + prix : L("Il te manque", "You need") + " " + (prix - pts) + " ◆") : "◆ " + prix}</small>${BONUS[id] ? `<em>+${BONUS[id][0]} % XP · ${L(BONUS[id][2], BONUS[id][3])}</em>` : ""}</button>`; };
  const NOMS_RONDS = { ap: [L("Peau", "Skin"), [L("très claire", "very light"), L("claire", "light"), L("mate", "medium"), L("brune", "tan"), L("foncée", "dark")]], ac: [L("Cheveux", "Hair"), [L("noirs", "black"), L("châtains", "brown"), L("auburn", "auburn"), L("blonds", "blond"), L("roux", "red"), L("gris", "grey"), L("bleus", "blue"), L("roses", "pink"), L("verts", "green"), L("blancs", "white")]], ay: [L("Yeux", "Eyes"), [L("marron", "brown"), L("noisette", "hazel"), L("verts", "green"), L("bleus", "blue"), L("gris", "grey"), L("violets", "purple"), L("turquoise", "turquoise"), L("dorés", "golden")]] };
  const rond = (attr, l, sel) => l.map((c, i) => `<button class="pastille" data-${attr}="${i}" aria-pressed="${i === sel}" style="--c:${c}" aria-label="${NOMS_RONDS[attr] ? NOMS_RONDS[attr][0] + " " + NOMS_RONDS[attr][1][i] : attr + " " + (i + 1)}"></button>`).join(""), choix = (attr, l, sel) => `<div class="stepper niv-choix moi-choix">${l.map(([f, e], i) => `<button class="toggle" data-${attr}="${i}" aria-pressed="${sel === i}">${L(f, e)}</button>`).join("")}</div>`;
  const U = article(bE.aura) || article("u0"), T = article(bE.titre), q = Math.round(N.dans / N.pour * 100), vues = [["apparence", "Apparence", "Looks"], ["tenue", "Tenue", "Outfit"], ["style", "Auras et titres", "Auras & titles"], ["decor", "Home gym", "Home gym"], ["compagnon", "Compagnon", "Companion"]], glisse = moiVue === "decor" ? B.obj.length : moiVue === "compagnon" && lireCp().id && !B.sansCp;
  const pins = lireJSON("epingles", []).map(id => TROPHEES.find(t => t[0] === id)).filter(Boolean), svg = persoSvg(aE), vague = (y, o) => `<path class="vague" d="M0 ${y} q15 -5 30 0 t30 0 t30 0 t30 0 V70 H0z" opacity="${o}"/>`;
  // figurine : le dessin du personnage répété en tranches assombries derrière lui, pour qu'il ait de l'épaisseur quand il s'incline
  $("moiCorps").innerHTML = `<div class="moi-vitre${glisse ? " moi-decor" : ""}"><div class="moi-scene${U[0] === "u0" ? "" : " a-aura"}${imageMoi("auras", "aura-blanche") ? " aura-img" : ""}" style="--aura:${U[5]};--aura-im:url(${imageMoi("auras", "aura-blanche")})">${sceneSvg(aE, bE, "fond")}
      <div class="moi-fig" id="moiFig" role="img" aria-label="${L("Ton personnage : glisse pour l’incliner", "Your character: drag to tilt it")}">${[-6, -4.5, -3, -1.5].map((z, k) => `<svg class="couche" style="--z:${z}px;--l:${.3 + k * .06}" viewBox="0 0 120 232" aria-hidden="true">${svg}</svg>`).join("")}<svg class="recto detoure" viewBox="0 0 120 232" aria-hidden="true">${svg}</svg></div>${sceneSvg(aE, bE, "devant")}
      ${essai ? `<span class="moi-essai">${L("Essayage", "Trying on")}</span>` : ""}${pins.length ? `<div class="moi-pins" role="img" aria-label="${L("Badges épinglés", "Pinned badges")} : ${pins.map(t => L(t[1], t[2])).join(", ")}">${pins.map(t => medaille(t, "m")).join("")}</div>` : ""}</div></div>
    <div class="moi-haut"><button class="moi-fiche" data-niveau="1" aria-label="${L("Niveau", "Level")} ${N.n}, ${q} %. ${L("Voir le menu de niveau", "Open the level menu")}"><div class="moi-orbe"><svg viewBox="0 0 66 66" aria-hidden="true"><defs><clipPath id="moiOc"><circle cx="33" cy="33" r="29"/></clipPath></defs><circle cx="33" cy="33" r="29" class="o-fond"/><g clip-path="url(#moiOc)"><g style="transform:translateY(${Math.round((1 - q / 100) * 56) + 5}px)">${vague(0, 1)}${vague(3, .45)}</g></g><circle cx="33" cy="33" r="29" class="o-bord"/><ellipse cx="24" cy="18" rx="10" ry="5" transform="rotate(-30 24 18)" class="o-reflet"/></svg><b>${N.n}</b></div>
      <div class="moi-nom"><strong>${p.nom ? propre(p.nom) + " · " : ""}${N.nom}</strong>${T && T[0] !== "n0" ? `<span class="moi-titre${imageMoi("titres", "plaque-titre") ? " plaque" : ""}" style="--c:${T[5]};--plaque:url(${imageMoi("titres", "plaque-titre")})">${L(T[2], T[3])}</span>` : ""}<span class="moi-xp" aria-hidden="true"><i style="width:${q}%"></i></span><small>${N.dans} / ${N.pour} XP · ${L("niveau", "level")} ${N.n + 1} ${L("dans", "in")} ${N.pour - N.dans} XP</small><span class="moi-voir">${L("Voir mon niveau", "See my level")} ›</span></div>
      <p class="moi-solde">${L("à dépenser", "to spend")}<b>${imageMoi("fonds", "gemme") ? `<img class="gemme" src="${imageMoi("fonds", "gemme")}" alt="◆">` : "◆"} ${pts}</b></p></button>
    <button class="primary ar-large" data-stats="0">📊 ${L("Mes statistiques","My statistics")}</button>
    ${typeof etatJeu === "function" ? (c => `<button class="moi-ligue" data-arene="plus" style="--c1:${LIGUES[ligueDe(c.idx)][3]};--ban:url(${imageMoi("ligues", "banniere-" + LIGUES[ligueDe(c.idx)][0])})">${embleme(c.idx)}<span><small>${L("Ta ligue", "Your league")}</small><b>${nomRang(c.idx, c.pr)}</b><small>${SEUILS_PR[c.idx + 1] ? enSeances(SEUILS_PR[c.idx + 1] - c.pr) + L(" avant ", " to ") + nomRang(c.idx + 1) : L("Sommet atteint", "Peak reached")}</small></span>›</button>`)(etatJeu().cur) : ""}
    ${glisse ? `<p class="sh-aide moi-glisse">✋ ${moiVue === "decor" ? L("Fais glisser les objets pour les placer où tu veux.", "Drag the items to place them wherever you like.") : L("Fais glisser ton compagnon pour le placer où tu veux.", "Drag your companion to place it wherever you like.")} <button class="lien" data-raz="${moiVue}">${moiVue === "decor" ? L("Tout remettre en place", "Reset positions") : L("Le remettre en place", "Reset its position")}</button></p>` : ""}</div>
    <div class="moi-onglets" role="group" aria-label="${L("Rayons", "Sections")}" style="--n:${vues.length};--i:${vues.findIndex(v => v[0] === moiVue)}"><span class="goutte" aria-hidden="true"></span>${vues.map(([k, f, e]) => `<button data-vue="${k}" aria-pressed="${moiVue === k}">${L(f, e)}</button>`).join("")}</div>
    ${moiVue === "apparence" ? `<div class="carnet avatar-choix">${choix("ag", [["Garçon", "Boy"], ["Fille", "Girl"]], a.g === "f" ? 1 : 0)}<span class="champ-titre">${L("Peau", "Skin")}</span><div class="pastilles-choix">${rond("ap", PEAUX, a.peau)}</div><span class="champ-titre">${L("Couleur des cheveux", "Hair colour")}</span><div class="pastilles-choix">${rond("ac", CHEVEUX, a.chev)}</div>${perso3d(a) ? `<span class="champ-titre">${L("Couleur des yeux", "Eye colour")}</span><div class="pastilles-choix">${rond("ay", YEUX, +a.yeux || 0)}</div>` : ""}
        <span class="champ-titre">${L("Coiffure", "Hairstyle")}</span>${choix("ak", COUPES, +a.coupe || 0)}${+a.coupe > 4 || +a.coupe === 1 ? "" : `<span class="champ-titre">${L("Longueur", "Length")}</span>${choix("al", [["Courts", "Short"], ["Mi-longs", "Medium"], ["Longs", "Long"]], lonDe(a))}`}${perso3d(a) ? `${a.g === "f" ? "" : `<span class="champ-titre">${L("Barbe", "Beard")}</span>${choix("ab", BARBES, +a.barbe || 0)}`}<span class="champ-titre">${L("Taches de rousseur", "Freckles")}</span>${choix("at", [["Sans", "None"], ["Avec", "With"]], +a.rouss || 0)}` : ""}${!perso3d(a) || Object.keys(IM3.calques).some(k => k.startsWith("P_")) ? `<span class="champ-titre">${L("Pose", "Pose")}</span>${choix("ao", NOMS_POSES.map(n => n.slice(1)), Math.max(0, NOMS_POSES.findIndex(n => n[0] === (a.pose || "auto"))))}` : ""}<p class="sh-aide">${L("L’apparence est gratuite. L’expression du visage suit ta vitalité : entraîne-toi pour garder le sourire.", "Looks are free. The facial expression follows your vitality: train to keep the smile.")}</p></div>`
      : moiVue === "compagnon" ? rayonCompagnon(B) : (moiVue === "tenue" && typeof rayonLooks === "function" ? rayonLooks() : "") + (vis => (cat => `<div class="moi-cats" role="group" aria-label="${L("Catégories", "Categories")}">${FAMILLES[moiVue].map(([f, fr, en]) => `<button data-cat="${f}" aria-pressed="${f === cat}">${L(fr, en)}<small>${vis(f).filter(x => possede(x[0], B)).length}/${vis(f).length}</small></button>`).join("")}</div>
      <div class="articles">${vis(cat).map(carte).join("")}</div>`)(moiCat[moiVue] || FAMILLES[moiVue][0][0]))(f => ARTICLES.filter(x => x[1] === f && (typeof articleVisible !== "function" || articleVisible(x, B)))) + `<p class="sh-aide">${L("Un appui pour essayer, un second pour acheter. Tes XP dépensés ne font jamais baisser ton niveau. 🔒 = récompense de niveau, 🏆 = exploit, île ou ligue à atteindre. Les ◆ gagnés sur l’île et avec ta ligue s’ajoutent à ton solde.", "Tap once to try, again to buy. Spending XP never lowers your level. 🔒 = level reward, 🏆 = feat, isle or league to reach. The ◆ won on the isle and with your league add to your balance.")}</p>`}
    ${essai && article(essai) ? (x => `<div class="moi-barre"><span aria-live="polite">${L("Essayage", "Trying on")}<b>${L(x[2], x[3])}</b></span><button class="toggle contour" data-annule="1">${L("Retirer", "Remove")}</button>${x[4] > 0 ? `<button class="toggle" data-art="${x[0]}"${pts < x[4] ? " disabled" : ""}>${pts < x[4] ? L("Il manque", "Need") + " ◆ " + (x[4] - pts) : L("Acheter", "Buy") + " ◆ " + x[4]}</button>` : `<small>${x[4] === "x" ? "🏆 " + L(...EXPLOITS[x[0]]) : "🔒 " + L("Niveau", "Level") + " " + -x[4]}</small>`}</div>`)(article(essai)) : ""}
    <button class="toggle contour moi-partage" data-partage="1">📸 ${L("Partager mon personnage", "Share my character")}</button><div id="shAide"></div>`;
  // en bas de la page, après la boutique : revenir à l'accueil sans remonter jusqu'à la barre de navigation
  $("moiRetour").onclick = () => retour(() => ecran("menu", () => scrollTo(0, 0)));
  FIG.av = aE; if (ecranCourant !== "moi") { ecran("moi"); if (typeof feterRecord === "function") feterRecord(); }
  if (!FIG.raf) FIG.raf = requestAnimationFrame(figBoucle);
}
/* Figurine : s'incline au doigt jusqu'à ±35°, revient en douceur, suit un peu l'inclinaison du téléphone et se balance au repos (sauf si le téléphone demande moins d'animations) */
const FIG = { a: 0, b: 0, pris: null, raf: 0, loin: 0 }, figCalme = matchMedia("(prefers-reduced-motion: reduce)");
function figBoucle(t) {
  // la boucle s'arrête quand on quitte l'onglet (avec un délai, le temps de la transition d'écran)
  const el = $("moiFig"); FIG.loin = el && !$("moi").classList.contains("hidden") ? 0 : (FIG.loin || 0) + 1; if (!el || FIG.loin > 90) return FIG.raf = FIG.loin = 0;
  if (!FIG.pris) { const M = window.MVT || { x: 0, y: 0 }, ca = (figCalme.matches ? 0 : Math.sin(t / 1600) * 10) + M.x * 14, cb = M.y * -8;
    // au repos sans balancement ni téléphone incliné : plus rien ne bouge, la boucle s'arrête (elle repart au toucher ou à la réouverture)
    if (figCalme.matches && !M.x && !M.y && Math.abs(ca - FIG.a) + Math.abs(cb - FIG.b) < .01) { el.style.transform = ""; FIG.a = FIG.b = 0; return FIG.raf = 0; }
    FIG.a += (ca - FIG.a) * .08; FIG.b += (cb - FIG.b) * .1; }
  el.style.transform = `rotateX(${FIG.b.toFixed(2)}deg) rotateY(${FIG.a.toFixed(2)}deg)`;
  FIG.raf = requestAnimationFrame(figBoucle);
}
$("moiCorps").addEventListener("pointerdown", e => { const f = e.target.closest("#moiFig"); if (!f) return; FIG.pris = [e.clientX, e.clientY]; FIG.x0 = FIG.pris; if (!FIG.raf) FIG.raf = requestAnimationFrame(figBoucle); try { f.setPointerCapture(e.pointerId); } catch (_) {} });
$("moiCorps").addEventListener("pointermove", e => { if (!FIG.pris) return; const lim = (v, m) => Math.max(-m, Math.min(m, v));
  FIG.a = lim(FIG.a + (e.clientX - FIG.pris[0]) * .5, 35); FIG.b = lim(FIG.b - (e.clientY - FIG.pris[1]) * .25, 15); FIG.pris = [e.clientX, e.clientY]; });
["pointerup", "pointercancel"].forEach(n => $("moiCorps").addEventListener(n, e => { const bref = FIG.pris && n === "pointerup" && Math.hypot(e.clientX - FIG.x0[0], e.clientY - FIG.x0[1]) < 8; FIG.pris = null; if (bref) toucherPerso(); }));
$("moiCorps").addEventListener("click", e => { if (e.target.closest("[data-obj=cp]")) sautCompagnon(); if (e.target.closest("[data-niveau]")) ouvrirNiveau(ouvrirMoi); });
$("moiCorps").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return; const d = b.dataset, a = lireAvatar(), B = lireBoutique(), y = scrollY, fin = () => { ouvrirMoi(); scrollTo(0, y); majVitalite(); };
  if (d.vue) { moiVue = d.vue; essai = ""; ouvrirMoi(); return; }
  if (d.cat) { moiCat[moiVue] = d.cat; essai = ""; return fin(); }
  if (d.annule) { essai = ""; return fin(); }
  if (d.partage) return partagerPerso();
  if (d.cpm) { choisirCp(d.cpm === "0" ? "" : d.cpm); if (d.cpm !== "0" && B.sansCp) { delete B.sansCp; stocker("boutique", JSON.stringify(B)); } return fin(); }
  if (d.cpvoir) { if (B.sansCp) delete B.sansCp; else B.sansCp = 1; stocker("boutique", JSON.stringify(B)); return fin(); }
  if (d.raz) { if (d.raz === "compagnon") delete B.pos.cp; else { const cp = B.pos.cp; B.pos = cp ? { cp } : {}; B.p3 = {}; } stocker("boutique", JSON.stringify(B)); return fin(); }
  const reg = [["ag", "g", v => +v ? "f" : "g"], ["ap", "peau", Number], ["ac", "chev", Number], ["al", "lon", Number], ["ak", "coupe", Number], ["ay", "yeux", Number], ["ab", "barbe", Number], ["at", "rouss", Number], ["ao", "pose", v => NOMS_POSES[v][0]]].find(([k]) => d[k] !== undefined);
  // changer de personnage remet la longueur de cheveux de base (mi-longs pour la fille, courts pour le garçon)
  if (reg) { const v = reg[2](d[reg[0]]); ecrireProfil("avatar", { ...a, [reg[1]]: v, ...(reg[1] === "g" && v !== a.g ? { lon: v === "f" ? 1 : 0, lonV: 1 } : {}) }); return fin(); }
  if (!d.art) return; const id = d.art, x = article(id);
  if (possede(id, B)) { essai = ""; mettre(id, a, B); ecrireProfil("avatar", a); stocker("boutique", JSON.stringify(B)); return fin(); }
  if (essai !== id) { essai = id; return fin(); }   // premier appui : essayage
  if (!(x[4] > 0) || solde(B) < x[4]) return;   // récompense de palier : seulement à essayer tant que le niveau n'est pas atteint
  B.a.push(id); mettre(id, a, B, true); essai = ""; ecrireProfil("avatar", a); stocker("boutique", JSON.stringify(B));   // second appui : achat, et l'article est porté
  [659, 880, 1319].forEach((f, i) => bip(f, 160, .14, "triangle", i * .09)); vibrer([40, 40, 80]); fin();
});
/* Home gym : faire glisser un objet pour le déplacer (rayons Home gym et Compagnon) ; le décalage est gardé dans boutique.pos */
{ let g = null, x0 = 0, y0 = 0, d0 = [0, 0], k = 1, bb = null;
  $("moiCorps").addEventListener("pointerdown", e => { const o = moiVue === "decor" ? e.target.closest("[data-obj]") : moiVue === "compagnon" && e.target.closest("[data-obj=cp]"); if (!o) return;
    g = o; k = 360 / g.ownerSVGElement.getBoundingClientRect().width; x0 = e.clientX; y0 = e.clientY; d0 = posObj(lireBoutique(), g.dataset.obj); bb = g.getBBox(); g.setPointerCapture(e.pointerId); e.preventDefault(); });
  $("moiCorps").addEventListener("pointermove", e => { if (!g) return; const lim = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)));
    g.dataset.d = [lim(d0[0] + (e.clientX - x0) * k, -bb.x, 360 - bb.x - bb.width), lim(d0[1] + (e.clientY - y0) * k, -bb.y, 300 - bb.y - bb.height)]; g.setAttribute("transform", `translate(${g.dataset.d.replace(",", " ")})`); });
  const lacher = () => { if (!g) return; if (g.dataset.d) { const B = lireBoutique(), v = g.dataset.d.split(",").map(Number); if (spot(g.dataset.obj)) B.p3 = { ...B.p3, [g.dataset.obj]: v }; else B.pos[g.dataset.obj] = v; stocker("boutique", JSON.stringify(B)); } g = null; };
  $("moiCorps").addEventListener("pointerup", lacher); $("moiCorps").addEventListener("pointercancel", lacher); }
/* Carte à partager : la pièce et le personnage dessinés sur une image 1080 × 1350, avec le niveau */
// une image SVG transformée en image ne charge rien d'extérieur : chaque image de la pièce y est recopiée en données
async function svgAutonome(s) {
  for (const u of new Set([...s.matchAll(/href="((?:img\/|blob:)[^"]+)"/g)].map(m => m[1])))
    try { const b = P3B[u] || await (await fetch(u)).blob(), d = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); s = s.split(`href="${u}"`).join(`href="${d}"`); } catch (e) {}
  return s;
}
async function partagerPerso() {
  const N = niveauXp(), p = lireProfil(), img = new Image();
  img.onload = () => { const { c, x, T1, T2 } = toileCarte(1350, [[0, "#EA580C"], [1, "#1C1210"]], []);
    x.drawImage(img, 40, 170, 1000, 833); x.font = `800 96px ${T1}`; x.fillText((p.nom ? p.nom + " · " : "") + L("NIVEAU", "LEVEL") + " " + N.n, 540, 1130); x.font = `600 52px ${T2}`; x.fillText(N.nom + " · " + N.xp + " XP", 540, 1205);
    c.toBlob(b => envoyer(b, "2work-personnage.jpg", "image/jpeg", L(`Mon personnage 2 WORK : niveau ${N.n}, ${N.xp} XP gagnés en m’entraînant 🏆 Gratuit et sans pub, essaie : `, `My 2 WORK character: level ${N.n}, ${N.xp} XP earned by training 🏆 Free and ad-free, try it: `) + location.origin + location.pathname).then(r => { if (r === "telecharge" && $("shAide")) $("shAide").innerHTML = `<p class="sh-ok">${L("Image enregistrée dans tes téléchargements.", "Image saved to your downloads.")}</p>`; }), "image/jpeg", .92); };
  if (perso3d(lireAvatar())) await persoPret(lireAvatar());
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(await svgAutonome(sceneSvg().replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="900" `)));
}
$("nMoi").onclick = () => { if (ecranCourant !== "moi") { essai = ""; ouvrirMoi(); } };
$("moiTitre").textContent = L("Moi", "Me"); $("nMoi").querySelector("span").textContent = L("Moi", "Me");
