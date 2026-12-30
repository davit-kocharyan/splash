import {trackImage} from './loading';
let ready=false;let anchors:{x:number;y:number}[]=[];
const sheet=new Image();
trackImage(sheet,'Bird animation',()=>{
 const canvas=document.createElement('canvas');canvas.width=sheet.naturalWidth;canvas.height=sheet.naturalHeight;const c=canvas.getContext('2d',{willReadFrequently:true})!;c.drawImage(sheet,0,0);const {data}=c.getImageData(0,0,canvas.width,canvas.height),cw=canvas.width/4,ch=canvas.height/2;
 // Register the body to the orange beak, keeping it steady while the wings change shape.
 for(let frame=0;frame<8;frame++){
  const ox=frame%4*cw,oy=Math.floor(frame/4)*ch;let count=0,sumX=0,sumY=0;
  for(let y=Math.floor(ch*.2);y<ch*.88;y++)for(let x=0;x<cw*.32;x++){
   const index=((Math.floor(oy)+y)*canvas.width+Math.floor(ox)+x)*4,r=data[index],g=data[index+1],b=data[index+2],a=data[index+3];
   if(a>190&&r>155&&g>75&&g<r*.94&&b<r*.47){sumX+=x;sumY+=y;count++}
  }
  anchors.push(count?{x:sumX/count+cw*.35,y:sumY/count+ch*.05}:{x:cw*.5,y:ch*.56});
 }
 ready=true;return true;
});
sheet.src='/birds-flight-v4.webp';
export function birdAnimationReady(){return ready}
export function birdFrame(t:number,phase=0){return ((Math.floor((t+phase)*14)%8)+8)%8}
export function drawBird(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,t:number,phase=0,right=false,alpha=1){
 if(!ready)return false;const frame=birdFrame(t,phase),cw=sheet.naturalWidth/4,ch=sheet.naturalHeight/2,k=size/(cw*.86),anchor=anchors[frame];
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;if(right)ctx.scale(-1,1);ctx.rotate(Math.sin(t*.8+phase)*.018);
 ctx.drawImage(sheet,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,-anchor.x*k,-anchor.y*k,cw*k,ch*k);ctx.restore();return true;
}
