import {trackImage} from './loading';
import {rasterImage} from './raster-image';
import {birdBeaks} from './atlas-frames';
let sheet:HTMLCanvasElement;
const source=new Image();
trackImage(source,'Bird animation',()=>{sheet=rasterImage(source)});
source.src='/birds-flight-v4.webp';
export function birdAnimationReady(){return !!sheet}
export function birdFrame(t:number,phase=0){return ((Math.floor((t+phase)*14)%8)+8)%8}
export function drawBird(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,t:number,phase=0,right=false,alpha=1){
 if(!sheet)return false;const frame=birdFrame(t,phase),cw=sheet.width/4,ch=sheet.height/2,k=size/(cw*.86),[beakX,beakY]=birdBeaks[frame];
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;if(right)ctx.scale(-1,1);ctx.rotate(Math.sin(t*.8+phase)*.018);
 ctx.drawImage(sheet,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,-beakX*k,-beakY*k,cw*k,ch*k);ctx.restore();return true;
}
