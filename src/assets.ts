import {trackImage} from './loading';
import {filteredSprite} from './sprite-cache';
import {renderDetail} from './render-quality';
import {subjectFrames} from './atlas-frames';
export type {Frame} from './atlas-frames';
import type {Frame} from './atlas-frames';
/** Shared original-art atlases. Transparent margins are trimmed once when each image loads. */
const definitions=[
 {url:'/cave-faces-v8.webp',cols:2,rows:2,connected:true,names:['cave-overhang','cave-shoulder','cave-ledge','cave-crag']},
 {url:'/biome-hazards-v7.webp',cols:2,rows:2,connected:true,names:['thorn-kelp','iceberg','basalt-vent','rune-stone']},
 {url:'/airplanes-v2.webp',cols:2,rows:1,connected:true,names:['plane-coral','plane-teal']},
 {url:'/ocean-diversity-v5.webp',cols:3,rows:4,connected:true,names:['boat-sail','boat-fishing','boat-speed','shark-reef','shark-hammer','shark-greatwhite','sub-yellow','sub-patrol','sea-fan','eelgrass','tube-sponge','anemone']},
 {url:'/scenery-atlas-v3.webp',cols:4,rows:2,connected:true,names:['kelp','grass','pink-coral','sailboat','cloud','gull','reef-rocks','chest']},
 {url:'/hazards-atlas-v3.webp',cols:3,rows:3,connected:true,names:['jelly','mine','enemy-puffer','shark','danger-coral','danger-rock','hook','net','anchor']},
 {url:'/items-atlas-v3.webp',cols:4,rows:3,names:['blue-gem','green-gem','purple-gem','magnet','shield','gold','leap','slow','ghost','turbo','bubbles','whorl']}
];
type Atlas={url:string;image:HTMLImageElement;frames:Map<string,Frame>;ready:boolean;failed:boolean};
const assets=new Map<string,Atlas>();
for(const definition of definitions){
 const image=new Image();const atlas:Atlas={url:definition.url,image,frames:new Map(),ready:false,failed:false};
 for(const name of definition.names)assets.set(name,atlas);
 trackImage(image,definition.names[0]==='thorn-kelp'?'Biome obstacles':definition.names[0]==='plane-coral'?'Propeller aircraft':definition.names[0]==='kelp'?'Ocean scenery':definition.names[0]==='jelly'?'Obstacles':definition.names[0]==='boat-sail'?'Ocean life and vessels':'Gems and power-ups',()=>{
  if('connected' in definition&&definition.connected){atlas.frames=subjectFrames(image,definition.cols,definition.rows,definition.names);atlas.ready=atlas.frames.size===definition.names.length;atlas.failed=!atlas.ready;return atlas.ready}
  const {width,height}=image,cw=width/definition.cols,ch=height/definition.rows;
  const scratch=document.createElement('canvas');scratch.width=width;scratch.height=height;
  const context=scratch.getContext('2d',{willReadFrequently:true})!;context.drawImage(image,0,0);
  const pixels=context.getImageData(0,0,width,height).data;
  definition.names.forEach((name,index)=>{
   const x0=Math.round(index%definition.cols*cw),y0=Math.round(Math.floor(index/definition.cols)*ch);
   const x1=Math.min(width,Math.round(x0+cw)),y1=Math.min(height,Math.round(y0+ch));
   let left=x1,top=y1,right=x0,bottom=y0;
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(pixels[(y*width+x)*4+3]>=112){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
   if(right<=left){left=x0;top=y0;right=x1-1;bottom=y1-1}
   left=Math.max(x0,left-5);right=Math.min(x1-1,right+5);top=Math.max(y0,top-5);bottom=Math.min(y1-1,bottom+5);
   atlas.frames.set(name,{x:left,y:top,w:right-left+1,h:bottom-top+1});
  });
  atlas.ready=true;return true;
 });
 image.onerror=()=>{atlas.failed=true};image.src=definition.url;
}
export type DrawOptions={width:number;height?:number;anchorX?:number;anchorY?:number;alpha?:number;rotation?:number;shear?:number;flipX?:boolean;stretch?:boolean;motion?:'shark'|'jelly';time?:number;energy?:number;motionPhase?:number};
export function drawAsset(ctx:CanvasRenderingContext2D,name:string,x:number,y:number,options:DrawOptions){
 const atlas=assets.get(name),original=atlas?.frames.get(name);if(!atlas?.ready||!original)return false;
 const sprite=filteredSprite(atlas.image,original,ctx.filter),f=sprite.frame;
 let width=options.width,height=width*f.h/f.w;
 if(options.height!==undefined){if(options.stretch)height=options.height;else{const factor=Math.min(options.width/f.w,options.height/f.h);width=f.w*factor;height=f.h*factor}}
 ctx.save();ctx.filter='none';ctx.translate(x,y);ctx.globalAlpha*=options.alpha??1;
 if(options.rotation)ctx.rotate(options.rotation);if(options.flipX)ctx.scale(-1,1);if(options.shear)ctx.transform(1,0,options.shear,1,0,0);
 const left=-width*(options.anchorX??.5),top=-height*(options.anchorY??.5),time=options.time||0;
 if(options.motion==='shark'){
  const n=Math.round(12+8*renderDetail()),rate=5.6+(options.energy||0)*3;
  for(let i=0;i<n;i++){const u=i/n,tail=Math.max(0,(u-.38)/.62),wave=Math.sin((options.motionPhase??time*rate)-u*5),dy=wave*height*.075*tail*tail,stretch=1+Math.cos(time*rate-u*4)*.045*tail,sw=Math.min(f.w-f.w*u,f.w/n+.6);
   ctx.drawImage(sprite.image,f.x+f.w*u,f.y,sw,f.h,left+width*u,top*stretch+dy,width*sw/f.w+.2,height*stretch)}
 }else if(options.motion==='jelly'){
  const n=Math.round(12+12*renderDetail()),pulse=Math.sin(time*2.8),bell=1+pulse*.028;
  for(let i=0;i<n;i++){const u=i/n,tentacle=Math.max(0,(u-.32)/.68),sway=(Math.sin(time*2.4-u*5)*.055+Math.sin(time*1.6+u*8)*.018)*width*tentacle,stretch=bell+Math.sin(time*2.4-u*6)*.025*tentacle,sh=Math.min(f.h-f.h*u,f.h/n+.6);
   ctx.drawImage(sprite.image,f.x,f.y+f.h*u,f.w,sh,left*stretch+sway,top+height*u,width*stretch,height*sh/f.h+.2)}
 }else ctx.drawImage(sprite.image,f.x,f.y,f.w,f.h,left,top,width,height);ctx.restore();return true;
}
let assetIconSequence=0;
export function assetIcon(name:string,size=22){
 const atlas=assets.get(name),f=atlas?.frames.get(name);if(!atlas||!f)return '';const clip='asset-icon-'+(++assetIconSequence);
 return `<svg class="resource-icon asset-icon asset-icon-${name}" width="${size}" height="${size}" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true"><defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><rect width="${f.w}" height="${f.h}"/></clipPath></defs><g clip-path="url(#${clip})"><image href="${atlas.url}" x="${-f.x}" y="${-f.y}" width="${atlas.image.naturalWidth}" height="${atlas.image.naturalHeight}"/></g></svg>`;
}
export function assetStatus(){return definitions.map(d=>{const a=assets.get(d.names[0])!;return {url:d.url,ready:a.ready,failed:a.failed,count:a.frames.size}})}

export function hasAsset(name:string){return assets.get(name)?.ready===true}
