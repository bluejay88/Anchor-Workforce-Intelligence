import roles from '../specialists.json' with {type:'json'};
import examples from './examples.json' with {type:'json'};
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,rmSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
export const day=(offset=0)=>new Date(Date.now()-offset*86400000).toISOString().slice(0,10);
export const events=['home','tools','guides','briefing','calculator','brief','rank','contact',...roles.flatMap((_,id)=>['seen','useful'].flatMap(t=>[0,1].map(a=>t+'-'+id+'-'+a)))];
export async function counts(store,date){
 const tally={};
 for await(const {blobs} of store.list({prefix:'events/'+date+'/',paginate:true})){
  for(const {key} of blobs){
   const event=key.split('/')[2];
   if(events.includes(event))tally[event]=(tally[event]||0)+1;
  }
 }
 return tally;
}
// Each specialist explores two editorial interventions, then favors the more helpful one.
// UCB1 exploration bonus uses exposure counts. Cap votes at exposures.
export function decide(id,arms){
 const total=arms[0].n+arms[1].n;
 const score=({n,w})=>n?Math.min(w,n)/n+Math.sqrt(2*Math.log(total)/n):Infinity;
 const arm=score(arms[0])===score(arms[1])?(id+total)%2:Number(score(arms[1])>score(arms[0]));
 const [name,question,guide]=roles[id], [example,a,b,metric]=examples[id];
 return {id,name,arm,question,guide,example,action:arm?b:a,metric,arms};
}
export async function run(store,source){
 const today=day(), key='issues/'+today;
 const prior=await store.get(key,{type:'json'});
 if(prior)return prior;
 const previous=await store.get('latest',{type:'json'});
 const path=join(tmpdir(),randomUUID()+'.sqlite');
 const db=new DatabaseSync(path);
 try{
  db.exec('CREATE TABLE decisions (agent INTEGER PRIMARY KEY, role TEXT, action TEXT, arm INTEGER, state TEXT); CREATE TABLE analytics (day TEXT, event TEXT, hits INTEGER, PRIMARY KEY(day,event))');
  const date=day(1);
  const stats=await counts(store,date);
  for(const [event,hits] of Object.entries(stats))db.prepare('INSERT INTO analytics VALUES(?,?,?)').run(date,event,hits);
  const agents=roles.map((_,id)=>{
   const arms=[0,1].map(a=>{
    const old=previous?.agents[id].arms[a];
    return {n:(old?.n||0)+(stats['seen-'+id+'-'+a]||0),w:(old?.w||0)+(stats['useful-'+id+'-'+a]||0)};
   });
   const item=decide(id,arms);
   db.prepare('INSERT INTO decisions VALUES(?,?,?,?,?)').run(id,item.name,item.action,item.arm,JSON.stringify(arms));
   return item;
  });
  if(db.prepare('SELECT count(*) AS n FROM decisions').get().n!==20||new Set(agents.map(a=>a.action)).size!==20)throw Error('Incomplete issue');
  const start=(Math.floor(Date.parse(today)/86400000)*5)%20;
  const issue={date:today,created:new Date().toISOString(),source,agents,start};
  db.close();
  await store.set('db/'+today+'.sqlite',readFileSync(path));
  await store.setJSON('latest',issue);
  await store.setJSON(key,issue);
  return issue;
 }finally{if(db.isOpen)db.close();rmSync(path,{force:true})}
}
export async function inspect(store,date){
 const bytes=await store.get('db/'+date+'.sqlite',{type:'arrayBuffer'});
 if(!bytes)return null;
 const path=join(tmpdir(),randomUUID()+'.sqlite');
 writeFileSync(path,new Uint8Array(bytes));
 const db=new DatabaseSync(path,{readOnly:true});
 try{return db.prepare('SELECT agent,role,action,arm FROM decisions ORDER BY agent').all()}
 finally{db.close();rmSync(path,{force:true})}
}
