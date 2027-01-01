import {worldFamilies} from './campaign';
export type EncounterSlot={at:number;depth:number;type:string;phase:number};
export function encounterLength(speed:number,slots:number){return Math.max(1100,speed*6.5*(slots/4))}
export function designedEncounter(world:number,index:number,count=4){
 const patterns=[
  {name:'Reef slalom',types:['mine','jelly','mine','puffer'],lanes:[.25,.72,.28,.68]},
  {name:'Anchor alley',types:['anchor','net','anchor','hook'],lanes:[.4,.72,.35,.6]},
  {name:'Woven channel',types:['kelp','jelly','kelp','puffer'],lanes:[.75,.28,.7,.3]},
  {name:'Ice channel',types:['ice','mine','ice','shark'],lanes:[.05,.75,.05,.62]},
  {name:'Thermal steps',types:['vent','rock','vent','mine'],lanes:[.95,.9,.95,.38]},
  {name:'Vault rhythm',types:['gate','mine','gate','shark'],lanes:[.55,.82,.55,.25]}
 ];const p=patterns[world],variant=(index+world)%3;
 const extras=[['boat','mine','jelly','submarine'],['boat','net','mine','anchor'],['boat','jelly','kelp','submarine'],['ice','mine','shark','ice'],['boat','mine','vent','shark'],['boat','gate','submarine','mine']];
 const types=variant===0?p.types:variant===1?[p.types[0],extras[world][0],p.types[2],extras[world][3]]:extras[world];
 return {name:p.name,slots:Array.from({length:count},(_,i)=>{
  const type=i<types.length?types[i]:extras[world][(i+index)%4];
  return {at:.12+i*.66/(count-1),depth:p.lanes[(i+index)%4],type:world===1&&type==='net'&&index%2===1?'submarine':type,phase:i*1.45+index*.63};
 })};
}
export function hazardCycle(type:string,time:number,phase:number){
 const period=type==='gate'?5.2:type==='vent'?5.8:type==='shark'?5.6:4.8,u=((time+phase)%period+period)%period;
 const warnStart=type==='shark'||type==='bird'?0:period*.42,fireStart=type==='shark'?1.1:type==='bird'?.7:period*.62,fireEnd=type==='shark'?2.1:type==='bird'?1.5:period*.83;
 return {warning:u>=warnStart&&u<fireStart,active:u>=fireStart&&u<fireEnd,progress:u/period,pulse:u>=fireStart&&u<fireEnd?Math.sin((u-fireStart)/(fireEnd-fireStart)*Math.PI):0};
}
export function finaleName(world:number){return ['Reef Guardian','Anchor Escape','Forest Surge','Icebreak','Eruption Run','Heart Vault'][world]}
export function routePlan(index:number){return [{name:'SKY TRAIL',role:'flying',depth:-150},{name:'DEEP TREASURE',role:'angler',depth:780},{name:'WRECK PASSAGE',role:'sword',depth:290},{name:'MINEFIELD CACHE',role:'eel',depth:340},{name:'GUARDED CACHE',role:'puffer',depth:420}][index%5]}
export function biomeFamilies(world:number){return worldFamilies[world]}
