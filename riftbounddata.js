import {db,onValue,runTransaction} from './firebase.js';
import {ref as databaseRef} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';
import {normalize,applyPatch,scoreState,timerState,seconds} from './riftboundstate.js';
export {defaults,formatTime} from './riftboundstate.js';
export {getCard,themes} from './riftboundcatalog.js?v=radiance20261226';
export const riftboundRef=databaseRef(db,'riftbound');
import {clockAction,clockNow,watchClock,setRoundName} from './shared-clock.js?v=roundsync4';
export const serverNow=clockNow;
export const remaining=s=>seconds(s,serverNow());
export const watchMatch=(callback,onError)=>{
 let match,clock;
 function emit(){
  if(match&&clock)callback({...match,round_name:clock.roundName||'Round 1',timer_remaining_seconds:clock.remaining,timer_duration_seconds:clock.duration,timer_running:clock.running,timer_started_at:clock.startedAt||null});
 }
 const stopClock=watchClock(value=>{clock=value;if(!clock)onError?.(Error('Clock unavailable'));else emit()});
 const stopMatch=onValue(riftboundRef,s=>{match=normalize(s.val());emit()},onError);
 return ()=>{stopClock();stopMatch()}
};
export const watchConnection=callback=>onValue(databaseRef(db,'.info/connected'),s=>callback(s.val()===true));
export const save=patch=>Object.prototype.hasOwnProperty.call(patch,'round_name')?setRoundName(patch.round_name):runTransaction(riftboundRef,current=>applyPatch(current,patch));
export const adjustScore=(field,delta)=>runTransaction(riftboundRef,current=>scoreState(current,field,delta));
export const timer=clockAction;
