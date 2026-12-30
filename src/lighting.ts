import {variation,noise,clamp} from './terrain';
import {renderDetail} from './render-quality';
const shadow=document.createElement('canvas');shadow.width=shadow.height=128;const sc=shadow.getContext('2d')!;const sg=sc.createRadialGradient(64,64,0,64,64,64);sg.addColorStop(0,'#041c30');sg.addColorStop(.45,'#04233499');sg.addColorStop(1,'#04233400');sc.fillStyle=sg;sc.fillRect(0,0,128,128);
const light=document.createElement('canvas');light.width=light.height=384;const lc=light.getContext('2d')!,lg=lc.createRadialGradient(167,154,0,192,192,192);lg.addColorStop(0,'#a6f4dd17');lg.addColorStop(.4,'#84e0d80b');lg.addColorStop(1,'#84e0d800');lc.fillStyle=lg;lc.fillRect(0,0,384,384);
export function surfaceWave(x:number,t:number,seed=0){return Math.sin(x*.012+t*.91)*3.3+Math.sin(x*.027-t*.58+seed%7)*1.8+Math.sin(x*.004+t*.31)*2.2}
export function contactShadow(ctx:CanvasRenderingContext2D,x:number,y:number,width:number,height:number,alpha=.2,angle=0){
 ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);ctx.globalAlpha*=alpha;ctx.drawImage(shadow,-width,-height,width*2,height*2);ctx.restore();
}
/** Diffuse, softly overlapping light fields: no beams, stripes, or outlined caustic rings. */
export function oceanLighting(ctx:CanvasRenderingContext2D,W:number,H:number,t:number,scroll:number,surface:number,s:number,seed=0){
 ctx.save();ctx.globalCompositeOperation='screen';
 const span=680,offset=scroll*.09-t*.8,first=Math.floor(offset/span);
 for(let tile=first-2;tile<first+Math.ceil(W/span)+3;tile++){
  if(variation(tile,seed,18)<(renderDetail()<.7?.4:.18))continue;
  const x=tile*span-offset+variation(tile,seed,19)*380,y=surface+(25+variation(tile,seed,20)*320)*s;
  const rx=(150+variation(tile,seed,21)*240)*s,ry=(120+variation(tile,seed,22)*240)*s;
  const pulse=.65+.35*noise(t/(17+variation(tile,seed,23)*19)+tile,seed,24);
  if(x+rx<0||x-rx>W||y+ry<0||y-ry>H)continue;ctx.save();ctx.globalAlpha*=pulse;ctx.drawImage(light,x-rx,y-ry,rx*2,ry*2);ctx.restore();
 }
 ctx.restore();
 const deep=ctx.createLinearGradient(0,surface+410*s,0,surface+1180*s);deep.addColorStop(0,'#031b3b00');deep.addColorStop(.5,'#031b3b20');deep.addColorStop(1,'#020f2a80');ctx.fillStyle=deep;ctx.fillRect(0,Math.max(0,surface),W,H);
}
export function sandColor(depth:number){const u=clamp((depth-620)/650,0,1);const a=[247,206,134],b=[104,137,145];return a.map((v,i)=>Math.round(v+(b[i]-v)*u))}
