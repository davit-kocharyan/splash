import {formatDistance,type DistanceUnit} from './distance-units';
import {drawAsset} from './assets';
const bubbleStamp=document.createElement('canvas');bubbleStamp.width=64;bubbleStamp.height=64;
const b=bubbleStamp.getContext('2d')!;
const glass=b.createRadialGradient(23,18,2,32,32,28);glass.addColorStop(0,'#d4ffff10');glass.addColorStop(.7,'#b2f4ff05');glass.addColorStop(.88,'#91e7ef60');glass.addColorStop(1,'#d8ffffbb');b.fillStyle=glass;b.beginPath();b.arc(32,32,27,0,Math.PI*2);b.fill();b.strokeStyle='#dbffffa0';b.lineWidth=1.3;b.stroke();
b.beginPath();b.ellipse(22,17,8,3,-.55,0,Math.PI*2);b.fillStyle='#ffffffc4';b.fill();b.beginPath();b.arc(43,46,3,0,Math.PI*2);b.fillStyle='#9effe8b0';b.fill();
export function bubble(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,alpha=.65){ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(bubbleStamp,x-r*1.2,y-r*1.2,r*2.4,r*2.4);ctx.restore()}
export function powerBadge(ctx:CanvasRenderingContext2D,name:string,color:string,x:number,y:number,r:number,t:number){
 ctx.save();ctx.translate(x,y);const glow=ctx.createRadialGradient(0,0,r*.3,0,0,r*1.6);glow.addColorStop(0,color+'35');glow.addColorStop(1,color+'00');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*1.6,0,Math.PI*2);ctx.fill();
 const fill=ctx.createRadialGradient(-r*.35,-r*.4,1,0,0,r);fill.addColorStop(0,'#efffff42');fill.addColorStop(.55,'#d2fdff12');fill.addColorStop(1,color+'65');ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
 drawAsset(ctx,name,0,Math.sin(t*1.4)*r*.025,{width:r*1.47,height:r*1.47});
 ctx.beginPath();ctx.ellipse(-r*.32,-r*.59,r*.26,r*.09,-.4,0,Math.PI*2);ctx.fillStyle='#ffffffaa';ctx.fill();ctx.beginPath();ctx.arc(r*.65,r*.47,r*.07,0,Math.PI*2);ctx.fillStyle='#fffdf5aa';ctx.fill();ctx.restore();
}
export function currentFlow(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,direction:number,t:number){
 ctx.save();const wash=ctx.createRadialGradient(x,y,4*s,x,y,85*s);wash.addColorStop(0,'#aaffec16');wash.addColorStop(1,'#bafff500');ctx.fillStyle=wash;ctx.fillRect(x-90*s,y-120*s,180*s,240*s);
 drawAsset(ctx,'whorl',x,y,{width:67*s,height:100*s,alpha:.28,rotation:t*.15*direction});
 for(let i=0;i<10;i++){const u=((i*23+t*51*direction)%210+210)%210-105;const xx=x+Math.sin(i*1.7+t*.65)*23*s;const yy=y+u*s;bubble(ctx,xx,yy,(2.5+i%3)*s,.48);ctx.beginPath();ctx.moveTo(xx,yy-direction*8*s);ctx.quadraticCurveTo(xx-4*s,yy-direction*20*s,xx-2*s,yy-direction*31*s);ctx.strokeStyle='#b9ffeb22';ctx.lineWidth=2*s;ctx.stroke()}
 ctx.restore();
}
export function waterSplash(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,age:number,strength=1,angle=.7,entry=false,seed=0){
 const u=Math.min(1,age/(.7+strength*.12)),wake=1-(1-u)**2;
 const reach=(6+wake*(18+strength*48)),lean=Math.cos(angle);
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha*=1-u;
 ctx.lineCap='round';ctx.lineWidth=1.1+strength*(1-u);
 ctx.strokeStyle='#dcfff5b8';ctx.beginPath();
 ctx.ellipse(-wake*lean*8,1,reach,1+reach*.085,0,.12,Math.PI*.93);
 ctx.stroke();ctx.strokeStyle='#b0ebec86';ctx.beginPath();
 ctx.ellipse(0,0,reach*.8,1+reach*.075,0,Math.PI*1.1,Math.PI*1.91);ctx.stroke();
 const crownTime=u/(entry?.52:.43);
 if(crownTime<1){
  const lift=Math.sin(Math.PI*crownTime)*(entry?30:21)*strength;
  const width=5+(entry?14:10)*strength,tilt=(entry?1:-1)*lean*lift*.65;
  ctx.fillStyle='#a1e5ea91';ctx.beginPath();ctx.moveTo(-width*1.2,1);
  ctx.quadraticCurveTo(-width*.6,-lift*.26,-width*1.15+tilt,-lift);
  ctx.quadraticCurveTo(-width*.16,-lift*.09,1,0);
  ctx.quadraticCurveTo(width*.62,-lift*.18,width*1.12+tilt,-lift*(entry?.83:.52));
  ctx.quadraticCurveTo(width*.7,-lift*.17,width*1.3,1);ctx.closePath();ctx.fill();
 }
 const count=Math.round(3+strength*6);
 ctx.fillStyle='#d4f8f3';ctx.beginPath();
 for(let i=0;i<count;i++){
  const scatter=.5+.5*Math.sin(seed*.071+i*16.7),side=i%2?1:-1;
  const flight=u/(.35+.41*scatter);if(flight>=1)continue;
  const dx=side*(3+flight*(7+strength*(17+scatter*23)))+(entry?1:-1)*flight*lean*strength*17;
  const dy=-4*flight*(1-flight)*(5+strength*(10+scatter*19));
  const r=(.7+scatter*.95)*(.72+strength*.3);
  ctx.moveTo(dx+r,dy);ctx.ellipse(dx,dy,r,r*(1+.55*Math.abs(1-2*flight)),side*.27,0,Math.PI*2);
 }
 ctx.fill();
 if(entry)for(let i=0;i<Math.round(2+strength*3);i++){
  const depth=(6+i*6)*strength*Math.sin(angle)*wake;
  bubble(ctx,depth*.6+Math.sin(i*7)*4,2+depth,(1.3+i%3*.55)*(1-u*.4),.63*(1-u));
 }
 ctx.restore();
}
export function chain(ctx:CanvasRenderingContext2D,x:number,end:number,length:number,s:number){
 ctx.save();ctx.strokeStyle='#789ca9aa';ctx.lineWidth=1.3*s;
 for(let y=end-length;y<end;y+=9*s){ctx.beginPath();ctx.ellipse(x,y,2.2*s,5*s,Math.round(y/(9*s))%2?.38:-.38,0,Math.PI*2);ctx.stroke()}
 ctx.strokeStyle='#daf2ee75';ctx.lineWidth=.6*s;ctx.beginPath();ctx.moveTo(x-s,end-length);ctx.lineTo(x-s,end);ctx.stroke();ctx.restore();
}

export function jumpPopup(ctx:CanvasRenderingContext2D,x:number,y:number,points:number,height:number,age:number,unit:DistanceUnit,caption?:string){
 const u=Math.max(0,Math.min(1,age/.95));const enter=Math.min(1,u/.16),ease=1-Math.pow(1-enter,3),scale=.68+.32*ease+Math.sin(enter*Math.PI)*.1;
 const alpha=u<.65?1:Math.max(0,(1-u)/.35);ctx.save();ctx.translate(x,y-28*(1-Math.pow(1-u,2)));ctx.scale(scale,scale);ctx.globalAlpha*=alpha;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.font="800 30px 'Outfit',sans-serif";ctx.strokeStyle='#0c354d';ctx.lineWidth=5;const text='+'+points.toLocaleString();ctx.strokeText(text,0,0);
 const gold=ctx.createLinearGradient(0,-16,0,15);gold.addColorStop(0,'#f2bc59');gold.addColorStop(.5,'#e3a039');gold.addColorStop(1,'#c47c22');ctx.fillStyle=gold;ctx.fillText(text,0,0);
 ctx.font="700 13px 'DM Sans',sans-serif";const label=caption??(formatDistance(height,unit,true)+' high');ctx.lineWidth=3;ctx.strokeStyle='#0d435b';ctx.strokeText(label,0,27);ctx.fillStyle='#eaffed';ctx.fillText(label,0,27);
 for(let i=0;i<4;i++){const a=i*Math.PI*.5+.45,r=33+u*22,xx=Math.cos(a)*r,yy=Math.sin(a)*r*.7;ctx.globalAlpha=alpha*(1-u)*.7;ctx.beginPath();ctx.moveTo(xx-3,yy);ctx.lineTo(xx+3,yy);ctx.moveTo(xx,yy-3);ctx.lineTo(xx,yy+3);ctx.strokeStyle='#fff6b1';ctx.lineWidth=1.5;ctx.stroke()}ctx.restore();
}
export function collisionPuff(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,age:number,seed=0){
 const u=Math.max(0,Math.min(1,age/.85)),expansion=1-Math.pow(1-Math.min(1,u*2.8),3),fade=u<.5?1:(1-u)/.5;
 ctx.save();ctx.globalAlpha*=fade;
 if(u<.24){const flash=ctx.createRadialGradient(x,y,0,x,y,(35+u*170)*s);flash.addColorStop(0,'#fff5c799');flash.addColorStop(.4,'#ffd4a444');flash.addColorStop(1,'#ffe1ba00');ctx.fillStyle=flash;ctx.fillRect(x-90*s,y-90*s,180*s,180*s)}
 for(let i=0;i<9;i++){
  const a=i*2.399+seed,orbit=(9+expansion*(19+i%3*6))*s,xx=x+Math.cos(a)*orbit,yy=y+Math.sin(a)*orbit*.75-u*16*s,r=(9+(i%4)*2.5)*s*(.4+expansion*.85);
  const g=ctx.createRadialGradient(xx-r*.3,yy-r*.4,1,xx,yy,r);g.addColorStop(0,i%2?'#fff9e5':'#e4ffff');g.addColorStop(.55,i%2?'#f2e8d5':'#c9e8e9');g.addColorStop(1,'#adcfd300');ctx.fillStyle=g;ctx.beginPath();ctx.arc(xx,yy,r,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<8;i++){const a=i*Math.PI/4+seed,r=(15+expansion*56)*s;const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.8;ctx.globalAlpha=fade*(1-u);bubble(ctx,xx,yy,(2+i%3)*s,.9)}ctx.restore();
}

/** Short, distinct passive-skill bursts, all independent of the regular particle pool. */
export function abilityBurst(c:CanvasRenderingContext2D,x:number,y:number,s:number,kind:string,age:number){
 const u=Math.min(1,age/.8),radius=(kind==='pulse'?220:kind==='guard'?55:85)*s*u;c.save();c.translate(x,y);c.globalAlpha=(1-u)*.85;c.lineWidth=(kind==='pulse'?3:2)*s;c.strokeStyle=kind==='cutter'?'#d9f9ff':kind==='pulse'?'#d3ff9c':kind==='grace'?'#c2efff':'#b6ffea';
 c.beginPath();c.arc(0,0,Math.max(1,radius),0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4+u*.4,r=radius*.65;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a+.035)*radius,Math.sin(a+.035)*radius);c.stroke()}
 if(kind==='cutter'){c.rotate(-.7);c.beginPath();c.moveTo(-radius,0);c.quadraticCurveTo(0,-radius*.6,radius,0);c.stroke()}
 if(kind==='grace'){c.beginPath();c.ellipse(-radius*.25,0,radius*.8,Math.max(1,radius*.35),-u,0,Math.PI*2);c.stroke()}c.restore();
}
