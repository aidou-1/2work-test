#!/usr/bin/env python3
"""Prépare les images 3D de l'onglet Moi (générées à partir du personnage de référence) pour l'appli.
Usage : python3 outils/images-moi.py <dossier 04_a_rendre> <image de référence du personnage>
- Vêtements et accessoires : le calque = ce qui diffère du personnage de référence (même pose, même cadrage),
  découpé en un « patch » WebP et un masque PNG (zone à remplacer, bords adoucis), recadrés à leur rectangle.
- Murs, sols, objets, badges, emblèmes, aura, plaque : redimensionnés en WebP.
- Écrit js/images-moi.js (IMAGES_MOI) : chemins, rectangles des calques, cadrage commun. Rien d'autre n'est modifié."""
import sys, os, json, glob, hashlib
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
# zone où chaque catégorie a le droit de changer l'image (en fraction de la hauteur du personnage) : GPT laisse de petites
# différences de rendu ailleurs, qui feraient des taches une fois les calques superposés
ZONES = {"hauts": (.33, .66), "bas": (.56, .92), "chaussures": (.80, 1.0), "accessoires": (0, 1.0)}
# bandes remplacées entièrement (sous les mains et la taille, seuls les jambes et les pieds y sont) : plus sûr qu'une comparaison
# pixel à pixel aux frontières jambe / chaussure
BANDES = {"bas": (.68, .84), "chaussures": (.84, 1.0)}
def masqueVetement(im, cat):
    z0, z1 = ZONES[cat]; h = Y1 - YP; hors = np.zeros(ref.shape[:2], bool); hors[:int(YP + z0 * h) if z0 else 0] = True; hors[int(YP + z1 * h):] = True
    # accessoire : GPT retouche souvent un peu le reste de la tenue ; seul un vrai changement de couleur compte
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
        # ce que GPT a seulement redessiné un peu plus loin (texte, pli) existe déjà à quelques pixels près : ignoré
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
    # fondu de 24 px au-dessus de chaque bande : la peau retouchée par GPT se mêle à celle d'origine, sans trait
    if cat in BANDES:
        ya = int(YP + BANDES[cat][0] * h)
        for k in range(24):
            r = ya - 24 + k; m[r][sil[r]] = np.maximum(m[r][sil[r]], int(255 * (k + 1) / 25))
    return m
def sansCouture(im):
    # GPT laisse parfois un trait fin et sombre au bord de sa retouche (ex. au mollet) : remplacé par l'image d'origine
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
        im_c, m_c = cadre(im), cadre(m)
        yy, xx = np.where(m_c > 8)
        if not len(xx): print("  ! aucun changement :", f); continue
        x, y, x2, y2 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
        patch = im_c[y:y2, x:x2].copy(); patch[..., 3] = (patch[..., 3].astype(np.uint16) * m_c[y:y2, x:x2] // 255).astype(np.uint8)
        masque = np.zeros((y2 - y, x2 - x, 4), np.uint8); masque[..., :3] = 255; masque[..., 3] = m_c[y:y2, x:x2]
        sauve(patch, os.path.join(OUT, "calques", idf + ".webp")); sauve(masque, os.path.join(OUT, "calques", idf + "-m.png"))
        # aperçu de boutique : le personnage qui porte la pièce, cadré sur elle (carré 320 px, transparent hors de l'image)
        h = {"hauts": (237, 383), "bas": (448, 400), "chaussures": (578, 322), "accessoires": (-21, 692)}[cat]
        car = np.zeros((h[1], h[1], 4), np.uint8); x0 = W_PERSO // 2 - h[1] // 2
        sy, sx = slice(max(0, h[0]), min(H_PERSO, h[0] + h[1])), slice(max(0, x0), min(W_PERSO, x0 + h[1]))
        car[sy.start - h[0]:sy.stop - h[0], sx.start - x0:sx.stop - x0] = im_c[sy, sx]
        sauve(cv2.resize(car, (320, 320), interpolation=cv2.INTER_AREA), os.path.join(OUT, "apercus", idf + ".webp"))
        M["images"][f"apercus/{idf}"] = f"img/moi/apercus/{idf}.webp"
        M["calques"][idf] = {"r": [int(x), int(y), int(x2 - x), int(y2 - y)], "p": f"img/moi/calques/{idf}.webp", "m": f"img/moi/calques/{idf}-m.png"}
        print("  calque", idf, M["calques"][idf]["r"])
# personnage fille (même corps que le garçon au pixel près) : un calque « _fille » = toute la tête au-dessus du cou, plus les cheveux qui tombent sur les épaules
for f in glob.glob(os.path.join(SRC, "perso", "fille*.png"))[:1]:
    im = np.array(Image.open(f).convert("RGBA"))
    if im.shape == ref.shape:
        COU = YP + int(.335 * (Y1 - YP)); sil = ((im[..., 3] > 0) | (ref[..., 3] > 0)).astype(np.uint8) * 255
        m = np.zeros(ref.shape[:2], np.uint8); m[:COU] = sil[:COU]
        dif = ((np.abs(im[..., :3].astype(np.int16) - ref[..., :3]).sum(-1) > 40) | (np.abs(im[..., 3].astype(np.int16) - ref[..., 3]) > 40)).astype(np.uint8) * 255
        dif[:COU] = 0; dif[YP + int(.62 * (Y1 - YP)):] = 0
        dif = cv2.morphologyEx(cv2.morphologyEx(dif, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        m = cv2.GaussianBlur(np.maximum(m, dif), (0, 0), 1.2)
        im_c, m_c = cadre(im), cadre(m); yy, xx = np.where(m_c > 8); x, y, x2, y2 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
        patch = im_c[y:y2, x:x2].copy(); patch[..., 3] = (patch[..., 3].astype(np.uint16) * m_c[y:y2, x:x2] // 255).astype(np.uint8)
        masque = np.zeros((y2 - y, x2 - x, 4), np.uint8); masque[..., :3] = 255; masque[..., 3] = m_c[y:y2, x:x2]
        sauve(patch, os.path.join(OUT, "calques", "_fille.webp")); sauve(masque, os.path.join(OUT, "calques", "_fille-m.png"))
        M["calques"]["_fille"] = {"r": [int(x), int(y), int(x2 - x), int(y2 - y)], "p": "img/moi/calques/_fille.webp", "m": "img/moi/calques/_fille-m.png"}; print("  calque _fille", M["calques"]["_fille"]["r"])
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
for L in M["calques"].values(): L["p"], L["m"] = ver(L["p"]), ver(L["m"])
M["images"] = {k: ver(v) for k, v in M["images"].items()}
with open(os.path.join(RACINE, "js", "images-moi.js"), "w", encoding="utf-8") as fh:
    fh.write("/* Généré par outils/images-moi.py : images 3D de l'onglet Moi (personnage, calques de vêtements, décor, badges). Ne pas modifier à la main. */\n")
    fh.write("const IMAGES_MOI = " + json.dumps(M, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("OK :", len(M["calques"]), "calques,", len(M["images"]), "images")
