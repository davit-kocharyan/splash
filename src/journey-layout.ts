import {chapters} from './campaign';
export const journeyWidth=720,journeyStep=154,journeyHeader=380;
export function journeyLayout(inviteAfter?:number){
 let top=0;
 const worlds=chapters.map((chapter,world)=>{
  const header=world===0?journeyHeader:250;
  const inviteIndex=inviteAfter===undefined?-1:inviteAfter-chapter.start;
  const hasInvite=inviteIndex>=0&&inviteIndex<chapter.count;
  const extra=hasInvite?76:0;
  const height=header+(chapter.count-1)*journeyStep+115+extra;
  const nodes=Array.from({length:chapter.count},(_,i)=>{
   const id=chapter.start+i;
   const y=header+i*journeyStep+(hasInvite&&i>inviteIndex?extra:0);
   return {id,world,local:i+1,x:50+22*Math.sin((id-1)*1.08),y,globalY:top+y};
  });
  const inviteY=hasInvite?nodes[inviteIndex].y+(journeyStep+extra)/2:null;
  const section={world,top,height,nodes,inviteY};
  top+=height;
  return section;
 });
 return {worlds,nodes:worlds.flatMap(w=>w.nodes),height:top};
}
export type JourneyLayout=ReturnType<typeof journeyLayout>;
export type JourneySection=JourneyLayout['worlds'][number];
export function journeyCurve(a:{x:number;globalY:number},b:{x:number;globalY:number}){const y=(a.globalY+b.globalY)/2;return`M ${a.x/100*journeyWidth} ${a.globalY} C ${a.x/100*journeyWidth} ${y}, ${b.x/100*journeyWidth} ${y}, ${b.x/100*journeyWidth} ${b.globalY}`}
