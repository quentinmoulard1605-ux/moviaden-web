/* Outils de calcul de la fiche (copiés de l'appli Moviaden) + équivalents minimaux de l'appli pour fiche.js. */
window.APP = window.APP || {};
window.mvAsk = async () => true;
window.matTxt = s => String(s == null ? "" : s);
window.twoSides27=(e,s)=>!s.routine&&!s.game&&!s.dice&&side35(e); // en répétitions aussi : Droite « Fait », 5 s, Gauche « Fait »
/* Exercices faits d'un côté puis de l'autre (le timer enchaîne Droite, 5 s pour changer, Gauche). Les exercices alternés (fentes alternées, dead bug, russian twist…) n'y sont pas. */
window.SIDE35=new Set(["Abduction au bâton", "Abduction couché", "Abduction debout", "Abduction debout avec lest", "Abduction debout à l'élastique", "Abduction à quatre pattes", "Adduction couché", "Adduction debout", "Balancements de jambe debout", "Battements latéraux", "Battements latéraux avec lest", "Bird dog à l'élastique", "Bûcheron assis à l'élastique", "Bûcheron au ballon", "Bûcheron inversé", "Bûcheron à l'haltère", "Cercles d'une jambe", "Chaise au mur sur une jambe", "Coquillage", "Coquillage avec élastique", "Descente de marche", "Extension de cheville à l'élastique", "Extension de genou", "Extension de genou assis à l'élastique", "Extension de genou avec lest", "Extension de hanche debout", "Extension de hanche debout avec lest", "Fente bulgare", "Fente bulgare TRX", "Fente bulgare lestée", "Fente bulgare sautée", "Fente latérale TRX", "Fente latérale avec appui au bâton", "Fente statique avec appui", "Flexion de genou assis à l'élastique", "Flexion de genou debout", "Flexion de genou debout avec lest", "Flexion de genou debout à l'élastique", "Flexion dorsale de cheville à l'élastique", "Gainage latéral", "Gainage latéral TRX", "Gainage latéral avec élévation de jambe", "Gainage latéral contre le mur", "Gainage latéral sur les genoux", "Gainage ventral pied levé", "Genou vers coude avec appui", "Guerrier I", "Guerrier I sur chaise", "Guerrier II", "Guerrier II sur chaise", "Guerrier III", "Horloge avec la jambe", "Horloge avec le bras", "Horloge sur coussin d'équilibre", "Inclinaison latérale assis avec haltère", "Kickback", "Kickback avec élastique", "Kickback triceps", "Kickback à quatre pattes avec haltère", "Leg curl une jambe sur swiss ball", "Marche avec une charge d'un côté", "Montée de marche avec appui", "Montée de marche avec élévation du genou", "Montée de marche latérale", "Montées sur pointes sur une jambe", "Planche de Copenhague", "Planche de Copenhague adaptée", "Planche étoile", "Pont fessier une jambe", "Pont fessier une jambe pied sur chaise", "Position en tandem", "Posture de l'arbre", "Posture de l'arbre assise", "Posture de l'arbre sur coussin d'équilibre", "Presse de jambe à l'élastique", "Rotation du buste à l'élastique", "Rotation externe au bâton", "Rotation externe couché sur le côté", "Rotation externe à l'élastique", "Rowing un bras", "Skater squat", "Soulevé de terre sur une jambe", "Squat pistol", "Squat pistol adapté", "Écrasement de ballon sous le genou", "Équilibre assis sur swiss ball", "Équilibre genou levé, bras tendu", "Équilibre jambe en arrière", "Équilibre sur une jambe", "Équilibre sur une jambe au TRX", "Équilibre sur une jambe avec haltère", "Équilibre sur une jambe avec lancers de ballon", "Équilibre sur une jambe avec mouvements de tête", "Équilibre sur une jambe avec tirage à l'élastique", "Équilibre sur une jambe sur coussin d'équilibre", "Équilibre sur une jambe yeux fermés"]);
window.side35=e=>/c[oô]t[eé]|(?:par|chaque|\/)\s*(?:jambe|bras)/i.test(e.dose||"")||SIDE35.has(e.n||e.x?.name||"");
window.rounds35=s=>{let n=Math.max(1,Math.trunc(+s.rounds||(s.fmt==="tabata"?8:3)));return s.fmt==="tabata"&&n%2&&s.exos?.some(side35)?n+1:n};
window.normal35=s=>s.fmt==="tabata"?{...s,rounds:rounds35(s)}:s;
window.recovery28=(()=>{
 const value=v=>v!=null&&/^\d{1,3}$/.test(String(v))&&Number(v)<=600?Number(v):null;
 const after=(e,s)=>value(s.rest)??30; // une seule récupération pour tous les exercices (réglage de la séance)
 function effort(e,s){
  const d=String(e.dose||"").toLowerCase(),r=d.match(/(\d+)\s*(?:x|×|rép|rep)|(?:x|×)\s*(\d+)/),m=d.match(/(\d+)\s*min/),t=d.match(/(\d+)\s*s\b/);
  if(r)return +(r[1]||r[2])*3; // les deux côtés sont comptés à part (twoSides27)
  return m||t?Number(m?.[1]||0)*60+Number(t?.[1]||0):+s.work||30
 }
 const seconds=s=>{if(window.FMT58&&FMT58.is(s))return FMT58.seconds(s,{effort:e=>effort(e,s),two:e=>twoSides27(e,s)});const r=rounds35(s);
 if(s.fmt==="serie"||s.fmt==="tabata"){
 const tab=s.fmt==="tabata",n=s.exos.length;
 return 600+r*s.exos.reduce((sum,e)=>sum+(tab?(+s.work||20):twoSides27(e,s)?2*effort(e,s)+5:effort(e,s)),0)+n*Math.max(0,r-1)*(value(s.rest)??(tab?10:30))+Math.max(0,n-1)*(+s.pause||(tab?120:90));
 }
 return 600+r*s.exos.reduce((sum,e,i)=>sum+(twoSides27(e,s)?2*effort(e,s)+5:effort(e,s))+(i<s.exos.length-1?after(e,s):0),0)+(r-1)*(+s.pause||90)};
 const custom=()=>false;
 function label(s){
  if(!s.game&&!s.dice&&!s.routine&&s.exos?.length&&Math.round(seconds(s)/60)===+s.duration){
   const t=seconds(s);return Math.floor(t/60)+" min"+(t%60?" "+String(t%60).padStart(2,"0")+" s":"")
  }
  return (s.duration||30)+" min"
 }
 return {value,after,effort,seconds,custom,label};
})();
