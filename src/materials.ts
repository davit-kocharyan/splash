import {trackImage} from './loading';
import {variation} from './terrain';
const stone=new Image();trackImage(stone,'Cave stone');stone.src='/cave-stone-v4.webp';
const patterns=new WeakMap<CanvasRenderingContext2D,CanvasPattern>();
export function caveMaterial(ctx:CanvasRenderingContext2D,scale:number,seed:number,x:number,y:number){
 if(!stone.complete||!stone.naturalWidth)return null;
 let pattern=patterns.get(ctx);if(!pattern){pattern=ctx.createPattern(stone,'repeat')!;patterns.set(ctx,pattern)}
 const size=(.38+variation(seed,0,71)*.17)*scale;
 const matrix=new DOMMatrix().translate(x+variation(seed,0,72)*120*scale,y+variation(seed,0,73)*170*scale).rotate((variation(seed,0,74)-.5)*12).scale(size);
 pattern.setTransform(matrix);return pattern;
}
export function caveMaterialReady(){return stone.complete&&stone.naturalWidth>0}
