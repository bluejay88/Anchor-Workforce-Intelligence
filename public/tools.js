const el=id=>document.getElementById(id);
const role=el('role');
function refresh(){
 const {question,tip}=role.selectedOptions[0].dataset;
 el('tip').textContent=question+' '+tip;
 el('answer').textContent='';
}
role.onchange=refresh;
refresh();
el('brief').onsubmit=async e=>{
 e.preventDefault();
 const topic=el('goal').value.trim();
 const name=role.value;
 const guide=el('tip').textContent;
 const out=el('answer');
 const fallback='Guide checklist · '+name+'\nGoal: '+topic+'\n1. '+guide+'\n2. Assign an owner and a due date.\n3. Compare the outcome to your goal after one week.';
 out.textContent=fallback;
 let session;
 try {
  if(!window.LanguageModel||await LanguageModel.availability()!=='available')return;
  session=await LanguageModel.create();
  const text=await session.prompt('Act as a '+name+'. Apply this guide: '+guide+' Give three operational actions, a metric and a useful question for this goal. Do not evaluate individual employees. Goal: '+topic);
  if(role.value===name&&el('goal').value.trim()===topic)out.textContent='On-device AI draft · '+text;
 }catch{out.textContent=fallback}finally{session?.destroy()}
};
const metrics=el('metrics');
metrics.onsubmit=e=>e.preventDefault();
metrics.oninput=()=>{
 const [v,l,c]=[0,1,2].map(i=>el('m'+i).valueAsNumber);
 const rate=(a,b)=>b?(100*a/b).toFixed(1)+'%':'n/a';
 el('rates').textContent=!metrics.checkValidity()?'Enter three whole counts.':l>v||c>l?'Check the funnel totals.':'Visit to inquiry: '+rate(l,v)+'\nInquiry to client: '+rate(c,l);
};
el('search').onsubmit=e=>{
 e.preventDefault();
 const rows=el('queries').value.trim().split(/\r?\n/).map(line=>{
  const match=line.match(/^(.+),\s*(\d+),\s*(\d+)\s*$/);
  if(!match||+match[3]>+match[2]||!Number.isSafeInteger(+match[2]))return null;
  return {q:match[1],gap:match[2]-match[3]};
 });
 el('topics').textContent=rows.includes(null)?'Check each line. Clicks must be at most impressions.':rows.sort((a,b)=>b.gap-a.gap).slice(0,10).map(({q,gap},i)=>(i+1)+'. '+q+' · '+gap+' unclicked impressions').join('\n');
};