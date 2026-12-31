/** Small painted propeller craft; the propeller is drawn separately every frame. */
export function drawAirplane(c:CanvasRenderingContext2D,x:number,y:number,r:number,t:number,variant=0,right=false,alpha=1){
 const unit=r/25,body=variant%2?'#3d929d':'#c96b49',light=variant%2?'#8dc9c4':'#edaa70',dark=variant%2?'#235d74':'#854b3a';
 c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(Math.sin(t*.7+variant)*.018);c.scale(right?unit:-unit,unit);
 c.lineJoin='round';c.lineCap='round';
 // Tail, lower wing and supporting struts sit behind the hull.
 c.fillStyle=dark;c.strokeStyle='#294b58';c.lineWidth=1.4;c.beginPath();c.moveTo(-37,-1);c.quadraticCurveTo(-42,-28,-30,-23);c.lineTo(-18,-3);c.closePath();c.fill();c.stroke();
 c.fillStyle=light;c.beginPath();c.ellipse(-32,4,16,4,-.08,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle=body;c.beginPath();c.ellipse(-2,13,30,5,.05,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#526b6c';c.lineWidth=2;c.beginPath();c.moveTo(-16,-14);c.lineTo(-12,12);c.moveTo(12,-13);c.lineTo(16,12);c.stroke();
 const hull=c.createLinearGradient(0,-10,0,13);hull.addColorStop(0,light);hull.addColorStop(.5,body);hull.addColorStop(1,dark);
 c.fillStyle=hull;c.strokeStyle='#284c5c';c.lineWidth=1.5;c.beginPath();c.moveTo(-42,2);c.quadraticCurveTo(-17,-9,16,-8);c.quadraticCurveTo(33,-9,37,1);c.quadraticCurveTo(37,12,17,12);c.quadraticCurveTo(-13,10,-42,2);c.closePath();c.fill();c.stroke();
 // Cockpit glass, cream stripe, upper wing and landing floats.
 c.fillStyle='#1b455d';c.beginPath();c.ellipse(9,-7,10,6,-.1,Math.PI,Math.PI*2);c.fill();c.strokeStyle='#afdfdf';c.lineWidth=1.2;c.stroke();
 c.fillStyle='#f6d8a0';c.beginPath();c.moveTo(-30,2);c.lineTo(27,1);c.lineTo(27,4);c.lineTo(-29,5);c.closePath();c.fill();
 const wing=c.createLinearGradient(0,-22,0,-12);wing.addColorStop(0,light);wing.addColorStop(1,body);c.fillStyle=wing;c.strokeStyle='#294b58';c.lineWidth=1.4;c.beginPath();c.ellipse(-1,-17,32,5,.015,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#45616b';c.lineWidth=2;c.beginPath();c.moveTo(-13,11);c.lineTo(-18,23);c.moveTo(16,11);c.lineTo(20,23);c.stroke();c.fillStyle='#476e7c';c.beginPath();c.roundRect(-25,21,55,6,3);c.fill();
 // A narrow spinning disk and two changing blade lengths read as a real propeller.
 c.fillStyle='#d2e8df40';c.beginPath();c.ellipse(39,0,3,23,0,0,Math.PI*2);c.fill();
 const turn=t*31+variant,tip=Math.sin(turn)*22,width=1.5+Math.abs(Math.cos(turn))*2;c.strokeStyle='#d9ded0';c.lineWidth=width;c.beginPath();c.moveTo(39,-tip);c.lineTo(39,tip);c.stroke();c.fillStyle='#e7bd6e';c.beginPath();c.ellipse(39,0,4,4,0,0,Math.PI*2);c.fill();c.strokeStyle='#775c3e';c.lineWidth=1;c.stroke();c.restore();return true;
}
/** Level flight never tracks the player or dips beneath the surface. */
export function airplaneFlightY(base:number,r:number,time:number,phase:number){return Math.min(-r*1.3-24,base+Math.sin(time*.65+phase)*7)}
