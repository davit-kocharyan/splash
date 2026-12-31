import {noise,variation,clamp} from './terrain';
import {passageWalls,type Passage} from './endless';
/** Broad eroded strata conform to the actual shell rather than stamping a stone pattern. */
export function rockBandPoint(p:Passage,x:number,q:number,roof:boolean){
 const wall=passageWalls(p,x),outer=roof?wall.roofTop:wall.rockBottom,inner=roof?wall.ceiling:wall.floor;
 const fold=(noise(x/240,p.seed,81)-.5)*.19+(noise(x/90,p.seed,82)-.5)*.055;
 const depth=clamp(q+fold*Math.sin(q*Math.PI),0,1);return outer+(inner-outer)*depth;
}
export function rockBand(p:Passage,roof:boolean,from:number,to:number){
 const count=Math.max(40,Math.ceil(p.length/24)),points:number[]=[];
 for(let i=0;i<=count;i++){const x=p.start+p.length*i/count;points.push(x,rockBandPoint(p,x,from,roof))}
 for(let i=count;i>=0;i--){const x=p.start+p.length*i/count;points.push(x,rockBandPoint(p,x,to,roof))}return points;
}
export function rockCreases(p:Passage){
 return Array.from({length:Math.ceil(p.length/330)},(_,i)=>({x:p.start+70+i*330+variation(i,p.seed,85)*140,roof:variation(i,p.seed,86)>.45,depth:.18+variation(i,p.seed,87)*.22,width:24+variation(i,p.seed,88)*28})).filter(c=>c.x<p.start+p.length-40);
}
