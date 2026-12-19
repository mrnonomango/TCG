import {db,ref,onValue,runTransaction} from './firebase.js';
import {ref as databaseRef} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

// Reuse the existing store clock. Only timer actions write to it.
const clock=ref(db,'timer');
let offset=0,current=null;
const listeners=new Set();
export const clockNow=()=>Date.now()+offset;
onValue(databaseRef(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0});
const valid=n=>Number.isFinite(n)&&n>=0;
function read(raw){
 const s=raw||{};
 return {...s,roundName:typeof s.roundName==='string'&&s.roundName.trim()?s.roundName:'Round 1',remaining:valid(s.remaining)?s.remaining:3600,
 duration:valid(s.duration)?s.duration:3600,
 running:s.running===true&&s.startedAt>0};
}
onValue(clock,s=>{current=read(s.val());for(const f of listeners)f(current)},e=>{
 current=null;console.error('Shared clock unavailable',e);
 for(const f of listeners)f(null)
});
export function watchClock(fn){
 listeners.add(fn);if(current)fn(current);return ()=>listeners.delete(fn);
}
function left(s,now){
 const elapsed=s.running?Math.max(0,Math.floor((now-s.startedAt)/1000)):0;
 return Math.max(0,Math.floor(s.remaining)-elapsed);
}
export function clockSeconds(){return current?left(current,clockNow()):null}
export function clockText(){
 const n=clockSeconds();return n===null?'--:--':Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
export async function clockAction(action,minutes){
 if(!current)throw Error('Waiting for the shared timer');
 const m=Number(minutes);
 if(action==='set'&&(!Number.isInteger(m)||m<0||m>999))throw Error('Choose 0–999 minutes');
 const result=await runTransaction(clock,raw=>{
  const s=read(raw),now=clockNow(),n=left(s,now);
  if(action==='start'){
   if(s.running||!n)return;
   return {...s,running:true,remaining:n,startedAt:now}
  }
  if(action==='pause'&&!s.running)return;
  if(!['pause','reset','set'].includes(action))throw Error('Invalid clock action');
  if(action==='set')s.duration=m*60;
  return {...s,running:false,startedAt:0,remaining:action==='pause'?n:s.duration}
 });
 return result.committed
}

export async function setRoundName(name){
 if(!current)throw Error('Waiting for the shared timer');
 const roundName=String(name).trim()||'Round 1';
 return (await runTransaction(clock,raw=>({...read(raw),roundName}))).committed;
}
