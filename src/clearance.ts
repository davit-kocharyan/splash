import {passageWalls,type Passage} from './endless';
export type Footprint={left:number;right:number;up:number;down:number};
const defaultSize=[1.2,1.2,1.2,1.2];
const footprintSizes:Record<string,number[]>={floe:[1.6,1.6,1,1],airplane:[2,2,1.3,1.3],treasure:[1.5,1.5,2.1,1.25],jelly:[1.15,1.15,1.05,2.65],shark:[1.9,1.9,1.1,1.1],submarine:[2,2,1.3,.95],net:[1.15,1.15,2.15,2.15],hook:[1,1,1.8,1.4],ice:[1.2,1.2,1.2,2.6],kelp:[2,2,1.2,7.2],coral:[1.3,1.3,1.8,1.8]};
export function entityFootprint(type:string,r:number):Footprint{
 if(type==='gate')return{left:1.2*r+8,right:1.2*r+8,up:133,down:133};
 if(type==='vent')return{left:1.6*r+8,right:1.6*r+8,up:218,down:r+8};
 const d=footprintSizes[type]||defaultSize;
 return{left:d[0]*r+8,right:d[1]*r+8,up:d[2]*r+8,down:d[3]*r+8};
}
/** Intersect open-water bands over the whole sprite, including interior ledges. */
export function caveClearY(p:Passage,x:number,y:number,f:Footprint,tunnelOnly=false){
 if(x+f.right<p.start||x-f.left>p.start+p.length)return y;
 let roofPresent=false,roof=Infinity,ceiling=-Infinity,floor=Infinity,bottom=-Infinity,ground=Infinity;
 const lo=Math.max(p.start,x-f.left),hi=Math.min(p.start+p.length,x+f.right);
 for(let i=0;i<=10;i++){const w=passageWalls(p,lo+(hi-lo)*i/10);roofPresent ||= w.ceiling-w.roofTop>3;roof=Math.min(roof,w.roofTop);ceiling=Math.max(ceiling,w.ceiling);floor=Math.min(floor,w.floor);bottom=Math.max(bottom,w.rockBottom);ground=Math.min(ground,w.ground)}
 const bands=!roofPresent?[[Math.min(y,45+f.up),floor-f.down],...(p.raised&&!tunnelOnly?[[bottom+f.up,ground-f.down]]:[])]:tunnelOnly?[[ceiling+f.up,floor-f.down]]:[[ceiling+f.up,floor-f.down],[Math.min(y,45+f.up),roof-f.down],...(p.raised?[[bottom+f.up,ground-f.down]]:[])];
 let best:number|null=null,delta=Infinity;for(const [a,b]of bands)if(a<=b){const v=Math.max(a,Math.min(b,y));if(Math.abs(v-y)<delta){best=v;delta=Math.abs(v-y)}}return best;
}
