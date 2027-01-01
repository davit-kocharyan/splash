type Goal = readonly [string, number, string];
const trail:Goal=['trail',1,'Complete a gem trail'];
const cave:Goal=['caves',1,'Explore a cave'];
const air:Goal=['air',5,'Collect 5 airborne gems'];
const jumps:Goal=['jumps',2,'Make 2 perfect jumps'];
const combo:Goal=['combo',4,'Reach a ×4 combo'];
const rare:Goal=['rare',3,'Collect 3 rare gems'];
const deep:Goal=['deep',1,'Return from a deep dive'];
const signature:Goal[]=[
 trail,['skill',1,'Swim under a falling anchor'],['skill',1,'Skim over a kelp canopy'],
 ['skill',1,'Dive beneath an ice shelf'],['skill',1,'Pass above a vent'],['skill',1,'Swim through an open gate']
];
const courses:Goal[][]=[
 [trail,jumps,cave,['combo',3,'Reach a ×3 combo'],['near',2,'Make 2 near misses'],deep,['jumps',3,'Make 3 perfect jumps'],air,['combo',5,'Reach a ×5 combo'],rare],
 [signature[1],jumps,rare,cave,['skill',2,'Swim under 2 falling anchors']],
 [signature[2],trail,cave,combo,['skill',2,'Skim over 2 kelp canopies']],
 [signature[3],air,deep,rare,['skill',2,'Dive beneath 2 ice shelves']],
 [signature[4],cave,rare,deep,['skill',2,'Pass above 2 vents']],
 [signature[5],combo,cave,['caves',2,'Explore 2 caves'],['vault',1,'Thread the final vault gate']]
];
export function adventureGoal(world:number,local:number){const [kind,target,objective]=courses[world][local-1];return {kind,target,objective}}
export const signatureType=['','anchor','kelp','ice','vent','gate'];
export function signatureDepth(type:string,y:number,hazardY:number){
 const delta=y-hazardY;
 switch(type){
  case 'anchor':return delta>55&&delta<285;
  case 'kelp':case 'vent':return delta< -55&&delta> -255;
  case 'ice':case 'floe':return delta>110&&delta<290;
  case 'gate':return Math.abs(delta)<63;
  default:return false;
 }
}
