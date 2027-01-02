import {drawAsset} from './assets';
import {variation} from './terrain';
import {drawJourneyArtwork,loadJourneyArtwork,type JourneySheet} from './journey-art';
import {journeyDecorations} from './journey-decor';
import type {JourneyLayout,JourneySection} from './journey-layout';
const flora=[['sea-fan','anemone','tube-sponge','grass','pink-coral','eelgrass'],['grass','tube-sponge','anemone','sea-fan','eelgrass','pink-coral'],['eelgrass','grass','anemone','kelp','sea-fan','tube-sponge'],['anemone','sea-fan','tube-sponge','grass','pink-coral','eelgrass'],['pink-coral','tube-sponge','anemone','sea-fan','grass','eelgrass'],['sea-fan','grass','pink-coral','anemone','tube-sponge','eelgrass']];
const lightColors=['#9cf6d51b','#75cbe61a','#a5f6ad19','#c5f4ff24','#ffac6b22','#a6e9ec22'];
function paint(canvas:HTMLCanvasElement,section:JourneySection,width:number,sheet:JourneySheet){
 const {world,height}=section;
 // Keep the art lane centered, but allow its lighting to fade across the full viewport.
 const w=Math.min(1080,width),h=height,offset=(width-w)/2,density=Math.min(1,Math.sqrt(1500000/(width*h)));canvas.width=Math.ceil(width*density);canvas.height=Math.ceil(h*density);
 const c=canvas.getContext('2d')!;c.scale(density,density);c.translate(offset,0);const rand=(i:number)=>variation(i,world*471+59,4);
 const glow=(x:number,y:number,r:number,color:string)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 glow(w*(.25+rand(0)*.5),h*.48,w*.65,lightColors[world]);
 for(const p of journeyDecorations(section,w)){
  glow(p.x-p.width*.15,p.y-p.height*.5,p.width*.8,lightColors[world]);
  // Every landmark has its own complete painted seabed base.
  drawJourneyArtwork(c,sheet,p.art,p.x,p.y,p.width,p.height,p.flip,.82);
  const accent=flora[world][p.accent],x=p.x+(p.flip?-1:1)*p.width*.26;
  if(p.accent%2===0)drawAsset(c,accent,x,p.y-2,{width:p.width*.26,height:Math.min(49,p.height*.45),anchorY:1,flipX:!p.flip,alpha:world===3?.48:.64});
 }
 // Uneven small bubble groups are atmospheric, never substitutes for landmarks.
 for(let i=0;i<10;i++){const x=rand(i+120)*w,y=220+rand(i+220)*(h-330),r=1.2+rand(i+320)*3.1;c.strokeStyle=world===4?'#ffcc9b32':'#c6fff231';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
 // Crossfade all illustrated edges into the continuous world-to-world water.
 c.globalCompositeOperation='destination-in';const mask=c.createLinearGradient(0,0,0,h);mask.addColorStop(0,'#0000');mask.addColorStop(Math.min(.25,(world===0?20:150)/h),'#000');mask.addColorStop(Math.max(.75,1-150/h),'#000');mask.addColorStop(1,'#0000');c.fillStyle=mask;c.fillRect(-offset,0,width,h);c.globalCompositeOperation='source-over';
 canvas.dataset.artwork='ready';
}
/** Small, complete landmarks bridge adjacent worlds without covering the route. */
function paintTransition(canvas:HTMLCanvasElement,world:number,width:number,sheet:JourneySheet,layout:JourneyLayout){
 const w=Math.min(1080,width),h=220;canvas.width=Math.ceil(width);canvas.height=h;const c=canvas.getContext('2d')!;c.translate((width-w)/2,0);
 const section=layout.worlds[world],previous=layout.worlds[world-1].nodes.at(-1)!,next=section.nodes[0];
 const routeWidth=Math.min(720,w),offset=(w-routeWidth)/2,pathX=offset+(previous.x*.75+next.x*.25)/100*routeWidth;
 const used=new Set(journeyDecorations(section,w).map(p=>p.art)),art=[0,1,2,3,4,5].find(i=>!used.has(i))??5;
 const frame=sheet.frames[art],size=Math.min(108,w*(world%2===0?.22:.27)),height=Math.min(108,size*frame.h/frame.w),x=pathX>w/2?20+size/2:w-20-size/2;
 drawJourneyArtwork(c,sheet,art,x,148,size,height,world%2===0,.84);canvas.dataset.artwork='ready';
}
/** Nearby worlds load on demand; leaving a world releases its canvas pixels. */
export function paintJourneyScenery(panel:HTMLElement,layout:JourneyLayout){
 const canvases=Array.from(panel.querySelectorAll<HTMLCanvasElement>('.journey-scenery')),painted=new WeakSet<HTMLCanvasElement>(),near=new Set<HTMLCanvasElement>(),pending=new WeakSet<HTMLCanvasElement>();let observer:IntersectionObserver|undefined,disposed=false;
 const draw=(canvas:HTMLCanvasElement)=>{if(disposed||painted.has(canvas)||pending.has(canvas))return;pending.add(canvas);
  void loadJourneyArtwork(Number(canvas.dataset.sceneryWorld)).then(sheet=>{if(disposed||!near.has(canvas)||!canvas.isConnected)return;if(canvas.dataset.transition)paintTransition(canvas,Number(canvas.dataset.sceneryWorld),panel.clientWidth,sheet,layout);else paint(canvas,layout.worlds[Number(canvas.dataset.sceneryWorld)],panel.clientWidth,sheet);painted.add(canvas)}).catch(()=>{canvas.dataset.artwork='unavailable'}).finally(()=>pending.delete(canvas));
 };
 if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{for(const entry of entries){const canvas=entry.target as HTMLCanvasElement;if(entry.isIntersecting){near.add(canvas);draw(canvas)}else{near.delete(canvas);painted.delete(canvas);canvas.width=canvas.height=1}}},{root:panel,rootMargin:'450px'});for(const canvas of canvases)observer.observe(canvas)}else for(const canvas of canvases){near.add(canvas);draw(canvas)}
 let previousWidth=panel.clientWidth;const resize=new ResizeObserver(()=>{if(Math.abs(panel.clientWidth-previousWidth)<1)return;previousWidth=panel.clientWidth;for(const canvas of near){painted.delete(canvas);draw(canvas)}});resize.observe(panel);
 return()=>{disposed=true;observer?.disconnect();resize.disconnect();for(const canvas of canvases)canvas.width=canvas.height=1;near.clear()};
}
