import {variation,noise,clamp} from './terrain';
export function surfaceWave(x:number,t:number,seed=0){return Math.sin(x*.012+t*.91)*3.3+Math.sin(x*.027-t*.58+seed%7)*1.8+Math.sin(x*.004+t*.31)*2.2}
export function contactShadow(ctx:CanvasRenderingContext2D,x:number,y:number,width:number,height:number,alpha=.2,angle=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,height/width);const g=ctx.createRadialGradient(0,0,0,0,0,width);g.addColorStop(0,`rgba(4,28,48,${alpha})`);g.addColorStop(.45,`rgba(4,35,52,${alpha*.6})`);g.addColorStop(1,'rgba(4,35,52,0)');ctx.fillStyle=g;ctx.fillRect(-width,-width,width*2,width*2);ctx.restore();
}
/** Diffuse, softly overlapping light fields: no beams, stripes, or outlined caustic rings. */
export function oceanLighting(ctx:CanvasRenderingContext2D,W:number,H:number,t:number,scroll:number,surface:number,s:number,seed=0){
 ctx.save();ctx.globalCompositeOperation='screen';
 const span=680,offset=scroll*.09-t*.8,first=Math.floor(offset/span);
 for(let tile=first-2;tile<first+Math.ceil(W/span)+3;tile++){
  if(variation(tile,seed,18)<.18)continue;
  const x=tile*span-offset+variation(tile,seed,19)*380,y=surface+(25+variation(tile,seed,20)*320)*s;
  const rx=(150+variation(tile,seed,21)*240)*s,ry=(120+variation(tile,seed,22)*240)*s;
  const pulse=.65+.35*noise(t/(17+variation(tile,seed,23)*19)+tile,seed,24);
  ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const glow=ctx.createRadialGradient(-rx*.13,-rx*.2,0,0,0,rx);glow.addColorStop(0,`rgba(166,244,221,${.09*pulse})`);glow.addColorStop(.4,`rgba(132,224,216,${.045*pulse})`);glow.addColorStop(1,'rgba(132,224,216,0)');ctx.fillStyle=glow;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();
 }
 ctx.restore();
 const deep=ctx.createLinearGradient(0,surface+410*s,0,surface+1180*s);deep.addColorStop(0,'#031b3b00');deep.addColorStop(.5,'#031b3b20');deep.addColorStop(1,'#020f2a80');ctx.fillStyle=deep;ctx.fillRect(0,Math.max(0,surface),W,H);
}
export function sandColor(depth:number){const u=clamp((depth-620)/650,0,1);const a=[247,206,134],b=[104,137,145];return a.map((v,i)=>Math.round(v+(b[i]-v)*u))}
