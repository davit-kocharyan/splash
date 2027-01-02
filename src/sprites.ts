import {trackImage} from './loading';
import {rasterImage} from './raster-image';
const portraitSource=new Image();
let fishAtlas:HTMLCanvasElement;
trackImage(portraitSource,'Your fish',()=>{fishAtlas=rasterImage(portraitSource)});
portraitSource.src='/fish-atlas-v2.webp';
const ids=['clown','flying','puffer','sword','angler','eel','dolphin'];
import {fishExpression,type FishMotion} from './fish-expression';
export {fishExpression,type FishMotion} from './fish-expression';
// Keep only the current character's decoded cycle. Background shoals use the atlas.
const swimSheets=['/swim-clown-v2.webp','/swim-flying-v2.webp','/swim-puffer-v2.webp','/swim-sword-v2.webp','/swim-angler-v2.webp','/swim-eel-v2.webp','/swim-dolphin-v2.webp'];
let sheetIndex=-1,decodedSheet:HTMLCanvasElement|undefined;
function swimSheet(index:number){
 if(index!==sheetIndex){
  sheetIndex=index;
  decodedSheet=undefined;
  const image=new Image();image.decoding='async';image.src=swimSheets[index];
  void image.decode().then(()=>{if(sheetIndex===index)decodedSheet=rasterImage(image)}).catch(()=>{/* The painted atlas remains available. */});
 }
 return decodedSheet;
}
export function preloadFishSwim(id:string){swimSheet(Math.max(0,ids.indexOf(id)))}
const faces=[
 {eye:[.817,.513,.078,.103],mouth:[.91,.635,.052,.04],skin:'#ef9c3c'},
 {eye:[.847,.507,.059,.076],mouth:[.92,.57,.04,.03],skin:'#66b9d1'},
 {eye:[.696,.407,.081,.103],mouth:[.84,.51,.065,.065],skin:'#ecc673'},
 {eye:[.683,.533,.056,.076],mouth:[.76,.61,.07,.03],skin:'#6f9cb6'},
 {eye:[.728,.450,.081,.100],mouth:[.83,.57,.06,.035],skin:'#ad73ac'},
 {eye:[.836,.387,.059,.066],mouth:[.90,.505,.05,.04],skin:'#71bfae'},
 {eye:[.788,.368,.062,.083],mouth:[.86,.51,.06,.05],skin:'#84b1ce'}
];
export function fishFrame(id:string){const i=Math.max(0,ids.indexOf(id));return {x:(i%4)*384+6,y:Math.floor(i/4)*512+112,w:372,h:302}}
export function paintFishPortrait(canvas:HTMLCanvasElement,id:string){
 const frame=fishFrame(id);
 const c=canvas.getContext('2d');
 if(c&&fishAtlas)c.drawImage(fishAtlas,frame.x,frame.y,frame.w,frame.h,0,0,canvas.width,canvas.height);
}
// Crop each painted expression once. Transparent corners then composite like
// any other sprite, without clipping the scene or resampling the entire atlas.
const facePatches=new Map<string,HTMLCanvasElement>();
function facePatch(id:string,part:'eye'|'mouth',region:number[]){
 const key=id+part,existing=facePatches.get(key);if(existing)return existing;
 const f=fishFrame(id),[x,y,rx,ry]=region,pad=part==='eye'?1.08:1;
 const w=2*rx*pad*f.w,h=2*ry*pad*f.h;
 const art=document.createElement('canvas');art.width=Math.ceil(w);art.height=Math.ceil(h);
 // Mask pixels once on the CPU. A clipped, rotated atlas patch can pick up
 // a rectangular black fringe when composited by Android WebView.
 const c=art.getContext('2d',{willReadFrequently:true})!;
 c.drawImage(fishAtlas,f.x+x*f.w-w/2,f.y+y*f.h-h/2,w,h,0,0,art.width,art.height);
 const patch=c.getImageData(0,0,art.width,art.height);
 const halfWidth=art.width/2,halfHeight=art.height/2;
 for(let py=0;py<art.height;py++)for(let px=0;px<art.width;px++){
  const distance=Math.hypot((px+.5-halfWidth)/halfWidth,(py+.5-halfHeight)/halfHeight);
  const coverage=Math.max(0,Math.min(1,(1-distance)*Math.min(halfWidth,halfHeight)));
  patch.data[(py*art.width+px)*4+3]*=coverage;
 }
 c.putImageData(patch,0,0);
 facePatches.set(key,art);return art;
}
export function prepareFishFace(id:string){
 const face=faces[Math.max(0,ids.indexOf(id))];
 facePatch(id,'eye',face.eye);facePatch(id,'mouth',face.mouth);
}
export function renderFish(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,angle:number,time:number,id:string,alpha:number,motion?:FishMotion){
 if(!fishAtlas)return false;
 const index=Math.max(0,ids.indexOf(id)),f=fishFrame(id),w=size*1.55,h=w*f.h/f.w,left=-w*.58,top=-h*.51,animated=!!motion||size>80;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
 if(!animated){ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,left,top,w,h);ctx.restore();return true}
 const expression=fishExpression(time,index,motion);
 const tailPhase=motion?.tailPhase??time*expression.tailRate+.5*Math.sin(time*1.3+index);
 const sheet=motion?.ambient?undefined:swimSheet(index);
 const delight=motion?.delight??0,effort=motion?.effort??.24,impact=motion?.impact??0;
 // Let the painted joints carry the stroke. The torso only pitches slightly.
 const pitch=Math.sin(tailPhase)*(.005+effort*.006);
 ctx.rotate(pitch-delight*.035);
 if(sheet){
  const position=(tailPhase*32/(Math.PI*2)%32+32)%32;
  if(motion?.blendPortraitFrames){
   // The portrait canvas is transparent. Add weighted premultiplied frames
   // so both the painted details and the translucent fin edges blend correctly.
   const frame=Math.floor(position),next=(frame+1)%32,fraction=position-frame;
   ctx.save();ctx.globalAlpha*=1-fraction;
   ctx.drawImage(sheet,frame%8*f.w,Math.floor(frame/8)*f.h,f.w,f.h,left,top,w,h);
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*fraction;
   ctx.drawImage(sheet,next%8*f.w,Math.floor(next/8)*f.h,f.w,f.h,left,top,w,h);ctx.restore();
  }else{
   const frame=Math.round(position)%32;
   ctx.drawImage(sheet,frame%8*f.w,Math.floor(frame/8)*f.h,f.w,f.h,left,top,w,h);
  }
 }else{
  ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,left,top,w,h);
 }
 if(motion?.ambient){ctx.restore();return true}
 const face=faces[index],[ex,ey,erx,ery]=face.eye,joy=expression.joy;
 const cx=left+ex*w,cy=top+ey*h-joy*ery*h*.06,rx=erx*w*(1+.065*joy),ry=ery*h*(1+.12*joy);
 if(joy>.001){
  // Widen the painted eye around its center, preserving its iris and highlights.
  ctx.drawImage(facePatch(id,'eye',face.eye),cx-rx*1.08,cy-ry*1.08,rx*2.16,ry*2.16);
 }
 const lid=expression.lid;
 if(lid>.0001){
  ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);ctx.rotate(-.08);
  ctx.globalAlpha*=Math.min(1,lid*8);
  const upper=-1+1.16*lid,lower=1-.84*lid,curve=.27*lid;
  const upperX=Math.sqrt(1-upper*upper),lowerX=Math.sqrt(1-lower*lower);
  ctx.fillStyle=face.skin;ctx.beginPath();
  ctx.arc(0,0,1,Math.PI-Math.asin(upper),Math.PI*2+Math.asin(upper));
  ctx.quadraticCurveTo(0,upper+curve,-upperX,upper);ctx.closePath();
  ctx.moveTo(lowerX,lower);ctx.arc(0,0,1,Math.asin(lower),Math.PI-Math.asin(lower));
  ctx.quadraticCurveTo(0,lower+curve,lowerX,lower);ctx.closePath();ctx.fill();
  ctx.globalAlpha*=lid*lid*.6;ctx.strokeStyle='#59383c';ctx.lineWidth=.09;
  ctx.beginPath();ctx.moveTo(-upperX,upper);ctx.quadraticCurveTo(0,upper+curve,upperX,upper);ctx.stroke();ctx.restore();
 }
 // Lift the painted smile and open the jaw during a breach, then settle on entry.
 const [mx,my,mrx,mry]=face.mouth,px=left+mx*w,py=top+my*h;
 const jaw=1+expression.breath+delight*.16+joy*.48-impact*.07;
 ctx.save();ctx.translate(px,py-joy*mry*h*.12);ctx.rotate(-joy*.11);
 const mouthW=mrx*w*(1+joy*.055),mouthH=mry*h*jaw;
 ctx.drawImage(facePatch(id,'mouth',face.mouth),-mouthW,-mouthH,mouthW*2,mouthH*2);
 ctx.restore();ctx.restore();return true;
}
