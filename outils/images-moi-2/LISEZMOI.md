# Coiffures, barbes, poses et silhouette fille (décembre 2026)
Ces scripts complètent `images-moi.py` : ils partent d'images 1024 × 1536 cadrées comme l'appli (personnage 480 × 900 agrandi 1,6 fois, posé en 128, 48).
1. `SRC2WORK=<dossier> python3 flux.py` : champs de déplacement garçon → fille (`F_*.npy`), un par pose.
2. `SRC2WORK=<dossier> python3 ecrire.py` : écrit les calques, `img/moi/perso/sf-*.png` et `js/images-moi.js`.
Ces calques portent `t: 1` (peints à la teinte de peau 1, recolorés avec `perso.aff1`). Relancer `images-moi.py` réécrit la liste : relancer ensuite ces deux étapes.
Un nouveau haut n'a besoin que de son image debout : l'ajouter à `COUPE` (`poses.py`) fabrique ses poses haltères et ballon.
