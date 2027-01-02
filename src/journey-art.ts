import {journeyArtDefinitions} from './journey-art-data';
import {rasterImage} from './raster-image';
import type {Frame} from './atlas-frames';
export type JourneySheet={image:HTMLImageElement|HTMLCanvasElement;frames:Frame[]};
const cached=new Map<number,JourneySheet>(),pending=new Map<number,Promise<JourneySheet>>();
export function getJourneyArtwork(world:number){const sheet=cached.get(world);if(sheet){cached.delete(world);cached.set(world,sheet)}return sheet}
/** Decode only nearby map worlds, without adding all six atlases to the boot loader. */
export function loadJourneyArtwork(world:number):Promise<JourneySheet>{
 const old=cached.get(world);if(old){cached.delete(world);cached.set(world,old);return Promise.resolve(old)}
 const active=pending.get(world);if(active)return active;
 const definition=journeyArtDefinitions[world];
 const promise=new Promise<JourneySheet>((resolve,reject)=>{
  const image=new Image();image.decoding='async';
  image.onload=async()=>{try{await image.decode();const sheet={image:rasterImage(image),frames:definition.frames.map(([x,y,w,h])=>({x:x*image.naturalWidth,y:y*image.naturalHeight,w:w*image.naturalWidth,h:h*image.naturalHeight}))};cached.set(world,sheet);while(cached.size>3)cached.delete(cached.keys().next().value!);pending.delete(world);resolve(sheet)}catch{pending.delete(world);reject(new Error('Map artwork could not decode'))}};
  image.onerror=()=>{pending.delete(world);reject(new Error('Map artwork could not load'))};image.src=definition.url;
 });pending.set(world,promise);return promise;
}
export function drawJourneyArtwork(c:CanvasRenderingContext2D,sheet:JourneySheet,index:number,x:number,y:number,width:number,height:number,flip=false,alpha=1){
 const f=sheet.frames[index],scale=Math.min(width/f.w,height/f.h),w=f.w*scale,h=f.h*scale;
 c.save();c.globalAlpha*=alpha;c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(sheet.image,f.x,f.y,f.w,f.h,-w/2,-h,w,h);c.restore();
}
