/* Préparation à pied. La discipline sélectionne les priorités, le niveau règle la durée des efforts. */
const EQ_DISC = [
  ["loisir","Loisir","Recreational",["posture","equilibre","dos"]],
  ["dressage","Dressage","Dressage",["equilibre","posture","jambes"]],
  ["saut","Saut d’obstacles","Show jumping",["suspension","jambes","posture"]],
  ["complet","Concours complet","Eventing",["suspension","endurance","equilibre"]],
  ["endurance","Endurance","Endurance",["endurance","jambes","dos"]]
];
const EQ_EX = [
  ["eqPosAssise","Assiette à pied","Standing seat","Fléchis légèrement les jambes. Bascule doucement le bassin sans arrondir le dos.","Bend knees slightly. Gently tilt your pelvis with a neutral spine.","squat"],
  ["eqTrotSimule","Trot enlevé simulé","Rising trot drill","Monte et redescends en rythme par les hanches, pieds à plat et regard loin devant.","Rise and lower rhythmically through your hips, feet flat and eyes ahead.","squat"],
  ["eqSuspension","Suspension du cavalier","Two-point hold","Recule les hanches, fléchis les genoux et garde les talons lourds. Redresse-toi si le dos fatigue.","Hinge back, bend your knees and keep heels heavy. Stand up if your back tires.","rdl"],
  ["eqTalonBas","Talons bas","Heels down","Avance doucement les genoux dans l’axe des pieds, talons au sol, puis reviens.","Ease your knees forward in line with your toes, keeping heels down, then return.","squat"],
  ["eqAides","Mains stables","Steady hands","Tiens des rênes imaginaires. Déplace le bassin de gauche à droite sans bouger les mains.","Hold imaginary reins. Shift hips left and right without moving your hands.","equilibre"],
  ["eqAdducteurs","Appui intérieur","Inner thigh press","Pieds écartés, rapproche les talons sans les déplacer pendant trois secondes puis relâche.","Stand with feet apart. Draw heels together without moving them for three seconds, then relax.","sumo"],
  ["eqPas","Marche active","Brisk walk","Marche à bon pas sur terrain plat, bras souples, à une allure qui permet de parler.","Walk briskly on level ground with relaxed arms at a conversational pace.","equilibre"],
  ["eqCourse","Course facile à pied","Easy run","Cours à petits pas réguliers sur terrain plat, sans cheval. Marche si le souffle manque.","Jog with short steady steps on level ground without a horse. Walk if short of breath.","equilibre"],
  ["eqNuque","Regard panoramique","Looking around","Grandis-toi et tourne doucement la tête à gauche et à droite sans forcer.","Stand tall and slowly turn your head left and right without straining.","grandissement"]
];
exosSp(EQ_EX.map(([id,fr,en,d,e,pose])=>[id,30,"","","",fr,en,"Posture et coordination","Posture and coordination",d,e,pose,d,e]));
const EQ_C="#087C72";
CATS.equitation={titre:L("Équitation","Riding"),detail:L("Préparation du cavalier à pied","Off-horse rider fitness"),couleur:EQ_C};
ECHS.equitation=[[],[],[],[],["À pied, loin du cheval.","On foot, away from the horse."],["Chevilles, bassin et mains indépendantes.","Ankles, pelvis and independent hands."]];
AXE_ECH.unshift("eqTalonBas"); AXE_ECH.push("eqNuque");
Object.assign(NIV_EX,{eqTalonBas:1,eqNuque:1,eqAdducteurs:2,eqPosAssise:2,eqAides:2,eqTrotSimule:3,eqSuspension:3});
ECHS_VAR.equitation=[
  [["eqTalonBas","legside","echBassin","armcircles","echMains"],["echCentre","eqAdducteurs","echFessiers","calfraise"],["eqPosAssise","eqTrotSimule","eqSuspension","eqAides"],[]],
  [["ankles","legfwd","twist","rotEpaule","eqNuque"],["echFessiers","calfraise","equilibre","eqAdducteurs"],["eqAides","eqSuspension","eqTrotSimule","eqPosAssise"],[]]
];
ECHS.equitation.splice(0,4,...ECHS_VAR.equitation[0]);
ECHS_RES.equitation=ECHS_VAR.equitation.flat(2);
ECH_SANS_PC.push("equitation");
ROUTINES.equitation={type:"ech",...CATS.equitation,titreFr:"Équitation",cat:"equitation",exercices:ECHS_VAR.equitation[0].flat()};
CONSEILLES.equitation=ROUTINES.equitation.exercices;
parCat.equitation=bouton($("choicesC"),CATS.equitation.titre,CATS.equitation.detail,EQ_C,()=>vueEch("equitation"));
parCat.equitation.dataset.k="equitation";
RECUPS.push(["equitation","Après la monte","After riding","Nuque, hanches, adducteurs, dos","Neck, hips, inner thighs, back",EQ_C,["echBassin","armcircles"],["nuqueLat","fenteBasse","papillon","enfantStat"],60,["Respire sans forcer.","Breathe gently."]]);
RENFOS.equitation=["Posture et appuis","Posture and footwork","À pied","Off horse",["bird","pont","deadbug"],"equitation"];
for(const suffixe of ["","Mat"]) {
  const k="renfoEquitation"+suffixe;
  ROUTINES[k]={type:"seance",...CATS.equitation,grp:"equitation",mat:!!suffixe,exercices:["eqAides","eqSuspension","sumo","rdl","squat","fente","planche","planchelat"]};
  CONSEILLES[k]=ROUTINES[k].exercices;
}
const EQ_SEANCES={};
for(const [code,fr,en,base,a,b,c] of [
  ["posture","Posture et gainage","Posture and core","eqAides","grandissement bird deadbug","rdl pont planche","sumo planchelat catcow"],
  ["jambes","Jambes et adducteurs","Legs and inner thighs","eqAdducteurs","squat lateral pont","sumo rdl bird","fente skisquat deadbug"],
  ["equilibre","Équilibre et coordination","Balance and coordination","eqAides","equilibre rdl bird","eqTalonBas lateral deadbug","grandissement fente planche"],
  ["suspension","Spécial suspension","Two-point endurance","eqSuspension","squat rdl pont","sumo fente bird","lateral skisquat deadbug"],
  ["endurance","Endurance du cavalier","Rider endurance","eqPas eqCourse eqTrotSimule","calfraise pont bird","rdl sumo deadbug","fente lateral planche"],
  ["dos","Mobilité et dos","Mobility and back","echBassin","armcross catcow bird","grandissement hip9090 pont","armcircles openbook deadbug"]
]) {
  EQ_SEANCES[code]={t:[fr,en],c:EQ_C,var:3,max:12,rpe:code==="dos"?"3–4":"4–6",
    d:["À pied, sans cheval. Réduis l’amplitude si tu perds ta posture.","On foot without a horse. Reduce range if posture slips."],
    f(k,x) {
      const v=x.v||0, niv=Math.max(0,["debutant","inter","confirme"].indexOf(x.P.niv));
      const ids=(base+" "+[a,b,c][v]).split(" ");
      const items=ids.map(id=>{
        const cross=id==="eqSuspension" && x.P.disc==="complet" && niv===2 && !x.court && lireProfil().age>=18 && x.dur>=35;
        const semaines=Math.max(0,Math.floor((numJ(jourCle())-numJ(x.P.debut))/7));
        const tenue=cross && semaines>=4 ? Math.min(360,180+30*(semaines-4)) : [45,60,90][niv];
        const sec=id==="eqSuspension"?tenue:id==="eqPas"||id==="eqCourse"?90:code==="endurance"&&id==="eqTrotSimule"?60:[30,35,40][niv];
        return [id,sec,id==="eqSuspension"?Math.max(45,Math.round(sec/2)):15,RPE_SP(code==="dos"?3:4+niv,""),sec+" s"];
      });
      const bloc=[fr,en,...EQ_SEANCES[code].d,k,40,items];
      if(code==="suspension") {
        bloc.complet=true;
        if(x.P.disc==="saut" && niv>0 && !x.court && lireProfil().age>=18)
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
SP.equitation={nom:["Équitation","Riding"],sous:["À pied, sans cheval","On foot, without a horse"],resume:["Assiette, jambes, équilibre et endurance","Seat, legs, balance and endurance"],c:EQ_C,cle:"sp_equitation",pre:"eq_",def:{disc:"loisir",niv:"debutant",concours:""},disciplines:EQ_DISC,mat:[],S:EQ_SEANCES,
  mob:["ankles","legside","echBassin"],calme:["nuqueLat","fenteBasse","papillon","enfantStat","relaxation"],mobTxt:["Prépare les appuis.","Prepare your stance."],
  savoir:[["🏇","Sécurité","Safety","À cheval, porte un casque conforme aux normes en vigueur et un gilet de protection en cross. Fais-toi encadrer par un enseignant diplômé. Les exercices se font à pied et ne t’apprennent pas à tomber.","Ride with a certified helmet and a body protector for cross-country, supervised by a qualified instructor. These off-horse exercises do not teach falls."]],
  entete:h=>h.html(`<p class="sh-aide">${L("Travaille à pied sur un sol stable. Arrête la tenue dès que le dos se creuse ou si une douleur apparaît.","Train on foot on a stable surface. Stop the hold if your back arches or you feel pain.")}</p>`),
  onglets:[["parcours","Ma semaine","My week",parcoursEq],["seances","Séances","Workouts",h=>h.cartes(Object.keys(EQ_SEANCES))],["avant","Avant et après","Before and after",h=>{
    bouton(h.C(),L("Avant de monter","Before riding"),L("Échauffement debout","Standing warm-up"),EQ_C,()=>vueEch("equitation"));
    bouton(h.C(),L("Après la monte","After riding"),L("Retour au calme","Cool-down"),EQ_C,()=>{ROUTINES.recup=seanceRecup("equitation");CONSEILLES.recup=ROUTINES.recup.exercices;ouvrirRoutine("recup");});
    h.gestes(EQ_EX.map(e=>e[0]));h.savoir();
  },1]]};
