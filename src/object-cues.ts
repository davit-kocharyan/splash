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

/** Keep the warning on the locked attack depth as the shark swims into view. */
export function sharkChargeHint(c:CanvasRenderingContext2D,viewWidth:number,viewHeight:number,playerX:number,
 sharkX:number,sharkY:number,laneY:number,radius:number,zoom:number,fromLeft:boolean,windup:number,release:number){
 const opacity=(.55+.45*smoothstep(windup/.12))*(1-smoothstep(release/.24));
 if(opacity<=0||laneY<0||laneY>viewHeight)return;
 const ui=clamp(zoom,.85,1.08),direction=fromLeft?1:-1;
 const nose=sharkX+direction*radius*1.3;
 const start=clamp(nose,8,viewWidth-8);
 const end=clamp(playerX+direction*26*ui,8,viewWidth-8);
 c.save();c.globalAlpha*=opacity;c.lineJoin='round';c.lineCap='round';
 if(direction*(end-start)>12){
  const band=c.createLinearGradient(start,0,end,0);
  band.addColorStop(0,'#ff946f50');band.addColorStop(.55,'#ffae782e');band.addColorStop(1,'#ffb28400');
  const half=clamp(radius*.38,6,16);
  c.fillStyle=band;c.beginPath();c.moveTo(start,laneY-half);c.lineTo(end,laneY-2);
  c.lineTo(end,laneY+2);c.lineTo(start,laneY+half);c.closePath();c.fill();
  // The arrowheads move toward the player during the windup.
  const travel=windup*10*ui;
  for(let i=0;i<2;i++){
   const x=start+direction*((10+i*16)*ui+travel);
   if(direction*(end-x)<8*ui)break;
   c.beginPath();c.moveTo(x-direction*4*ui,laneY-4*ui);c.lineTo(x,laneY);c.lineTo(x-direction*4*ui,laneY+4*ui);
   c.strokeStyle=i?'#ffe3b578':'#ffe3b5c9';c.lineWidth=1.8*ui;c.stroke();
  }
 }
 // A compact enamel danger badge stays clear of the shark and the swim lane.
 c.font="700 13px 'DM Sans',sans-serif";
 const label='Change depth',width=Math.ceil(c.measureText(label).width)+43,height=31;
 const center=clamp(sharkX,width*ui/2+8,viewWidth-width*ui/2-8);
 const top=clamp(Math.min(laneY-13*ui,sharkY-radius*.7)-height*ui-4,8,viewHeight-height*ui-8);
 c.translate(center-width*ui/2,top);c.scale(ui,ui);
 c.fillStyle='#092d4260';c.beginPath();c.roundRect(0,2,width,height,15);c.fill();
 const enamel=c.createLinearGradient(0,0,0,height);enamel.addColorStop(0,'#224d60');enamel.addColorStop(1,'#102e43');
 c.fillStyle=enamel;c.strokeStyle='#f2aa88';c.lineWidth=1.35;
 c.beginPath();c.roundRect(0,0,width,height,15);c.fill();c.stroke();
 const disc=c.createLinearGradient(0,4,0,27);disc.addColorStop(0,'#ffa685');disc.addColorStop(1,'#d66555');
 c.fillStyle=disc;c.beginPath();c.arc(16,15.5,11.7,0,Math.PI*2);c.fill();
 c.save();c.translate(16,15.5);c.scale(fromLeft?-1:1,1);
 c.fillStyle='#183b4b';c.beginPath();c.moveTo(-8,3);
 c.bezierCurveTo(-4,1,-3,-6,4,-8);c.quadraticCurveTo(2,-1,7,3);
 c.quadraticCurveTo(3,5,0,3);c.quadraticCurveTo(-4,5,-8,3);c.fill();
 c.beginPath();c.moveTo(-7,6);c.quadraticCurveTo(-4,7,-1,5.5);c.quadraticCurveTo(3,7,7,5.5);
 c.strokeStyle='#fff1cb';c.lineWidth=1.4;c.stroke();c.restore();
 c.fillStyle='#fff1d9';c.textAlign='left';c.textBaseline='middle';c.fillText(label,33,height/2+.5);
 c.restore();
}
