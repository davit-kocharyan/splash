import {clamp,smoothstep} from './terrain';
/** Hazards always carry a red triangle; collectible bonuses use round mint/gold cues. */
export function hazardCue(c:CanvasRenderingContext2D,type:string,x:number,y:number,r:number,s:number,urgent=false){
 const long=type==='shark'||type==='submarine'||type==='boat'||type==='airplane',bx=x+r*(long?1.15:.72),by=y-r*(type==='jelly'?.75:type==='gate'?3.5:type==='ice'?.2:.85);
 const a=Math.max(7,9*s);c.save();c.translate(bx,by);c.lineJoin='round';
 c.beginPath();c.moveTo(0,-a);c.lineTo(a*.94,a*.72);c.quadraticCurveTo(a,a,-a*.94,a*.72);c.closePath();
 c.fillStyle=urgent?'#f56653':'#c94f4c';c.strokeStyle='#ffe4cd';c.lineWidth=Math.max(1,1.2*s);c.fill();c.stroke();
 c.strokeStyle='#fff8e7';c.lineWidth=Math.max(1.6,2*s);c.lineCap='round';c.beginPath();c.moveTo(0,-a*.4);c.lineTo(0,a*.08);c.stroke();c.fillStyle='#fff8e7';c.beginPath();c.arc(0,a*.4,Math.max(1,1.1*s),0,Math.PI*2);c.fill();c.restore();
}
export function rewardCue(c:CanvasRenderingContext2D,x:number,y:number,r:number,s:number,t:number,value:number,kind:'power'|'treasure'){
 c.save();
 if(kind==='power'){
  const a=Math.max(6,7*s),bx=x+r*.78,by=y-r*.78;c.fillStyle='#165e69';c.strokeStyle='#b7ffe1';c.lineWidth=1.4*s;c.beginPath();c.arc(bx,by,a,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#d0ffdf';c.lineWidth=2*s;c.lineCap='round';c.beginPath();c.moveTo(bx-a*.4,by);c.lineTo(bx+a*.4,by);c.moveTo(bx,by-a*.4);c.lineTo(bx,by+a*.4);c.stroke();
 }else{
  // A ground-level reward, with a clear gem payout instead of an ambiguous box.
  c.strokeStyle='#ffe091b0';c.lineWidth=1.4*s;c.beginPath();c.ellipse(x,y+22*s,r*1.18,6*s,0,0,Math.PI*2);c.stroke();
  const label='+'+value+' GEMS',font=Math.max(9,11*s);c.font=`800 ${font}px 'DM Sans',sans-serif`;const width=c.measureText(label).width+20*s,h=20*s,top=y-43*s;
  c.fillStyle='#174f60ed';c.strokeStyle='#dfaa53';c.lineWidth=1.2*s;c.beginPath();c.roundRect(x-width/2,top,width,h,9*s);c.fill();c.stroke();c.fillStyle='#efb74f';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x,top+h/2);
  for(let i=0;i<3;i++){const a=t*.45+i*Math.PI*2/3,xx=x+Math.cos(a)*r*1.2,yy=y-8*s+Math.sin(a)*r*.65;c.globalAlpha=.55;c.strokeStyle='#fff4bf';c.lineWidth=1.3*s;c.beginPath();c.moveTo(xx-2*s,yy);c.lineTo(xx+2*s,yy);c.moveTo(xx,yy-2*s);c.lineTo(xx,yy+2*s);c.stroke()}
 }
 c.restore();
}

/** The bubble's tail points at the dorsal fin, including during edge entry. */
export function sharkChargeHint(c:CanvasRenderingContext2D,width:number,height:number,
 sharkX:number,sharkY:number,radius:number,zoom:number,fromLeft:boolean,windup:number,release:number){
 const fade=1-smoothstep(release/.3);
 if(fade<=0)return;
 const ui=clamp(zoom,.86,1.1),enter=clamp(windup/.15,0,1);
 const size=ui*(.87+.13*smoothstep(enter)+.09*Math.sin(enter*Math.PI));
 const finX=sharkX+(fromLeft?1:-1)*radius*.16,finY=sharkY-radius*.66;
 const aimX=clamp(finX,4,width-4),aimY=clamp(finY,5,height-5);
 const rx=41,ry=18;
 const x=clamp(finX+(fromLeft?-1:1)*14*ui,rx*size+12,width-rx*size-12);
 const y=clamp(aimY-(ry+12)*ui,ry*size+12,height-ry*size-12);
 c.save();c.translate(x,y);c.scale(size,size);
 c.globalAlpha*=fade*(.64+.36*enter);c.lineJoin='round';c.lineCap='round';
 const tipX=(aimX-x)/size,tipY=(aimY-y)/size;
 const angle=Math.atan2(tipY/ry,tipX/rx);
 const edgeX=rx*Math.cos(angle),edgeY=ry*Math.sin(angle);
 // Cap the pointer at the edge of the viewport and keep its root part of the same outline.
 const dx=tipX-edgeX,dy=tipY-edgeY,reach=Math.min(1,19/Math.max(1,Math.hypot(dx,dy)));
 c.beginPath();c.ellipse(0,0,rx,ry,0,angle+.22,angle+Math.PI*2-.22);
 c.lineTo(edgeX+dx*reach,edgeY+dy*reach);c.closePath();
 const shell=c.createLinearGradient(0,-ry,0,ry);
 shell.addColorStop(0,'#116a8b');shell.addColorStop(.58,'#174f60');shell.addColorStop(1,'#153f52');
 c.fillStyle=shell;c.strokeStyle='#09394e';c.lineWidth=3.4;c.fill();c.stroke();
 c.strokeStyle='#59d9d2';c.lineWidth=1.15;c.stroke();
 c.beginPath();c.ellipse(0,0,rx-3,ry-3,0,Math.PI*1.19,Math.PI*1.52);
 c.strokeStyle='#c5fff082';c.lineWidth=1.2;c.stroke();
 c.save();c.rotate(-.055);c.font="600 22px 'Fredoka',sans-serif";c.textAlign='center';c.textBaseline='middle';
 const gold=c.createLinearGradient(0,-8,0,9);
 gold.addColorStop(0,'#ffe3a0');gold.addColorStop(.55,'#ffd46c');gold.addColorStop(1,'#f6b34e');
 c.strokeStyle='#103c4c';c.lineWidth=1.6;c.strokeText('Shark!',0,.6);
 c.fillStyle=gold;c.fillText('Shark!',0,.6);c.restore();
 c.restore();
}
