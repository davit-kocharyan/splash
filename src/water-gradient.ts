import {patternTile} from './pattern-tile';
import {crestPadding,waterStripWidth,waterStripHeight} from './ocean-textures';
import type {ThemeBlend} from './themes';

const urls=['/water-coral.webp','/water-ships.webp','/water-kelp.webp','/water-frozen.webp','/water-volcanic.webp','/water-atlantis.webp'];
const sources=new Map<number,HTMLCanvasElement>(),pending=new Map<number,Promise<void>>();
const patterns=new Map<number,CanvasPattern>();
let lastBaseWorld=0;
export function waterReady(world:number){return sources.has(world)}
export function preloadWater(world:number){
 if(sources.has(world))return Promise.resolve();
 const loading=pending.get(world);if(loading)return loading;
 const image=new Image();image.decoding='async';image.src=urls[world];
 const task=image.decode().then(()=>{
  sources.set(world,patternTile(image,true));
 }).finally(()=>pending.delete(world));
 pending.set(world,task);return task;
}
function waterPattern(ctx:CanvasRenderingContext2D,world:number){
 let pattern=patterns.get(world);
 if(!pattern){
  pattern=ctx.createPattern(sources.get(world)!,'repeat-x')!;patterns.set(world,pattern);
 }
 return pattern;
}

// Called inside the waterline clip. Share a strip across the viewport and
// keep it still relative to the surface as the camera changes depth.
export function drawWaterGradient(ctx:CanvasRenderingContext2D,width:number,height:number,surface:number,scale:number,blend:ThemeBlend,scroll=0){
 // Cover the tallest wave even on a short landscape viewport.
 const origin=surface-crestPadding*scale;
 const pixelHeight=scale;
 const bottom=origin+waterStripHeight*pixelHeight;
 ctx.save();
 if(bottom<height){
  const flatTop=Math.max(0,bottom-1);
  ctx.fillStyle='#03152d';
  ctx.fillRect(0,flatTop,width,height-flatTop);
 }
 if(bottom>0&&origin<height){
  const pixelWidth=2.5*scale,offset=(scroll*.065/2.5)%waterStripWidth;
  ctx.translate(0,origin);
  ctx.scale(pixelWidth,pixelHeight);ctx.translate(-offset,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
  const firstRow=Math.max(0,-origin/pixelHeight);
  const rows=Math.min(height-origin,bottom-origin)/pixelHeight-firstRow;
  if(waterReady(blend.from))lastBaseWorld=blend.from;
  ctx.fillStyle=waterPattern(ctx,lastBaseWorld);
  ctx.fillRect(offset,firstRow,width/pixelWidth,rows);
  if(blend.mix>0&&blend.to!==blend.from&&waterReady(blend.to)){
   ctx.globalAlpha*=blend.mix;
   ctx.fillStyle=waterPattern(ctx,blend.to);
   ctx.fillRect(offset,firstRow,width/pixelWidth,rows);
  }
 }
 ctx.restore();
}
