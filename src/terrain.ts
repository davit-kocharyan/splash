/** Deterministic ocean terrain and decoration noise, shared by drawing and simulation. */
export const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const smoothstep=(v:number)=>{const t=clamp(v,0,1);return t*t*(3-2*t)};
export function variation(index:number,seed=0,salt=0){let v=Math.imul(index^seed^Math.imul(salt+1,374761393),668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296}
export function noise(x:number,seed=0,salt=0){const i=Math.floor(x),u=smoothstep(x-i);return variation(i,seed,salt)*(1-u)+variation(i+1,seed,salt)*u}
export function depthPocket(index:number,seed=0){
 const enabled=index===0||variation(index,seed,9)>.23;
 return {center:index*2500+1650+variation(index,seed,2)*420,radius:1120+variation(index,seed,3)*420,depth:enabled?240+variation(index,seed,4)*230:0};
}
export function seabedDepth(x:number,seed=0){
 let floor=598+noise(x/970,seed,1)*62+(noise(x/340,seed,7)-.5)*24;
 const cell=Math.floor(x/2500);
 for(let i=cell-1;i<=cell+1;i++){
  const p=depthPocket(i,seed),d=Math.abs(x-p.center)/p.radius;
  if(d<1)floor+=p.depth*(.5+.5*Math.cos(Math.PI*d))*smoothstep((x-620)/700);
 }
 return clamp(floor,565,1220);
}
export function seabedSlope(x:number,seed=0){return (seabedDepth(x+4,seed)-seabedDepth(x-4,seed))/8}
export type OceanView={seed:number;anchorX:number;floorAt:(x:number)=>number};
