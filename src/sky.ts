import {surfaceWaveLimit} from './surface-waves';
import {variation} from './terrain';
type HudBounds={left:number;bottom:number};
let comboBounds:HudBounds|undefined;
export function measureMoonHud(){
 const box=document.querySelector('.hud .combo')?.getBoundingClientRect();
 comboBounds=box?{left:box.left,bottom:box.bottom}:undefined;
}
/** Celestial altitude is screen anchored; only distant horizontal parallax follows travel. */
export function moonPose(w:number,h:number,_surface:number,_scale:number,seed:number,scroll=0,hud=comboBounds){
 const radius=Math.min(38,w*.065,h*.075);
 // Keep the whole disc in the open sky between the score and the combo HUD,
 // even after a long Endless run. Only horizontal travel affects its drift.
 const drift=Math.max(1,w*.025);
 const preferred=w*(.585+variation(1,seed,311)*.025);
 const limit=(hud?.left??w-Math.max(20,w*.04)-116)-radius-drift-6;
 const useLowerSky=limit<w*.55;
 const base=useLowerSky?preferred:Math.min(preferred,limit);
 const altitude=Math.max(radius+24,Math.min(h*.15,100));
 const y=useLowerSky?Math.max(altitude,(hud?.bottom??76)+radius+8):altitude;
 return{radius,x:base-drift*Math.sin(scroll*.006/drift),y};
}
const moonCache=new Map<string,HTMLCanvasElement>();
let moonCutout:HTMLCanvasElement|undefined;
/** Paint soft maria, crater rims and a shaded solid sphere once, rather than per frame. */
function moonArtwork(radius:number,seed:number){
 const key=radius.toFixed(2)+':'+seed,old=moonCache.get(key);if(old)return old;
 const extent=radius*1.7,canvas=document.createElement('canvas');canvas.width=canvas.height=Math.ceil(extent*4);
 const c=canvas.getContext('2d')!;c.scale(2,2);c.translate(extent,extent);
 const halo=c.createRadialGradient(0,0,radius*.8,0,0,extent);halo.addColorStop(0,'#d7e9d928');halo.addColorStop(.65,'#d7e9d90c');halo.addColorStop(1,'#d7e9d900');c.fillStyle=halo;c.fillRect(-extent,-extent,extent*2,extent*2);
 const disk=c.createRadialGradient(-radius*.35,-radius*.4,radius*.12,0,0,radius*1.06);disk.addColorStop(0,'#f5f0dc');disk.addColorStop(.65,'#d9ded6');disk.addColorStop(1,'#94a5ae');c.fillStyle=disk;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();c.save();c.clip();
 for(let i=0;i<5;i++){
  const x=(variation(i,seed,331)-.5)*radius*1.15,y=(variation(i,seed,332)-.5)*radius*1.3,r=radius*(.18+variation(i,seed,333)*.15);c.beginPath();
  for(let j=0;j<14;j++){const a=j/14*Math.PI*2,rr=r*(.75+variation(j+i*17,seed,334)*.4),xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.8;j?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath();c.fillStyle='#677f8d26';c.fill();
 }
 for(let i=0;i<19;i++){
  const a=variation(i,seed,341)*Math.PI*2,d=Math.sqrt(variation(i,seed,342))*radius*.91,x=Math.cos(a)*d,y=Math.sin(a)*d,r=radius*(.025+variation(i,seed,343)*.09);
  const crater=c.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);crater.addColorStop(0,'#627a8970');crater.addColorStop(.7,'#80939d30');crater.addColorStop(1,'#e6e9de45');c.fillStyle=crater;c.beginPath();c.ellipse(x,y,r,r*.8,.2,0,Math.PI*2);c.fill();c.strokeStyle='#f9f3df60';c.lineWidth=radius*.018;c.beginPath();c.ellipse(x,y+r*.04,r*.82,r*.65,.2,.1,2.8);c.stroke();
 }
 for(let i=0;i<90;i++){const a=variation(i,seed,351)*Math.PI*2,d=Math.sqrt(variation(i,seed,352))*radius;c.fillStyle=i%2?'#ffffff0c':'#4b68780c';c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,radius*.025,0,Math.PI*2);c.fill()}
 const limb=c.createLinearGradient(-radius,0,radius,0);limb.addColorStop(0,'#152f4500');limb.addColorStop(.65,'#152f4500');limb.addColorStop(1,'#152f454a');c.fillStyle=limb;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();
 c.strokeStyle='#edf0df75';c.lineWidth=.65;c.beginPath();c.arc(0,0,radius-.3,0,Math.PI*2);c.stroke();moonCache.set(key,canvas);while(moonCache.size>6)moonCache.delete(moonCache.keys().next().value!);return canvas;
}
export function prepareMoon(width:number,height:number,seed:number){
 const {radius}=moonPose(width,height,0,1,seed);
 moonArtwork(radius,seed);
}
let starSeed=NaN;
let stars:{x:number;y:number;r:number;alpha:number;rate:number}[]=[];
function starsFor(seed:number){
 if(starSeed!==seed){
  stars=Array.from({length:42},(_,i)=>({
   x:variation(i,seed,301),y:variation(i,seed,302),r:.65+variation(i,seed,303)*1.05,
   alpha:.38+variation(i,seed,304)*.45,rate:.35+variation(i,seed,305)*.4
  }));
  starSeed=seed;
 }
 return stars;
}
/** Cheap, stable celestial details; no image or blur filters are required. */
export function nightSky(c:CanvasRenderingContext2D,w:number,h:number,surface:number,t:number,scroll:number,seed:number,night:number,scale=1,occludeMoon?:(target:CanvasRenderingContext2D,left:number,top:number,size:number)=>void){
 if(night<.005)return;
 // The opaque ocean pass clips the moon and stars to the actual wave contour.
 c.save();
 const moon=moonPose(w,h,surface,scale,seed,scroll),{radius,x:mx,y:my}=moon;
 const field=starsFor(seed);
 for(let i=0;i<field.length;i++){
  const star=field[i],x=((star.x*w-scroll*.004)%(w+8)+w+8)%(w+8)-4,y=12+star.y*(h*.56+70),r=star.r;
  // The moon occludes distant stars, including during day/night crossfades.
  if(y-r*2>surface+surfaceWaveLimit*scale||Math.hypot(x-mx,y-my)<radius+r+2)continue;
  c.globalAlpha=night*star.alpha*(.88+Math.sin(t*star.rate+i)*.12);c.fillStyle='#e1eee1';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(i%11===0){c.strokeStyle='#dce8e3';c.lineWidth=.7;c.beginPath();c.moveTo(x-r*2,y);c.lineTo(x+r*2,y);c.moveTo(x,y-r*2);c.lineTo(x,y+r*2);c.stroke()}
 }
 if(my-radius*1.7<=Math.min(h,surface+surfaceWaveLimit*scale)){
  c.globalAlpha=Math.min(1,night/.65);const extent=radius*1.7,art=moonArtwork(radius,seed);let image=art;
  if(occludeMoon){
   moonCutout??=document.createElement('canvas');if(moonCutout.width!==art.width||moonCutout.height!==art.height){moonCutout.width=art.width;moonCutout.height=art.height}
   const mask=moonCutout.getContext('2d')!;mask.setTransform(1,0,0,1,0,0);mask.globalCompositeOperation='source-over';mask.clearRect(0,0,art.width,art.height);mask.drawImage(art,0,0);
   // Mask the moon itself, so translucent night clouds still pass in front of it.
   mask.setTransform(2,0,0,2,0,0);mask.globalCompositeOperation='destination-out';occludeMoon(mask,mx-extent,my-extent,extent*2);mask.globalCompositeOperation='source-over';image=moonCutout;
  }
  c.drawImage(image,mx-extent,my-extent,extent*2,extent*2);
 }
 c.restore();
}
/** Snow stays in the sky and fades with the Frozen Ocean's world blend. */
export function fallingSnow(c:CanvasRenderingContext2D,w:number,h:number,surface:number,t:number,seed:number,strength:number){
 if(strength<.005||surface<5)return;const height=Math.min(h,surface);c.save();
 for(let i=0;i<46;i++){
  const layer=i%3,fall=9+layer*7+variation(i,seed,322)*8,span=h+50;
  const x=((variation(i,seed,321)*w+t*(2+layer*1.4)+Math.sin(t*.4+i)*9)%(w+20)+w+20)%(w+20)-10,y=((variation(i,seed,323)*span+t*fall)%span)-18,r=.8+layer*.55;
  if(y+r>height||y+r<0)continue;
  c.globalAlpha=strength*(.3+layer*.15);c.fillStyle='#eef4f0';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }c.restore();
}
