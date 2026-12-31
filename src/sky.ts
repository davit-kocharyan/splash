import {variation} from './terrain';
/** Keep the moon's size and altitude stable as the swimming camera moves. */
export function moonPose(w:number,h:number,surface:number,scale:number,seed:number){
 const radius=Math.min(26,w*.045,h*.065),baseline=Math.max(72,h*.48-100*scale),pan=(surface-baseline)*.12;
 return{radius,x:w*(.64+variation(1,seed,311)*.12),y:baseline*.35+pan};
}
/** Cheap, stable celestial details; no image or blur filters are required. */
export function nightSky(c:CanvasRenderingContext2D,w:number,h:number,surface:number,t:number,scroll:number,seed:number,night:number,scale=1){
 if(night<.005||surface<15)return;c.save();c.beginPath();c.rect(0,0,w,Math.min(h,surface));c.clip();
 const baseline=Math.max(72,h*.48-100*scale),pan=(surface-baseline)*.12,moon=moonPose(w,h,surface,scale,seed),{radius,x:mx,y:my}=moon;
 for(let i=0;i<42;i++){
  const x=((variation(i,seed,301)*w-scroll*.004)%(w+8)+w+8)%(w+8)-4,y=12+variation(i,seed,302)*(h*.56+70)+pan,r=.65+variation(i,seed,303)*1.05;
  // The moon occludes distant stars, including during day/night crossfades.
  if(Math.hypot(x-mx,y-my)<radius+r+2)continue;
  c.globalAlpha=night*(.38+variation(i,seed,304)*.45)*(.88+Math.sin(t*(.35+variation(i,seed,305)*.4)+i)*.12);c.fillStyle='#e1eee1';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(i%11===0){c.strokeStyle='#dce8e3';c.lineWidth=.7;c.beginPath();c.moveTo(x-r*2,y);c.lineTo(x+r*2,y);c.moveTo(x,y-r*2);c.lineTo(x,y+r*2);c.stroke()}
 }
 if(my+radius>=0&&my-radius<=h){
  c.globalAlpha=Math.min(1,night/.65);const disk=c.createLinearGradient(mx-radius,my-radius,mx+radius,my+radius);disk.addColorStop(0,'#f0ecd5');disk.addColorStop(1,'#cbd7d0');c.fillStyle=disk;c.beginPath();c.arc(mx,my,radius,0,Math.PI*2);c.fill();c.strokeStyle='#9eafb5';c.lineWidth=.8;c.stroke();c.save();c.clip();
  c.globalAlpha=Math.min(1,night/.65)*.18;c.fillStyle='#718a96';c.beginPath();c.ellipse(mx+radius*.7,my,radius*.65,radius*1.1,0,0,Math.PI*2);c.fill();
  for(let i=0;i<5;i++){c.globalAlpha=Math.min(1,night/.65)*.12;c.beginPath();c.ellipse(mx+(variation(i,seed,312)-.5)*radius*1.25,my+(variation(i,seed,313)-.5)*radius*1.3,radius*(.09+variation(i,seed,314)*.1),radius*.1,.2,0,Math.PI*2);c.fill()}c.restore();
 }
 c.restore();
}
/** Snow stays in the sky and fades with the Frozen Ocean's world blend. */
export function fallingSnow(c:CanvasRenderingContext2D,w:number,h:number,surface:number,t:number,seed:number,strength:number){
 if(strength<.005||surface<5)return;const height=Math.min(h,surface);c.save();c.beginPath();c.rect(0,0,w,height);c.clip();
 for(let i=0;i<46;i++){
  const layer=i%3,fall=9+layer*7+variation(i,seed,322)*8,span=h+50;
  const x=((variation(i,seed,321)*w+t*(2+layer*1.4)+Math.sin(t*.4+i)*9)%(w+20)+w+20)%(w+20)-10,y=((variation(i,seed,323)*span+t*fall)%span)-18,r=.8+layer*.55;
  c.globalAlpha=strength*(.3+layer*.15);c.fillStyle='#eef4f0';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }c.restore();
}
