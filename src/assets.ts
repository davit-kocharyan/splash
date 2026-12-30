import {trackImage} from './loading';
/** Shared original-art atlases. Transparent margins are trimmed once when each image loads. */
export type Frame={x:number;y:number;w:number;h:number};
const definitions=[
 {url:'/ocean-diversity-v5.webp',cols:3,rows:4,names:['boat-sail','boat-fishing','boat-speed','shark-reef','shark-hammer','shark-greatwhite','sub-yellow','sub-patrol','sea-fan','eelgrass','tube-sponge','anemone']},
 {url:'/scenery-atlas-v3.webp',cols:4,rows:2,names:['kelp','grass','pink-coral','sailboat','cloud','gull','reef-rocks','chest']},
 {url:'/hazards-atlas-v3.webp',cols:3,rows:3,connected:true,names:['jelly','mine','enemy-puffer','shark','danger-coral','danger-rock','hook','net','anchor']},
 {url:'/items-atlas-v3.webp',cols:4,rows:3,names:['blue-gem','green-gem','purple-gem','magnet','shield','gold','leap','slow','ghost','turbo','bubbles','whorl']}
];
/** Some painted sheets have uneven gutters. Component trimming keeps adjacent props out. */
function subjectFrames(image:HTMLImageElement,cols:number,rows:number,names:string[]){
 const scale=.5,width=Math.round(image.naturalWidth*scale),height=Math.round(image.naturalHeight*scale);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const context=canvas.getContext('2d',{willReadFrequently:true})!;context.drawImage(image,0,0,width,height);
 const data=context.getImageData(0,0,width,height).data,seen=new Uint8Array(width*height),queue=new Int32Array(width*height);
 const found=new Map<number,{area:number;l:number;t:number;r:number;b:number}>();
 for(let start=0;start<seen.length;start++){
  if(seen[start]||data[start*4+3]<112)continue;
  let read=0,write=1,l=width,t=height,r=0,b=0,sumX=0,sumY=0;queue[0]=start;seen[start]=1;
  while(read<write){const pixel=queue[read++],x=pixel%width,y=Math.floor(pixel/width);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);sumX+=x;sumY+=y;
   const adjacent=[x>0?pixel-1:-1,x<width-1?pixel+1:-1,y>0?pixel-width:-1,y<height-1?pixel+width:-1];
   for(const next of adjacent)if(next>=0&&!seen[next]&&data[next*4+3]>=112){seen[next]=1;queue[write++]=next}
  }
  if(write<30)continue;
  const column=Math.min(cols-1,Math.floor(sumX/write/width*cols)),row=Math.min(rows-1,Math.floor(sumY/write/height*rows));
  const index=row*cols+column;if(write>(found.get(index)?.area||0))found.set(index,{area:write,l,t,r,b});
 }
 const frames=new Map<string,Frame>();
 names.forEach((name,index)=>{const f=found.get(index);if(f){const x=Math.max(0,f.l/scale-4),y=Math.max(0,f.t/scale-4);frames.set(name,{x,y,w:Math.min(image.naturalWidth-x,(f.r-f.l+1)/scale+8),h:Math.min(image.naturalHeight-y,(f.b-f.t+1)/scale+8)})}});
 return frames;
}
type Atlas={url:string;image:HTMLImageElement;frames:Map<string,Frame>;ready:boolean;failed:boolean};
const assets=new Map<string,Atlas>();
for(const definition of definitions){
 const image=new Image();const atlas:Atlas={url:definition.url,image,frames:new Map(),ready:false,failed:false};
 for(const name of definition.names)assets.set(name,atlas);
 trackImage(image,definition.names[0]==='kelp'?'Ocean scenery':definition.names[0]==='jelly'?'Obstacles':definition.names[0]==='boat-sail'?'Ocean life and vessels':'Gems and power-ups',()=>{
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
export type DrawOptions={width:number;height?:number;anchorX?:number;anchorY?:number;alpha?:number;rotation?:number;shear?:number;flipX?:boolean;stretch?:boolean;motion?:'shark'|'jelly';time?:number;energy?:number};
export function drawAsset(ctx:CanvasRenderingContext2D,name:string,x:number,y:number,options:DrawOptions){
 const atlas=assets.get(name),f=atlas?.frames.get(name);if(!atlas?.ready||!f)return false;
 let width=options.width,height=width*f.h/f.w;
 if(options.height!==undefined){if(options.stretch)height=options.height;else{const factor=Math.min(options.width/f.w,options.height/f.h);width=f.w*factor;height=f.h*factor}}
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=options.alpha??1;
 if(options.rotation)ctx.rotate(options.rotation);if(options.flipX)ctx.scale(-1,1);if(options.shear)ctx.transform(1,0,options.shear,1,0,0);
 const left=-width*(options.anchorX??.5),top=-height*(options.anchorY??.5),time=options.time||0;
 if(options.motion==='shark'){
  const n=20,rate=5.6+(options.energy||0)*3;
  for(let i=0;i<n;i++){const u=i/n,tail=Math.max(0,(u-.38)/.62),wave=Math.sin(time*rate-u*5),dy=wave*height*.075*tail*tail,stretch=1+Math.cos(time*rate-u*4)*.045*tail,sw=Math.min(f.w-f.w*u,f.w/n+.6);
   ctx.drawImage(atlas.image,f.x+f.w*u,f.y,sw,f.h,left+width*u,top*stretch+dy,width*sw/f.w+.2,height*stretch)}
 }else if(options.motion==='jelly'){
  const n=24,pulse=Math.sin(time*2.8),bell=1+pulse*.028;
  for(let i=0;i<n;i++){const u=i/n,tentacle=Math.max(0,(u-.32)/.68),sway=(Math.sin(time*2.4-u*5)*.055+Math.sin(time*1.6+u*8)*.018)*width*tentacle,stretch=bell+Math.sin(time*2.4-u*6)*.025*tentacle,sh=Math.min(f.h-f.h*u,f.h/n+.6);
   ctx.drawImage(atlas.image,f.x,f.y+f.h*u,f.w,sh,left*stretch+sway,top+height*u,width*stretch,height*sh/f.h+.2)}
 }else ctx.drawImage(atlas.image,f.x,f.y,f.w,f.h,left,top,width,height);ctx.restore();return true;
}
let assetIconSequence=0;
export function assetIcon(name:string,size=22){
 const atlas=assets.get(name),f=atlas?.frames.get(name);if(!atlas||!f)return '';const clip='asset-icon-'+(++assetIconSequence);
 return `<svg class="resource-icon asset-icon asset-icon-${name}" width="${size}" height="${size}" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true"><defs><clipPath id="${clip}" clipPathUnits="userSpaceOnUse"><rect width="${f.w}" height="${f.h}"/></clipPath></defs><g clip-path="url(#${clip})"><image href="${atlas.url}" x="${-f.x}" y="${-f.y}" width="${atlas.image.naturalWidth}" height="${atlas.image.naturalHeight}"/></g></svg>`;
}
export function assetStatus(){return definitions.map(d=>{const a=assets.get(d.names[0])!;return {url:d.url,ready:a.ready,failed:a.failed,count:a.frames.size}})}
