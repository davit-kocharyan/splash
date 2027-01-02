import {trackImage} from './loading';
import {journeyArtDefinitions} from './journey-art-data';
import {drawAsset} from './assets';
import {variation} from './terrain';
import {drawJourneyArtwork,type JourneySheet} from './journey-art';
import {journeyDecorations,type JourneyDecoration} from './journey-decor';
import type {JourneyLayout,JourneySection} from './journey-layout';
const flora=[['sea-fan','anemone','tube-sponge','grass','pink-coral','eelgrass'],['grass','tube-sponge','anemone','sea-fan','eelgrass','pink-coral'],['eelgrass','grass','anemone','kelp','sea-fan','tube-sponge'],['anemone','sea-fan','tube-sponge','grass','pink-coral','eelgrass'],['pink-coral','tube-sponge','anemone','sea-fan','grass','eelgrass'],['sea-fan','grass','pink-coral','anemone','tube-sponge','eelgrass']];
const lightColors=['#9cf6d51b','#75cbe61a','#a5f6ad19','#c5f4ff24','#ffac6b22','#a6e9ec22'];
// The map uses small illustrations throughout. Its one shared sheet is decoded
// during loading, independently of the larger atlases used during a dive.
const mapImage=new Image();
trackImage(mapImage,'Adventure map',()=>mapImage.naturalWidth===1280&&mapImage.naturalHeight===1281);
mapImage.src='/journey-map-v1.webp';
const sheets:JourneySheet[]=journeyArtDefinitions.map((definition,world)=>({
 image:mapImage,frames:definition.frames.map(([x,y,w,h])=>({
  x:(world%2+x)*640,y:(Math.floor(world/2)+y)*427,w:w*640,h:h*427
 }))
}));

function placeLandmark(layer:DocumentFragment|HTMLElement,sheet:JourneySheet,art:number,x:number,y:number,width:number,height:number,flip:boolean,alpha:number){
 const canvas=document.createElement('canvas');
 // Only allocate the painted bounds, not a transparent viewport-wide chapter.
 canvas.width=Math.ceil(width)+2;canvas.height=Math.ceil(height)+2;
 canvas.style.left=(x-canvas.width/2)+'px';canvas.style.top=(y-canvas.height+1)+'px';
 const c=canvas.getContext('2d')!;
 drawJourneyArtwork(c,sheet,art,canvas.width/2,canvas.height-1,width,height,flip,alpha);
 layer.append(canvas);
 return c;
}

function paintWorld(layer:HTMLElement,section:JourneySection,width:number,props:JourneyDecoration[]){
 const {world,height}=section,w=Math.min(1080,width),offset=(width-w)/2;
 const fragment=document.createDocumentFragment(),atmosphere=document.createElement('canvas');
 // Soft lighting and distant bubbles use a small backing store.
 atmosphere.width=Math.ceil(Math.min(400,width*.4));atmosphere.height=Math.ceil(height*.35);
 atmosphere.style.width='100%';atmosphere.style.height='100%';
 const c=atmosphere.getContext('2d')!;
 c.scale(atmosphere.width/width,atmosphere.height/height);c.translate(offset,0);
 const random=(i:number)=>variation(i,world*471+59,4);
 const glow=(x:number,y:number,r:number)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,lightColors[world]);g.addColorStop(1,lightColors[world].slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 };
 glow(w*(.25+random(0)*.5),height*.48,w*.65);
 fragment.append(atmosphere);
 for(const p of props){
  glow(p.x-p.width*.15,p.y-p.height*.5,p.width*.8);
  const ctx=placeLandmark(fragment,sheets[world],p.art,p.x+offset,p.y,p.width,p.height,p.flip,.82);
  if(p.accent%2===0){
   const x=ctx.canvas.width/2+(p.flip?-1:1)*p.width*.26;
   drawAsset(ctx,flora[world][p.accent],x,ctx.canvas.height-3,{width:p.width*.26,height:Math.min(49,p.height*.45),anchorY:1,flipX:!p.flip,alpha:world===3?.48:.64});
  }
 }
 for(let i=0;i<10;i++){
  const x=random(i+120)*w,y=220+random(i+220)*(height-330),r=1.2+random(i+320)*3.1;
  c.strokeStyle=world===4?'#ffcc9b32':'#c6fff231';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
 }
 c.globalCompositeOperation='destination-in';const mask=c.createLinearGradient(0,0,0,height);
 mask.addColorStop(0,'transparent');mask.addColorStop((world===0?20:150)/height,'#000');mask.addColorStop(1-150/height,'#000');mask.addColorStop(1,'transparent');
 c.fillStyle=mask;c.fillRect(-offset,0,width,height);
 layer.replaceChildren(fragment);
}

function paintTransition(layer:HTMLElement,world:number,width:number,layout:JourneyLayout,props:JourneyDecoration[]){
 const w=Math.min(1080,width),previous=layout.worlds[world-1].nodes.at(-1)!,next=layout.worlds[world].nodes[0];
 const routeWidth=Math.min(720,w),pathX=(w-routeWidth)/2+(previous.x*.75+next.x*.25)/100*routeWidth;
 const used=new Set(props.map(p=>p.art)),art=[0,1,2,3,4,5].find(i=>!used.has(i))??5;
 const frame=sheets[world].frames[art],size=Math.min(108,w*(world%2===0?.22:.27)),height=Math.min(108,size*frame.h/frame.w);
 const x=pathX>w/2?20+size/2:w-20-size/2;
 layer.replaceChildren();placeLandmark(layer,sheets[world],art,(width-w)/2+x,148,size,height,world%2===0,.84);
}

// Keep only the painted canvases, detached from the old map and its event handlers.
const parked=new Map<string,{geometry:string;art:DocumentFragment}>();
function slot(layer:HTMLElement){return layer.dataset.sceneryWorld+(layer.dataset.transition?'-transition':'')}
export function parkJourneyScenery(root:HTMLElement){
 for(const layer of Array.from(root.querySelectorAll<HTMLElement>('.journey-scenery[data-geometry]'))){
  const art=document.createDocumentFragment();
  art.append(...Array.from(layer.children));
  parked.set(slot(layer),{geometry:layer.dataset.geometry!,art});
 }
}

/** All six worlds are present at the first paint and stay mounted while scrolling. */
export function paintJourneyScenery(panel:HTMLElement,layout:JourneyLayout){
 const layers=Array.from(panel.querySelectorAll<HTMLElement>('.journey-scenery'));
 let previousWidth=0;
 const paint=()=>{
  const width=panel.clientWidth;if(!width||width===previousWidth)return;
  previousWidth=width;
  const placements=new Map<number,JourneyDecoration[]>();
  for(const layer of layers){
   const world=Number(layer.dataset.sceneryWorld),section=layout.worlds[world];
   const geometry=[width,section.height,section.inviteY].join(':');
   const id=slot(layer),old=parked.get(id);
   parked.delete(id);
   if(old?.geometry===geometry){
    layer.replaceChildren(old.art);
   }else{
    let props=placements.get(world);
    if(!props){props=journeyDecorations(section,Math.min(1080,width));placements.set(world,props)}
    if(layer.dataset.transition)paintTransition(layer,world,width,layout,props);
    else paintWorld(layer,section,width,props);
   }
   layer.dataset.geometry=geometry;
  }
 };
 paint();
 const observer=new ResizeObserver(paint);observer.observe(panel);
 return ()=>observer.disconnect();
}
