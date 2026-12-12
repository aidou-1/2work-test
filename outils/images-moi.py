#!/usr/bin/env python3
"""Prépare les images 3D de l'onglet Moi (générées à partir du personnage de référence) pour l'appli.
Usage : python3 outils/images-moi.py <dossier 04_a_rendre> <image de référence du personnage>
- Vêtements et accessoires : le calque = ce qui diffère du personnage de référence (même pose, même cadrage),
  découpé en un « patch » WebP et un masque PNG (zone à remplacer, bords adoucis), recadrés à leur rectangle.
- Murs, sols, objets, badges, emblèmes, aura, plaque : redimensionnés en WebP.
- Écrit js/images-moi.js (IMAGES_MOI) : chemins, rectangles des calques, cadrage commun. Rien d'autre n'est modifié."""
import sys, os, re, json, glob, hashlib
import numpy as np, cv2
from PIL import Image
SRC, REF = sys.argv[1], sys.argv[2]
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(RACINE, "img", "moi")
H_PERSO, MARGE = 900, 12
ref = np.array(Image.open(REF).convert("RGBA"))
a = ref[..., 3] > 40; ys, xs = np.where(a)
X0, YP, X1, Y1 = max(0, xs.min() - MARGE), max(0, ys.min() - MARGE), min(ref.shape[1], xs.max() + MARGE), min(ref.shape[0], ys.max() + MARGE)
# cadre plus haut que la tête : couronne, auréole ou casquette dépassent ; les zones de découpage restent calées sur le corps (YP)
Y0 = max(0, YP - 48)
K = H_PERSO / (Y1 - Y0); W_PERSO = round((X1 - X0) * K)
cadre = lambda img: cv2.resize(img[Y0:Y1, X0:X1], (W_PERSO, H_PERSO), interpolation=cv2.INTER_AREA)
sauve = lambda arr, chemin, q=86: (os.makedirs(os.path.dirname(chemin), exist_ok=True), Image.fromarray(arr).save(chemin, "WEBP" if chemin.endswith(".webp") else "PNG", **({"quality": q, "method": 6} if chemin.endswith(".webp") else {})))
M = {"perso": {"base": "img/moi/perso/base.webp", "w": W_PERSO, "h": H_PERSO}, "calques": {}, "images": {}}
sauve(cadre(ref), os.path.join(OUT, "perso", "base.webp"))
# zone où chaque catégorie a le droit de changer l'image (en fraction de la hauteur du personnage) : le générateur d'images laisse de petites
# différences de rendu ailleurs, qui feraient des taches une fois les calques superposés
ZONES = {"hauts": (.33, .66), "bas": (.56, .92), "chaussures": (.80, 1.0), "accessoires": (0, 1.0)}
# bandes remplacées entièrement (sous les mains et la taille, seuls les jambes et les pieds y sont) : plus sûr qu'une comparaison
# pixel à pixel aux frontières jambe / chaussure
BANDES = {"bas": (.68, .84), "chaussures": (.84, 1.0)}
def masqueVetement(im, cat):
    z0, z1 = ZONES[cat]; h = Y1 - YP; hors = np.zeros(ref.shape[:2], bool); hors[:int(YP + z0 * h) if z0 else 0] = True; hors[int(YP + z1 * h):] = True
    # accessoire : le générateur d'images retouche souvent un peu le reste de la tenue ; seul un vrai changement de couleur compte
    seuil = 90 if cat == "accessoires" else 25
    d = (np.abs(im[..., :3].astype(np.int16) - ref[..., :3]).sum(-1) > seuil) | (np.abs(im[..., 3].astype(np.int16) - ref[..., 3]) > 40)
    d[hors] = False
    d = cv2.morphologyEx(d.astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    d = cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    # on ne garde que les grandes zones (le vêtement), pas les îlots de bruit
    n, lab, st, _ = cv2.connectedComponentsWithStats(d, 8)
    if n > 1:
        grand = st[1:, cv2.CC_STAT_AREA].max(); garde = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= max(1500, grand * .04)]
        d = np.isin(lab, garde).astype(np.uint8) * 255
    if cat == "accessoires":
        # ce que le générateur d'images a seulement redessiné un peu plus loin (texte, pli) existe déjà à quelques pixels près : ignoré
        pres = np.full(ref.shape[:2], 999, np.int16); ri = ref[..., :3].astype(np.int16); ii = im[..., :3].astype(np.int16)
        for dy in range(-6, 7, 2):
            for dx in range(-6, 7, 2):
                pres = np.minimum(pres, np.abs(ii - np.roll(ri, (dy, dx), (0, 1))).sum(-1))
        d[(pres < 45) & (im[..., 3] > 200)] = 0
        # on ne garde que ce qui entoure un changement franc (gant sur la peau ou le fond), pas l'éclairage retouché
        cr = ((np.abs(im[..., :3].astype(np.int16) - ref[..., :3]).sum(-1) > 200) | (np.abs(im[..., 3].astype(np.int16) - ref[..., 3]) > 100)) & ~hors
        cr = cv2.morphologyEx(cr.astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(cr, 8)
        cr = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 800]).astype(np.uint8) * 255
        zone = cv2.dilate(cr, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71))); d &= zone
    # trous bouchés (couleur du vêtement proche de celle d'origine) pour qu'aucun calque dessous ne transparaisse
    plein = cv2.copyMakeBorder(d, 1, 1, 1, 1, cv2.BORDER_CONSTANT, 0); cv2.floodFill(plein, None, (0, 0), 128); trou = (plein[1:-1, 1:-1] == 0).astype(np.uint8)
    if cat == "accessoires":
        # un accessoire peut entourer une zone intacte (serviette autour du cou) : seuls les petits trous sont bouchés
        n, lab, st, _ = cv2.connectedComponentsWithStats(trou, 8); trou = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 2500]).astype(np.uint8)
    d[trou > 0] = 255
    # les traits fins qui touchent le vêtement (bord de l'ancienne chaussure, liseré) : ajoutés de proche en proche
    brut = ((np.abs(im[..., :3].astype(np.int16) - ref[..., :3]).sum(-1) > (60 if cat == "accessoires" else 25)) & ~hors).astype(np.uint8) * 255
    for _ in range(2 if cat == "accessoires" else 4): d = np.maximum(d, cv2.dilate(d, np.ones((5, 5), np.uint8)) & brut)
    # ce que le nouvel élément efface (silhouette plus fine) fait toujours partie du calque
    efface = (ref[..., 3] > 100) & (im[..., 3] < 60) & ~hors
    if cat == "accessoires": efface &= zone > 0
    d[cv2.dilate(efface.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 255
    if cat == "accessoires":
        # dernier tri : les petits morceaux isolés (lettres redessinées) ne font pas partie de l'accessoire
        n, lab, st, _ = cv2.connectedComponentsWithStats((d > 0).astype(np.uint8), 8)
        d = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 2500]).astype(np.uint8) * 255
    sil = (ref[..., 3] > 0) | (im[..., 3] > 0)
    if cat in BANDES:
        b0, b1 = BANDES[cat]; ya, yb = int(YP + b0 * h), int(YP + b1 * h)
        d[ya:yb][sil[ya:yb]] = 255
        # sous la bande du bas (vers la chaussure) : seulement ce qui change vraiment, au pixel (le bas du jogging)
        if cat == "bas":
            fort = ((np.abs(im[yb:, :, :3].astype(np.int16) - ref[yb:, :, :3]).sum(-1) > 70) & ~hors[yb:]).astype(np.uint8) * 255
            d[yb:] = cv2.dilate(cv2.morphologyEx(fort, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((2, 2), np.uint8))
    d = cv2.dilate(d, np.ones((3, 3), np.uint8)); m = cv2.GaussianBlur(d, (0, 0), 1.2)
    # fondu de 24 px au-dessus de chaque bande : la peau retouchée par le générateur d'images se mêle à celle d'origine, sans trait
    if cat in BANDES:
        ya = int(YP + BANDES[cat][0] * h)
        for k in range(24):
            r = ya - 24 + k; m[r][sil[r]] = np.maximum(m[r][sil[r]], int(255 * (k + 1) / 25))
    return m
def sansCouture(im):
    # le générateur d'images laisse parfois un trait fin et sombre au bord de sa retouche (ex. au mollet) : remplacé par l'image d'origine
    lum = lambda x: cv2.cvtColor(x[..., :3], cv2.COLOR_RGB2GRAY)
    l1, l0 = lum(im), lum(ref)
    for k in [(1, 9), (9, 1)]:
        bh1 = cv2.morphologyEx(l1, cv2.MORPH_BLACKHAT, np.ones(k, np.uint8)); bh0 = cv2.morphologyEx(l0, cv2.MORPH_BLACKHAT, np.ones(k, np.uint8))
        # seulement là où l'image n'a pas changé autour (peau, fond) : jamais sur le vêtement lui-même
        proche = np.abs(cv2.GaussianBlur(im[..., :3], (0, 0), 4).astype(np.int16) - cv2.GaussianBlur(ref[..., :3], (0, 0), 4)).sum(-1) < 40
        trait = (bh1.astype(np.int16) - bh0 > 22) & (im[..., 3] > 200) & (ref[..., 3] > 200) & proche
        trait = cv2.dilate(trait.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        # seulement les traits longs (une couture), pas les détails du vêtement
        n, lab, st, _ = cv2.connectedComponentsWithStats(trait.astype(np.uint8), 8)
        for i in range(1, n):
            lg = max(st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT])
            if lg >= 25 and st[i, cv2.CC_STAT_AREA] <= 6 * lg:
                im[lab == i] = ref[lab == i]
    return im
COU = YP + int(.335 * (Y1 - YP))
def cheveuxIris(im, iris=True):
    """Cheveux (et sourcils) : brun foncé saturé dans la tête et les mèches qui en descendent ; iris : couleur dans le disque de chaque œil."""
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2HSV_FULL).astype(int); Hh, S, V = hsv[..., 0] * 360 // 256, hsv[..., 1] / 255, hsv[..., 2] / 255; op = im[..., 3] > 150
    ir = np.zeros(op.shape, bool)
    if iris:
        scl = op & (V > .8) & (S < .18); scl[:YP + int(.17 * (Y1 - YP))] = False; scl[YP + int(.31 * (Y1 - YP)):] = False
        n, lab, st, _ = cv2.connectedComponentsWithStats(scl.astype(np.uint8), 8)
        yy, xx = np.ogrid[:op.shape[0], :op.shape[1]]
        for i in sorted(range(1, n), key=lambda i: -st[i, 4])[:2]:
            x, y, w, h = st[i, :4]; r = int(max(w, h) * .62)
            ir |= ((xx - x - w // 2) ** 2 + (yy - y - h // 2) ** 2 < r * r) & ~scl & (S > .3) & (V > .1) & (V < .9) & ((Hh < 45) | (Hh > 340))
        ir = cv2.morphologyEx(ir.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    ch = op & (S > .35) & (V < .62) & ((Hh < 40) | (Hh > 345)) & ~ir; ch[YP + int(.62 * (Y1 - YP)):] = False
    ch = cv2.morphologyEx(ch.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # seules les mèches reliées à la chevelure du haut de la tête comptent (pas les ombres du col)
    n, lab, st, _ = cv2.connectedComponentsWithStats(ch, 8); garde = [i for i in range(1, n) if st[i, cv2.CC_STAT_TOP] < COU and st[i, 4] > 60]
    ch = np.isin(lab, garde).astype(np.uint8); ch = cv2.morphologyEx(ch, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) > 0
    return ch & op, ir
# --- couleurs de la peau de référence (pour repérer la peau dans un calque et la passer à la teinte choisie) ---
qc = lambda im: (im[..., 0].astype(np.int32) >> 3) * 1024 + (im[..., 1].astype(np.int32) >> 3) * 32 + (im[..., 2].astype(np.int32) >> 3)
TEINTES = [np.array(Image.open(f).convert("RGBA")) for f in sorted(glob.glob(os.path.join(SRC, "peaux", "garcon-peau-*.png")))]
GAMME = None; AFF = []
# teintes réalistes : clarté régulière du très clair au très foncé, saturation de vraie peau (les images générées sortaient rose,
# orange, et deux teintes presque pareilles) ; cible = médiane de la peau en Lab : clarté, saturation (chroma), angle de teinte
CIBLES = [(72, 31, 60), (63, 37, 63), (53, 39, 61), (42, 36, 57), (30, 28, 53)]
def versLab(px): return cv2.cvtColor(px.reshape(-1, 1, 3).astype(np.float32) / 255, cv2.COLOR_RGB2LAB).reshape(-1, 3)
def corrigePeau(T, mask, cible):
    """déplace la peau de T (masque doux 0..1) vers la cible : clarté mise à l'échelle, teinte tournée, saturation mise à l'échelle,
    pour garder ombres et reflets"""
    lab = versLab(T[..., :3][mask > .5]); L0 = np.median(lab[:, 0]); a0, b0 = np.median(lab[:, 1]), np.median(lab[:, 2])
    C0, h0 = np.hypot(a0, b0), np.arctan2(b0, a0); Lc, Cc, hc = cible
    full = versLab(T[..., :3]); L, A, B = full[:, 0] * (Lc / L0), full[:, 1], full[:, 2]
    # le blanc des yeux, les dents et les contours presque noirs ne sont pas de la peau : ils gardent leur couleur
    mask = mask * np.clip((np.hypot(A, B) - 6) / 8, 0, 1).reshape(mask.shape) * np.clip((full[:, 0] - 12) / 10, 0, 1).reshape(mask.shape)
    r, ang = np.hypot(A, B) * (Cc / C0), np.arctan2(B, A) + (np.radians(hc) - h0)
    rgb = cv2.cvtColor(np.c_[np.clip(L, 0, 100), r * np.cos(ang), r * np.sin(ang)].reshape(T.shape[0], T.shape[1], 3).astype(np.float32), cv2.COLOR_LAB2RGB)
    out = T.copy(); w = mask[..., None]; out[..., :3] = np.clip(T[..., :3] * (1 - w) + rgb * 255 * w, 0, 255).astype(np.uint8); return out
def peauCommune(L5, R):
    """peau = ce qui change beaucoup entre la teinte la plus claire et la plus foncée (habits et cheveux restent pareils), en masque doux"""
    pe = ((np.abs(L5[0][..., :3].astype(np.int16) - L5[4][..., :3]).sum(-1) > 80) & (R[..., 3] > 200)).astype(np.uint8)
    pe = cv2.morphologyEx(pe, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # zones de peau pleines : trous bouchés (reflets, sourcils, yeux : la clarté et la saturation les protègent ensuite)
    pe = cv2.morphologyEx(pe, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    cs, _ = cv2.findContours(pe, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); pe = cv2.drawContours(np.zeros_like(pe), [c for c in cs if cv2.contourArea(c) > 300], -1, 1, -1) & (R[..., 3] > 200)
    return cv2.GaussianBlur(cv2.dilate(pe, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.5)
if len(TEINTES) == 5:
    mp = peauCommune(TEINTES, ref); TEINTES = [corrigePeau(T, mp, CIBLES[k]) for k, T in enumerate(TEINTES)]
    # la peau = ce qui change dans les 4 teintes éloignées de la référence ; la teinte k = une transformation affine des couleurs de la référence
    pe = ref[..., 3] > 220
    for k in (0, 1, 3, 4): pe &= np.abs(TEINTES[k][..., :3].astype(np.int16) - ref[..., :3]).sum(-1) > 30
    pe = cv2.morphologyEx(pe.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    X = np.c_[ref[pe][:, :3] / 255., np.ones(pe.sum())]
    AFF = [np.linalg.lstsq(X, T[pe][:, :3] / 255., rcond=None)[0].T.round(4).tolist() for T in TEINTES]
    c = np.bincount(qc(ref)[pe], minlength=32768); hors = (ref[..., 3] > 200) & ~(cv2.dilate(pe.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    cn = np.bincount(qc(ref)[hors], minlength=32768); g = (c >= 3) & ~((cn > c) & (cn > 4))
    from scipy.ndimage import binary_dilation
    GAMME = binary_dilation(g.reshape(32, 32, 32), iterations=1).reshape(-1)
    # gamme élargie (ombres et reflets de la peau) : n'est retenue que reliée à une zone de peau sûre
    GAMME3 = binary_dilation(g.reshape(32, 32, 32), iterations=3).reshape(-1)
    # la peau sûre d'un calque est près de la peau de la référence (jambes, bras, mains, cou) : pas sur un short ou un poignet de gant
    PRES = cv2.dilate(pe.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (91, 91))) > 0
def peauDe(im, ch, ir, pres=True):
    """Peau visible dans une image à la teinte de référence : couleurs sûres de la peau (sans les semelles ni les petits îlots), étendues aux ombres
    et reflets qui les touchent ; dans la tête, tout ce qui a une couleur chair et n'est ni cheveux ni iris (visage, oreilles, cou)."""
    if GAMME is None: return np.zeros(im.shape[:2], bool)
    op = im[..., 3] > 100; bas = YP + int(.9 * (Y1 - YP)); q = qc(im)
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2HSV_FULL).astype(int); Hh, S, V = hsv[..., 0] * 360 // 256, hsv[..., 1] / 255, hsv[..., 2] / 255
    # dans une pose, les bras ont bougé : la peau sûre n'est plus cherchée seulement près de celle de la référence
    p = GAMME[q] & op & ~ch & (PRES if pres else True) & (S > .25); p[bas:] = False
    p = cv2.morphologyEx(p.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(p, 8); sur = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 150])
    # ombres et reflets de peau : teinte orangée peu saturée (pas le rouge d'un short, ni l'or d'une couronne, ni un t-shirt orange vif)
    tonP = (Hh >= 10) & (Hh <= 42) & (S > .18) & (S < .7) & (V > .45)
    large = GAMME3[q] & tonP & op & ~ch & ~ir; large[bas:] = False
    n, lab, st, _ = cv2.connectedComponentsWithStats(large.astype(np.uint8), 8); p = np.isin(lab, np.unique(lab[sur])[1:]) | sur
    chair = (((Hh <= 45) | (Hh >= 340)) & (S > .1) & (S < .7) & (V > .35)) & op & ~ch & ~ir; chair[COU:] = False
    return p | chair
def ecrireCalque(idf, im, m, drap=None):
    """im, m, drap (peau, iris, cheveux) à la taille de la référence → patch WebP + masque PNG recadrés (drapeaux : 0 dans R, G ou B)."""
    im_c, m_c = cadre(im), cadre(m); yy, xx = np.where(m_c > 8)
    if not len(xx): print("  ! aucun changement :", idf); return None
    x, y, x2, y2 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
    patch = im_c[y:y2, x:x2].copy(); patch[..., 3] = (patch[..., 3].astype(np.uint16) * m_c[y:y2, x:x2] // 255).astype(np.uint8)
    masque = np.full((y2 - y, x2 - x, 4), 255, np.uint8); masque[..., 3] = m_c[y:y2, x:x2]
    if drap is not None:
        for k in range(3): masque[..., k] = np.where(cadre(drap[k].astype(np.uint8) * 255)[y:y2, x:x2] > 127, 0, 255)
    sauve(patch, os.path.join(OUT, "calques", idf + ".webp")); sauve(masque, os.path.join(OUT, "calques", idf + "-m.png"))
    M["calques"][idf] = {"r": [int(x), int(y), int(x2 - x), int(y2 - y)], "p": f"img/moi/calques/{idf}.webp", "m": f"img/moi/calques/{idf}-m.png"}
    print("  calque", idf, M["calques"][idf]["r"]); return im_c
def drapeaux(im, pres=True):
    ch, ir = cheveuxIris(im); return [peauDe(im, ch, ir, pres), ir, ch]
DEBARDEURS = {"t2", "t4"}   # hauts sans manches : épaules nues
TETE = re.compile(r"^(a1|a3|a4|a5|a8|a9|L2b|N\d+_bonnet|S\d+_acc|[a-z]+_acc)$")   # même liste que TETE3D (js/moi.js)
VISAGES = {}
def visage(dessous, nom):
    """zone du visage du personnage de dessous (enveloppe de sa peau au-dessus du cou) : sourcils et cils y restent"""
    k = nom
    if k not in VISAGES:
        p = peauDe(dessous, *cheveuxIris(dessous)).astype(np.uint8); p[COU:] = 0; z = np.zeros_like(p); pts = cv2.findNonZero(p)
        if pts is not None: cv2.fillConvexPoly(z, cv2.convexHull(pts), 1)
        VISAGES[k] = cv2.erode(z, np.ones((9, 9), np.uint8)) > 0
    return VISAGES[k]
def sansCheveux(idf, im, m, dessous, nom):
    """accessoire de tête : les mèches de la coiffure par défaut restées autour sortent du calque,
    pour que la coiffure choisie reste visible sous le chapeau ou la couronne"""
    if not TETE.match(idf): return m
    ch = cheveuxIris(im)[0]
    m = m.copy(); m[(cv2.dilate(ch.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~visage(dessous, nom)] = 0; return cv2.GaussianBlur(m, (3, 3), 0)
# ordre de superposition : chaussures, bas, haut, accessoires
for cat in ["chaussures", "bas", "hauts", "accessoires"]:
    for f in sorted(glob.glob(os.path.join(SRC, cat, "*.png"))):
        idf = os.path.splitext(os.path.basename(f))[0]; im = np.array(Image.open(f).convert("RGBA"))
        if im.shape != ref.shape: print("  ! taille différente, ignoré :", f); continue
        # restes à demi transparents de l'ancienne silhouette (halo autour d'un gant, d'une chaussure) : effacés,
        # sauf le liseré lissé qui touche une partie opaque
        semi = (im[..., 3] > 0) & (im[..., 3] < 200); opaque = cv2.dilate((im[..., 3] >= 200).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        im[semi & ~opaque, 3] = 0
        im = sansCouture(im)
        m = masqueVetement(im, cat)
        if cat == "accessoires": m = sansCheveux(idf, im, m, ref, "garcon")
        im_c = ecrireCalque(idf, im, m, drapeaux(im, idf not in DEBARDEURS))
        if im_c is None: continue
        # aperçu de boutique : le personnage qui porte la pièce, cadré sur elle (carré 320 px, transparent hors de l'image)
        h = {"hauts": (237, 383), "bas": (448, 400), "chaussures": (578, 322), "accessoires": (-21, 692)}[cat]
        car = np.zeros((h[1], h[1], 4), np.uint8); x0 = W_PERSO // 2 - h[1] // 2
        sy, sx = slice(max(0, h[0]), min(H_PERSO, h[0] + h[1])), slice(max(0, x0), min(W_PERSO, x0 + h[1]))
        car[sy.start - h[0]:sy.stop - h[0], sx.start - x0:sx.stop - x0] = im_c[sy, sx]
        sauve(cv2.resize(car, (320, 320), interpolation=cv2.INTER_AREA), os.path.join(OUT, "apercus", idf + ".webp"))
        M["images"][f"apercus/{idf}"] = f"img/moi/apercus/{idf}.webp"
# --- apparence 3D : bases par teinte de peau, têtes de fille par teinte, coiffures, accessoires de la fille ---
FIL = glob.glob(os.path.join(SRC, "perso", "fille*.png")); FIL = np.array(Image.open(FIL[0]).convert("RGBA")) if FIL else None
def tete(im, dessous, ch):
    """Toute la tête au-dessus du cou, plus ce qui diffère de « dessous » plus bas (cheveux sur les épaules)."""
    # tout ce qui reste du personnage du dessous (même ses bords fondus) est effacé ; l'image du dessus compte à partir d'une opacité nette
    sil = cv2.dilate(((im[..., 3] > 40) | (dessous[..., 3] > 0)).astype(np.uint8) * 255, np.ones((5, 5), np.uint8)); m = np.zeros(ref.shape[:2], np.uint8); m[:COU] = sil[:COU]
    dif = ((np.abs(im[..., :3].astype(np.int16) - dessous[..., :3]).sum(-1) > 40) | (np.abs(im[..., 3].astype(np.int16) - dessous[..., 3]) > 40)).astype(np.uint8) * 255
    dif[:COU] = 0; dif[YP + int(.62 * (Y1 - YP)):] = 0
    # sous le cou, seuls les cheveux comptent (le générateur d'images redessine un peu les mains et les bras d'une image à l'autre)
    dif &= cv2.dilate(ch.astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
    dif = cv2.morphologyEx(cv2.morphologyEx(dif, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return cv2.GaussianBlur(np.maximum(m, dif), (0, 0), 1.2)
if len(TEINTES) == 5:
    chG, irG = cheveuxIris(ref)
    M["perso"]["bases"] = []
    for k, T in enumerate(TEINTES):
        sauve(cadre(T), os.path.join(OUT, "perso", f"base-{k}.webp")); M["perso"]["bases"].append(f"img/moi/perso/base-{k}.webp")
    # drapeaux de la base (mêmes pour les 5 teintes : images alignées au pixel près) : iris en G, cheveux en B
    fb = np.full(ref.shape[:2] + (4,), 255, np.uint8); fb[irG, 1] = 0; fb[chG, 2] = 0; sauve(cadre(fb), os.path.join(OUT, "perso", "base-f.png"))
    M["perso"]["f"] = "img/moi/perso/base-f.png"; M["perso"]["aff"] = AFF
    if FIL is not None:
        chF, irF = cheveuxIris(FIL); vide = np.zeros(chF.shape, bool)
        TF = [np.array(Image.open(f).convert("RGBA")) for f in sorted(glob.glob(os.path.join(SRC, "peaux", "fille-peau-*.png")))]
        if len(TF) == 5: mf = peauCommune(TF, TF[2]) * (np.arange(ref.shape[0]) < COU + 40)[:, None]; TF = [corrigePeau(T, mf, CIBLES[k]) for k, T in enumerate(TF)]
        for k, T in enumerate(TF if len(TF) == 5 else []):
            ecrireCalque(f"_fille{k}", T, tete(T, TEINTES[k], chF), [vide, irF, chF])
for g, R0 in [("garcon", ref), ("fille", FIL)]:
    if R0 is None: continue
    chR, _ = cheveuxIris(R0, False)
    for f in sorted(glob.glob(os.path.join(SRC, "cheveux", g + "-*.png"))):
        c = os.path.splitext(os.path.basename(f))[0].split("-", 1)[1]; im = np.array(Image.open(f).convert("RGBA"))
        if im.shape != ref.shape: print("  ! taille différente, ignoré :", f); continue
        # la coiffure : ce qui change par rapport à la référence de ce personnage (cheveux ajoutés ou retirés), dans la tête et les épaules
        d = ((np.abs(im[..., :3].astype(np.int16) - R0[..., :3]).sum(-1) > 25) | (np.abs(im[..., 3].astype(np.int16) - R0[..., 3]) > 40)).astype(np.uint8) * 255
        d[YP + int(.62 * (Y1 - YP)):] = 0
        ch, _ = cheveuxIris(im, False)
        # sous le cou, seuls les cheveux ajoutés ou retirés comptent (pas les mains redessinées)
        d[COU:] &= cv2.dilate((ch | chR).astype(np.uint8) * 255, np.ones((15, 15), np.uint8))[COU:]
        d = cv2.morphologyEx(cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(d, 8); d = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 1500]).astype(np.uint8) * 255
        d = np.maximum(d, (cv2.dilate(chR.astype(np.uint8) * 255, np.ones((7, 7), np.uint8)) & ((im[..., 3] < 60) * 255).astype(np.uint8)))
        ecrireCalque(f"h_{g}_{c}", im, cv2.GaussianBlur(d, (0, 0), 1.5), drapeaux(im))
# expressions du visage (vitalité) : seul le visage change, au-dessus du cou
for f in sorted(glob.glob(os.path.join(SRC, "expressions", "*.png"))):
    g, e = os.path.splitext(os.path.basename(f))[0].split("-", 1); R0 = FIL if g == "fille" else ref
    im = np.array(Image.open(f).convert("RGBA"))
    if R0 is None or im.shape != ref.shape: continue
    d = ((np.abs(im[..., :3].astype(np.int16) - R0[..., :3]).sum(-1) > 20)).astype(np.uint8) * 255; d[COU:] = 0
    d = cv2.morphologyEx(cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(d, 8); d = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 300]).astype(np.uint8) * 255
    ecrireCalque(f"x_{g}_{e}", im, cv2.GaussianBlur(cv2.dilate(d, np.ones((9, 9), np.uint8)), (0, 0), 3), drapeaux(im))
# poses : le haut du corps (bras et haut porté) dans chaque pose ; tête et jambes restent celles de la référence
def masquePose(im, dessous):
    d = ((np.abs(im[..., :3].astype(np.int16) - dessous[..., :3]).sum(-1) > 25) | (np.abs(im[..., 3].astype(np.int16) - dessous[..., 3]) > 40)).astype(np.uint8) * 255
    d[YP + int(.66 * (Y1 - YP)):] = 0
    d = cv2.morphologyEx(cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(d, 8); d = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 1500]).astype(np.uint8) * 255
    plein = cv2.copyMakeBorder(d, 1, 1, 1, 1, cv2.BORDER_CONSTANT, 0); cv2.floodFill(plein, None, (0, 0), 128); trou = (plein[1:-1, 1:-1] == 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(trou, 8); d[np.isin(lab, [i for i in range(1, n) if st[i, 4] < 6000])] = 255
    return cv2.GaussianBlur(d, (0, 0), 1.2)
# bras levés près de la tête : copie « _b » du haut de chaque calque de pose, posée après la coiffure (sinon une coiffure longue ou afro les efface)
RAMPE = np.clip((YP + int(.40 * (Y1 - YP)) - np.arange(ref.shape[0])) / 24, 0, 1)[:, None]
def ecrirePose(idf, im, m, drap):
    ecrireCalque(idf, im, m, drap); mb = (m * RAMPE * (im[..., 3] > 40)).astype(np.uint8)   # seulement le bras lui-même : là où le bras est parti, la coiffure reste
    if (mb > 8).sum() > 400: ecrireCalque(idf + "_b", im, mb, drap)
for pd in sorted(glob.glob(os.path.join(SRC, "poses", "*", "base.png"))):
    p = os.path.basename(os.path.dirname(pd)); PB = np.array(Image.open(pd).convert("RGBA"))
    if PB.shape != ref.shape: continue
    ecrirePose(f"P_{p}", PB, masquePose(PB, ref), drapeaux(PB, False))
    for f in sorted(glob.glob(os.path.join(os.path.dirname(pd), "hauts", "*.png"))):
        im = np.array(Image.open(f).convert("RGBA"))
        if im.shape == ref.shape: ecrirePose(f"P_{p}_" + os.path.splitext(os.path.basename(f))[0], im, np.maximum(masquePose(im, ref), masquePose(PB, ref)), drapeaux(im, False))
    # accessoires du corps dans la pose : découpés par rapport à la base de la pose
    ref_g, ref = ref, PB
    for f in sorted(glob.glob(os.path.join(os.path.dirname(pd), "accessoires", "*.png"))):
        im = np.array(Image.open(f).convert("RGBA"))
        if im.shape != ref.shape: continue
        semi = (im[..., 3] > 0) & (im[..., 3] < 200); opaque = cv2.dilate((im[..., 3] >= 200).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; im[semi & ~opaque, 3] = 0
        im = sansCouture(im); ecrirePose(f"P_{p}_" + os.path.splitext(os.path.basename(f))[0], im, masqueVetement(im, "accessoires"), drapeaux(im, False))
    ref = ref_g
if FIL is not None:
    # accessoires de tête de la fille : même découpage que ceux du garçon, mais par rapport à la fille de référence
    ref_g, ref = ref, FIL
    for f in sorted(glob.glob(os.path.join(SRC, "fille", "accessoires", "*.png"))):
        idf = "f_" + os.path.splitext(os.path.basename(f))[0]; im = np.array(Image.open(f).convert("RGBA"))
        if im.shape != ref.shape: continue
        semi = (im[..., 3] > 0) & (im[..., 3] < 200); opaque = cv2.dilate((im[..., 3] >= 200).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; im[semi & ~opaque, 3] = 0
        im = sansCouture(im); ecrireCalque(idf, im, sansCheveux(idf[2:], im, masqueVetement(im, "accessoires"), ref, "fille"), drapeaux(im))
    ref = ref_g
TAILLES = {"murs": (1200, None), "sols": (1200, None), "objets": (512, 512), "badges": (360, 360), "emblemes_ligue": (420, 420), "auras": (700, None), "titres": (900, None),
           # univers du jeu (îles, créatures, coffres, quêtes, ligues, village, fonds, maîtrise)
           "iles": (1200, None), "creatures": (640, None), "coffres": (520, None), "quetes": (200, None), "ligues": (1200, None), "village": (1200, None), "fonds": (1000, None), "maitrise": (420, None)}
for cat, (w, _) in TAILLES.items():
    for f in sorted(glob.glob(os.path.join(SRC, cat, "*.png"))):
        idf = os.path.splitext(os.path.basename(f))[0]; im = Image.open(f).convert("RGBA" if cat not in ("murs", "sols") else "RGB")
        # marges transparentes retirées (objets, badges, emblèmes, plaque) : l'appli les cadre elle-même ; l'aura garde son format
        if im.mode == "RGBA" and cat != "auras":
            bb = Image.fromarray((np.array(im)[..., 3] > 12).astype(np.uint8) * 255).getbbox()
            if bb: m = round(max(bb[2] - bb[0], bb[3] - bb[1]) * .03); im = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(im.width, bb[2] + m), min(im.height, bb[3] + m)))
        if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        chemin = os.path.join(OUT, cat, idf + ".webp"); os.makedirs(os.path.dirname(chemin), exist_ok=True); im.save(chemin, "WEBP", quality=86, method=6)
        M["images"][f"{cat}/{idf}"] = f"img/moi/{cat}/{idf}.webp"; print("  image", cat, idf)
# version dans l'adresse (empreinte du fichier) : une image refaite sous le même nom est rechargée, l'ancienne reste servie hors ligne sinon
ver = lambda c: c + "?v=" + hashlib.md5(open(os.path.join(RACINE, c), "rb").read()).hexdigest()[:8]
M["perso"]["base"] = ver(M["perso"]["base"])
if "bases" in M["perso"]: M["perso"]["bases"] = [ver(b) for b in M["perso"]["bases"]]; M["perso"]["f"] = ver(M["perso"]["f"])
for L in M["calques"].values(): L["p"], L["m"] = ver(L["p"]), ver(L["m"])
M["images"] = {k: ver(v) for k, v in M["images"].items()}
with open(os.path.join(RACINE, "js", "images-moi.js"), "w", encoding="utf-8") as fh:
    fh.write("/* Généré par outils/images-moi.py : images 3D de l'onglet Moi (personnage, calques de vêtements, décor, badges). Ne pas modifier à la main. */\n")
    fh.write("const IMAGES_MOI = " + json.dumps(M, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("OK :", len(M["calques"]), "calques,", len(M["images"]), "images")
