const by=id=>document.getElementById(id);
let timer;
const fmt=d=>new Date(d).toLocaleString();
async function refresh(){
 clearTimeout(timer);
 const status=by('status'),report=by('report');
 try{
  const res=await fetch('/api/report',{headers:{'X-Dashboard-Key':by('key').value},cache:'no-store'});
  if(!res.ok)throw Error(res.status===401?'Check the dashboard key.':'Report unavailable.');
  const {days,agents,created,source}=await res.json();
  report.replaceChildren();
  function add(parent,tag,text){
   const item=document.createElement(tag);item.textContent=text;parent.append(item);return item;
  }
  status.textContent='Updated '+fmt(Date.now())+' · Refreshes every minute while visible';
  add(report,'h2','Last seven days');
  add(report,'p','Page loads include repeat visits. Contact attempts are not verified leads. Dates use UTC.');
  const grid=add(report,'div','');grid.className='grid';
  for(const {date,counts:c} of days){
   const card=add(grid,'article','');add(card,'small',date);
   const pages=['home','guides','briefing','tools'];
   add(card,'h3',pages.reduce((n,k)=>n+(c[k]||0),0)+' page loads');
   for(const key of [...pages,'calculator','brief','rank','contact'])add(card,'div',key+' · '+(c[key]||0));
  }
  add(report,'h2',agents.length+' specialist decisions');
  add(report,'p',fmt(created)+' · Triggered by '+source);
  for(const a of agents){
   const row=add(report,'details','');add(row,'summary',a.role);add(row,'p',a.action);
  }
  timer=setTimeout(()=>{if(!document.hidden)refresh()},60000);
 }catch(e){report.replaceChildren();status.textContent=e.message}
}
by('login').onsubmit=e=>{e.preventDefault();refresh()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&by('key').value&&timer)refresh()});