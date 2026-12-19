import {clockText,watchClock} from './shared-clock.js';
export function followClock(display){
 const render=()=>display(clockText().padStart(5,'0'));
 watchClock(render);render();setInterval(render,200);
}
