import {getStore} from '@netlify/blobs';
import {run,day} from '../../ops/engine.mjs';
export const config={schedule:'*/15 * * * *'};
export default async()=>{
 const store=getStore({name:'anchor-desk',consistency:'strong'});
 const issue=await run(store,'schedule');
 // Only expire this application's own anonymous telemetry and generated snapshots.
 const cutoff=day(31);
 for(const prefix of ['events/','db/','issues/']){
  const {blobs}=await store.list({prefix:prefix+cutoff});
  await Promise.all(blobs.slice(0,100).map(b=>store.delete(b.key)));
 }
 console.log(issue.date,issue.agents.length);
};