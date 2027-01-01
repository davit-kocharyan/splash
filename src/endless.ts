import {seabedDepth,variation,noise,smoothstep,clamp} from './terrain';
/** Quick escalation lets a short Endless run reach genuinely demanding water. */
export const endlessStages = [
  {name:'Calm',at:0,speed:1,spacing:780,hazards:1,gap:274,bend:24,color:'#98e3d5'},
  {name:'Swell',at:60,speed:1.22,spacing:710,hazards:1,gap:252,bend:42,color:'#b1e68d'},
  {name:'Rough',at:130,speed:1.47,spacing:650,hazards:2,gap:230,bend:62,color:'#f2d484'},
  {name:'Hard',at:230,speed:1.75,spacing:590,hazards:2,gap:208,bend:82,color:'#ffb675'},
  {name:'Expert',at:370,speed:2.04,spacing:550,hazards:3,gap:188,bend:100,color:'#ff9792'},
  {name:'Abyss',at:560,speed:2.32,spacing:520,hazards:3,gap:172,bend:114,color:'#daa3ff'},
  {name:'Tempest',at:820,speed:2.58,spacing:500,hazards:3,gap:160,bend:126,color:'#a6bdff'},
  {name:'Leviathan',at:1180,speed:2.82,spacing:490,hazards:3,gap:152,bend:138,color:'#f6abdd'}
];
export function endlessDifficulty(distance:number){
 let tier=0;while(tier<endlessStages.length-1&&distance>=endlessStages[tier+1].at)tier++;
 const stage=endlessStages[tier],next=endlessStages[tier+1]||stage;
 const blend=next===stage?0:clamp((distance-stage.at)/(next.at-stage.at),0,1);
 // Continue tightening the pace after the last named stage, with a bounded ceiling.
 const extra=tier===endlessStages.length-1?Math.min(.28,Math.max(0,distance-stage.at)/3000):0;
 return {...stage,tier,speed:stage.speed+(next.speed-stage.speed)*blend+extra,
  pairedChance:Math.min(1,.25+tier*.16+blend*.1),columns:tier>=3?2:1,caveInterval:Math.max(760,1460-tier*100)};
}
export type CaveFeature={u:number;side:number;depth:number;width:number};
const caveKinds=['shelf','bell','terrace'] as const;
type CaveKind=typeof caveKinds[number];
export type Passage={kind:CaveKind;id:number;start:number;length:number;entry:number;middle:number;exit:number;gap:number;tier:number;warned:boolean;cleared:boolean;hit:boolean;entered:boolean;terrainSeed:number;seed:number;raised:boolean;underpass:number;roofThickness:number;floorThickness:number;mouth:number;profile:number;bend:number;curve:number;shafts:{u:number;half:number}[];squeeze:number;chamber:number;features:CaveFeature[]};
function baseGap(p:Passage,u:number){
 return p.gap+2*(1-smoothstep(u/.2))*p.mouth+2*(1-smoothstep((1-u)/.18))*p.mouth*.8
  -p.squeeze*Math.sin(Math.PI*u)**2+(p.chamber||0)*Math.sin(Math.PI*u)**2*Math.sin(Math.PI*(p.curve+1)*u)**2;
}
/** Smooth C and S bends have zero endpoint slope; later caves alternate direction. */
export function passageBend(p:Passage,x:number){
 const u=clamp((x-p.start)/p.length,0,1),wave=Math.sin(Math.PI*u);
 return p.bend*(p.curve===1?-wave*wave:wave*Math.sin(Math.PI*p.curve*u)*(p.profile<Math.PI?1:-1));
}
export function passageWalls(p:Passage,x:number){
 const u=clamp((x-p.start)/p.length,0,1),ground=seabedDepth(x,p.terrainSeed);
 // Broad rounded front faces replace the previous zero-thickness knife tips.
 const edge=.72+.28*smoothstep(u/.22)*smoothstep((1-u)/.22),arch=Math.sin(Math.PI*u)**2;
 let rockBottom=ground-(p.raised?p.underpass:0)+(p.raised?0:14);
 // Keep just enough stone under the descending gallery to contain its bend.
 const thickness=edge*(p.floorThickness+arch*8)+p.bend+4;
 const shelf=(noise(x/110,p.seed,74)-.5)*12;
 let floor=rockBottom-thickness+passageBend(p,x)+shelf,ceiling=floor-baseGap(p,u);

 // Broad domes and chipped crowns break the silhouette independently of the swim lane.
 const relief=(noise(x/120,p.seed,71)-.5)*35+(noise(x/33,p.seed,72)-.5)*16;
 let crown=p.roofThickness+arch*(23+relief)+8*Math.sin(x/62+p.profile)**2;
 if(p.kind==='shelf'){
  crown*=1-.36*arch;
 }else if(p.kind==='bell'){
  const vault=arch*Math.sin(Math.PI*u*(p.tier>=4?3:1))**2;
  ceiling-=Math.max(0,Math.min(ceiling-126,55+p.tier*4))*vault;
  crown+=12*vault;
 }else{
  // Ease onto and off level ledges with room for a full fish at every step.
  const steps=p.tier<3?1:2,phase=(u*steps+.1)%1;
  const shelf=arch*smoothstep(phase/.23)*smoothstep((1-phase)/.24)*(28+3*p.tier);
  floor-=shelf;ceiling-=Math.min(shelf,Math.max(0,ceiling-128));
  crown+=shelf*.18;
 }
 let roofTop=Math.max(96,ceiling-edge*crown);
 // Elliptical nose profiles meet with a vertical tangent, avoiding pointed slabs.
 const endDistance=Math.min(u,1-u)*p.length,q=clamp(endDistance/(58+variation(p.seed,0,8)*22),0,1),round=Math.sqrt(1-(1-q)**2);
 const roofMid=(roofTop+ceiling)/2,roofHalf=(ceiling-roofTop)*round/2;
 roofTop=roofMid-roofHalf;ceiling=roofMid+roofHalf;
 const floorMid=(rockBottom+floor)/2,floorHalf=(rockBottom-floor)*round/2;
 floor=floorMid-floorHalf;rockBottom=floorMid+floorHalf;
 for(const feature of p.features){
  const d=Math.abs((u-feature.u)*p.length)/feature.width;
  if(d<1){const intrusion=feature.depth*(.5+.5*Math.cos(Math.PI*d));if(feature.side<0)ceiling+=intrusion;else floor-=intrusion}
 }
 // Windows erode the roof from below. A full-width opening connects open water
 // with the main gallery, with rounded shoulders on both sides.
 let roofAmount=1;
 for(const shaft of p.shafts??[]){
  const distance=Math.abs(u-shaft.u)*p.length;
  roofAmount=Math.min(roofAmount,smoothstep((distance-shaft.half)/110));
 }
 ceiling=roofTop+(ceiling-roofTop)*roofAmount;
 return {roofAmount,ceiling,floor,roofTop,rockBottom,ground,edge};
}
export function passageCenter(p:Passage,x:number){const w=passageWalls(p,x);return(w.ceiling+w.floor)/2}
export function passageHalfGap(p:Passage,x:number){const w=passageWalls(p,x);return(w.floor-w.ceiling)/2}
export function createPassage(start:number,id:number,random:()=>number,options:{terrainSeed?:number;tier?:number;exactLength?:number;lengthScale?:number;curves?:number;travelSpeed?:number;chamber?:number}={}):Passage{
 const terrainSeed=options.terrainSeed??0,tier=clamp(options.tier??endlessDifficulty(start*.08).tier,0,7),d=endlessStages[tier];
 const length=options.exactLength??(850+tier*255)*(.98+random()*.18)*(options.lengthScale??1),gap=d.gap-6+random()*12;
 const seed=Math.floor(random()*2147483647),roofThickness=47+random()*16,floorThickness=36+random()*18,mouth=32+tier*1.5+random()*18;
 let shallow=Infinity;for(let i=0;i<=48;i++)shallow=Math.min(shallow,seabedDepth(start+length*i/48,terrainSeed));
 const room=shallow-145-(gap+mouth*2)-floorThickness-34-24;
 const raised=random()<.38&&room>112,underpass=raised?Math.min(155,room,116+random()*38):0;
 const travelTime=length/(options.travelSpeed??175*d.speed*1.18),curve=options.curves??(tier<2?1:2);
 const accelerationLimit=220*travelTime*travelTime/(curve===1?2*Math.PI*Math.PI:(curve+1)**2*Math.PI*Math.PI);
 const bend=Math.max(12,Math.min(d.bend,accelerationLimit,(shallow-underpass-floorThickness-gap-mouth*2-145)/1.8));
 const squeeze=Math.min(16,tier*2),features:CaveFeature[]=[];
 const count=tier<2?0:Math.min(8,tier-1+Math.max(0,curve-2)),depth=Math.min(30,Math.max(12,(gap-squeeze-110)*.55));
 for(let i=0;i<count;i++)features.push({u:.23+i*.54/Math.max(1,count-1),side:(i+id)%2?-1:1,depth:depth*(.8+random()*.2),width:Math.min(200,length/(count+2)*.44)});
 const shafts = Array.from({length:curve>=4?2:curve===3?1:0},(_,i)=>({
  u:(curve>=4?(i===0?.31:.72):.5)+(random()-.5)*.065,
  half:Math.min(length*.095,(options.travelSpeed??350)*.78)
 }));
 const kind=caveKinds[(id+Math.floor(variation(1,terrainSeed,387)*3))%3];
 const p:Passage={kind,shafts,id,start,length,entry:0,middle:0,exit:0,gap,tier,warned:false,cleared:false,hit:false,entered:false,terrainSeed,seed,raised,underpass,roofThickness,floorThickness,mouth,profile:random()*Math.PI*2,bend,curve,squeeze,chamber:options.chamber??0,features};
 p.entry=passageCenter(p,start);p.middle=passageCenter(p,start+length*.5);p.exit=passageCenter(p,start+length);return p;
}
/** Finite, tapered walls; the area above and genuine underpasses remain collision-free. */
export function passageCollision(p:Passage,x0:number,y0:number,x1:number,y1:number){
 if(x1+24<p.start||x0-22>p.start+p.length)return false;
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/9));
 for(let i=0;i<=steps;i++){
  const u=i/steps,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;
  for(const tip of [-22,0,24]){
   const sample=x+tip;if(sample<p.start||sample>p.start+p.length)continue;
   const w=passageWalls(p,sample);
   if(w.ceiling-w.roofTop>3&&y+20>=w.roofTop&&y-20<=w.ceiling)return true;
   if(w.rockBottom-w.floor>3&&y+20>=w.floor&&y-20<=w.rockBottom)return true;
  }
 }
 return false;
}

/** Follow the main gallery beneath skylights instead of sending the gem trail up its shaft. */
export function caveTrailY(p:Passage,x:number){
 const w=passageWalls(p,x);
 return w.floor-Math.min((w.floor-w.ceiling)/2,p.gap*.54);
}
