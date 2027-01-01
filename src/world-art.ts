import {drawAsset} from './assets';
/** Painted shells share the existing collision origins; only their moving accents are procedural. */
export function drawBiomeHazard(c:CanvasRenderingContext2D,type:string,x:number,y:number,r:number,t:number,phase:number,active:boolean,pulse:number,groundAngle=0){
 if(!['ice','vent','kelp','gate'].includes(type))return false;c.save();c.translate(x,y);let rendered=false;
 if(type==='ice')rendered=drawAsset(c,'iceberg',0,r*.7,{width:r*2,height:r*3.4,stretch:true});
 if(type==='kelp'){
  const swing=Math.sin(t*.9+phase)*r*1.27;
  // Counter the moving tip so the holdfast remains planted at its original seabed point.
  c.save();c.translate(-swing,r*7);c.transform(1,Math.tan(groundAngle),0,1,0,0);
  rendered=drawAsset(c,'thorn-kelp',0,0,{width:r*3,height:r*7.8,anchorY:1,stretch:true,shear:-swing/(r*7)});c.restore();
 }
 if(type==='vent'){
  rendered=drawAsset(c,'basalt-vent',0,r*.8,{width:r*3,height:r*1.5,anchorY:1,stretch:true,rotation:groundAngle});
  const h=190*pulse;if(active){const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,'#ffc09500');g.addColorStop(.4,'#ffbd7468');g.addColorStop(1,'#ffdd99c0');c.fillStyle=g;c.beginPath();c.moveTo(-r*.6,-r*.3);c.quadraticCurveTo(-r*.5,-h*.5,-r*.6,-h);c.quadraticCurveTo(r*.7,-h*.9,r*.6,-r*.3);c.fill()}
  if(active){const glow=c.createRadialGradient(0,-r*.35,0,0,-r*.35,r*.8);glow.addColorStop(0,'#ffe0a267');glow.addColorStop(1,'#ffbc6900');c.fillStyle=glow;c.fillRect(-r,-r*1.2,r*2,r*1.7)}
 }
 if(type==='gate'){
  rendered=true;for(const side of [-1,1])rendered=drawAsset(c,'rune-stone',0,side*100,{width:r*2.2,height:30,stretch:true})&&rendered;
  c.strokeStyle=active?'#a9fff0dd':'#8fc7c130';c.lineWidth=active?10:2;c.setLineDash(active?[]:[6,10]);c.beginPath();c.moveTo(0,-85);c.lineTo(0,85);c.stroke();c.setLineDash([]);
 }
 c.restore();return rendered;
}
