import {trackImage} from './loading';
import {birdBeaks} from './atlas-frames';
let ready=false;
const sheet=new Image();
trackImage(sheet,'Bird animation',()=>{ready=true});
sheet.src='/birds-flight-v4.webp';
export function birdAnimationReady(){return ready}
export function birdFrame(t:number,phase=0){return ((Math.floor((t+phase)*14)%8)+8)%8}
export function drawBird(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,t:number,phase=0,right=false,alpha=1){
 if(!ready)return false;const frame=birdFrame(t,phase),cw=sheet.naturalWidth/4,ch=sheet.naturalHeight/2,k=size/(cw*.86),[beakX,beakY]=birdBeaks[frame];
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;if(right)ctx.scale(-1,1);ctx.rotate(Math.sin(t*.8+phase)*.018);
 ctx.drawImage(sheet,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,-beakX*k,-beakY*k,cw*k,ch*k);ctx.restore();return true;
}
