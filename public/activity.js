(()=>{
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const track=event=>fetch('/api/activity',{method:'POST',body:event,keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 const page=location.pathname.split('/')[1]||'home';
 if(['home','tools','guides','briefing'].includes(page))track(page);
 document.querySelector('#planner')?.addEventListener('input',()=>track('calculator'),{once:true});
 for(const [id,name] of [['search','rank'],['brief','brief'],['[name=workforce]','contact']]){
  document.querySelector(id.startsWith('[')?'form'+id:'#'+id)?.addEventListener('submit',()=>track(name),{once:true});
 }
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){track('seen-'+e.target.dataset.vote);observer.unobserve(e.target)}
 }));
 document.querySelectorAll('[data-vote]').forEach(button=>{
  observer.observe(button);
  button.onclick=()=>{button.disabled=true;button.textContent='Thank you';track('useful-'+button.dataset.vote)};
 });
})();