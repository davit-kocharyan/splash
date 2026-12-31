import {drawAsset} from './assets';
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

/** A transient edge cue makes a warning visible before the shark enters the screen. */
export function incomingSharkCue(c:CanvasRenderingContext2D,x:number,y:number,scale:number){
 const s=Math.max(.85,Math.min(1.1,scale));c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#103d55ee';c.strokeStyle='#f79c82';c.lineWidth=1.4;c.beginPath();c.roundRect(-21,-23,42,46,12);c.fill();c.stroke();drawAsset(c,'shark-reef',0,-5,{width:33,height:20});c.strokeStyle='#ffd3ad';c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(4,10);c.lineTo(-4,15);c.lineTo(4,20);c.stroke();c.restore();
}
