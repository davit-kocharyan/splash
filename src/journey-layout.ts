import {chapters} from './campaign';
export const journeyWidth=720,journeyStep=154,journeyHeader=380;
export function journeyLayout(){let top=0;const worlds=chapters.map((chapter,world)=>{const header=world===0?journeyHeader:250,height=header+(chapter.count-1)*journeyStep+115;
 const nodes=Array.from({length:chapter.count},(_,i)=>{const id=chapter.start+i;return{id,world,local:i+1,x:50+22*Math.sin((id-1)*1.08),y:header+i*journeyStep,globalY:top+header+i*journeyStep}});
 const section={world,top,height,nodes};top+=height;return section});return{worlds,nodes:worlds.flatMap(w=>w.nodes),height:top};}
export function journeyCurve(a:{x:number;globalY:number},b:{x:number;globalY:number}){const y=(a.globalY+b.globalY)/2;return`M ${a.x/100*journeyWidth} ${a.globalY} C ${a.x/100*journeyWidth} ${y}, ${b.x/100*journeyWidth} ${y}, ${b.x/100*journeyWidth} ${b.globalY}`}
