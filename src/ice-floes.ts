/** Low floating blocks complement the deeper icebergs, with a clear snow-covered top. */
export function drawIceFloe(c:CanvasRenderingContext2D,r:number){
 c.save();c.fillStyle='#174f702e';c.beginPath();c.ellipse(0,r*.65,r*1.5,r*.13,0,0,Math.PI*2);c.fill();
 const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#dceee9');g.addColorStop(.45,'#a5d6dc');g.addColorStop(1,'#5598b7');c.fillStyle=g;c.strokeStyle='#699eb5';c.lineWidth=1.3;
 c.beginPath();c.moveTo(-r*1.5,-r*.25);c.lineTo(-r*1.18,-r*.65);c.lineTo(-r*.3,-r*.85);c.lineTo(r*.35,-r*.65);c.lineTo(r*1.2,-r*.7);c.lineTo(r*1.5,-r*.22);c.lineTo(r*1.22,r*.62);c.lineTo(-r*1.2,r*.52);c.closePath();c.fill();c.stroke();
 c.fillStyle='#edf4eb';c.beginPath();c.moveTo(-r*1.48,-r*.27);c.lineTo(-r*1.18,-r*.65);c.lineTo(-r*.3,-r*.85);c.lineTo(r*.35,-r*.65);c.lineTo(r*1.2,-r*.7);c.lineTo(r*1.45,-r*.25);c.lineTo(r*.65,-r*.15);c.lineTo(0,-r*.32);c.lineTo(-r*.55,-r*.17);c.closePath();c.fill();
 c.strokeStyle='#e3f2e9a6';c.lineWidth=1.2;c.beginPath();c.moveTo(-r*.45,-r*.2);c.lineTo(-r*.3,r*.15);c.lineTo(-r*.55,r*.35);c.moveTo(r*.5,-r*.15);c.lineTo(r*.65,r*.3);c.stroke();c.restore();return true;
}
