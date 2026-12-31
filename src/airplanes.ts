import {drawAsset} from './assets';
/** Original painted seaplanes, with an independently animated nose propeller. */
export function drawAirplane(c:CanvasRenderingContext2D,x:number,y:number,r:number,t:number,variant=0,right=false,alpha=1){
 const unit=r/25;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(Math.sin(t*.65+variant)*.014);c.scale(right?unit:-unit,unit);
 const painted=drawAsset(c,variant%2?'plane-teal':'plane-coral',0,0,{width:95,height:60});
 c.fillStyle='#b6d8d92b';c.beginPath();c.ellipse(45,-1,2.5,23,0,0,Math.PI*2);c.fill();
 const tip=Math.sin(t*27+variant)*22;c.strokeStyle='#526b73';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(45,-1-tip);c.lineTo(45,-1+tip);c.stroke();c.strokeStyle='#d8d7bc';c.lineWidth=1.1;c.stroke();c.fillStyle='#879fa6';c.beginPath();c.ellipse(45,-1,3.4,3.4,0,0,Math.PI*2);c.fill();c.restore();return painted;
}
