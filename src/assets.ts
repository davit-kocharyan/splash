import {trackImage} from './loading';
import {filteredSprite} from './sprite-cache';
import {renderDetail} from './render-quality';
import {seabedAtlas} from './seabed-atlas';
import {atlasLayouts} from './atlas-frames';
export type {Frame} from './atlas-frames';
import type {Frame} from './atlas-frames';
type Atlas={url:string;width:number;height:number;frames:Record<string,Frame>;ready:boolean;failed:boolean};
const assets=new Map<string,Atlas>();
const sprites=new Map<string,{image:HTMLCanvasElement;frame:Frame}>();
const sheets=atlasLayouts.concat(seabedAtlas).map(layout=>{
 const image=new Image();
 const atlas:Atlas={...layout,ready:false,failed:false};
 for(const name of Object.keys(layout.frames))assets.set(name,atlas);
 trackImage(image,layout.label,()=>{
  atlas.ready=image.naturalWidth===layout.width&&image.naturalHeight===layout.height;
  atlas.failed=!atlas.ready;
  if(!atlas.ready)return false;
  // A decoded HTMLImage can still be decoded again on the render thread for
  // a new crop or scale. Retain just the painted frames as immutable pixels.
  const source=document.createElement('canvas');source.width=atlas.width;source.height=atlas.height;
  const read=source.getContext('2d',{willReadFrequently:true})!;
  read.drawImage(image,0,0);
  for(const [name,f] of Object.entries(atlas.frames)){
   const tile=document.createElement('canvas');tile.width=f.w;tile.height=f.h;
   tile.getContext('2d')!.putImageData(read.getImageData(f.x,f.y,f.w,f.h),0,0);
   sprites.set(name,{image:tile,frame:{x:0,y:0,w:f.w,h:f.h}});
  }
  source.width=0;source.height=0;
  return true;
 });
 image.onerror=()=>{atlas.failed=true};
 image.src=layout.url;
 return atlas;
});
export type DrawOptions={width:number;height?:number;anchorX?:number;anchorY?:number;alpha?:number;rotation?:number;shear?:number;flipX?:boolean;stretch?:boolean;motion?:'shark'|'jelly';time?:number;energy?:number;motionPhase?:number};
export function drawAsset(ctx:CanvasRenderingContext2D,name:string,x:number,y:number,options:DrawOptions){
 const original=sprites.get(name);if(!original)return false;
 const sprite=ctx.filter&&ctx.filter!=='none'?filteredSprite(original.image,original.frame,ctx.filter):original,f=sprite.frame;
 let width=options.width,height=width*f.h/f.w;
 if(options.height!==undefined){if(options.stretch)height=options.height;else{const factor=Math.min(options.width/f.w,options.height/f.h);width=f.w*factor;height=f.h*factor}}
 ctx.save();ctx.filter='none';ctx.translate(x,y);ctx.globalAlpha*=options.alpha??1;
 if(options.rotation)ctx.rotate(options.rotation);if(options.flipX)ctx.scale(-1,1);if(options.shear)ctx.transform(1,0,options.shear,1,0,0);
 const left=-width*(options.anchorX??.5),top=-height*(options.anchorY??.5),time=options.time||0;
 if(options.motion==='shark'){
  const n=Math.round(4+12*renderDetail()),rate=5.6+(options.energy||0)*3;
  const head=Math.floor(.38*n);
  ctx.drawImage(sprite.image,f.x,f.y,f.w*head/n,f.h,left,top,width*head/n+.2,height);
  for(let i=head;i<n;i++){const u=i/n,tail=Math.max(0,(u-.38)/.62),wave=Math.sin((options.motionPhase??time*rate)-u*5),dy=wave*height*.075*tail*tail,stretch=1+Math.cos(time*rate-u*4)*.045*tail,sw=Math.min(f.w-f.w*u,f.w/n+.6);
   ctx.drawImage(sprite.image,f.x+f.w*u,f.y,sw,f.h,left+width*u,top*stretch+dy,width*sw/f.w+.2,height*stretch)}
 }else if(options.motion==='jelly'){
  const n=Math.round(4+14*renderDetail()),pulse=Math.sin(time*2.8),bell=1+pulse*.028;
  for(let i=0;i<n;i++){const u=i/n,tentacle=Math.max(0,(u-.32)/.68),sway=(Math.sin(time*2.4-u*5)*.055+Math.sin(time*1.6+u*8)*.018)*width*tentacle,stretch=bell+Math.sin(time*2.4-u*6)*.025*tentacle,sh=Math.min(f.h-f.h*u,f.h/n+.6);
   ctx.drawImage(sprite.image,f.x,f.y+f.h*u,f.w,sh,left*stretch+sway,top+height*u,width*stretch,height*sh/f.h+.2)}
 }else ctx.drawImage(sprite.image,f.x,f.y,f.w,f.h,left,top,width,height);ctx.restore();return true;
}
let assetIconSequence=0;
export function assetIcon(name:string,size=22){
 const atlas=assets.get(name),f=atlas?.frames[name];if(!atlas||!f)return '';const clip='asset-icon-'+(++assetIconSequence);
 return `<svg class="resource-icon asset-icon asset-icon-${name}" width="${size}" height="${size}" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true"><defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><rect width="${f.w}" height="${f.h}"/></clipPath></defs><g clip-path="url(#${clip})"><image href="${atlas.url}" x="${-f.x}" y="${-f.y}" width="${atlas.width}" height="${atlas.height}"/></g></svg>`;
}
export function assetStatus(){return sheets.map(a=>({url:a.url,ready:a.ready,failed:a.failed,count:a.ready?Object.keys(a.frames).length:0}))}

export function hasAsset(name:string){return assets.get(name)?.ready===true}
