const clamp=(value:number,low:number,high:number)=>Math.max(low,Math.min(high,value));
export type CaveCompass={angle:number;velocity:number;lastTime:number;id:number};
export function newCaveCompass():CaveCompass{return {angle:0,velocity:0,lastTime:0,id:-1}}
export function caveNoticeDistance(speed:number){return clamp(speed*4.5,650,1900)}
/** A damped compass needle follows the shortest bearing across the ±π seam. */
export function stepCompass(angle:number,velocity:number,target:number,dt:number){
 const seconds=clamp(dt,0,.04),delta=Math.atan2(Math.sin(target-angle),Math.cos(target-angle));
 const nextVelocity=clamp(velocity+(72*delta-17*velocity)*seconds,-7,7);
 return {angle:angle+nextVelocity*seconds,velocity:nextVelocity};
}
export function caveMarkerLayout(targetX:number,targetY:number,width:number,height:number,remaining:number,notice:number,originX=width*.22,originY=height*.5){
 if(remaining<=24||remaining>=notice)return null;
 const landscape=width>height,x=width-(landscape?80:48),y=clamp(landscape?height-110:height*.32,landscape?142:210,height-100);
 return {x,y,angle:Math.atan2(targetY-originY,targetX-originX),visible:targetX>=16&&targetX<=width-16&&targetY>=100&&targetY<=height-55,
  alpha:Math.min(1,(notice-remaining)/120,(remaining-24)/80)};
}
export function drawCaveMarker(ctx:CanvasRenderingContext2D,targetX:number,targetY:number,width:number,height:number,remaining:number,speed:number,state:CaveCompass,originX:number,originY:number,t:number,id:number){
 const marker=caveMarkerLayout(targetX,targetY,width,height,remaining,caveNoticeDistance(speed),originX,originY);
 const dt=state.lastTime?Math.max(0,t-state.lastTime):1/60;state.lastTime=t;if(!marker){state.id=-1;return}
 if(state.id!==id){state.id=id;state.angle=marker.angle;state.velocity=0}else Object.assign(state,stepCompass(state.angle,state.velocity,marker.angle,dt));
 const {x,y}=marker;ctx.save();ctx.globalAlpha=marker.alpha;ctx.lineCap='round';
 // The entrance receives a small locator ring, without a line crossing the scene.
 if(marker.visible){ctx.globalAlpha=marker.alpha*(.35+.12*Math.sin(t*3));ctx.strokeStyle='#b8ffe1';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(targetX,targetY,13,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=marker.alpha}
 ctx.fillStyle='#082f48df';ctx.strokeStyle='#b5eee486';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,28,0,Math.PI*2);ctx.fill();ctx.stroke();
 for(let tick=0;tick<12;tick++){const a=tick*Math.PI/6,inner=tick%3===0?20:23;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*inner,y+Math.sin(a)*inner);ctx.lineTo(x+Math.cos(a)*25,y+Math.sin(a)*25);ctx.strokeStyle=tick%3===0?'#d7f7e9a8':'#a0dcd65e';ctx.lineWidth=1;ctx.stroke()}
 ctx.save();ctx.translate(x,y);ctx.rotate(state.angle+Math.PI/2);
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(6,1);ctx.lineTo(0,5);ctx.lineTo(-6,1);ctx.closePath();ctx.fillStyle='#c0ffe6';ctx.fill();
 ctx.beginPath();ctx.moveTo(-5,2);ctx.lineTo(0,17);ctx.lineTo(5,2);ctx.lineTo(0,5);ctx.closePath();ctx.fillStyle='#789eac';ctx.fill();ctx.restore();
 ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fillStyle='#f8dfad';ctx.fill();
 ctx.fillStyle='#e7fff0';ctx.font="800 11px 'DM Sans',sans-serif";ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CAVE',x,y+41);ctx.restore();
}
