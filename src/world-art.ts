import {drawAsset} from './assets';
/** Grounded structures are drawn by scenery.ts using the shared sand profile. */
export function drawWorldScenery(c:CanvasRenderingContext2D,world:number,seed:number,x:number,s:number,surface:number,W:number,H:number,anchor:number,floorAt:(x:number)=>number,t:number,opacity=1){
 if(opacity<=0||world!==3&&world!==4)return;c.save();c.globalAlpha=opacity;c.beginPath();c.rect(0,Math.max(0,surface),W,H);c.clip();
 for(let i=0;i<12;i++){const px=((i*97-x*.12+t*(world===3?3:7))%(W+20)+W+20)%(W+20),py=surface+((i*71-t*(world===3?7:20))%(H+100)+H+100)%(H+100);if(py>surface&&py<H){c.fillStyle=world===3?'#d9fcff55':'#ffc18d55';c.beginPath();c.ellipse(px,py,world===3?2:1.3,world===3?2:3,0,0,Math.PI*2);c.fill()}}c.restore();
}
/** Painted shells share the existing collision origins; only their moving accents are procedural. */
export function drawBiomeHazard(c:CanvasRenderingContext2D,type:string,x:number,y:number,r:number,t:number,phase:number,active:boolean,pulse:number){
 if(!['ice','vent','kelp','gate'].includes(type))return false;c.save();c.translate(x,y);let rendered=false;
 if(type==='ice')rendered=drawAsset(c,'iceberg',0,r*.7,{width:r*2,height:r*3.4,stretch:true});
 if(type==='kelp'){
  const swing=Math.sin(t*.9+phase)*r*1.27;
  // Counter the moving tip so the holdfast remains planted at its original seabed point.
  rendered=drawAsset(c,'thorn-kelp',-swing,r*7,{width:r*3,height:r*7.8,anchorY:1,stretch:true,shear:-swing/(r*7)});
 }
 if(type==='vent'){
  rendered=drawAsset(c,'basalt-vent',0,r*.8,{width:r*3,height:r*1.5,anchorY:1,stretch:true});
  const h=190*pulse;if(active){const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,'#ffc09500');g.addColorStop(.4,'#ffbd7468');g.addColorStop(1,'#ffdd99c0');c.fillStyle=g;c.beginPath();c.moveTo(-r*.6,-r*.3);c.quadraticCurveTo(-r*.5,-h*.5,-r*.6,-h);c.quadraticCurveTo(r*.7,-h*.9,r*.6,-r*.3);c.fill()}
  if(active){const glow=c.createRadialGradient(0,-r*.35,0,0,-r*.35,r*.8);glow.addColorStop(0,'#ffe0a267');glow.addColorStop(1,'#ffbc6900');c.fillStyle=glow;c.fillRect(-r,-r*1.2,r*2,r*1.7)}
 }
 if(type==='gate'){
  rendered=true;for(const side of [-1,1])rendered=drawAsset(c,'rune-stone',0,side*100,{width:r*2.2,height:30,stretch:true})&&rendered;
  c.strokeStyle=active?'#a9fff0dd':'#8fc7c130';c.lineWidth=active?10:2;c.setLineDash(active?[]:[6,10]);c.beginPath();c.moveTo(0,-85);c.lineTo(0,85);c.stroke();c.setLineDash([]);
 }
 c.restore();return rendered;
}
