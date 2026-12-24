#!/usr/bin/env python3
"""Nettoie les calques de tête et de coiffure de l'onglet Moi (à lancer après outils/images-moi.py ; sans effet s'il a déjà tourné).
Sous le cou, un calque de cheveux ne doit contenir que des cheveux : les bouts de t-shirt de l'image d'origine laissaient des taches noires et des trous
sur les autres hauts. Pour la fille, chaque coiffure devient complète sous le cou (js/moi.js n'y dessine plus la coiffure de base en dessous).
Accessoires de tête de la fille (f_…) : seul l'objet est gardé, pas les mèches ni le visage redessinés autour (yeux doublés sous la casquette, trous dans
les cheveux). Hauts orange et rouges : leurs ombres ne sont plus prises pour de la peau (taches claires ou foncées selon la teinte choisie).
L'afro longue, coupée net par le bord de l'image, est arrondie. Les empreintes ?v= des fichiers changés sont refaites."""
import json, os, re, hashlib
import numpy as np, cv2
from PIL import Image
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); JS = os.path.join(RACINE, "js", "images-moi.js")
s = open(JS, encoding="utf-8").read(); a, b = s.index("{"), s.rindex("}") + 1; M = json.loads(s[a:b]); C = M["calques"]
W, H, COU = M["perso"]["w"], M["perso"]["h"], 318   # COU : ligne du menton, où le visage de la fille s'arrête
sur = lambda u: os.path.join(RACINE, u.split("?")[0])
ver = lambda c: c + "?v=" + hashlib.md5(open(os.path.join(RACINE, c), "rb").read()).hexdigest()[:8]
def lire(k):
    x, y, w, h = C[k]["r"]; p = np.zeros((H, W, 4), np.uint8); m = p.copy(); m[..., :3] = 255
    p[y:y + h, x:x + w] = np.array(Image.open(sur(C[k]["p"])).convert("RGBA")); m[y:y + h, x:x + w] = np.array(Image.open(sur(C[k]["m"])).convert("RGBA")); return p, m
def ecrire(k, p, m):
    yy, xx = np.where(m[..., 3] > 8); x, y, x2, y2 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
    Image.fromarray(p[y:y2, x:x2]).save(sur(C[k]["p"]), "WEBP", quality=90, method=6); Image.fromarray(m[y:y2, x:x2]).save(sur(C[k]["m"]), "PNG")
    C[k] = {"r": [int(x), int(y), int(x2 - x), int(y2 - y)], "p": ver(C[k]["p"].split("?")[0]), "m": ver(C[k]["m"].split("?")[0])}
def cheveuxBas(p, liseres=False):
    """cheveux sous le menton : brun saturé (ni le noir du t-shirt, ni la peau), d'un seul tenant avec la chevelure"""
    r, g, b, al = [p[..., i].astype(int) for i in range(4)]; mx = np.maximum(r, np.maximum(g, b)); lum = .3 * r + .59 * g + .11 * b
    brun = (al > 90) & (r >= g) & (g >= b - 2) & (r - b > np.maximum(9, .22 * mx)) & (lum < 118) & ~((lum > 84) & (r - g > 46))
    z = brun.astype(np.uint8) * 255; z = cv2.morphologyEx(cv2.morphologyEx(z, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); z[al < 60] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(z, 8)
    ok = [i for i in range(1, n) if st[i, 1] < COU - 6 and st[i, 4] > 200]; z = np.isin(lab, ok).astype(np.uint8) * 255
    if liseres:   # reflets bleu et orange du bord des mèches : gardés, sinon ils s'arrêtent net au menton
        z |= (((al > 60) & ((b - r > 8) | ((r > 120) & (r - b > 70)))) & (cv2.dilate(z, np.ones((3, 17), np.uint8)) > 0)).astype(np.uint8) * 255; z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); z[al < 40] = 0
    z = cv2.dilate(z, np.ones((3, 3), np.uint8)); z[al < 40] = 0; return cv2.GaussianBlur(z, (0, 0), .9)
def bouche(p, z):   # petits trous dans la mèche : couleur reprise autour
    trou = ((z > 128) & (p[..., 3] < 200)).astype(np.uint8); return cv2.inpaint(p[..., :3].copy(), cv2.dilate(trou, np.ones((3, 3), np.uint8)), 3, cv2.INPAINT_TELEA) if trou.any() else p[..., :3]
def dessus(p, m, fp):   # p posé sur fp comme dans l'appli : le masque efface, le calque remplace
    e = m[..., 3:].astype(float) / 255; A, B = p.astype(float), fp.astype(float); aA, aB = A[..., 3:] / 255, B[..., 3:] / 255 * (1 - e); al = np.clip(aA + aB, 0, 1)
    c = (A[..., :3] * aA + B[..., :3] * aB) / np.maximum(al, 1e-3); return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
if M.get("propre"): print("Calques déjà propres."); raise SystemExit
fille, _ = lire("_fille1")
for k in [k for k in C if k.startswith(("h_fille", "h_garcon", "_fille"))]:
    p, m = lire(k); T = dessus(p, m, fille) if k.startswith("h_fille") else p
    n, lab, st, _ = cv2.connectedComponentsWithStats((m[..., 3] > 8).astype(np.uint8), 8); m[~np.isin(lab, [i for i in range(1, n) if st[i, 4] > 900]) & (lab > 0), 3] = 0; p[m[..., 3] == 0, 3] = 0
    if k.startswith("_fille"):   # petits trous dans la chevelure : bouchés (le fond ou le t-shirt s'y voyait)
        plein = cv2.copyMakeBorder((p[..., 3] < 128).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT, 1); n, lab, st, _ = cv2.connectedComponentsWithStats(plein, 4)
        t = np.isin(lab, [i for i in range(1, n) if st[i, 4] < 400])[1:-1, 1:-1]; tl = cv2.dilate(t.astype(np.uint8), np.ones((7, 7), np.uint8)); p[..., :3] = cv2.inpaint(p[..., :3].copy(), tl, 4, cv2.INPAINT_TELEA); p[tl > 0, 3] = 255; m[tl > 0, 3] = 255; m[tl > 0, 2] = 0; T = p
    z = cheveuxBas(T, k.startswith("_fille")); bas = np.zeros((H, W), bool); bas[COU:] = True
    # le cou (peau et ombre du menton) reste celui du calque, sans le col noir du t-shirt d'origine
    mx = p[..., :3].max(-1).astype(int); cou = np.zeros_like(bas); cou[COU:352, 165:315] = True; cou &= (m[..., 3] > 0) & (p[..., 0].astype(int) - p[..., 2] > .2 * mx) & (z < 128); bas &= ~cou
    if "fille" in k: vide = np.zeros_like(bas); vide[COU:345] = True; bas &= ~(vide & (m[..., 3] > 0) & (T[..., 3] < 60) & (z < 20))   # la mâchoire du corps de base, plus large, reste effacée
    p[bas, :3] = bouche(T, z)[bas]; p[bas, 3] = z[bas]; m[bas, 3] = z[bas]; h = bas & (z > 0); m[h, 0] = 255; m[h, 1] = 255; m[h, 2] = 0
    if k.endswith("afro-longs"):
        yy, xx = np.mgrid[0:H, 0:W]; cy, cx = 208, 240; t = np.arctan2(yy - cy, xx - cx); r = np.hypot((xx - cx) / 236, (yy - cy) / 236) / (1 + .014 * np.sin(17 * t) + .010 * np.sin(29 * t + 1))
        f = np.clip((1 - r) * 60, 0, 1); p[..., 3] = (p[..., 3] * f).astype(np.uint8); m[bas, 3] = p[bas, 3]
    ecrire(k, p, m); print(k, C[k]["r"])
def rapport(p): R, G, B = [p[..., i].astype(float) for i in range(3)]; return R, G, B, B / np.maximum(R, 1), .3 * R + .59 * G + .11 * B
for k in [k for k in C if k.startswith("f_")]:
    p, m = lire(k); R, G, B, br, lum = rapport(p); al = p[..., 3]
    chev = (R >= G) & (G >= B - 2) & (br > .2) & (br < .8)   # brun des mèches et peau ; l'or, le rouge, le bleu, le noir et le blanc n'en sont pas
    chapeau = k in ("f_a3", "f_N2026_bonnet"); bandeau = k not in ("f_a3", "f_N2026_bonnet", "f_a4", "f_a5", "f_a8", "f_a9")
    if chapeau: gr = G / np.maximum(R, 1); chev |= (R > B + 8) & (gr > .34) & (gr < .85) & (lum < 110)   # mèches sombres : bruns très foncés compris
    o = ((al > 110) & ~chev).astype(np.uint8) * 255; o = cv2.morphologyEx(o, cv2.MORPH_OPEN, np.ones((3, 3) if k in ("f_a4", "f_a9") else (5, 5), np.uint8))
    if chapeau: n, lab, st, _ = cv2.connectedComponentsWithStats(o, 8); o = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 700 and st[i, 1] < 215]).astype(np.uint8) * 255
    o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((21, 21) if chapeau else (17, 17) if k == "f_L2b" else (7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(o, 8); g = sorted(range(1, n), key=lambda i: -st[i, 4]); g = g[:1] if chapeau else [i for i in g if st[i, 4] > 140 and (k != "f_a9" or st[i, 1] < 40)]
    o = np.isin(lab, g).astype(np.uint8) * 255
    if chapeau or bandeau:   # chapeau ou bandeau plein : les trous (reflets effacés, écusson) sont rebouchés
        plein = cv2.copyMakeBorder((o == 0).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT, 1); n, lab, st, _ = cv2.connectedComponentsWithStats(plein, 4); o[np.isin(lab, [i for i in range(1, n) if st[i, 4] < 4000])[1:-1, 1:-1]] = 255
    trou = ((o > 0) & ((al < 200) | (chev & chapeau & (al < 250)))).astype(np.uint8)
    if trou.any(): p[..., :3] = cv2.inpaint(p[..., :3].copy(), cv2.dilate(trou, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA)
    o = cv2.GaussianBlur(o, (0, 0), .8); p[..., 3] = o; m[..., 3] = o; m[..., :3] = 255; ecrire(k, p, m); print(k, C[k]["r"])
for k in [k for k in C if re.fullmatch(r"(P_[a-z]+_)?(t\d+|\w+_tee|L6t|N2026_pull)", k)]:
    p, m = lire(k); R, G, B, br, lum = rapport(p); peau = m[..., 0] < 128; chaud = re.search(r"(t0|braise_tee)$", k)
    vrai = peau & ~((br < (.26 if chaud else .15)) | (G / np.maximum(R, 1) < (.46 if chaud else .38))); vrai = cv2.medianBlur(vrai.astype(np.uint8) * 255, 7) > 127; vrai &= peau
    if (peau & ~vrai).sum() > 60: m[peau & ~vrai, 0] = 255; ecrire(k, p, m); print(k, "ombres rendues au tissu :", int((peau & ~vrai).sum()))
for k in [k for k in C if k.startswith(("h_", "_fille"))]:   # reflets des cheveux : recolorés avec le reste
    p, m = lire(k); R, G, B, br, lum = rapport(p); f = (m[..., 2] < 128) & (m[..., 3] > 8); z = cv2.morphologyEx(f.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)) > 0
    aj = z & ~f & (m[..., 3] > 8) & (R >= G) & (G >= B - 6) & (lum < 170) & (R - B < 95); aj &= ~((lum > 95) & ((m[..., 0] < 128) | (lum > 125)) & (br < .5)); m[aj, 2] = 0; m[aj, 0] = 255
    if aj.sum() > 40: ecrire(k, p, m); print(k, "reflets :", int(aj.sum()))
M["propre"] = 1; M["cou"] = COU
open(JS, "w", encoding="utf-8").write(s[:a] + json.dumps(M, ensure_ascii=False, separators=(",", ":")) + s[b:])
