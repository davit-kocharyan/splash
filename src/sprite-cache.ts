/** Bake color treatments once instead of running Canvas filters on every animation frame. */
import type {Frame} from './atlas-frames';
type Sprite={image:CanvasImageSource;frame:Frame;pixels:number};
const ids=new WeakMap<HTMLCanvasElement,number>(),cache=new Map<string,Sprite>();let nextId=0,total=0;
export function filteredSprite(image:HTMLCanvasElement,frame:Frame,filter='none'):{image:CanvasImageSource;frame:Frame}{
 if(!filter||filter==='none')return{image,frame};
 if(!ids.has(image))ids.set(image,++nextId);
 const key=ids.get(image)+':'+[frame.x,frame.y,frame.w,frame.h].join(':')+':'+filter,old=cache.get(key);
 if(old){cache.delete(key);cache.set(key,old);return old}
 const density=Math.min(1,640/Math.max(frame.w,frame.h)),canvas=document.createElement('canvas');canvas.width=Math.ceil(frame.w*density);canvas.height=Math.ceil(frame.h*density);
 const c=canvas.getContext('2d')!;c.filter=filter;c.drawImage(image,frame.x,frame.y,frame.w,frame.h,0,0,canvas.width,canvas.height);
 const entry={image:canvas,frame:{x:0,y:0,w:canvas.width,h:canvas.height},pixels:canvas.width*canvas.height};cache.set(key,entry);total+=entry.pixels;
 while(total>4000000||cache.size>32){const first=cache.keys().next().value!;total-=cache.get(first)!.pixels;cache.delete(first)}
 return entry;
}
