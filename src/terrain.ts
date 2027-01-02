/** Deterministic ocean terrain and decoration noise, shared by drawing and simulation. */
export const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const smoothstep=(v:number)=>{const t=clamp(v,0,1);return t*t*(3-2*t)};
export function variation(index:number,seed=0,salt=0){let v=Math.imul(index^seed^Math.imul(salt+1,374761393),668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296}
export function noise(x:number,seed=0,salt=0){const i=Math.floor(x),u=smoothstep(x-i);return variation(i,seed,salt)*(1-u)+variation(i+1,seed,salt)*u}
export function depthPocket(index:number,seed=0){
 const enabled=index===0||variation(index,seed,9)>.23;
 return {center:index*2500+1650+variation(index,seed,2)*420,radius:1120+variation(index,seed,3)*420,depth:enabled?240+variation(index,seed,4)*230:0};
}
// Adjacent terrain queries share the same three pocket definitions. A small
// direct-mapped cache avoids regenerating them for every obstacle and gem sample.
const pocketCells:{index:number;seed:number;pocket:ReturnType<typeof depthPocket>}[]=[];
function sampledPocket(index:number,seed:number){
 const slot=index&3,entry=pocketCells[slot];
 if(entry?.index===index&&entry.seed===seed)return entry.pocket;
 const pocket=depthPocket(index,seed);pocketCells[slot]={index,seed,pocket};return pocket;
}
export function seabedDepth(x:number,seed=0){
 let floor=598+noise(x/970,seed,1)*62+(noise(x/340,seed,7)-.5)*24;
 const cell=Math.floor(x/2500);
 for(let i=cell-1;i<=cell+1;i++){
  const p=sampledPocket(i,seed),d=Math.abs(x-p.center)/p.radius;
  if(d<1)floor+=p.depth*(.5+.5*Math.cos(Math.PI*d))*smoothstep((x-620)/700);
 }
 return clamp(floor,565,1220);
}
export function seabedSlope(x:number,seed=0){return (seabedDepth(x+4,seed)-seabedDepth(x-4,seed))/8}
export type OceanView={seed:number;anchorX:number;floorAt:(x:number)=>number;level?:number;sceneryWorldAt?:(worldX:number,seed:number)=>number;cameraSpeed?:number;caves?:{start:number;length:number}[];occupied?:readonly{x:number;width:number}[]};

/** A rigid prop's buried base follows the terrain; wide landmarks prefer flatter patches. */
export function terrainSeat(x:number,width:number,floorAt:(x:number)=>number){
 const half=Math.max(1,width/2),candidates=width>180?[x,x-half*.4,x+half*.4]:[x];
 let best={x,y:floorAt(x),angle:0,roughness:Infinity};
 for(const center of candidates){
  const middle=floorAt(center),left=floorAt(center-half),right=floorAt(center+half);
  const slope=clamp((right-left)/(half*2),-.45,.45);
  let base=middle,roughness=0;
  for(let i=0;i<=8;i++){
   const dx=(i/4-1)*half,required=floorAt(center+dx)-slope*dx;
   base=Math.max(base,required);roughness=Math.max(roughness,Math.abs(required-middle));
  }
  const quality=roughness+Math.abs(center-x)*.025;
  if(quality<best.roughness)best={x:center,y:base+3,angle:Math.atan(slope),roughness:quality};
 }
 return best;
}
