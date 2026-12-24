#!/usr/bin/env python3
"""Anime les planches d'exercices (2 rangées de 4 cases, ou 4 rangées de 4 cases, séparées par un filet blanc ; ou deux planches de 8, <id>-1.png et <id>-2.png) au format des vidéos de l'appli :
videos/<id>.mp4 (1280 × 720, 24 images/s, muette) et vignettes/<id>.webp (288 × 162). Usage : python3 outils/planches.py <dossier de planches> [id…]
Ajouter ensuite les identifiants à VIDEOS (js/seance.js). Étirement (et…) : la case 3, position finale, reste plus longtemps ; gestes rapides : cases plus courtes."""
import sys, os, glob, subprocess
import numpy as np, cv2
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L, H = 1280, 720
VITE = {"bxCorde": 4, "eqCourse": 4, "eqPas": 8, "echcourse": 8, "echtrail": 8}   # images par case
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
def cote(c, gauche, w):
    """prolonge le décor sur le côté : couleur du bord, lissée ; un tapis ou une main au bord ne laisse pas de traînée"""
    b = (c[:, :10] if gauche else c[:, -10:]).mean(1); lum = b.mean(-1); ref = cv2.medianBlur(b.astype(np.uint8)[:, None], 5)[:, 0].astype(float)
    pale = cv2.blur(lum[:, None], (1, 161))[:, 0]; sale = lum < pale - 22
    if sale.any() and sale.mean() < .2:
        ok = np.where(~cv2.dilate(sale.astype(np.uint8)[:, None], np.ones((15, 1), np.uint8))[:, 0].astype(bool))[0]; ref = np.stack([np.interp(np.arange(len(b)), ok, ref[ok, k]) for k in range(3)], 1)
    ref = cv2.GaussianBlur(ref[:, None].astype(np.float32), (1, 9), 2)[:, 0]
    return np.repeat(ref[:, None], w, 1)
def image(c):
    c = cv2.resize(c, (round(c.shape[1] * H / c.shape[0]), H), interpolation=cv2.INTER_CUBIC); g = (L - c.shape[1]) // 2; d = L - g - c.shape[1]
    A, B = cote(c, True, g + 24), cote(c, False, d + 24); f = np.zeros((H, L, 3), np.float32); f[:, g:g + c.shape[1]] = c; r = np.linspace(0, 1, 24)[None, :, None]
    f[:, :g] = A[:, :g]; f[:, g + c.shape[1]:] = B[:, :d]; f[:, g:g + 24] = A[:, :24] * (1 - r) + f[:, g:g + 24] * r; x = g + c.shape[1] - 24; f[:, x:x + 24] = f[:, x:x + 24] * (1 - r) + B[:, :24] * r
    return np.clip(f, 0, 255).astype(np.uint8)
def main(dossier, ids):
    for f in sorted(glob.glob(os.path.join(dossier, "*.png"))):
        k = os.path.splitext(os.path.basename(f))[0]
        if k.endswith("-2"): continue   # lue avec la planche -1
        F = [f, f[:-5] + "2.png"] if k.endswith("-1") else [f]; k = k[:-2] if k.endswith("-1") else k
        if ids and k not in ids: continue
        C = [image(c) for g in F for c in cases(cv2.imread(g))]; n = VITE.get(k, 128 // len(C)); t = [12, 12, 32, 8] * 2 if k.startswith("et") and len(C) == 8 else [n] * len(C); suite = [i for i, q in enumerate(t) for _ in range(q)]; suite = (suite * 8)[:128]
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{L}x{H}", "-r", "24", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", os.path.join(RACINE, "videos", k + ".mp4")], stdin=subprocess.PIPE)
        for i in suite: p.stdin.write(C[i].tobytes())
        p.stdin.close(); assert p.wait() == 0
        cv2.imwrite(os.path.join(RACINE, "vignettes", k + ".webp"), cv2.resize(C[len(C) // 4 if len(C) == 8 else 7], (288, 162), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 78]); print(k, os.path.getsize(os.path.join(RACINE, "videos", k + ".mp4")) // 1024, "Ko")
if __name__ == "__main__": main(sys.argv[1], sys.argv[2:])
