import {trackImage} from './loading';
import {renderDetail} from './render-quality';
const fishAtlas=new Image();trackImage(fishAtlas,'Your fish');fishAtlas.src='/fish-atlas-v2.webp';
const ids=['clown','flying','puffer','sword','angler','eel','dolphin'];
export type FishMotion={effort:number;speed:number;impact:number;focus:number;air:boolean;tailPhase?:number;ambient?:boolean;delight?:number};
// Keep only the current character's decoded cycle. Background shoals use the atlas.
const swimSheets=['/swim-clown.webp','/swim-flying.webp','/swim-puffer.webp','/swim-sword.webp','/swim-angler.webp','/swim-eel.webp','/swim-dolphin.webp'];
const idleCadence=[5.8,5.1,6.4,5.5,4.4,5.2,4.8];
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
export function fishExpression(time:number,phase:number,motion?:FishMotion){
 const cycle=((time+phase*1.13)%5.4)/5.4,blink=cycle>.964?Math.sin((cycle-.964)/.036*Math.PI)**2:0;
 const focus=motion?Math.min(.38,Math.max(0,motion.speed-1)*.12+motion.effort*.08+motion.focus*.16):0;
 return {lid:Math.min(1,Math.max(blink,focus+(motion?.impact||0)*.72)),tailRate:idleCadence[phase]??5.8,breath:Math.sin(time*2.1+phase)*.038};
}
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
  const frame=(Math.round(tailPhase*32/(Math.PI*2))%32+32)%32;
  ctx.drawImage(sheet,frame%8*f.w,Math.floor(frame/8)*f.h,f.w,f.h,left,top,w,h);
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
 const face=faces[index],[ex,ey,erx,ery]=face.eye,cx=left+ex*w,cy=top+ey*h,rx=erx*w,ry=ery*h;
 if(expression.lid>.025){ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.clip();const lid=expression.lid,g=ctx.createLinearGradient(cx,cy-ry,cx,cy+ry);g.addColorStop(0,face.skin);g.addColorStop(1,face.skin);ctx.fillStyle=g;
  const edge=cy-ry+ry*1.55*lid;ctx.beginPath();ctx.moveTo(cx-rx-2,cy-ry-2);ctx.lineTo(cx+rx+2,cy-ry-2);ctx.lineTo(cx+rx+2,edge);ctx.quadraticCurveTo(cx,edge+ry*.15,cx-rx-2,edge-ry*.05);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(cx-rx-2,cy+ry+2);ctx.lineTo(cx+rx+2,cy+ry+2);ctx.lineTo(cx+rx+2,cy+ry-ry*.5*lid);ctx.quadraticCurveTo(cx,cy+ry-ry*.65*lid,cx-rx-2,cy+ry-ry*.5*lid);ctx.closePath();ctx.fill();ctx.restore();
 }
 // Mouth/jaw breathing is restricted to its own patch, keeping the head stable.
 const [mx,my,mrx,mry]=face.mouth,px=left+mx*w,py=top+my*h,jaw=1+expression.breath+delight*.16-impact*.07;
 ctx.save();ctx.beginPath();ctx.ellipse(px,py,mrx*w,mry*h,0,0,Math.PI*2);ctx.clip();ctx.translate(px,py);ctx.scale(1,jaw);ctx.drawImage(fishAtlas,f.x,f.y,f.w,f.h,left-px,top-py,w,h);ctx.restore();ctx.restore();return true;
}
