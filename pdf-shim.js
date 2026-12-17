/* Outils de calcul de la fiche (copiés de l'appli Moviaden) + équivalents minimaux de l'appli pour fiche.js. */
window.APP = window.APP || {};
window.mvAsk = async () => true;
window.matTxt = s => String(s == null ? "" : s);
window.twoSides27=(e,s)=>!s.routine&&!s.game&&!s.dice&&(s.fmt==="tabata"||!/(\d+)\s*(x|×|rép|rep)|(x|×)\s*\d+/i.test(e.dose||""))&&side35(e);
window.side35=e=>/c[oô]t[eé]|(?:par|chaque|\/)\s*(?:jambe|bras)/i.test(e.dose||"")||/^(Gainage latéral|Planche de Copenhague|Équilibre sur une jambe|Équilibre genou levé|Équilibre jambe en arrière|Guerrier I|Posture de l'arbre|Chaise au mur sur une jambe|Gainage ventral pied levé|Écrasement de ballon sous le genou)/i.test(e.n||e.x?.name||"");
window.rounds35=s=>{let n=Math.max(1,Math.trunc(+s.rounds||(s.fmt==="tabata"?8:3)));return s.fmt==="tabata"&&n%2&&s.exos?.some(side35)?n+1:n};
window.normal35=s=>s.fmt==="tabata"?{...s,rounds:rounds35(s)}:s;
window.recovery28=(()=>{
 const value=v=>v!=null&&/^\d{1,3}$/.test(String(v))&&Number(v)<=600?Number(v):null;
 const after=(e,s)=>value(e.restAfter)??value(s.rest)??30;
 function effort(e,s){
  const d=String(e.dose||"").toLowerCase(),r=d.match(/(\d+)\s*(?:x|×|rép|rep)|(?:x|×)\s*(\d+)/),m=d.match(/(\d+)\s*min/),t=d.match(/(\d+)\s*s\b/);
  if(r)return +(r[1]||r[2])*3*(/côté|cote/.test(d)?2:1);
  return m||t?Number(m?.[1]||0)*60+Number(t?.[1]||0):+s.work||30
 }
 const seconds=s=>{const r=rounds35(s);
 if(s.fmt==="serie"||s.fmt==="tabata"){
 const tab=s.fmt==="tabata",n=s.exos.length;
 return 600+r*s.exos.reduce((sum,e)=>sum+(tab?(+s.work||20):twoSides27(e,s)?2*effort(e,s)+5:effort(e,s)),0)+n*Math.max(0,r-1)*(value(s.rest)??(tab?10:30))+Math.max(0,n-1)*(+s.pause||(tab?120:90));
 }
 return 600+r*s.exos.reduce((sum,e,i)=>sum+(twoSides27(e,s)?2*effort(e,s)+5:effort(e,s))+(i<s.exos.length-1?after(e,s):0),0)+(r-1)*(+s.pause||90)};
 const custom=s=>!s.game&&!s.dice&&!s.fmt&&s.exos.slice(0,-1).some(e=>value(e.restAfter)!==null);
 function label(s){
  if(!s.game&&!s.dice&&!s.routine&&s.exos?.length&&Math.round(seconds(s)/60)===+s.duration){
   const t=seconds(s);return Math.floor(t/60)+" min"+(t%60?" "+String(t%60).padStart(2,"0")+" s":"")
  }
  return (s.duration||30)+" min"
 }
 return {value,after,effort,seconds,custom,label};
})();
