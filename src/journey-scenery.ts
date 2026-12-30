import {drawAsset} from './assets';
import {variation} from './terrain';
import {drawReefLandmark} from './scenery';
function paint(canvas:HTMLCanvasElement,world:number,width:number,height:number){
 const w=Math.min(960,width),h=height;canvas.width=w;canvas.height=h;const c=canvas.getContext('2d')!,rand=(i:number)=>variation(i,world*471+59,4),size=Math.min(170,w*.25);
 const glow=(x:number,y:number,r:number,color:string)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const prop=(name:string,x:number,y:number,s:number,alpha=.75,rotation=0)=>drawAsset(c,name,x,y,{width:s,height:s*1.6,alpha,rotation,anchorY:1});
 glow(w*.35,h*.45,w*.7,world===4?'#e7996c15':'#a7ffeb12');
 const count=Math.max(2,Math.floor((h-220)/245));
 for(let i=0;i<count;i++){
  const left=i%2===0,s=size*(.82+rand(i+2)*.18),x=left?s*.7+8:w-s*.7-8,y=Math.min(h-120,260+i*245+rand(i)*40);
  if(world===0){prop(i%3===0?'pink-coral':i%3===1?'kelp':'reef-rocks',x,y,s,.73);prop('grass',x+(left?12:-12),y+10,s*.48,.65)}
  if(world===1){if(i%2===0)drawReefLandmark(c,0,x,y,s*1.25,.8);else{prop('anchor',x,y,s*.62,.77,-.1);prop('reef-rocks',x,y+25,s*.9,.72)}prop('grass',x,y+35,s*.5,.5)}
  if(world===2){prop('kelp',x,y,s*.95,.8,left?.05:-.05);prop('grass',x+(left?12:-12),y+24,s*.7,.7);if(i%3===0)prop('reef-rocks',x,y+40,s*.85,.68)}
  if(world===3){c.save();c.filter='saturate(.2) brightness(1.4)';prop('reef-rocks',x,y,s,.82);if(i%2===0)drawReefLandmark(c,1,x,Math.min(h-160,y+110),s*1.03,.65);c.restore();glow(x,y-35,s*.7,'#b2eaff16')}
  if(world===4){c.save();c.filter='saturate(.45) brightness(.72)';prop('danger-rock',x,y,s,.88);c.restore();glow(x,y-8,s*.65,'#ff98632b');prop('pink-coral',x+(left?9:-9),y+25,s*.48,.42)}
  if(world===5){if(i%2===0)drawReefLandmark(c,1,x,y,s*1.08,.84);else drawReefLandmark(c,3,x,y,s*1.05,.8);prop('grass',x,y+15,s*.5,.65);glow(x,y-35,s*.7,'#8ce9d51c')}
 }
 for(let i=0;i<18;i++){const x=rand(i+120)*w,y=rand(i+220)*h,r=1.5+rand(i+320)*3;c.strokeStyle=world===4?'#ffcc9b32':'#c6fff231';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
 // Feather every canvas into the continuous water, including decorations and light.
 c.globalCompositeOperation='destination-in';const mask=c.createLinearGradient(0,0,0,h);mask.addColorStop(0,'#0000');mask.addColorStop(Math.min(.25,150/h),'#000');mask.addColorStop(Math.max(.75,1-150/h),'#000');mask.addColorStop(1,'#0000');c.fillStyle=mask;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
}
/** Only nearby chapter art is painted. Scrolling does not run another animation loop. */
export function paintJourneyScenery(panel:HTMLElement){
 const canvases=Array.from(panel.querySelectorAll<HTMLCanvasElement>('.journey-scenery')),painted=new WeakSet<HTMLCanvasElement>();let observer:IntersectionObserver|undefined;
 const draw=(canvas:HTMLCanvasElement)=>{if(painted.has(canvas))return;paint(canvas,Number(canvas.dataset.sceneryWorld),panel.clientWidth,Number(canvas.dataset.height));painted.add(canvas)};
 if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){draw(entry.target as HTMLCanvasElement);observer!.unobserve(entry.target)}},{root:panel,rootMargin:'450px'});for(const canvas of canvases)observer.observe(canvas)}else canvases.forEach(draw);
 let previousWidth=panel.clientWidth;const resize=new ResizeObserver(()=>{if(Math.abs(panel.clientWidth-previousWidth)<1)return;previousWidth=panel.clientWidth;for(const canvas of canvases)if(painted.has(canvas))paint(canvas,Number(canvas.dataset.sceneryWorld),panel.clientWidth,Number(canvas.dataset.height))});resize.observe(panel);
 return()=>{observer?.disconnect();resize.disconnect()};
}
