/* ============ MUSCLES : séances précises, muscle par muscle ============
   L'utilisateur choisit ses muscles, son temps, son matériel et son niveau ; l'appli compose de vraies séries : montée en gamme, mouvement de base,
   mouvement en position étirée, isolation (et finisseur en Expert), puis étirements des muscles travaillés.
   Repères publics (sources dans la pull request) : environ 10 séries par muscle et par semaine, chaque muscle deux fois par semaine, séries menées
   près de l'échec quand la charge est légère, 60 à 90 s de repos, descente freinée. La difficulté vient d'une variante plus dure, pas de séries plus longues. */

/* --- Nouveaux exercices sans matériel de sport (une table, une chaise, une serviette) : dessin provisoire en attendant leur planche --- */
exosSp([
  ["muPompesIncl", 40, "", "", "", "Pompes mains surélevées", "Incline push-ups", "Pectoraux, triceps, épaules", "Chest, triceps, shoulders",
    "Mains sur le bord d’un canapé ou d’une table solide, corps aligné de la tête aux talons. Descends la poitrine vers le bord, puis pousse. Plus l’appui est bas, plus c’est dur.", "Hands on the edge of a sofa or sturdy table, body in line from head to heels. Lower your chest towards the edge, then push. The lower the support, the harder it gets.",
    { v: "p", f: [[96, 112, 58, -48, 66, -48, 66, -52, -52, -52, -52], [98, 101, 46, 32, 32, 32, 32, -44, -44, -44, -44]], o: [["banc", 128, 106, 56]], a: [[166, 40, 170, 56, 164, 72]] },
    "Mains sur un appui stable, un peu plus écartées que les épaules.|Descends la poitrine vers le bord, puis pousse fort.|Le corps reste droit comme une planche : ni fesses en l’air, ni dos creusé.", "Hands on a stable support, slightly wider than your shoulders.|Lower your chest towards the edge, then push hard.|Your body stays straight as a board: hips neither up nor sagging."],
  ["muPompesDecl", 40, "", "", "", "Pompes pieds surélevés", "Decline push-ups", "Pectoraux (haut), épaules, triceps", "Upper chest, shoulders, triceps",
    "Mains au sol, pieds posés sur une chaise stable ou un canapé, corps aligné. Descends la poitrine près du sol en freinant, puis pousse sans creuser le dos.", "Hands on the floor, feet on a stable chair or sofa, body in line. Slowly lower your chest close to the floor, then push up without arching your back.",
    { v: "p", f: [[106, 108, 101, -62, 70, -62, 70, -83, -83, -83, -83], [106, 100, 88, 0, 0, 0, 0, -92, -92, -92, -92]], o: [["banc", 20, 108, 48]], a: [[172, 70, 172, 88, 172, 106]] },
    "Mains au sol sous les épaules, pieds sur une chaise stable.|Descends la poitrine près du sol, puis pousse.|Serre le ventre et les fessiers : le bas du dos ne doit pas se creuser.", "Hands on the floor under your shoulders, feet on a stable chair.|Lower your chest close to the floor, then push.|Brace your belly and glutes: your lower back must not sag."],
  ["muTable", 40, "", "", "", "Tirage sous une table", "Table row", "Dos, biceps, arrière des épaules", "Back, biceps, rear shoulders",
    "Allongé sous une table lourde et stable, attrape le bord à deux mains, corps droit et talons au sol. Tire la poitrine vers la table en serrant les omoplates, puis redescends en freinant. Genoux pliés = plus facile. Vérifie d’abord que la table ne bascule pas.", "Lying under a heavy, stable table, grab the edge with both hands, body straight and heels down. Pull your chest to the table while squeezing your shoulder blades, then lower slowly. Bent knees = easier. First check that the table can’t tip.",
    { v: "p", f: [[116, 108, -66, 128, -174, 128, -174, 62, 62, 62, 62], [112, 124, -80, 176, 176, 176, 176, 72, 72, 72, 72]], o: [["banc", 40, 62, 92]], a: [[70, 126, 66, 110, 70, 94]] },
    "Sous une table lourde et stable, mains au bord, corps droit.|Tire la poitrine vers la table et serre les omoplates.|Le corps reste aligné. Teste la table avant : elle ne doit ni glisser ni basculer.", "Under a heavy, stable table, hands on the edge, body straight.|Pull your chest to the table and squeeze your shoulder blades.|Keep your body in line. Test the table first: it must not slide or tip."],
  ["muCurlServ", 60, "", "", "", "Curl à la serviette", "Towel curl", "Biceps, avant-bras", "Biceps, forearms",
    "Assis au bord d’une chaise, passe une serviette sous un pied et tiens les deux bouts dans une main. Plie le coude pendant que la jambe résiste, puis laisse redescendre en freinant. Change de bras à mi-temps.", "Sitting on the edge of a chair, loop a towel under one foot and hold both ends in one hand. Bend your elbow while your leg resists, then lower slowly. Switch arms halfway.",
    { v: "p", f: [[92, 98, 6, 18, 128, 0, 10, 82, 24, 82, 0], [92, 98, 6, 26, 40, 0, 10, 82, 34, 82, 0]], o: [["banc", 66, 104, 44], ["bande", "mn", [136, 134]]], a: [[142, 96, 146, 80, 138, 64]] },
    "Assis, serviette sous un pied, les deux bouts dans une main.|Plie le coude pendant que la jambe résiste, puis freine le retour.|Le coude reste collé au corps, l’épaule ne bouge pas. C’est ta jambe qui règle la difficulté.", "Sitting, towel under one foot, both ends in one hand.|Bend your elbow while your leg resists, then brake the way down.|Keep your elbow by your side, shoulder still. Your leg sets the difficulty."],
  ["muTriMur", 40, "", "", "", "Extension des triceps, mains surélevées", "Incline triceps extension", "Triceps, épaules, gainage", "Triceps, shoulders, core",
    "Mains rapprochées sur le bord d’une table solide ou contre un mur, corps incliné et droit. Plie seulement les coudes pour amener le front vers les mains, puis tends les bras.", "Hands close together on the edge of a sturdy table or against a wall, body leaning and straight. Bend only your elbows to bring your forehead to your hands, then straighten your arms.",
    { v: "p", f: [[94, 104, 52, 64, 158, 64, 158, -48, -48, -48, -48], [96, 100, 44, 40, 40, 40, 40, -44, -44, -44, -44]], o: [["banc", 132, 100, 54]], a: [[164, 40, 172, 52, 170, 70]] },
    "Mains rapprochées sur un appui solide, corps droit et incliné.|Plie seulement les coudes, front vers les mains, puis tends les bras.|Les coudes restent serrés et pointent vers l’avant. Recule les pieds pour durcir.", "Hands close on a sturdy support, body straight and leaning.|Bend only your elbows, forehead to hands, then straighten your arms.|Elbows stay tucked and point forward. Step your feet back to make it harder."],
  ["muHipUni", 70, "", "", "", "Hip thrust une jambe, dos sur le canapé", "Single-leg hip thrust on a sofa", "Fessiers, ischio-jambiers", "Glutes, hamstrings",
    "Haut du dos contre le bord d’un canapé ou d’un lit, un pied au sol, l’autre genou levé. Monte le bassin en serrant le fessier jusqu’à l’alignement épaules, hanches, genou, puis redescends en freinant. Change de jambe à mi-temps.", "Upper back on the edge of a sofa or bed, one foot down, other knee up. Lift your hips by squeezing your glute until shoulders, hips and knee line up, then lower slowly. Switch legs halfway.",
    { v: "p", f: [[106, 102, -92, 60, 60, 60, 60, 88, 4, 130, 60], [100, 122, -62, 60, 60, 60, 60, 122, 0, 140, 60]], o: [["banc", 44, 108, 40]], a: [[106, 92, 106, 78, 106, 62]] },
    "Haut du dos sur le canapé, un pied à plat, l’autre genou levé.|Monte le bassin en serrant le fessier, puis redescends en freinant.|Pousse dans le talon et rentre le menton. C’est le fessier qui monte, pas le bas du dos.", "Upper back on the sofa, one foot flat, other knee up.|Lift your hips by squeezing your glute, then lower slowly.|Push through your heel and tuck your chin. Your glute lifts, not your lower back."],
  ["muHanches", 60, "", "", "", "Bascules de hanche en planche latérale", "Side plank hip dips", "Obliques, abdominaux, moyen fessier", "Obliques, abs, side glutes",
    "En planche latérale sur l’avant-bras, laisse descendre la hanche vers le sol sans la poser, puis remonte-la le plus haut possible. Change de côté à mi-temps.", "In a side plank on your forearm, let your hip sink towards the floor without resting, then lift it as high as you can. Switch sides halfway.",
    { v: "p", f: [[112, 116, 84, 0, 90, 184, 184, -66, -66, -66, -66], [114, 130, 66, 0, 90, 184, 184, -82, -82, -82, -82]], a: [[112, 104, 112, 90, 112, 76]] },
    "Sur un avant-bras, corps aligné, hanches décollées.|Laisse descendre la hanche, puis remonte-la bien haut.|Le coude est sous l’épaule et le buste reste de profil, sans tourner.", "On one forearm, body in line, hips lifted.|Let your hip sink, then lift it up high.|Keep your elbow under your shoulder and your torso side-on, no twisting."],
  ["muYTW", 40, "", "", "", "Y, T, W au sol", "Prone Y, T, W", "Arrière des épaules, dos, trapèzes", "Rear shoulders, back, traps",
    "Allongé sur le ventre, front près du sol. Décolle les bras en Y, puis en T, puis en W, pouces vers le plafond, en serrant les omoplates à chaque position.", "Lying face down, forehead close to the floor. Lift your arms into a Y, then a T, then a W, thumbs to the ceiling, squeezing your shoulder blades each time.",
    { v: "f", u: "Vue de dessus", f: [[120, 78, 0, 90, 90, -90, -90, 6, 2, -6, -2], [120, 78, 0, 150, 150, -150, -150, 6, 2, -6, -2]], a: [[176, 20, 188, 32, 186, 48], [64, 20, 52, 32, 54, 48]] },
    "Sur le ventre, front près du sol, bras devant en Y.|Décolle les bras en Y, puis en T, puis en W.|Pouces vers le plafond, épaules loin des oreilles. Ce sont les omoplates qui se serrent.", "Face down, forehead close to the floor, arms in a Y.|Lift your arms into a Y, then a T, then a W.|Thumbs up, shoulders away from your ears. Squeeze your shoulder blades."],
  ["muIschioGliss", 40, "", "", "", "Leg curl glissé au sol", "Sliding leg curl", "Ischio-jambiers, fessiers", "Hamstrings, glutes",
    "Sur le dos, bassin levé, talons sur une serviette posée sur un sol lisse. Laisse glisser les talons loin de toi en freinant, puis ramène-les vers les fessiers sans poser le bassin.", "On your back, hips up, heels on a towel on a smooth floor. Let your heels slide away slowly, then pull them back towards your glutes without dropping your hips.",
    { v: "p", f: [[112, 114, -118, 80, 80, 80, 80, 108, -8, 108, -8], [112, 122, -104, 80, 80, 80, 80, 80, 62, 80, 62]], a: [[196, 126, 180, 122, 160, 126]] },
    "Sur le dos, bassin levé, talons sur une serviette.|Laisse glisser les talons loin de toi, puis ramène-les.|Le bassin reste haut tout le temps. Trop dur ? Fais seulement la descente.", "On your back, hips up, heels on a towel.|Let your heels slide away, then pull them back.|Hips stay high the whole time. Too hard? Do only the way out."]
]);

/* Consignes en trois temps (placement, geste, vigilance) pour des mouvements qui n'avaient qu'un texte d'un bloc : la voix les répartit dans la série */
Object.entries({
  ftBulgareChaise: ["Pied arrière posé sur une chaise calée au mur, un appui à portée de main.|Descends sur la jambe avant, puis pousse dans le talon pour remonter.|Le buste reste droit et le genou avant suit la pointe du pied.", "Back foot on a chair set against the wall, support within reach.|Lower on your front leg, then push through your heel to come up.|Keep your torso upright and your front knee in line with your toes."],
  rdlUni: ["Debout sur une jambe, genou souple, un appui à portée de main.|Pousse les hanches en arrière, dos plat, puis reviens en serrant le fessier.|Le bassin reste de face : la hanche libre ne s’ouvre pas.", "Stand on one leg, knee soft, support within reach.|Push your hips back with a flat back, then come up by squeezing your glute.|Hips stay square: don’t let the free hip open."],
  copenhagueLong: ["Sur le côté, avant-bras au sol, cheville du dessus posée sur une chaise solide.|Monte le bassin en poussant dans la chaise avec l’intérieur de la cuisse.|Reviens à la version genou plié si l’aine tire.", "On your side, forearm down, top ankle on a sturdy chair.|Lift your hips by pressing into the chair with your inner thigh.|Go back to the bent-knee version if your groin pulls."],
  echPresse: ["Debout, paumes l’une contre l’autre devant la poitrine.|Presse fort, comme pour écraser un ballon, et tiens.|Respire, épaules basses. Relâche une seconde si tu perds la pression.", "Standing, palms together in front of your chest.|Press hard, as if squashing a ball, and hold.|Breathe, shoulders low. Relax for a second if you lose pressure."],
  echBassin: ["Debout, mains sur les hanches, genoux souples.|Dessine de petits cercles avec le bassin, puis de plus grands.|Les épaules restent au-dessus des pieds. Change de sens à mi-temps.", "Standing, hands on your hips, knees soft.|Draw small circles with your hips, then bigger ones.|Shoulders stay above your feet. Switch direction halfway."],
  echDos: ["Debout, bras le long du corps, menton rentré.|Rapproche les omoplates, tiens deux secondes, puis relâche.|Les épaules restent loin des oreilles.", "Standing, arms by your sides, chin tucked.|Squeeze your shoulder blades, hold two seconds, then relax.|Keep your shoulders away from your ears."]
}).forEach(([id, t]) => CONSIGNES[id] = t);

/* --- Les 12 muscles : [clé, nom FR, EN, zone d'échauffement, étirements, finisseur, paliers sans matériel, exercices avec matériel]
   Paliers : pour chaque créneau (base ; position étirée ; isolation), une seule échelle du plus simple au plus dur, « id:façon » (MU_FAC), et le palier
   de départ de chaque niveau (débutant, intermédiaire, avancé, expert ; « - » = pas ce créneau). « Trop facile » monte d'un palier, « trop dur » descend.
   Avec matériel : exercices par ordre de préférence pour chaque créneau (le premier faisable est pris). --- */
const MU = [
  ["quads", "Quadriceps", "Quads", "bas", "quadDebout", "squat", [["assisDebout squat squat:l squat:p squat:d squat:s squatUni squatUni:l squatUni:p squatUni:d", "0247"], ["fentesalt fentesalt:l rnFenteSol:l rnFenteSol:p ftBulgareChaise ftBulgareChaise:l ftBulgareChaise:p ftBulgareChaise:d ftBulgareChaise:s", "0146"], ["chaise:t", "0000"]],
    ["squatBarre hackSquat presseCuisses goblet", "bulgare presseCuisses dbLunge stepUp", "legExt"]],
  ["fessiers", "Fessiers", "Glutes", "bas", "figure4", "pont", [["pont pont:p pontuni pontuni:l pontuni:p muHipUni muHipUni:l muHipUni:p muHipUni:d muHipUni:s", "0257"], ["fente fente:l rnFenteSol:l rnFenteSol:p rnFenteSol:d rdlUni:l rdlUni:p", "0135"], ["hydrant donkeyKick donkeyKick:l donkeyKick:p", "0123"]],
    ["hipThrust", "dbRDL bulgare dbLunge stepUp", "kickbackPoulie abducteurs bandWalk"]],
  ["ischios", "Ischios", "Hamstrings", "bas", "ischioCouche", "ftIschios", [["ftIschios ftIschios:l ftIschios:p muIschioGliss muIschioGliss:l muIschioGliss:p muIschioGliss:d", "0135"], ["rdl rdl:l rdl:p rdl:s", "0012"], ["extender extender:l extender:p", "0122"]],
    ["rdlBarre dbRDL bxKbSouleve", "legCurl", ""]],
  ["dos", "Dos", "Back", "haut", "enfantStat", "superman", [["superman superman:p muTable muTable:l muTable:p muTable:d muTable:s", "0234"], ["swimmingPil muYTW muYTW:l muYTW:p muYTW:d", "0123"], ["muYTW superman:l superman:p superman:d", "0122"]],
    ["tractions ezRow rowPoulie dbRow bandRow", "poulieTirage rowPoulie dbRow bandRow", "facePull oiseau bandPullApart pullover"]],
  ["pecs", "Pectoraux", "Chest", "haut", "murPecs", "muPompesIncl", [["pompesMur muPompesIncl muPompesIncl:l pompes pompes:l pompes:p pompes:d muPompesDecl:l muPompesDecl:p muPompesDecl:d muPompesDecl:s", "0347"], ["muPompesIncl muPompesIncl:l muPompesIncl:p muPompesDecl muPompesDecl:l pompes:p pompes:d pompes:s", "0236"], ["echPresse:t", "0000"]],
    ["benchBarre dbPress chestPress ezBench bandChest", "inclineHalteres crossover pecDeck dbPress bandChest", "pecDeck crossover bandChest"]],
  ["epaules", "Épaules", "Shoulders", "haut", "brasCroise", "rotEpaule", [["planchetouch pike pike:l pike:p pike:d", "0123"], ["rotEpaule muYTW muYTW:l muYTW:p", "0123"], ["rotEpaule rotEpaule:l rotEpaule:p", "-012"]],
    ["militaire dbShoulder shoulderMachine kbPress", "dbLateral", "facePull oiseau bandPullApart bandRotExt"]],
  ["triceps", "Triceps", "Triceps", "haut", "triceps", "muTriMur", [["muTriMur pompesserrees pompesserrees:l pompesserrees:p pompesserrees:d pompesserrees:s", "0123"], ["muTriMur muTriMur:l muTriMur:p muTriMur:d", "-012"], ["", "----"]],
    ["ezSkull dips poulieTriceps extNuque", "extNuque poulieTriceps", "poulieTriceps"]],
  ["biceps", "Biceps", "Biceps", "haut", "etBiceps", "muCurlServ", [["muCurlServ muCurlServ:l muCurlServ:p muCurlServ:d", "0123"], ["muTable muTable:l muTable:p muTable:d", "-012"], ["", "----"]],
    ["ezCurl dbCurl chinups", "curlPupitre curlMarteau", "curlMarteau"]],
  ["adducteurs", "Adducteurs", "Inner thighs", "bas", "papillon", "lateral", [["sumo lateral lateral:l cossack cossack:l cossack:p cossack:s", "0134"], ["ftAdducteurs ftAdducteurs:l copenhague copenhagueLong", "0123"], ["", "----"]],
    ["adducteursMachine bxFenteLat", "", ""]],
  ["mollets", "Mollets", "Calves", "bas", "molletMur", "calfraise", [["calfraise calfraise:p mollet1 mollet1:l mollet1:p mollet1:d mollet1:s", "0234"], ["rnMolletsFlechis rnMolletsFlechis:l rnMolletsFlechis:p rnMolletsFlechis:s", "0122"], ["alfredson:l alfredson:p", "--00"]],
    ["molletsMachine", "", ""]],
  ["obliques", "Obliques", "Obliques", "tronc", "lateralDebout", "russian", [["russian russian:l russian:p muHanches muHanches:l muHanches:p muHanches:d", "0135"], ["planchelat:t russian:l russian:p plCorkscrew:l", "0012"], ["wipers wipers:l planchelat:t", "0122"]],
    ["poulieBucheron discWood discRussian rotElastique", "bxPallof", ""]],
  ["abdos", "Abdos", "Abs", "tronc", "etSphinx", "crunchInverse", [["crunchInverse crunchInverse:l crunchInverse:p bxRelevesAlt bxRelevesAlt:l teaser teaser:l teaser:p", "0136"], ["deadbug rollUp rollUp:l hollow:t", "0123"], ["planche:t ours:t planchetouch:l", "0012"]],
    ["relevesJambes poulieCrunch roue", "roue poulieCrunch", ""]]
];
const MU_ID = Object.fromEntries(MU.map(m => [m[0], m])), nomMu = k => L(MU_ID[k][1], MU_ID[k][2]);
const MU_ZONES = [["haut", "Haut du corps", "Upper body", "dos pecs epaules triceps biceps"], ["bas", "Bas du corps", "Lower body", "quads fessiers ischios mollets"], ["complet", "Tout le corps", "Full body", "quads fessiers dos pecs epaules abdos"],
  ["bras", "Bras", "Arms", "triceps biceps"], ["centre", "Abdos", "Abs", "abdos obliques"], ["fesses", "Fessiers et cuisses", "Glutes and legs", "fessiers quads ischios"]];
/* Façons de faire un mouvement : [secondes par répétition, texte FR, EN]. Le 1er texte sert aux gestes qui commencent par la descente, le 2e à ceux qui commencent par l'effort. */
const MU_FAC = {
  n: [3, ["2 s pour freiner, 1 s pour l’effort", "2 s to lower, 1 s for the effort"]],
  l: [5, ["3 s pour freiner, 1 s d’arrêt, puis l’effort", "3 s to lower, 1 s hold, then the effort"]],
  p: [6, ["arrêt de 3 s au point le plus dur de chaque répétition", "3 s pause at the hardest point of every rep"]],
  d: [6, ["répétition et demie : en bas, remonte à moitié, redescends, puis remonte en entier", "one and a half reps: at the bottom, come halfway up, go back down, then all the way up"], ["répétition et demie : en haut, redescends à moitié, remonte, puis redescends en entier", "one and a half reps: at the top, come halfway down, go back up, then all the way down"]],
  s: [5, ["avec un sac à dos chargé (5 à 10 kg), 3 s pour freiner", "wearing a loaded backpack (5 to 10 kg), 3 s to lower"]]
};
// sens du geste, pour le tempo dit par la voix : D descends puis remonte, P pousse, M monte, T tire, G serre, O ouvre (les cinq derniers commencent par l'effort)
const MU_SENS = Object.fromEntries(Object.entries({
  D: "pompesMur muPompesIncl pompes muPompesDecl pompesserrees pike muTriMur assisDebout squat squatFreine squatUni fente fentesalt rnFenteSol ftBulgareChaise lateral cossack sumo rdl rdlUni dbPress ezBench benchBarre inclineHalteres dips ezSkull extNuque goblet bulgare dbLunge dbRDL rdlBarre squatBarre hackSquat presseCuisses bxBoxSquat bxFentePdc bxFenteGenou bxFenteLat stepDown alfredson surfsquat fenteEtoile muHanches",
  P: "dbShoulder militaire kbPress shoulderMachine chestPress bandChest poulieTriceps legExt",
  M: "pont pontuni muHipUni hipThrust calfraise mollet1 rnMolletsFlechis molletsMachine superman muYTW donkeyKick hydrant bxClam kickbackPoulie dbLateral dbCurl ezCurl curlMarteau curlPupitre muCurlServ crunchInverse relevesJambes copenhague copenhagueLong ftAdducteurs extender stepUp souleveTerre bxKbSouleve bxTrapBar shrugs teaser rollUp tibialis",
  T: "muTable tractions chinups dbRow ezRow rowPoulie poulieTirage bandRow bxTrx nageElastique legCurl muIschioGliss ftIschios pullover facePull", G: "pecDeck crossover adducteursMachine poulieCrunch", O: "abducteurs oiseau bandPullApart bandRotExt rotEpaule"
}).flatMap(([s, l]) => l.split(" ").map(id => [id, s])));
/* Niveaux : séries visées par créneau [base, étirée, isolation], plafond par muscle, secondes par série, repos [base, autres], répétitions en réserve, effort, finisseur */
const MU_NIV = { debutant: { s: [2, 2, 1], max: 6, w: 35, r: [60, 45], rir: 3, rpe: "6", c: 30 }, inter: { s: [3, 2, 2], max: 8, w: 40, r: [75, 60], rir: 2, rpe: "7", c: 25 },
  avance: { s: [3, 3, 2], max: 10, w: 45, r: [90, 60], rir: 1, rpe: "8", c: 20 }, expert: { s: [4, 3, 2], max: 12, w: 50, r: [90, 60], rir: 0, rpe: "9", c: 20, fin: 1 } };
const MU_RIR = n => L(["va presque au bout : 0 à 1 répétition en réserve", "arrête-toi quand il t’en reste 1", "arrête-toi quand il t’en reste 2", "garde 3 répétitions en réserve"][n], ["go almost to the limit: 0 to 1 rep in reserve", "stop with 1 rep left", "stop with 2 reps left", "keep 3 reps in reserve"][n]);
// muscle principal d'un exercice quelconque (texte « muscles ») : pour la voix et le compte des séries par muscle
const MU_VOL = { quad: "quads" }, muDe = id => { const m = volMuscles(String((EXERCICES[id] || {}).muscles || "").split(" · ")[0].split(",")[0]), k = Object.keys(m)[0]; return k ? MU_VOL[k] || k : ""; };
const MU_ORD = NIV => ["debutant", "inter", "avance", "expert"].indexOf(NIV);
// mouvements qui demandent déjà de la force ou de la technique : pas avant ce niveau (0 débutant … 3 expert)
const MU_MINI = { tractions: 2, chinups: 2, relevesJambes: 1, roue: 1, squatBarre: 1, benchBarre: 1, militaire: 1, rdlBarre: 1, ezSkull: 1, bulgare: 1 };

/* Réglages gardés : { m muscles, min, mat, fmt, cr: { "pecs0": +1 } } ; cr = palier appris pendant les séances (« trop facile », « trop dur ») */
const muPref = () => ({ m: ["pecs", "triceps"], min: 30, mat: monMatos().length ? "mien" : "sans", fmt: "muscle", cr: {}, ...lireJSON("muscler", {}) });
const muGarder = o => stocker("muscler", JSON.stringify({ ...muPref(), ...o }));
const muLire = c => { const [id, f] = c.split(":"); return { id, f: f || "n" }; };
const muEchelle = (M, i) => { const [l, d] = M[6][i]; return { l: l.split(" ").filter(Boolean).map(muLire), d: [...d].map(x => x === "-" ? -1 : +x) }; };
// barres au-dessus du corps ou dos chargé : jamais jusqu'à l'échec, à la maison comme en salle ; charge réglable : haltères, kettlebell, barre, machine (pas une traction ni un élastique)
const MU_LOURD = /^(benchBarre|squatBarre|hackSquat|militaire|ezSkull|ezBench)$/, MU_DOS = /^(rdlBarre|souleveTerre|bxTrapBar)$/, barreLourde = id => MU_LOURD.test(id) || MU_DOS.test(id);
const muKg = id => !!EXERCICES[id].mat && besoins(id).flat().some(k => ["halteres", "kettlebell", "barre", "salle"].includes(k)) && !/chaise|chair/i.test(EXERCICES[id].matTxt || ""), muElast = id => !!EXERCICES[id].mat && !muKg(id) && besoins(id).flat().includes("elastique");
// une série : durée, consigne écrite (répétitions, façon, effort) et repères pour la voix (g)
function muSerie(id, f, N, mu, k, j) {
  const tenue = f === "t" || posture(id), F = MU_FAC[f] || MU_FAC.n, S = MU_SENS[id], deux = DEUX_PASSAGES.includes(id), uni = !deux && !!(changements(id) || {}).double, w = N.w, charge = muKg(id);
  const barre = barreLourde(id), rir = barre ? Math.max(1, N.rir) : N.rir;
  const n = Math.max(3, Math.round(w / F[0])), reps = `${n - 1}–${n + 1} ${L("répétitions", "reps")}${uni || deux ? L(" par côté", " per side") : ""}`;
  const tx = tenue ? L(`Tiens ${w} s${uni ? " par côté" : ""}, contracté au maximum`, `Hold ${w} s${uni ? " per side" : ""}, squeezing hard`) : !S ? L(`${w} s sans t’arrêter${uni ? " par côté" : ""} · ${f === "p" ? "arrêt de 2 s à chaque répétition" : f === "n" ? "geste lent, sans élan" : "très lent, 3 s par mouvement"}`, `${w} s non-stop${uni ? " per side" : ""} · ${f === "p" ? "2 s pause on every rep" : f === "n" ? "slow, no momentum" : "very slow, 3 s per movement"}`) : `${reps} · ${L(...(F[2] && S !== "D" ? F[2] : F[1]))}`;
  return { id, d: uni ? w * 2 : w, presc: tx + (tenue ? "" : " · " + MU_RIR(rir)) + (barre ? MU_DOS.test(id) ? L(" · arrête-toi dès que le dos s’arrondit", " · stop as soon as your back rounds") : L(" · sécurités en place ou partenaire", " · safety bars set or a spotter") : !tenue && muElast(id) ? L(" · élastique assez dur pour ça", " · pick a band stiff enough for that") : charge && !tenue ? L(" · choisis la charge pour ça", " · pick the weight for that") : ""), g: { m: mu, f: tenue ? "t" : f, rir, ...(charge && { kg: 1 }), ...(k && { k, j }) }, uni, deux };
}
// mouvement d'un créneau selon le matériel, le niveau et le palier appris ; pris = déjà dans la séance
function muChoix(M, i, o, pris) {
  const nv = MU_ORD(o.niv), dispo = o.mat === "salle" ? FAMILLES_MAT.map(x => x[0]) : o.mat === "mien" ? monMatos() : [], k = M[0] + i;
  for (const id of dispo.length ? M[7][i].split(" ").filter(Boolean) : []) if (EXERCICES[id] && !pris.has(id) && (MU_MINI[id] || 0) <= nv && faisable(id, dispo) && !(o.sans || []).some(z => zonesEx(id).includes(z))) return { id, f: ["n", "n", "l", i ? "p" : "l"][nv], k: "", a: { tractions: "tractionBloquee", chinups: "tractionBloquee" }[id] || id };
  const E = muEchelle(M, i), d = E.d[nv]; if (!(d >= 0) || !E.l.length) return null;
  const c = Math.max(0, Math.min(E.l.length - 1, d + ((o.cr || {})[k] || 0))), libre = x => EXERCICES[x.id] && !pris.has(x.id) && !(o.sans || []).some(z => zonesEx(x.id).includes(z));
  // le palier voulu, sinon le plus proche (plus simple d'abord) dont l'exercice n'est pas déjà pris ; a : le même geste en plus facile, pour la série d'approche
  for (const j of E.l.map((_, j) => j).sort((a, b) => Math.abs(a - c) - Math.abs(b - c) || a - b)) if (libre(E.l[j]) && Math.abs(j - c) <= 4) { const x = E.l[j], a = E.l.slice(0, j).reverse().find(y => y.id !== x.id && MU_SENS[y.id] === MU_SENS[x.id]); return { ...x, k, j, a: (a || x).id }; }
  return null;
}
// jour ou veille d'un match, d'une compétition (réglés dans un sport) ou d'un entraînement de club dur : on n'épuise pas les muscles
const veilleDure = () => [0, 1].some(k => { const j = decaler(jourCle(), k), d = (new Date(j + "T12:00").getDay() + 6) % 7; return clubsDu(j).some(c => c.dur) || Object.values(SP).some(G => { const P = lireJSON(G.cle, {}); return P.match != null && P.match !== "" && +P.match === d && !P.treve || P.date === j; }); });
/* Duos : avec trois muscles ou plus (hors débutant), on alterne deux muscles qui ne se gênent pas. Pendant que l'un travaille, l'autre récupère :
   chaque muscle garde plus d'une minute et demie de repos et la séance contient bien plus de séries dans le même temps. */
const MU_GENE = { pecs: "epaules triceps", epaules: "pecs triceps", triceps: "pecs epaules", dos: "biceps", biceps: "dos", quads: "fessiers", fessiers: "quads ischios adducteurs", ischios: "fessiers", adducteurs: "fessiers", abdos: "obliques", obliques: "abdos", mollets: "" };
const MU_OPP = { dos: "pecs", pecs: "dos", triceps: "biceps", biceps: "triceps", quads: "ischios", ischios: "quads", fessiers: "mollets", mollets: "fessiers" };
function duosMu(T) {
  const l = [...T], out = [];
  while (l.length) { const t = l.shift(), k = t.M[0], libre = u => !MU_GENE[k].split(" ").includes(u.M[0]), i = l.findIndex(u => u.M[0] === MU_OPP[k]), j = i >= 0 ? i : l.findIndex(u => libre(u) && !l.some(v => v.M[0] === MU_OPP[u.M[0]])); out.push(j >= 0 ? [t, l.splice(j, 1)[0]] : [t]); }
  return out;
}
/* Compose la séance : { m: [muscles], min, mat: sans | mien | salle, niv, fmt: muscle | circuit, cr, sans: zones douloureuses }.
   Les séries vont d'abord au muscle (ou au duo) qui en a le moins, base puis étirée puis isolation, jusqu'au temps prévu ou au plafond utile du niveau. */
function composerMuscles(o0) {
  const doux = veilleDure(), o = { ...muPref(), niv: lireNiv(), ...o0 }, N0 = MU_NIV[o.niv] || MU_NIV.inter, N = doux ? { ...N0, rir: Math.max(2, N0.rir), fin: 0, rpe: "7", s: N0.s.map(x => Math.max(1, x - 1)), max: 6 } : N0, circ = o.fmt === "circuit", nv = MU_ORD(o.niv);
  const L0 = MU.filter(M => o.m.includes(M[0])), pris = new Set(), T = L0.map(M => ({ M, l: [], n: 0 })), court = o.min <= 20, plan = [], blocs = [], add = q => plan.push(q);
  if (!T.length) return null;
  const nC = circ ? T.length > 4 ? 1 : T.length > 2 ? 2 : 3 : 3;   // circuit : 4 à 6 exercices enchaînés
  for (let i = 0; i < nC; i++) T.forEach(t => { const x = muChoix(t.M, i, o, pris); if (x) { pris.add(x.id); t.l.push({ ...muSerie(x.id, x.f, N, t.M[0], x.k, x.j), i, a: x.a }); } });
  // échauffement de la zone, puis une série facile du premier mouvement de chacun des deux premiers muscles
  const z = L0.some(M => M[3] === "bas") && L0.some(M => M[3] !== "bas") ? "complet" : L0[0][3] === "bas" ? "bas" : "haut", E = ECHS[z], ok = l => l.filter(x => EXERCICES[x]), nE = L("Échauffement", "Warm-up"), nR = L("Retour au calme", "Cool-down");
  const ech = ok([E[0][0], E[0][1], E[1][0], E[1][1]]).filter(x => !pris.has(x)).slice(0, court ? 2 : 4), appr = T.map(t => t.l[0]).filter(Boolean).slice(0, court ? 1 : 2);
  const etir = trierFlux([...new Set(ok(L0.map(M => M[4])))].slice(0, court ? 2 : 4), "calme").map(x => [x, unilat(x) ? 60 : 30]);
  let reste = o.min * 60 - ech.length * 35 - appr.length * 65 - etir.reduce((s, [, d]) => s + d + 5, 0);
  const dur = x => x.deux ? x.d * 2 : x.d, deuxC = x => x.uni || x.deux, fiche = (x, n) => [x.id, `${n} × ${deuxC(x) ? "2 × " : ""}${N.w} s`];
  // unités : un créneau d'une équipe (un muscle, ou un duo) ; r = repos après chaque série
  const eq = (circ ? [T] : T.length > 2 && nv ? duosMu(T) : T.map(t => [t])).map(t => ({ t, n: 0 })), rep = (x, k, l) => circ ? k < l.length - 1 ? N.c : 90 : l.length > 1 ? k ? 60 : 30 : deuxC(x) ? 45 : x.i ? N.r[1] : N.r[0];
  eq.forEach(e => { e.u = circ ? [{ i: 0, l: T.flatMap(t => t.l).sort((a, b) => a.i - b.i) }] : [0, 1, 2].map(i => ({ i, l: e.t.map(t => t.l.find(x => x.i === i)).filter(Boolean) })).filter(u => u.l.length);
    e.u.forEach(u => { u.n = 0; u.c = u.l.reduce((s, x, k) => s + dur(x) + rep(x, k, u.l), 0); }); });
  // circuit court : moins d’exercices, puis moins de muscles, plutôt que moins de deux tours
  if (circ) { const u = eq[0].u[0]; while (u.c * 2 > reste + 60 && u.l.length > Math.min(3, T.length)) { const x = u.l.pop(), t = T.find(y => y.l.includes(x)); t.l = t.l.filter(y => y !== x); u.c -= dur(x) + N.c; }
    const parM = Math.max(...T.map(t => t.l.length)); u.n = Math.max(2, Math.min(doux ? 3 : [3, 4, 5, 5][nv], Math.floor(N.max / parM), Math.floor(reste / u.c))); }
  else for (;;) { const L1 = eq.map(e => { const u = e.n < N.max && (e.u.find(y => y.n < Math.min(2, N.s[y.i])) || e.u.find(y => y.n < N.s[y.i]) || e.u.find(y => y.n < N.s[y.i] + 2)); return u && u.c <= reste + 20 + (e.n ? 0 : 60) && [e, u]; }).filter(Boolean); if (!L1.length) break;
    const [e, u] = L1.sort((a, b) => a[0].n - b[0].n)[0]; reste -= u.c + (u.n ? 0 : 25); u.n++; e.n++; }
  eq.forEach(e => { e.u = e.u.filter(u => u.n); e.u.forEach(u => u.l.forEach(x => T.find(t => t.M[0] === x.g.m).n += u.n)); });
  const T2 = T.filter(t => t.n), fins = new Set(N.fin && !circ ? T2.filter(t => t.n >= Math.min(3, Math.max(...T2.map(x => x.n))) && EXERCICES[t.M[5]]).slice(0, Math.max(1, Math.floor((reste + 120) / 110))) : []);
  ech.forEach((x, k) => add({ id: x, d: 30, r: k < ech.length - 1 ? 5 : 10, bn: nE, lab: `${nE} · ${k + 1}/${ech.length}` }));
  if (ech.length) blocs.push([nE, ech.map(x => [x, "30 s"]), L("On chauffe les articulations avant de charger.", "Warm the joints before loading them.")]);
  const nA = L("Séries d’approche", "Warm-up sets");
  if (appr.length) { appr.forEach((x, k) => add({ id: x.a, d: 30, r: 35, bn: nA, lab: `${nA} · ${k + 1}/${appr.length}`, presc: x.g.kg && x.a === x.id ? L("8 répétitions à la moitié de ta charge : tu prépares le geste", "8 reps at half your weight: you prepare the movement") : L("8 répétitions faciles, sans fatigue : tu prépares le geste", "8 easy reps, no fatigue: you prepare the movement") }));
    blocs.push([nA, appr.map(x => [x.a, "30 s"]), L("Le même geste, en plus facile.", "The same movement, easier.")]); }
  let duo = 0; const facon = l => l.length === 1 ? l[0].presc.split(" · ").slice(0, 2).join(" · ") : "";
  eq.forEach(e => {
    if (circ) { const { l, n } = e.u[0], nB = L("Circuit", "Circuit");
      for (let t = 1; t <= n; t++) l.forEach((x, k) => add({ id: x.id, d: x.d, r: k < l.length - 1 ? N.c : t < n ? 90 : 60, bn: nB, t, tt: n, ft: k === l.length - 1 && t < n, lab: `${nB} · ${L("tour", "round")} ${t}/${n} · ${k + 1}/${l.length}`, presc: x.presc, g: x.g }));
      return blocs.push([nB, l.map(x => fiche(x, n)), L(`${n} tours · ${N.c} s entre les exercices, 90 s entre les tours`, `${n} rounds · ${N.c} s between exercises, 90 s between rounds`)]); }
    e.u.forEach(({ l, n }, b) => { const der = b === e.u.length - 1;
      if (l.length > 1) { const N2 = l.map(x => nomMu(x.g.m)), nB = `Duo ${++duo} · ${N2[0]} ${L("et", "and")} ${N2[1].toLowerCase()}`, g = { bv: `${N2[0]}. ${N2[1]}` };
        for (let t = 1; t <= n; t++) l.forEach((x, k) => add({ id: x.id, d: x.d, r: k ? t < n ? 60 : 90 : 30, bn: nB, t, tt: n, ft: !!k && t < n, lab: `${EXERCICES[x.id].nom} · ${L("série", "set")} ${t}/${n}`, presc: x.presc, g: { ...x.g, ...g } }));
        return blocs.push([nB, l.map(x => fiche(x, n)), L("On alterne : un muscle travaille, l’autre récupère.", "Alternate: one muscle works, the other recovers.")]); }
      const x = l[0], t = T.find(y => y.M[0] === x.g.m), nom = nomMu(x.g.m), f = der && fins.has(t);
      for (let s = 1; s <= n; s++) add({ id: x.id, d: x.d, r: s < n ? rep(x, 0, l) : f ? 20 : 90, bn: nom, serie: s, series: n, lab: `${EXERCICES[x.id].nom} · ${L("série", "set")} ${s}/${n}`, presc: x.presc, g: x.g });
      const B = blocs[blocs.length - 1]; b && B && B.k === t ? B[1].push(fiche(x, n)) : blocs.push(Object.assign([`${nom} · ${t.n} ${L(t.n > 1 ? "séries" : "série", t.n > 1 ? "sets" : "set")}`, [fiche(x, n)], facon(l)], { k: t })); });
    e.t.filter(t => fins.has(t)).forEach(t => { const dispo = o.mat === "salle" ? FAMILLES_MAT.map(x => x[0]) : o.mat === "mien" ? monMatos() : [], id = t.M[7][2].split(" ").find(x => EXERCICES[x] && !pris.has(x) && faisable(x, dispo)) || t.M[5], nF = L("Finisseur", "Finisher") + " · " + nomMu(t.M[0]), d = (changements(id) || {}).double && !DEUX_PASSAGES.includes(id) ? 80 : 40;
      add({ id, d, r: 90, bn: nF, lab: nF, presc: L("Autant de répétitions propres que possible, 10 s de pause, puis repars jusqu’à la fin", "As many clean reps as you can, 10 s break, then go again until the end"), g: { m: t.M[0], f: "f", rir: 0, bv: L("Finisseur", "Finisher") + ". " + nomMu(t.M[0]) } }); t.n++;
      blocs.push([nF, [[id, d + " s"]], L("Un mouvement plus simple, jusqu’au bout : le muscle termine vidé.", "A simpler movement, to the end: the muscle finishes spent.")]); });
  });
  plan[plan.length - 1].r = etir.length ? 20 : 0;
  etir.forEach(([x, d], k) => add({ id: x, d, r: k < etir.length - 1 ? 5 : 0, bn: nR, lab: `${nR} · ${k + 1}/${etir.length}` }));
  if (etir.length) blocs.push([nR, etir.map(([x, d]) => [x, unilat(x) ? "2 × 30 s" : d + " s"]), L("Les muscles que tu viens de travailler.", "The muscles you just worked.")]);
  const total = Math.round(plan.reduce((s, q) => s + (DEUX_PASSAGES.includes(q.id) ? 2 * q.d : q.d) + q.r, 0) / 60), vol = Object.fromEntries(T2.map(t => [t.M[0], t.n]));
  return { o, N, plan, blocs, total, vol, doux, oubli: o.m.filter(k => !vol[k]) };
}
const MU_CHEZ = { muTable: ["une table lourde et stable", "a heavy, stable table"], muPompesIncl: ["un canapé ou une table solide", "a sofa or sturdy table"], muTriMur: ["un canapé ou une table solide", "a sofa or sturdy table"], muPompesDecl: ["une chaise stable", "a stable chair"], ftBulgareChaise: ["une chaise stable", "a stable chair"], copenhagueLong: ["une chaise stable", "a stable chair"], copenhague: ["une chaise stable", "a stable chair"], squatUni: ["une chaise stable", "a stable chair"], assisDebout: ["une chaise stable", "a stable chair"], muHipUni: ["un canapé", "a sofa"], muCurlServ: ["une serviette", "a towel"], muIschioGliss: ["une serviette", "a towel"], alfredson: ["une marche", "a step"] };
const muObjets = plan => [...new Set([...plan.map(q => q.id).filter(x => MU_CHEZ[x]).map(x => L(...MU_CHEZ[x])), ...materielDe(plan.map(q => q.id).filter(x => !MU_CHEZ[x])), ...(plan.some(q => q.g && q.g.f === "s") ? [L("un sac à dos chargé", "a loaded backpack")] : [])])];
const muTitre = m => { const z = MU_ZONES.find(x => x[3].split(" ").sort().join() === [...m].sort().join()); return z ? [z[1], z[2]] : [1, 2].map(i => MU.filter(M => m.includes(M[0])).map((M, k) => k ? M[i].toLowerCase() : M[i]).join(", ").replace(/, ([^,]*)$/, [" et $1", " and $1"][i - 1])); };
function seanceMuscles(o0 = {}) {
  const S = composerMuscles(o0); if (!S) return null;
  const { o, N, plan, blocs, total, vol } = S, n = NIV_RENFO.find(x => x[0] === o.niv), T0 = muTitre(o.m), obj = muObjets(plan), bas = o.m.every(k => MU_ID[k][3] === "bas"), coul = bas ? "#AD5A0C" : o.m.some(k => MU_ID[k][3] === "bas") ? "#2F7D3A" : "#7B5EA7", nb = Object.values(vol).reduce((a, b) => a + b, 0);
  const html = `<li class="etude prog-carte-jour" style="--accent:${coul}"><div><small><b>${L(n[1], n[2])} · ${o.fmt === "circuit" ? L("circuit", "circuit") : L("muscle par muscle", "muscle by muscle")} · ${nb} ${L("séries", "sets")}</b></small>
    <small>${icoT("cible", "#C9F26B")}${Object.entries(vol).map(([k, v]) => nomMu(k) + " " + v).join(" · ")}</small>
    <small>${icoT("message", "#38BDF8")}${L("À chaque série : ", "On every set: ")}${MU_RIR(N.rir)}. ${L("Pendant le repos, dis si c’était trop facile ou trop dur : la série suivante s’adapte.", "During the rest, say if it was too easy or too hard: the next set adapts.")}</small>
    ${S.doux ? `<small>${icoT("repere", "#FB7185")}${L("Match ou club dur aujourd’hui ou demain : séance allégée, sans aller au bout.", "Match or hard club session today or tomorrow: lighter workout, not to the limit.")}</small>` : ""}
    ${obj.length ? `<small class="a-preparer">${icoT("outil", "#F59E0B")}${L("À préparer avant de commencer", "Get ready before you start")} : <b>${obj.join(", ")}</b></small>` : ""}</div></li>` + blocs.map(blocHtml).join("");
  const sf = " · " + n[1], se = " · " + L(n[1], n[2]);
  return { type: "seance", cat: bas ? "bas" : o.m.some(k => MU_ID[k][3] === "bas") ? "complet" : "haut", mus: o, renfoS: 1, niv: o.niv, fixe: true, couleur: coul, plan, exercices: plan.map(q => q.id), listeHtml: html, rpe: N.rpe, total, titre: L(...T0) + se, titreFr: T0[0] + sf, detail: "", vol };
}
const lancerMuscles = (o = {}, retour) => { const s = seanceMuscles(o); if (!s) return false; ROUTINES.muscles = { ...s, ...(retour && { retour }) }; CONSEILLES.muscles = s.exercices; ouvrirRoutine("muscles"); return true; };

/* --- Pendant le repos : « trop facile » ou « trop dur » adapte tout de suite les séries suivantes (palier gardé pour les prochaines séances) --- */
const avisSerie = e => !!e && !!e.g && e.g.f !== "f";
const muAvisHtml = () => `<div class="mu-avis" role="group" aria-label="${L("Ressenti de la série", "How the set felt")}"><small>${L("Cette série, c’était…", "That set felt…")}</small><div class="stepper">${[[1, "Trop facile", "Too easy"], [0, "Bien", "Right"], [-1, "Trop dur", "Too hard"]].map(([d, f, e]) => `<button type="button" class="toggle" aria-pressed="false" data-ma="${d}">${L(f, e)}</button>`).join("")}</div><p id="maRes" aria-live="polite"></p></div>`;
function muAdapter(d) {   // renvoie le texte affiché ; d : +1 plus dur, −1 plus simple, 0 inchangé
  const e = liste[index], g = e.g, suite = liste.map((x, i) => i).filter(i => i > index && liste[i].g && liste[i].id === e.id && liste[i].g.m === g.m && liste[i].g.f === g.f);
  routine.avis = 1;
  if (!d) return L("Parfait, on garde.", "Great, we keep it.");
  if (INTENSE_AJ.test(e.id)) return d > 0 ? L("Saute plus haut, sans ajouter de répétitions : c’est la qualité qui compte.", "Jump higher without adding reps: quality is what counts.") : L("Fais moins de répétitions, bien réceptionnées.", "Do fewer reps, with clean landings.");
  if (g.kg) return d > 0 ? L("Ajoute un peu de poids à la prochaine série.", "Add a little weight for the next set.") : L("Baisse un peu la charge à la prochaine série.", "Lower the weight a little for the next set.");
  if (muElast(e.id)) return d > 0 ? L("Prends un élastique plus dur, ou tiens-le plus court.", "Use a stiffer band, or hold it shorter.") : L("Prends un élastique plus souple, ou tiens-le plus long.", "Use a lighter band, or hold it longer.");
  let id = e.id, f = g.f, j = g.j, ok = false; const FO = ["n", "l", "p", "d"];
  if (g.k) { const M = MU_ID[g.k.slice(0, -1)], i = +g.k.slice(-1), E = muEchelle(M, i), autres = new Set(liste.filter(x => x.g && x.id !== e.id).map(x => x.id));
    // deux paliers au plus d'un coup, jamais un exercice déjà prévu ailleurs, ni un autre découpage gauche / droite
    for (const n of [1, 2]) { const x = E.l[g.j + d * n]; if (!ok && x && !autres.has(x.id) && DEUX_PASSAGES.includes(x.id) === DEUX_PASSAGES.includes(e.id)) { ({ id, f } = x); j = g.j + d * n; ok = true; } }
    if (!ok && MU_SENS[e.id] && FO[FO.indexOf(f) + d] && E.l[g.j + d]) { f = FO[FO.indexOf(f) + d]; j = g.j + d; ok = true; }   // sinon le même exercice, autre façon de faire
    if (ok) { const p = muPref(); muGarder({ cr: { ...p.cr, [g.k]: j - E.d[MU_ORD(routine.niv)] } }); } }
  else if (MU_SENS[e.id]) { const x = FO[FO.indexOf(f || "n") + d]; if (x) { f = x; ok = true; } }
  if (!ok) return posture(e.id) ? d > 0 ? L("Contracte plus fort et tiens jusqu’au bout.", "Squeeze harder and hold to the end.") : L("Fais une pause de quelques secondes quand tu perds la position.", "Take a few seconds’ break when you lose the position.")
    : d > 0 ? L("Déjà la variante la plus dure : ralentis encore la descente.", "Already the hardest variation: lower even slower.") : L("Déjà la variante la plus simple : raccourcis la série, garde un geste propre.", "Already the easiest variation: shorten the set, keep it clean.");
  // même temps d'effort par côté et même réserve que la série d'avant (séance allégée comprise)
  const uni = !!(changements(e.id) || {}).double && !DEUX_PASSAGES.includes(e.id), S = muSerie(id, f, { ...(MU_NIV[routine.niv] || MU_NIV.inter), w: uni ? e.duree / 2 : e.duree, rir: g.rir ?? 2 }, g.m, g.k, j), nom = EXERCICES[id].nom, facon = L(...(MU_FAC[f] ? MU_FAC[f][2] && MU_SENS[id] !== "D" ? MU_FAC[f][2] : MU_FAC[f][1] : ["", ""]));
  suite.forEach(i => { const x = liste[i], a = x.autreCote && " · " + L(...PASSAGES[id]); liste[i] = { ...x, ...EXERCICES[id], id, duree: S.d, presc: S.presc, lab: x.lab && x.lab.replace(e.nom.split(" · ")[0], nom), g: { ...x.g, ...S.g }, ...(a && { nom: nom + a }) }; });
  if (!suite.length && !g.k) return L("Bien noté. Pour changer toute la séance : règle le niveau avant de la relancer.", "Noted. To change the whole workout, adjust the level before starting it again.");
  const n = liste[index + 1];
  return (!suite.length ? L("Noté pour la prochaine séance : ", "Noted for next time: ") : n && n.id === id ? L("Prochaine série : ", "Next set: ") : L("À ta prochaine série de ce mouvement : ", "On your next set of this movement: ")) + nom + (facon && MU_SENS[id] ? ", " + facon : "") + ".";
}
// fin de séance notée trop facile ou trop dure, sans avis donné pendant les repos : tous les mouvements changent d'un palier.
// Un nouvel avis repart des paliers d'avant la note au lieu de s'ajouter au précédent ; « juste bien » les remet.
function muPalierSeance(d) {
  const ks = [...new Set(routine.plan.map(q => q.g && q.g.k).filter(Boolean))]; if (!ks.length || routine.avis) return "";
  const cr = { ...(routine.crAvant = routine.crAvant || muPref().cr) };
  if (d) ks.forEach(k => { const E = muEchelle(MU_ID[k.slice(0, -1)], +k.slice(-1)), b = E.d[MU_ORD(routine.niv)]; if (b >= 0) cr[k] = Math.max(-b, Math.min(E.l.length - 1 - b, (cr[k] || 0) + d)); });
  muGarder({ cr }); return !d ? "" : d > 0 ? L("Prochaine fois : des variantes plus dures sur chaque muscle.", "Next time: harder variations for each muscle.") : L("Prochaine fois : des variantes plus simples sur chaque muscle.", "Next time: easier variations for each muscle.");
}

/* --- Séries par muscle : comptées à la fin de chaque séance (« mu » dans l'historique), pour viser 10 séries par muscle et par semaine --- */
function seriesMu(l = liste) { const o = {}; if (["echauffement", "calme", "souffle"].includes(mode)) return o; l.forEach(e => { if (!e || !e.fait || e.autreCote || !(e.duree >= 20) || e.etir || blocFixe(e)) return; const m = e.g && e.g.m || ((MU_SENS[e.id] || posture(e.id)) && muDe(e.id)); if (m && MU_ID[m]) o[m] = (o[m] || 0) + 1; }); return o; }
const volSemaine = (jours = 7) => { const o = {}, d = decaler(jourCle(), 1 - jours); lireHist().forEach(x => x.mu && x.j >= d && Object.entries(x.mu).forEach(([k, n]) => o[k] = (o[k] || 0) + n)); return o; };

/* --- Écran « Muscler mon corps » : les muscles, une ligne de réglages, et la séance prévue en direct --- */
function ouvrirMuscles(pre = {}, depuis) {
  const P = { ...muPref(), fmt: lireFmt(), ...pre }, sem = volSemaine(), T = [20, 30, 45, 60], mats = [["sans", "Sans matériel", "No equipment"], ["mien", "Mon matériel", "My equipment"], ["salle", "Salle", "Gym"]], de = depuis || (() => vuePlan());
  outil(L("Muscler mon corps", "Build my body"), L("Choisis tes muscles : chacun a ses vraies séries, avec la bonne difficulté.", "Pick your muscles: each gets real sets at the right difficulty."),
    `<div class="chips mu-zones" role="group" aria-label="${L("Zones", "Areas")}">${MU_ZONES.map(z => `<button type="button" class="toggle" data-mz="${z[0]}">${L(z[1], z[2])}</button>`).join("")}</div>
     <div class="mu-grille" role="group" aria-label="${L("Muscles", "Muscles")}">${["pecs", "dos", "epaules", "biceps", "triceps", "abdos", "obliques", "fessiers", "quads", "ischios", "adducteurs", "mollets"].map(k => `<button type="button" class="toggle" data-mu="${k}"><b>${nomMu(k)}</b><small>${sem[k] || 0}/10</small></button>`).join("")}</div>
     <p class="sh-aide">${L("Le chiffre : tes séries des 7 derniers jours. Une dizaine par muscle et par semaine, en deux fois, suffit pour progresser.", "The number: your sets over the last 7 days. About ten per muscle a week, split in two, is enough to progress.")}</p>
     <details class="carnet mu-regl"${pre.regl ? " open" : ""}><summary><span id="muLigne"></span><em>${L("Changer", "Change")}</em></summary>
      <span class="champ-titre">${L("Temps", "Time")}</span>${chips("mt", T.map(n => [n, n + " min", n + " min"]), P.min)}
      <span class="champ-titre">${L("Matériel", "Equipment")}</span>${chips("mm", mats, P.mat)}
      <span class="champ-titre">${L("Niveau", "Level")}</span><div class="stepper niv-choix">${NIV_RENFO.map(n => `<button type="button" class="toggle" data-mn2="${n[0]}">${L(n[1], n[2])}</button>`).join("")}</div><p class="niv-txt" id="muNivTxt"></p>
      <span class="champ-titre">${L("Format", "Format")}</span><div id="muFmt"></div></details>
     <div id="muRes" aria-live="polite"></div><button type="button" class="primary mu-go" id="muGo">${L("Voir ma séance", "See my workout")}</button>
     <h2 class="sec">${L("Autrement", "Other ways")}</h2><div class="choices" id="muAutres"></div>`, de);
  const Z = $("oCorps"), garder = () => { P.min = +P.min; muGarder({ m: P.m, min: P.min, mat: P.mat }); };
  const maj = () => { const niv = lireNiv(), n = NIV_RENFO.find(x => x[0] === niv);
    Z.querySelectorAll("[data-mu]").forEach(b => b.setAttribute("aria-pressed", P.m.includes(b.dataset.mu)));
    Z.querySelectorAll("[data-mz]").forEach(b => b.setAttribute("aria-pressed", MU_ZONES.find(z => z[0] === b.dataset.mz)[3].split(" ").sort().join() === [...P.m].sort().join()));
    Z.querySelectorAll("[data-mn2]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mn2 === niv)); $("muNivTxt").textContent = L(...n.slice(9));
    $("muFmt").innerHTML = fmtHtml(); brancherFmt(Z, () => { P.fmt = lireFmt(); maj(); });
    $("muLigne").textContent = [P.min + " min", L(...mats.find(x => x[0] === P.mat).slice(1)), L(n[1], n[2]), L(...FMT_RENFO.find(x => x[0] === lireFmt()).slice(1))].join(" · ");
    const S = P.m.length ? composerMuscles({ ...P, fmt: lireFmt(), niv }) : null, R = $("muRes"); $("muGo").disabled = !S;
    if (!S) { R.innerHTML = `<p class="sh-aide">${L("Touche au moins un muscle.", "Tap at least one muscle.")}</p>`; return; }
    const ids = k => [...new Set(S.plan.filter(q => q.g && q.g.m === k && q.g.f !== "f").map(q => EXERCICES[q.id].nom))], mx = Math.max(...Object.values(S.vol)), hier = volSemaine(2), chaud = P.m.filter(k => (hier[k] || 0) >= 4), nb = Object.values(S.vol), dis = [];
    if (S.doux) dis.push(L("Match ou club dur aujourd’hui ou demain : la séance est allégée.", "Match or hard club session today or tomorrow: the workout is lighter."));
    if (chaud.length) dis.push(L(`${chaud.map(nomMu).join(", ")} : déjà travaillé hier ou aujourd’hui. Laisse 48 h avant de recommencer.`, `${chaud.map(nomMu).join(", ")}: already trained yesterday or today. Allow 48 h before training again.`));
    if (S.oubli.length) dis.push(L(`Pas assez de temps pour : ${S.oubli.map(nomMu).join(", ")}.`, `Not enough time for: ${S.oubli.map(nomMu).join(", ")}.`));
    else if (Math.min(...nb) < 3 && P.m.length > 2) dis.push(L("Peu de séries par muscle : prends plus de temps ou moins de muscles.", "Few sets per muscle: take more time or fewer muscles."));
    if (S.total < P.min - 7) dis.push(L(`${S.total} min suffisent ici : au-delà, c’est de la fatigue en plus, pas du muscle en plus.`, `${S.total} min is enough here: beyond that it is extra fatigue, not extra muscle.`));
    if (P.mat === "mien" && !monMatos().length) dis.push(L("Aucun matériel enregistré : ajoute-le dans Réglages → Mon profil.", "No equipment saved: add it in Settings → My profile."));
    R.innerHTML = `<div class="carnet mu-res"><b>${L("Ta séance", "Your workout")} · ${S.total} min · ${nb.reduce((a, b) => a + b, 0)} ${L("séries", "sets")}</b>${Object.entries(S.vol).map(([k, v]) => `<div class="mu-lig"><span><b>${nomMu(k)}</b><small>${ids(k).join(", ")}</small></span><i style="--w:${Math.round(v / mx * 100)}%"></i><em>${v}</em></div>`).join("")}${dis.map(t => `<p class="sh-aide">${t}</p>`).join("")}</div>`; };
  Z.querySelectorAll("[data-mu]").forEach(b => b.onclick = () => { const k = b.dataset.mu; P.m = P.m.includes(k) ? P.m.filter(x => x !== k) : [...P.m, k]; garder(); maj(); });
  Z.querySelectorAll("[data-mz]").forEach(b => b.onclick = () => { P.m = MU_ZONES.find(z => z[0] === b.dataset.mz)[3].split(" "); if (P.m.length > 3 && P.min < 45) { P.min = 45; Z.querySelectorAll("[data-mt]").forEach(x => x.setAttribute("aria-pressed", x.dataset.mt === "45")); } garder(); maj(); });
  brancherChips("mt", v => { P.min = +v; garder(); maj(); }); brancherChips("mm", v => { P.mat = v; garder(); maj(); });
  Z.querySelectorAll("[data-mn2]").forEach(b => b.onclick = () => { ecrireProfil("niveau", b.dataset.mn2); maj(); });
  $("muGo").onclick = () => lancerMuscles({ ...P, fmt: lireFmt(), niv: lireNiv() }, () => ouvrirMuscles({}, depuis));
  bouton($("muAutres"), L("Séances libres et cardio", "Free workouts and cardio"), L("Haut, bas ou tout le corps : listes à modifier, cardio par intervalles", "Upper, lower or full body: lists to edit, interval cardio"), "#64748B", () => vueZones());
  bouton($("muAutres"), L("Salle : séances par objectif", "Gym: workouts by goal"), L("Force, prise de muscle, puissance, excentrique…", "Strength, muscle growth, power, eccentric…"), "#334E68", () => vueSalle());
  maj();
}
bouton($("choicesP"), "Muscler mon corps", "Choisis tes muscles : des séries précises, du débutant à l’expert", "#EA580C", () => ouvrirMuscles(), "💪"); $("choicesP").prepend($("choicesP").lastChild);
