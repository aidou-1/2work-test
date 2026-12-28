#!/usr/bin/env python3
"""Anime les planches d'exercices (2 rangées de 4 cases, ou 4 rangées de 4 cases, séparées par un filet blanc ; ou deux planches de 8, <id>-1.png et <id>-2.png) au format des vidéos de l'appli :
videos/<id>.mp4 (1280 × 720, 24 images/s, muette) et vignettes/<id>.webp (288 × 162). Usage : python3 outils/planches.py <dossier de planches> [id…]
Ajouter ensuite les identifiants à VIDEOS (js/seance.js). Étirement (et…) : la case 3, position finale, reste plus longtemps ; gestes rapides : cases plus courtes."""
import sys, os, glob, subprocess
import numpy as np, cv2
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L, H = 1280, 720
DEUX_COTES = {"muCurlServ", "muHipUni", "muHanches"}   # 16 cases, 8 par côté : on garde le 1er côté, l'appli retourne la vidéo au changement de côté
VITE = {"bxCorde": 4, "eqCourse": 4, "eqPas": 8, "echcourse": 8, "echtrail": 8}   # images par case
OBJET = {"muTable": "g", "muPompesDecl": "g", "muHipUni": "g", "muTriMur": "d", "muPompesIncl": "d", "muIschioGliss": "d"}   # bord touché par un meuble ou une serviette : son décor vient de l'autre bord, et l'objet s'arrête net
DECOR = {"esBrasTendus", "esJete", "esPieds", "gdPlongeon", "naCoulee", "sfChute", "skAlternatif", "skUnSki", "tnVolee", "pdVolee"}   # vrai décor (mur d'escalade, neige, eau, filet) : ses côtés répètent le bord (36 px, donc jamais le personnage), de plus en plus flou
VUE_DESSUS = {"muYTW"}   # sol vu de haut : pas d'horizon, bord très lissé
def bandes(clair, n):
    """n intervalles entre les filets blancs"""
    r, d = [], None
    for i, c in enumerate(list(clair) + [True]):
        if not c and d is None: d = i
        if c and d is not None: r.append((d, i)) if i - d > len(clair) / (n * 2) else None; d = None
    return r if len(r) == n else None
def cases(im):
    g = im.min(-1); cl = bandes((g > 232).mean(0) > .9, 4); rg = bandes((g > 232).mean(1) > .9, 4) or bandes((g > 232).mean(1) > .9, 2)
    if not cl or not rg: raise SystemExit("  ! grille non reconnue : il faut 4 colonnes et 2 ou 4 rangées, séparées par un trait blanc")
    return [im[y + 2:y2 - 2, x + 2:x2 - 2] for y, y2 in rg for x, x2 in cl]
def cote(c, gauche, w, flou=9):
    """prolonge le décor sur le côté : couleur du bord, lissée ; un tapis ou une main au bord ne laisse pas de traînée"""
    b = (c[:, :10] if gauche else c[:, -10:]).mean(1); lum = b.mean(-1); ref = cv2.medianBlur(b.astype(np.uint8)[:, None], 5)[:, 0].astype(float)
    pale = cv2.blur(lum[:, None], (1, 161))[:, 0]; sale = lum < pale - 22
    if sale.any() and sale.mean() < .2:
        ok = np.where(~cv2.dilate(sale.astype(np.uint8)[:, None], np.ones((15, 1), np.uint8))[:, 0].astype(bool))[0]; ref = np.stack([np.interp(np.arange(len(b)), ok, ref[ok, k]) for k in range(3)], 1)
    ref = cv2.GaussianBlur(ref[:, None].astype(np.float32), (1, flou), flou / 4.5)[:, 0]
    return np.repeat(ref[:, None], w, 1)
def image(c, k=""):
    c = cv2.resize(c, (round(c.shape[1] * H / c.shape[0]), H), interpolation=cv2.INTER_CUBIC); g = (L - c.shape[1]) // 2; d = L - g - c.shape[1]; o, flou = OBJET.get(k), 121 if k in VUE_DESSUS else 9
    if k in DECOR:
        # le flou grandit en s'éloignant de l'image : pas de bord visible, et rien d'identifiable sur les côtés
        x = np.arange(L); e = np.maximum(g - x, x - (g + c.shape[1] - 1)).clip(0); p = 36 - np.abs((e % 72) - 36); w = c[:, np.where(x < g, p, np.where(e > 0, c.shape[1] - 1 - p, x - g))].astype(np.float32)
        for s, a, b in ((5, 0, 30), (14, 20, 90), (30, 70, 200)): m = np.clip((e - a) / (b - a), 0, 1)[None, :, None]; w = cv2.GaussianBlur(w, (0, 0), s) * m + w * (1 - m)
        return np.clip(w, 0, 255).astype(np.uint8)
    A, B = cote(c, o != "g", g + 24, flou), cote(c, o == "d", d + 24, flou); f = np.zeros((H, L, 3), np.float32); f[:, g:g + c.shape[1]] = c; r = np.linspace(0, 1, 24)[None, :, None]
    # fondu de 24 px entre le décor prolongé et l'image, sauf sur les lignes où un objet touche le bord
    net = lambda bord, F: cv2.dilate((np.abs(bord.astype(float).mean(1) - F[:, 0]).max(-1) > 14).astype(np.uint8)[:, None], np.ones((5, 1), np.uint8)).astype(float)[:, :, None]
    rg = np.maximum(r, net(c[:, :6], A)) if o == "g" else r; rd = np.minimum(r, 1 - net(c[:, -6:], B)) if o == "d" else r
    f[:, :g] = A[:, :g]; f[:, g + c.shape[1]:] = B[:, :d]; f[:, g:g + 24] = A[:, :24] * (1 - rg) + f[:, g:g + 24] * rg; x = g + c.shape[1] - 24; f[:, x:x + 24] = f[:, x:x + 24] * (1 - rd) + B[:, :24] * rd
    return np.clip(f, 0, 255).astype(np.uint8)
def main(dossier, ids):
    for f in sorted(glob.glob(os.path.join(dossier, "*.png"))):
        k = os.path.splitext(os.path.basename(f))[0]
        if k.endswith("-2"): continue   # lue avec la planche -1
        F = [f, f[:-5] + "2.png"] if k.endswith("-1") else [f]; k = k[:-2] if k.endswith("-1") else k
        if ids and k not in ids: continue
        C = [image(c, k) for g in F for c in cases(cv2.imread(g))]; C = C[:8] if k in DEUX_COTES else C; n = VITE.get(k, 10 if k in DEUX_COTES else 128 // len(C)); t = [12, 12, 32, 8] * 2 if k.startswith("et") and len(C) == 8 else [n] * len(C); suite = [i for i, q in enumerate(t) for _ in range(q)]; suite = suite if k in DEUX_COTES else (suite * 8)[:128]
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{L}x{H}", "-r", "24", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", os.path.join(RACINE, "videos", k + ".mp4")], stdin=subprocess.PIPE)
        for i in suite: p.stdin.write(C[i].tobytes())
        p.stdin.close(); assert p.wait() == 0
        cv2.imwrite(os.path.join(RACINE, "vignettes", k + ".webp"), cv2.resize(C[3 if k in DEUX_COTES else len(C) // 4 if len(C) == 8 else 7], (288, 162), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 78]); print(k, os.path.getsize(os.path.join(RACINE, "videos", k + ".mp4")) // 1024, "Ko")
if __name__ == "__main__": main(sys.argv[1], sys.argv[2:])
