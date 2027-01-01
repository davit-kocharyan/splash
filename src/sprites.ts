import {trackImage} from './loading';
import {renderDetail} from './render-quality';
const fishAtlas=new Image();trackImage(fishAtlas,'Your fish');fishAtlas.src='/fish-atlas-v2.webp';
const ids=['clown','flying','puffer','sword','angler','eel','dolphin'];
import {fishExpression,type FishMotion} from './fish-expression';
export {fishExpression,type FishMotion} from './fish-expression';
// Keep only the current character's decoded cycle. Background shoals use the atlas.
const swimSheets=['/swim-clown.webp','/swim-flying.webp','/swim-puffer.webp','/swim-sword.webp','/swim-angler.webp','/swim-eel.webp','/swim-dolphin.webp'];
let sheetIndex=-1,decodedSheet:HTMLImageElement|undefined;
function swimSheet(index:number){
 if(index!==sheetIndex){
  sheetIndex=index;
  decodedSheet=undefined;
  const image=new Image();image.decoding='async';image.src=swimSheets[index];
  void image.decode().then(()=>{if(sheetIndex===index)decodedSheet=image}).catch(()=>{/* The painted atlas remains available. */});
 }
 return decodedSheet;
}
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
export function renderFish(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,angle:number,time:number,id:string,alpha:number,motion?:FishMotion){
 if(!fishAtlas.complete||!fishAtlas.naturalWidth)return false;
 const index=Math.max(0,ids.indexOf(id)),f=fishFrame(id),w=size*1.55,h=w*f.h/f.w,left=-w*.58,top=-h*.51,animated=!!motion||size>80;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
 if(!animated){ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,left,top,w,h);ctx.restore();return true}
 const expression=fishExpression(time,index,motion);
 const tailPhase=motion?.tailPhase??time*expression.tailRate+.5*Math.sin(time*1.3+index);
 const sheet=motion?.ambient?undefined:swimSheet(index);
 const delight=motion?.delight??0,effort=motion?.effort??.24,impact=motion?.impact??0;
 if(!motion?.ambient){
  const breath=Math.sin(time*2.1+index),stroke=Math.sin(tailPhase);
  const stretch=effort*.033+delight*.06-impact*.10+(motion?.air ? .035 : 0);
  const puff=index===2?.025:.009;
  ctx.rotate(stroke*(.012+effort*.012)-delight*.065);
  ctx.scale(1+stretch*.72,1-stretch+breath*puff);
 }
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
  const slices=motion?.ambient?5:Math.round(8+6*renderDetail());
  // The original artwork can already swim while the selected cycle decodes.
  for(let i=0;i<slices;i++){
   const u=i/slices,weight=Math.max(0,1-u/.72),dy=Math.sin(tailPhase-u*5+index)*w*.017*weight*weight;
   const stretch=1+Math.sin(tailPhase+u*4)*.016*weight,sw=f.w/slices+Math.min(1,f.w-f.w*(i+1)/slices);
   ctx.drawImage(fishAtlas,f.x+f.w*u,f.y,sw,f.h,left+w*u,top*stretch+dy,w*sw/f.w+.25,h*stretch);
  }
 }
 if(motion?.ambient){ctx.restore();return true}
 const face=faces[index],[ex,ey,erx,ery]=face.eye,joy=expression.joy;
 const cx=left+ex*w,cy=top+ey*h-joy*ery*h*.06,rx=erx*w*(1+.065*joy),ry=ery*h*(1+.12*joy);
 if(joy>.001){
  // Widen the painted eye around its center, preserving its iris and highlights.
  ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx*1.08,ry*1.08,0,0,Math.PI*2);ctx.clip();
  ctx.translate(cx,cy);ctx.scale(1+.065*joy,1+.12*joy);
  ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,-ex*w,-ey*h,w,h);ctx.restore();
 }
 const lid=expression.lid;
 if(lid>.0001){
  ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);ctx.rotate(-.08);
  ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
  ctx.globalAlpha*=Math.min(1,lid*8);
  const upper=-1+1.16*lid,lower=1-.84*lid,curve=.27*lid;
  ctx.fillStyle=face.skin;ctx.beginPath();ctx.moveTo(-1,-1);ctx.lineTo(1,-1);
  ctx.lineTo(1,upper);ctx.quadraticCurveTo(0,upper+curve,-1,upper);ctx.closePath();
  ctx.moveTo(-1,1);ctx.lineTo(1,1);ctx.lineTo(1,lower);
  ctx.quadraticCurveTo(0,lower+curve,-1,lower);ctx.closePath();ctx.fill();
  ctx.globalAlpha*=lid*lid*.6;ctx.strokeStyle='#59383c';ctx.lineWidth=.09;
  ctx.beginPath();ctx.moveTo(-1,upper);ctx.quadraticCurveTo(0,upper+curve,1,upper);ctx.stroke();ctx.restore();
 }
 // Lift the painted smile and open the jaw during a breach, then settle on entry.
 const [mx,my,mrx,mry]=face.mouth,px=left+mx*w,py=top+my*h;
 const jaw=1+expression.breath+delight*.16+joy*.48-impact*.07;
 ctx.save();ctx.beginPath();ctx.ellipse(px,py,mrx*w*(1+joy*.12),mry*h*(1+joy*.35),0,0,Math.PI*2);ctx.clip();
 ctx.translate(px,py-joy*mry*h*.12);ctx.rotate(-joy*.11);ctx.scale(1+joy*.055,jaw);
 ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,left-px,top-py,w,h);ctx.restore();ctx.restore();return true;
}
