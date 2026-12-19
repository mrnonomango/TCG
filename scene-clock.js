import {db,onValue} from './firebase.js';
import {ref} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

export function followClock(display){
 const paths={lorcana:'lorcana/timer',pokemon:'pokemon',onepiece:'onepiece',riftbound:'riftbound'};
 let game='',state=null,unsubscribe,offset=0;
 function render(){
  if(!state)return display('--:--');
  let n;
  {
   const lore=game==='lorcana';
   const base=Number(lore?state.remaining:state.timer_remaining_seconds)||0;
   const start=Number(lore?state.startedAt:state.timer_started_at);
   const running=lore?state.running:state.timer_running;
   const elapsed=running&&start>0?Math.max(0,Math.floor((Date.now()+(game==='riftbound'?offset:0)-start)/1000)):0;
   n=Math.max(0,Math.floor(base)-elapsed);
  }
  display(String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));
 }
 function switchGame(next){
  if(next===game)return;
  unsubscribe?.();game=next;state=null;render();
  if(!game)return;
  unsubscribe=onValue(ref(db,paths[next]),snap=>{
   if(game!==next)return;
   const raw=snap.val();
   state=next==='lorcana'?(raw||{remaining:3600}):{timer_remaining_seconds:next==='riftbound'?(raw?.timer_duration_seconds??3600):3600,...raw};
   render();
  },()=>{if(game===next){state=null;render()}});
 }
 onValue(ref(db,'.info/serverTimeOffset'),snap=>{offset=Number(snap.val())||0});
 onValue(ref(db,'lorcana/universalOverlayGame'),snap=>{
  const next=snap.val();
  switchGame(Object.hasOwn(paths,next)?next:'lorcana');
 },()=>switchGame(''));
 setInterval(render,200);
}
