/* Préparation à pied. La discipline sélectionne les priorités, le niveau règle la durée des efforts. */
const EQ_DISC = [
  ["loisir","Loisir","Recreational",["posture","equilibre","dos"]],
  ["dressage","Dressage","Dressage",["equilibre","posture","jambes"]],
  ["saut","Saut d’obstacles","Show jumping",["suspension","jambes","posture"]],
  ["complet","Concours complet","Eventing",["suspension","endurance","equilibre"]],
  ["endurance","Endurance","Endurance",["endurance","jambes","dos"]]
];
const EQ_EX = [
  ["eqPosAssise","Assiette à pied","Standing seat","Abdominaux profonds, bas du dos, bassin","Deep abs, lower back, pelvis","Fléchis légèrement les jambes. Bascule doucement le bassin sans arrondir le dos.","Bend knees slightly. Gently tilt your pelvis with a neutral spine.","squat"],
  ["eqTrotSimule","Trot enlevé simulé","Rising trot drill","Quadriceps, fessiers, gainage","Quads, glutes, core","Monte et redescends en rythme par les hanches, pieds à plat et regard loin devant.","Rise and lower rhythmically through your hips, feet flat and eyes ahead.","squat"],
  ["eqSuspension","Suspension du cavalier","Two-point hold","Quadriceps, fessiers, mollets, dos","Quads, glutes, calves, back","Recule les hanches, fléchis les genoux et garde les talons lourds. Redresse-toi si le dos fatigue.","Hinge back, bend your knees and keep heels heavy. Stand up if your back tires.","rdl"],
  ["eqTalonBas","Talons bas","Heels down","Chevilles, mollets","Ankles, calves","Avance doucement les genoux dans l’axe des pieds, talons au sol, puis reviens.","Ease your knees forward in line with your toes, keeping heels down, then return.","squat"],
  ["eqAides","Mains stables","Steady hands","Épaules, avant-bras, gainage","Shoulders, forearms, core","Tiens des rênes imaginaires. Déplace le bassin de gauche à droite sans bouger les mains.","Hold imaginary reins. Shift hips left and right without moving your hands.","equilibre"],
  ["eqAdducteurs","Appui intérieur","Inner thigh press","Adducteurs, gainage","Adductors, core","Pieds écartés, rapproche les talons sans les déplacer pendant trois secondes puis relâche.","Stand with feet apart. Draw heels together without moving them for three seconds, then relax.","sumo"],
  ["eqPas","Marche active","Brisk walk","Cardio, jambes","Cardio, legs","Marche à bon pas sur terrain plat, bras souples, à une allure qui permet de parler.","Walk briskly on level ground with relaxed arms at a conversational pace.","equilibre"],
  ["eqCourse","Course facile à pied","Easy run","Cardio, jambes","Cardio, legs","Cours à petits pas réguliers sur terrain plat, sans cheval. Marche si le souffle manque.","Jog with short steady steps on level ground without a horse. Walk if short of breath.","equilibre"],
  ["eqNuque","Regard panoramique","Looking around","Nuque, haut du dos","Neck, upper back","Grandis-toi et tourne doucement la tête à gauche et à droite sans forcer.","Stand tall and slowly turn your head left and right without straining.","grandissement"]
];
exosSp(EQ_EX.map(([id,fr,en,mf,me,d,e,pose])=>[id,30,"","","",fr,en,mf,me,d,e,pose,d,e]));
const EQ_C="#087C72";
CATS.equitation={titre:L("Équitation","Riding"),detail:L("Préparation du cavalier à pied","Off-horse rider fitness"),couleur:EQ_C};
ECHS.equitation=[[],[],[],[],["À pied, loin du cheval.","On foot, away from the horse."],["Chevilles, bassin et mains indépendantes.","Ankles, pelvis and independent hands."]];
// échauffement du cavalier à pied, avant de monter (règle commune : mobilité des pieds à la tête → activation → gestes du cavalier, du lent au vif)
definirEch("equitation", [
  ["eqTalonBas legside echBassin twist armcircles echMains eqNuque", "echCentre eqAdducteurs echFessiers calfraise", "eqPosAssise eqAides eqTrotSimule eqSuspension", ""],
  ["ankles legfwd echBassin twist rotEpaule eqNuque", "echFessiers equilibre eqAdducteurs echDos", "eqAides eqPosAssise eqSuspension eqTrotSimule", ""],
  ["eqTalonBas echGenoux legfwd echBassin armcross echMains", "rdl equilibre echCentre echDos", "eqPosAssise eqAides skisquat eqTrotSimule", ""]], { eqAdducteurs: 2, eqPosAssise: 2, eqAides: 2, eqTrotSimule: 3, eqSuspension: 3 });
ECH_SANS_PC.push("equitation");
ROUTINES.equitation={type:"ech",...CATS.equitation,titreFr:"Équitation",cat:"equitation",exercices:ECHS_VAR.equitation[0].flat()};
CONSEILLES.equitation=ROUTINES.equitation.exercices;
parCat.equitation=bouton($("choicesC"),CATS.equitation.titre,CATS.equitation.detail,EQ_C,()=>vueEch("equitation"));
parCat.equitation.dataset.k="equitation";
RECUPS.push(["equitation","Après la monte","After riding","Nuque, hanches, adducteurs, dos","Neck, hips, inner thighs, back",EQ_C,["echBassin","armcircles"],["fenteBasse","etGrenouille","nuqueLat","etPigeon","fenteLatTenue","etDorsal","papillon","enfantStat"],0,["Respire sans forcer.","Breathe gently."]]);
RENFOS.equitation=["Posture et appuis","Posture and footwork","À pied","Off horse",["bird","pont","deadbug"],"equitation"];
for(const suffixe of ["","Mat"]) {
  const k="renfoEquitation"+suffixe;
  ROUTINES[k]={type:"seance",...CATS.equitation,grp:"equitation",mat:!!suffixe,exercices:["eqAides","eqSuspension","sumo","rdl","squat","fente","planche","planchelat"]};
  CONSEILLES[k]=ROUTINES[k].exercices;
}
const EQ_SEANCES={};
// 3 versions par séance (A, B, C) : circuits entièrement différents, sauf la suspension, gardée dans chaque version de « Spécial suspension »
for(const [code,fr,en,a,b,c] of [
  ["posture","Posture et gainage","Posture and core","eqAides grandissement bird deadbug","eqPosAssise rdl pont planche","eqAdducteurs superman planchelat hollow"],
  ["jambes","Jambes et adducteurs","Legs and inner thighs","eqAdducteurs squat lateral pont","eqTalonBas sumo rdl bird","eqTrotSimule fente skisquat deadbug"],
  ["equilibre","Équilibre et coordination","Balance and coordination","eqAides equilibre rdl bird","eqTalonBas lateral deadbug planchelat","eqPosAssise grandissement fente planche"],
  ["suspension","Spécial suspension","Two-point endurance","eqSuspension squat rdl pont","eqSuspension sumo fente bird","eqSuspension lateral skisquat deadbug"],
  ["endurance","Endurance du cavalier","Rider endurance","eqTrotSimule calfraise pont bird","eqTrotSimule rdl sumo deadbug","eqTrotSimule fente lateral planche"],
  ["dos","Mobilité et dos","Mobility and back","echBassin armcross catcow bird","eqNuque grandissement hip9090 pont","twist armcircles openbook deadbug"]]) {
  EQ_SEANCES[code]={t:[fr,en],c:EQ_C,var:3,max:12,core:code!=="dos",rpe:code==="dos"?"3–4":code==="endurance"?"4–7":"4–6",
    d:["À pied, sans cheval. Réduis l’amplitude si tu perds ta posture.","On foot without a horse. Reduce range if posture slips."],
    f(k,x) {
      const v=x.v||0, niv=Math.max(0,["debutant","inter","confirme"].indexOf(x.P.niv)), adulte=(lireProfil().age ?? 0)>=18;
      // tenue de suspension : 45, 60 ou 90 s selon le niveau ; en complet confirmé (adulte, 35 min et plus), elle s'allonge de 30 s par séance
      // de suspension déjà faite au-delà de la 4e, de 3 à 6 min : la durée d'un parcours de cross
      const faites=lireHist().filter(e=>e.c==="equitation"&&/suspension|two-point/i.test(e.t||"")).length;
      const cross=x.P.disc==="complet" && niv===2 && !x.court && adulte && x.dur>=35;
      const tenue=cross && faites>=4 ? Math.min(360,180+30*(faites-4)) : [45,60,90][niv];
      const ids=[a,b,c][v].split(" ");
      const items=ids.map(id=>{
        const sec=id==="eqSuspension"?tenue:code==="endurance"&&id==="eqTrotSimule"?60:[30,35,40][niv];
        return [id,sec,id==="eqSuspension"?Math.max(45,Math.round(sec/2)):15,RPE_SP(code==="dos"?3:4+niv,""),sec>=60?duTxt(sec):sec+" s"];
      });
      const bloc=[fr,en,...EQ_SEANCES[code].d,k,40,items];
      if(code==="endurance") {
        // un vrai fond aérobie continu (le cavalier d'endurance court à côté de son cheval), puis pour le complet des intervalles comme au cross
        const fond=({20:10,35:16,50:22})[x.dur]*(x.P.disc==="endurance"?1.5:1)*60, inter=x.P.disc==="complet" && x.dur===50 && niv>0;
        return [["Fond aérobie","Aerobic base",L("Course facile continue : tu dois pouvoir parler. Marche quelques pas si le souffle manque, puis repars.","Continuous easy run: you should be able to talk. Walk a few steps if short of breath, then go again."),"",1,0,[[niv?"eqCourse":"eqPas",fond,60,RPE_SP(4,L("allure de conversation","conversational pace")),duTxt(fond)]]],
          ...(inter?[["Intervalles de cross","Cross-country intervals",L("Effort soutenu comme sur un parcours de cross, récupération en marchant.","Steady hard effort like a cross-country course, walking recovery."),"",niv===2?6:4,60,[["eqCourse",90,0,RPE_SP(7,""),"1 min 30"],["eqPas",60,0,RPE_SP(3,""),"1 min"]]]]:[]),
          ["Tenue du cavalier","Rider strength",...EQ_SEANCES[code].d,Math.max(1,k),40,items]];
      }
      if(code==="suspension") {
        bloc.complet=true;
        if(x.P.disc==="saut" && niv>0 && !x.court && adulte)
          return [["Impulsion","Leg drive","Trois impulsions basses, réception souple. Récupère avant la tenue.","Three low jumps, soft landing. Recover before the hold.",1,60,[["squatsaute",10,60,RPE_SP(6,""),"3 ×"]]],bloc];
      }
      return [bloc];
    }};
}
function semaineEq(P) {
  const L0=lundi(), disc=EQ_DISC.find(d=>d[0]===P.disc)||EQ_DISC[0], jours=Array.from({length:7},()=>[]);
  const concours=disc[0]!=="loisir" && P.concours;
  const ecart=d=>concours?numJ(concours)-numJ(jourCle(plusJ(L0,d))):Infinity;
  const affutage=ecart(0)>=0 && ecart(0)<=7;
  const liste=disc[3].slice(0,affutage?1:P.n);
  placerSp(liste,jours,d=>P.jours.includes(d)||[0,1].includes(ecart(d)),c=>["suspension","jambes","endurance"].includes(c));
  // Déplacer une séance exigeante initialement placée juste avant la monte.
  jours.forEach((liste,d)=>{
    if(!liste.length || !P.jours.includes((d+1)%7) || !["jambes","suspension","endurance"].includes(liste[0])) return;
    const libre=jours.findIndex((l,k)=>!l.length && !P.jours.includes(k) && !P.jours.includes((k+1)%7) && Math.abs(ecart(k))>1);
    const code=liste.pop();
    if(libre>=0) jours[libre].push(code);
  });
  return {L0,f:affutage?.6:1,info:L(disc[1],disc[2])+(affutage?L(" · affûtage"," · taper"):""),
    jours:jours.map((l,d)=>({d:plusJ(L0,d),club:P.jours.includes(d),clubNom:(typesClub("equitation")[P.types?.[d]]||typesClub("equitation").plat).slice(0,2),l:P.jours.includes(d)||[0,1].includes(ecart(d))?[]:ecart(d)===-1?["dos"]:l}))};
}
function parcoursEq(h) {
  const P=h.P,S=semaineEq(P),maj=p=>{spGarder(h.sp,p);h.rendu();};
  h.html(`<div class="carnet"><b>${S.info}</b>${chips("eqdisc",EQ_DISC,P.disc)}
    <p>${L("Niveau","Level")}</p>${chips("eqniv",[["debutant","Débutant","Beginner"],["inter","Intermédiaire","Intermediate"],["confirme","Confirmé","Advanced"]],P.niv)}
    <p>${L("Jours à cheval","Riding days")}</p>${choixJours("eqjour",P.jours)}
    ${P.jours.map(d=>`<label class="champ-titre">${L(...JOURS_SP[d])} <select data-eqtype="${d}">${Object.entries(typesClub("equitation")).map(([k,t])=>`<option value="${k}" ${P.types?.[d]===k?"selected":""}>${L(t[0],t[1])}</option>`).join("")}</select></label>`).join("")}
    <label>${L("Concours facultatif","Optional competition")} <input type="date" id="eqDate"></label></div>`);
  h.C().querySelectorAll("[data-eqtype]").forEach(b=>b.onchange=()=>maj({...P,types:{...P.types,[b.dataset.eqtype]:b.value}}));
  $("eqDate").value=P.concours||"";
  $("eqDate").onchange=e=>maj({...P,concours:e.target.value});
  brancherJours(h,"eqjour","jours",maj);
  brancherChips("eqdisc",disc=>maj({...P,disc}));
  brancherChips("eqniv",niv=>maj({...P,niv}));
  semaineSp(h,S,k=>L(...EQ_SEANCES[k].t),k=>k);
}
TYPES_CLUB.equitation={plat:["Plat","Flatwork",5,0,["gainage"]],obstacles:["Obstacles","Jumping",7,1,["jambes"]],cross:["Cross","Cross-country",8,1,["jambes","cardio"]],exterieur:["Extérieur","Hack",4,0,["jambes"]],long:["Extérieur long","Long ride",7,1,["jambes","cardio"]]};
SP.equitation={fini:true,nom:["Équitation","Riding"],sous:["À pied, sans cheval","On foot, without a horse"],resume:["Assiette, jambes, équilibre et endurance","Seat, legs, balance and endurance"],c:EQ_C,cle:"sp_equitation",pre:"eq_",def:{disc:"loisir",niv:"debutant",concours:""},disciplines:EQ_DISC,mat:[],S:EQ_SEANCES,
  // gainage final des séances de 35 et 50 min : anti-rotation et anti-extension, la tenue du buste à cheval
  coreNom:["Gainage du cavalier","Rider core"],core:[[["bxPallof","planchelat"],30,10,RPE_SP(5,L("le buste ne tourne pas","the trunk doesn’t rotate")),"30 s"],["deadbug",30,10,RPE_SP(4,L("bas du dos au sol","lower back down")),"30 s"],["bird",30,10,RPE_SP(4,L("bassin immobile","hips still")),"30 s"]],
  mob:["ankles","legside","echBassin","catcow","hip9090","openbook","thread","wgs","scorpion"],
  // chaque version (A, B, C) prend d'autres exercices de mobilité et de retour au calme
  mobDe:x=>{const l=SP.equitation.mob,n=3*(x.v||0)%l.length;return l.slice(n).concat(l.slice(0,n));},
  calmeDe:x=>{const l=["nuqueLat","fenteBasse","papillon","enfantStat","cobra","figure4"].filter(id=>EXERCICES[id]),n=2*(x.v||0)%l.length;return l.slice(n).concat(l.slice(0,n)).concat("relaxation");},calme:["nuqueLat","fenteBasse","papillon","enfantStat","relaxation"],mobTxt:["Prépare les appuis.","Prepare your stance."],
  savoir:[["🏇","Sécurité","Safety","À cheval, porte un casque conforme aux normes en vigueur et un gilet de protection en cross. Fais-toi encadrer par un enseignant diplômé. Les exercices se font à pied et ne t’apprennent pas à tomber.","Ride with a certified helmet and a body protector for cross-country, supervised by a qualified instructor. These off-horse exercises do not teach falls."]],
  entete:h=>h.html(`<p class="sh-aide">${L("Travaille à pied sur un sol stable. Arrête la tenue dès que le dos se creuse ou si une douleur apparaît.","Train on foot on a stable surface. Stop the hold if your back arches or you feel pain.")}</p>`),
  onglets:[["parcours","Ma semaine","My week",parcoursEq],["seances","Séances","Workouts",h=>h.cartes(Object.keys(EQ_SEANCES))],["avant","Avant et après","Before and after",h=>{
    bouton(h.C(),L("Avant de monter","Before riding"),L("Échauffement debout","Standing warm-up"),EQ_C,()=>vueEch("equitation"));
    bouton(h.C(),L("Après la monte","After riding"),L("Retour au calme","Cool-down"),EQ_C,()=>{ROUTINES.recup=seanceRecup("equitation");CONSEILLES.recup=ROUTINES.recup.exercices;ouvrirRoutine("recup");});
    h.gestes(EQ_EX.map(e=>e[0]));h.savoir();
  },1]]};
