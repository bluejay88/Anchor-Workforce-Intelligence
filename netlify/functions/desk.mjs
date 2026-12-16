import {getStore} from '@netlify/blobs';
import {randomUUID,createHash} from 'node:crypto';
import {counts,day,run,events,inspect} from '../../ops/engine.mjs';
const origin='https://anchor-workforce-intelligence.netlify.app';
const digest='5efc0cccfe15a942c81db11570261a542361e5cb2b1f7177fb4202115e5a85b4';
export const config={path:['/api/activity','/api/report','/briefing/']};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function render({date,agents,start}){
 const selected=agents.slice(start,start+5);
 const title=selected.map(x=>x.name).join(', ');
 const intro=selected.map(x=>x.question).join(' ');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(selected[0].question)} | Anchor daily briefing</title><meta name="description" content="${esc(intro)}"><link rel="canonical" href="${origin}/briefing/"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/mark.svg"></head><body><header><nav><a href="/" class="brand"><img src="/mark.svg" alt="" width="43" height="43">Anchor</a><a href="/guides/">Field guides</a><a href="/tools/">Tools</a><a class="btn" href="/#contact">Get in touch ↗</a></nav></header><main class="wrap"><strong>DAILY BRIEFING · ${date} UTC</strong><h1>Five decisions for business owners</h1><p>Each example is fictional. Our automated editor selects a practical experiment for each scenario using reader feedback.</p>
 ${selected.map(x=>`<article><small>${esc(x.name)}</small><h2>${esc(x.question)}</h2><p><b>Scenario</b> · ${esc(x.example)}</p><p>${esc(x.guide)}</p><p><b>Try this</b> · ${esc(x.action)}</p><p><b>Track this week</b> · ${esc(x.metric)}</p><button class="btn" data-vote="${x.id}-${x.arm}">Helpful ✓</button></article>`).join('')}
 <a href="/#planner">Check your staffing capacity →</a></main><footer><a href="/privacy/">Privacy</a></footer><script src="/activity.js"></script></body></html>`;
}
export default async req=>{
 const path=new URL(req.url).pathname;
 const store=getStore({name:'anchor-desk',consistency:'strong'});
 if(path==='/api/activity'&&req.method==='POST'){
  if(req.headers.get('origin')!==origin||Number(req.headers.get('content-length')||999)>32)return new Response(null,{status:403});
  const event=await req.text();
  if(!events.includes(event))return new Response(null,{status:400});
  await store.set('events/'+day()+'/'+event+'/'+randomUUID(),'1');
  return new Response(null,{status:204});
 }
 if(path==='/api/report'&&req.method==='GET'){
  if(createHash('sha256').update(req.headers.get('x-dashboard-key')||'').digest('hex')!==digest)return new Response(null,{status:401});
  const issue=await run(store,'owner');
  const [agents,days]=await Promise.all([inspect(store,issue.date),Promise.all(Array.from({length:7},async(_,i)=>({date:day(i),counts:await counts(store,day(i))})))]);
  return Response.json({created:issue.created,source:issue.source,agents,days},{headers:{'cache-control':'private, no-store'}});
 }
 if(path.replace(/\/$/,'')==='/briefing'&&['GET','HEAD'].includes(req.method)){
  const issue=await run(store,'reader');
  return new Response(render(issue),{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=120','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'"}});
 }
 return new Response(null,{status:404});
};