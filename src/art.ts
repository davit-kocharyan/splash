import {isolateClips,limitLayerResolution,spriteLayer} from './sprite-layer';
import {renderDensity,renderDetail} from './render-quality';
import {characters,type Character} from './data';
import {drawBird} from './birds';
import {drawAirplane} from './airplanes';
import {nightSky,fallingSnow,moonPose} from './sky';
import {drawIceFloe} from './ice-floes';
import {drawNet} from './nets';
import {ambientBubbles} from './ambient-bubbles';
import {shoalHeading} from './ambient-swim';
import {overlapsCave} from './scenery-clearance';
import {variation,type OceanView} from './terrain';
import {oceanLighting} from './lighting';
import {surfaceWave,surfaceWaveLimit} from './surface-waves';
import {drawAsset} from './assets';
import {drawWaterGradient} from './water-gradient';
import {skyColors,nightAmount,worldAmount,type ThemeBlend} from './themes';
import {bubble,chain} from './effects';
import {renderFish,type FishMotion} from './sprites';
import {seabed} from './scenery';
export const canvas=document.querySelector<HTMLCanvasElement>('#ocean')!;
const sceneOptions:CanvasRenderingContext2DSettings={alpha:false};
const mainContext=canvas.getContext('2d',{alpha:!isolateClips})!;
export let ctx=mainContext;
export function withSpriteLayer(x:number,y:number,width:number,height:number,draw:()=>void){
 const target=ctx;
 spriteLayer(target,x,y,width,height,c=>{ctx=c;try{draw()}finally{ctx=target}});
}
// Rooted artwork keeps the same buried edge throughout a run. Reuse its
// clipped pixels as the camera moves instead of rewriting the shared sprite buffer.
const seatedArt=new Map<string,HTMLCanvasElement>();
let seatedPixels=0;
export function seatedSprite(key:string|undefined,x:number,y:number,width:number,height:number,pivotY:number,shear:number,stretch:number,draw:()=>void){
 const target=ctx;
 target.save();
 try{
  target.transform(1,0,shear,stretch,-shear*pivotY,(1-stretch)*pivotY);
  if(!key||!isolateClips){withSpriteLayer(x,y,width,height,draw);return}
  const density=DPR,w=Math.ceil(width*density),h=Math.ceil(height*density);
  key+=':'+density+':'+w+':'+h;
  let tile=seatedArt.get(key);
  if(!tile){
   tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const paint=tile.getContext('2d',{willReadFrequently:true})!;
   paint.setTransform(density,0,0,density,-x*density,-y*density);
   ctx=paint;try{draw()}finally{ctx=target}
   seatedArt.set(key,tile);seatedPixels+=w*h;
   while(seatedPixels>2400000&&seatedArt.size>1){
    const oldest=seatedArt.keys().next().value!,old=seatedArt.get(oldest)!;
    seatedPixels-=old.width*old.height;seatedArt.delete(oldest);
   }
  }
  target.drawImage(tile,x,y,w/density,h/density);
 }finally{target.restore()}
}
const sceneryCanvas=document.createElement('canvas'),sceneryContext=sceneryCanvas.getContext('2d',sceneOptions)!;
if(!isolateClips){
 sceneryCanvas.className='ocean-backdrop';
 sceneryCanvas.setAttribute('aria-hidden','true');
 canvas.before(sceneryCanvas);
}
// Keep transparent pixels from the emulator's wave clip off the opaque sky.
function isolationLayer(){
 return isolateClips?document.createElement('canvas').getContext('2d'):null;
}

// Android can present transparent canvases directly. Copying a full actor bitmap
// back into the water canvas every frame forces both surfaces to synchronize.
function overlayCanvas(after:HTMLCanvasElement,kind='ocean-actors'){
 const layer=document.createElement('canvas');layer.className=kind;
 layer.setAttribute('aria-hidden','true');layer.hidden=true;after.after(layer);
 return layer.getContext('2d')!;
}
const waterContext=isolateClips?overlayCanvas(canvas,'ocean-scenery'):null;
const actorContext=waterContext?overlayCanvas(waterContext.canvas):null;
const feedbackContext=actorContext?overlayCanvas(actorContext.canvas):null;
let feedbackPainted=false;
function showLayer(c:CanvasRenderingContext2D){if(c.canvas.hidden)c.canvas.hidden=false}
function hideLayer(c:CanvasRenderingContext2D|null){if(c&&!c.canvas.hidden)c.canvas.hidden=true}
function beginLayer(layer:CanvasRenderingContext2D){
 const surface=layer.canvas;
 if(surface.width!==ctx.canvas.width||surface.height!==ctx.canvas.height){
  surface.width=ctx.canvas.width;surface.height=ctx.canvas.height;
 }else{
  layer.resetTransform();layer.clearRect(0,0,surface.width,surface.height);
 }
 layer.save();layer.setTransform(ctx.getTransform());layer.imageSmoothingQuality=ctx.imageSmoothingQuality;
 ctx=layer;
}
// Only the band between the highest crest and lowest trough needs masking.
// Compose the deep water directly, so a driver mask cannot punch a hole in it.
const crestContext=isolationLayer();
function compositeOcean(target:CanvasRenderingContext2D,shore:Path2D,surface:number,reach:number){
 const water=ctx,bitmap=water.canvas,matrix=water.getTransform();
 const first=Math.max(0,Math.min(bitmap.height,Math.floor((surface-reach)*matrix.d)));
 const last=Math.max(first,Math.min(bitmap.height,Math.ceil((surface+reach)*matrix.d)));
 const band=last-first;
 water.restore();ctx=target;
 target.save();target.resetTransform();
 if(last<bitmap.height){
  const height=bitmap.height-last;
  target.drawImage(bitmap,0,last,bitmap.width,height,0,last,bitmap.width,height);
 }
 if(band){
  const crest=crestContext!,strip=crest.canvas;
  if(strip.width!==bitmap.width)strip.width=bitmap.width;
  if(strip.height<band)strip.height=band;
  crest.clearRect(0,0,strip.width,strip.height);
  crest.drawImage(bitmap,0,first,bitmap.width,band,0,0,bitmap.width,band);
  crest.save();crest.setTransform(matrix.a,0,0,matrix.d,0,-first);
  const waterShape=new Path2D(shore);
  waterShape.lineTo(W+reach+20,surface+reach+2);
  waterShape.lineTo(-reach-20,surface+reach+2);waterShape.closePath();
  crest.globalCompositeOperation='destination-in';crest.fillStyle='#000';crest.fill(waterShape);crest.restore();
  target.drawImage(strip,0,0,strip.width,band,0,first,strip.width,band);
 }
 target.restore();
}
// Isolate the bounds of animated sprites and feedback strokes from the ocean pixels.
export function beginActorLayer(){
 if(actorContext){showLayer(actorContext);showLayer(feedbackContext!);beginLayer(actorContext)}
}
export function beginFeedbackLayer(){
 if(!actorContext)return;
 ctx.restore();ctx=mainContext;
 feedbackPainted=true;beginLayer(feedbackContext!);
}
export function finishActorLayer(){
 if(!actorContext)return;
 if(ctx===actorContext&&feedbackPainted){
  const layer=feedbackContext!;
  layer.resetTransform();layer.clearRect(0,0,layer.canvas.width,layer.canvas.height);
  feedbackPainted=false;
 }
 ctx.restore();ctx=mainContext;
}
export function hideActorLayers(){hideLayer(waterContext);hideLayer(actorContext);hideLayer(feedbackContext)}
export function prepareDiveLayers(){
 for(const layer of [waterContext,actorContext,feedbackContext]){
  if(!layer)continue;
  if(layer.canvas.width===canvas.width&&layer.canvas.height===canvas.height)continue;
  layer.canvas.width=canvas.width;layer.canvas.height=canvas.height;
  layer.fillRect(0,0,1,1);layer.clearRect(0,0,1,1);
 }
}
export let W=innerWidth,H=innerHeight,DPR=1;
export function resize(){W=innerWidth;H=innerHeight;DPR=renderDensity(W,H,devicePixelRatio||1,limitLayerResolution);const width=Math.max(1,Math.floor(W*DPR)),height=Math.max(1,Math.floor(H*DPR));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=isolateClips?'low':renderDetail()===1?'high':'medium'}resize();addEventListener('resize',resize);
export function path(points:number[],fill:string,stroke?:string,width=1){ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
export function ellipse(x:number,y:number,rx:number,ry:number,color:string){ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
export function strokeLine(x:number,y:number,x2:number,y2:number,color:string,width:number){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke()}
export function fish(x:number,y:number,size:number,angle:number,time:number,char:Character=characters[0],alpha=1,motion?:FishMotion){
 if(isolateClips&&motion?.tailPhase!==undefined&&!motion.ambient){
  // Assemble the body and expression upright, then rotate/fade the complete fish once.
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;
  spriteLayer(ctx,-size,-size*.8,size*1.9,size*1.6,c=>renderFish(c,0,0,size,0,time,char.id,1,motion));
  ctx.restore();return;
 }
 if(renderFish(ctx,x,y,size,angle,time,char.id,alpha,motion))return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size/80,size/80);ctx.globalAlpha*=alpha;const wave=Math.sin(time*9)*4;
if(char.id==='eel'){ctx.beginPath();ctx.moveTo(-72,wave);ctx.bezierCurveTo(-32,-35,24,35,42,0);ctx.strokeStyle=char.color;ctx.lineWidth=27;ctx.lineCap='round';ctx.stroke()}else{
path([-26,0,-65,-25+wave,-58,0,-65,25+wave],char.color,'#184f5c',1.5);path([-12,-19,-6,-42,12,-29,24,-17],char.color);path([-5,20,-8,36,16,24],char.color);
const grad=ctx.createRadialGradient(-6,-15,3,4,4,48);grad.addColorStop(0,char.accent);grad.addColorStop(.32,char.color);grad.addColorStop(.72,char.color);grad.addColorStop(1,char.id==='clown'?'#c45c30':'#32677e');ctx.fillStyle=grad;ctx.shadowColor='#062f4970';ctx.shadowBlur=6;ctx.shadowOffsetY=3;ctx.beginPath();ctx.ellipse(3,0,43,char.id==='puffer'?34:26,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
ctx.save();ctx.beginPath();ctx.ellipse(3,0,43,char.id==='puffer'?34:26,0,0,Math.PI*2);ctx.clip();if(char.id==='clown'){ctx.strokeStyle=char.accent;ctx.lineWidth=12;for(const q of [-20,9]){ctx.beginPath();ctx.moveTo(q,-30);ctx.bezierCurveTo(q-13,-5,q-7,18,q+2,30);ctx.stroke()}ctx.strokeStyle='#b45d35';ctx.lineWidth=1.4;ctx.stroke()}else{ellipse(0,14,36,12,char.accent);if(char.id==='puffer')for(let i=0;i<11;i++)ellipse(-28+i*6,Math.sin(i*2)*17,1.7,2,'#8c8c47')}
ellipse(-6,-17,19,4,'#ffffff24');ctx.restore();if(char.id==='flying'){path([-7,2,-55,-49,14,-8],char.accent,'#569eae',1.4);strokeLine(-6,-1,-42,-35,'#569eae',1)}if(char.id==='sword')path([37,-5,86,-7,35,1],char.color);if(char.id==='dolphin')path([30,0,63,5,42,12],char.color);
path([-10,8,-28,21,-6,23,8,12],char.color);strokeLine(-10,10,-18,18,char.accent,1.3)}
ellipse(28,-7,10,11,'#133d4a');ellipse(28,-8,9,10,'#fffdf0');ellipse(31,-7,6,7.5,'#528f9b');ellipse(32,-7,4.2,5.7,'#102e41');ellipse(32,-10,2.2,2.7,'white');ellipse(34,-4,1,1,'#d6f5e7');ctx.beginPath();ctx.arc(38,7,5,.2,1.9);ctx.strokeStyle='#744d40';ctx.lineWidth=1.8;ctx.stroke();ellipse(24,8,5,2.8,'#ef895b');if(char.id==='angler'){ctx.beginPath();ctx.moveTo(12,-24);ctx.quadraticCurveTo(17,-65,41,-42);ctx.strokeStyle=char.color;ctx.lineWidth=3;ctx.stroke();ctx.shadowColor='#ffffa4';ctx.shadowBlur=18;ellipse(41,-41,5,6,'#ffffba')}ctx.restore()}
export function gem(x:number,y:number,size:number,type:number,time:number,phase=0){
 const colors=['#7ee7f7','#a4f1ac','#d4a2ff'];ctx.save();ctx.translate(x,y+Math.sin(time*1.8+phase)*1.5);
 const glow=ctx.createRadialGradient(0,0,1,0,0,size*1.65);glow.addColorStop(0,colors[type]+'38');glow.addColorStop(1,colors[type]+'00');ctx.fillStyle=glow;ctx.fillRect(-size*1.7,-size*1.7,size*3.4,size*3.4);
 if(!drawAsset(ctx,['blue-gem','green-gem','purple-gem'][type],0,0,{width:size*1.8,height:size*2})){
  const g=ctx.createLinearGradient(-size,-size,size,size);g.addColorStop(0,'#efffff');g.addColorStop(.3,colors[type]);g.addColorStop(1,['#2085b2','#339460','#7047af'][type]);path([0,-size,size*.72,-size*.3,size*.55,size*.5,0,size,-size*.55,size*.5,-size*.72,-size*.3],g as unknown as string,'#e3ffff',1);path([0,-size,0,size,-size*.72,-size*.3],'#ffffff3a');
 }
 const sparkle=Math.pow(Math.max(0,Math.sin(time*1.3+phase)),12);if(sparkle>.15){ctx.globalAlpha*=sparkle;strokeLine(-size*.42,-size*.78,-size*.42,-size*.24,'#fffdeb',.8);strokeLine(-size*.67,-size*.51,-size*.16,-size*.51,'#fffdeb',.8)}ctx.restore();
}
function coral(x:number,y:number,s:number,color:string,t:number){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const sw=Math.sin(t+x)*3;ctx.strokeStyle=color;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(3,-35,sw,-92);ctx.moveTo(0,-26);ctx.quadraticCurveTo(-28,-30,-32,-58);ctx.moveTo(-23,-36);ctx.lineTo(-42,-42);ctx.moveTo(1,-43);ctx.quadraticCurveTo(30,-44,31,-77);ctx.moveTo(22,-49);ctx.lineTo(40,-57);ctx.moveTo(-1,-61);ctx.lineTo(-17,-79);ctx.stroke();ctx.restore()}
export function seaweed(x:number,y:number,s:number,color:string,t:number){if(drawAsset(ctx,'kelp',x,y,{width:112*s,height:205*s,anchorY:1,shear:Math.sin(t*.8)*.025}))return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(k*9-15,0);ctx.bezierCurveTo(-30+k*13,-50,30+Math.sin(t+k)*14,-90,k*6-12,-140-k*15);ctx.strokeStyle=color;ctx.lineWidth=6-k;ctx.lineCap='round';ctx.stroke()}ctx.restore()}
/** Keep actors sharp while limiting expensive layered scenery to its own backing surface. */
export function background(t:number,scroll:number,surface:number,scale:number,theme=0,menu=false,worldFloor?:number,view?:OceanView,blend:ThemeBlend={from:theme,to:theme,mix:0}){
 // With separate water and actor layers the main backing store is already
 // budgeted for scenery. Skip a full-frame resize and copy.
 if(isolateClips){paintBackground(t,scroll,surface,scale,theme,menu,worldFloor,view,blend);return}
 const density=Math.min(DPR,renderDetail()<.7?1:1.25),width=Math.ceil(W*density),height=Math.ceil(H*density);
 if(sceneryCanvas.width!==width||sceneryCanvas.height!==height){sceneryCanvas.width=width;sceneryCanvas.height=height}
 sceneryContext.setTransform(density,0,0,density,0,0);sceneryContext.imageSmoothingEnabled=true;sceneryContext.imageSmoothingQuality='medium';
 const target=ctx;ctx=sceneryContext;
 try{paintBackground(t,scroll,surface,scale,theme,menu,worldFloor,view,blend)}finally{ctx=target}
 // The browser composites the scenery underneath this transparent actor layer.
 // Sampling a freshly painted full-size canvas here can block the game thread.
 target.save();target.resetTransform();target.clearRect(0,0,canvas.width,canvas.height);target.restore();
}
function paintBackground(t:number,scroll:number,surface:number,scale:number,theme=0,menu=false,worldFloor?:number,view?:OceanView,blend:ThemeBlend={from:theme,to:theme,mix:0}){
const night=menu?0:nightAmount(blend);
const reach=surfaceWaveLimit*scale+2;
if(surface+reach>=0)hideLayer(waterContext);
if(surface+reach>=0){
 const skyPalette=skyColors(blend);
 const sky=ctx.createLinearGradient(0,0,0,Math.max(1,surface+30));sky.addColorStop(0,skyPalette[0]);sky.addColorStop(1,skyPalette[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // Clouds occupy separate parallax layers.
 const skySeed=view?.seed??47,clouds:{x:number;y:number;width:number;height:number;alpha:number;flipX:boolean}[]=[];
 for(let layer=0;layer<3;layer++){
  const span=650+layer*210,wind=[.8,2.2,5.1][layer],offset=scroll*(.012+layer*.025)-t*wind,first=Math.floor(offset/span);
  for(let tile=first-2;tile<first+Math.ceil(W/span)+3;tile++){
   if(variation(tile,skySeed,101+layer)<.28)continue;
   const x=tile*span-offset+variation(tile,skySeed,104+layer)*span*.7;
   const altitude=52+variation(tile,skySeed,107+layer)*180,y=surface-altitude*scale;
   const width=(65+layer*30+variation(tile,skySeed,110+layer)*130)*( .9+scale*.1);if(x<-width||x>W+width)continue;
   clouds.push({x,y,width,height:width*.58,alpha:(.22+layer*.1+variation(tile,skySeed,113+layer)*.14)*(1-night*.65),flipX:variation(tile,skySeed,116+layer)>.5});
  }
 }
 const moon=moonPose(W,H,surface,scale,skySeed,scroll),extent=moon.radius*1.7,cover=night>.005?clouds.filter(cloud=>Math.abs(cloud.x-moon.x)<cloud.width/2+extent&&Math.abs(cloud.y-moon.y)<cloud.height/2+extent):[];
 nightSky(ctx,W,H,surface,t,scroll,skySeed,night,scale,cover.length?(target,left,top)=>{for(const cloud of cover)drawAsset(target,'cloud',cloud.x-left,cloud.y-top,{width:cloud.width,height:cloud.height,flipX:cloud.flipX})}:undefined);
 for(const cloud of clouds)drawAsset(ctx,'cloud',cloud.x,cloud.y,cloud);
 // Finite flights enter and leave, instead of permanent birds parked over the same spot.
 const slot=Math.floor(t/10);
 for(let i=slot-2;i<=slot+1;i++){
  const start=i*10+variation(i,skySeed,121)*4,duration=7+variation(i,skySeed,122)*7,age=t-start;if(age<0||age>duration)continue;
  const u=age/duration,right=variation(i,skySeed,123)>.5,x=right?-55+(W+110)*u:W+55-(W+110)*u;
  const size=15+variation(i,skySeed,124)*17,y=surface-(58+variation(i,skySeed,125)*125)*scale+Math.sin(age*.7+i)*9;
  if(!drawBird(ctx,x,y,size,t,i*.37,right,.45+variation(i,skySeed,126)*.23))drawAsset(ctx,'gull',x,y,{width:size,height:size,alpha:.5,flipX:right});
 }
 const mist=menu?0:worldAmount(blend,1);
 if(mist>.01&&surface>0){
  const fog=ctx.createLinearGradient(0,surface-68*scale,0,surface);
  fog.addColorStop(0,'#c9d5ca00');fog.addColorStop(1,'#c9d5ca77');ctx.save();ctx.globalAlpha*=mist;
  // The water pass covers the mist up to the moving shore, even in deep troughs.
  const fogTop=surface-68*scale,fogBottom=Math.min(H,surface+surfaceWaveLimit*scale+2);
  if(fogBottom>fogTop){ctx.fillStyle=fog;ctx.fillRect(0,fogTop,W,fogBottom-fogTop)}
  ctx.restore();
 }
 fallingSnow(ctx,W,H,surface,t,skySeed,menu?0:worldAmount(blend,3));
}
if(surface<H+reach){
 const skyContext=ctx;
 const visible=surface>=-reach;
 // Underwater there is no sky to mask. Keep the water opaque on the
 // destination and composite clipped scenery above it, even during deep dives.
 if(!visible&&waterContext)drawWaterGradient(ctx,W,H,surface,scale,blend,scroll);
 if(waterContext)beginLayer(waterContext);
 ctx.save();
 let shore:Path2D|undefined;
 if(visible){
  shore=new Path2D();
  const step=Math.max(6,12*scale),left=scroll-(view?.anchorX??0)/scale;
  for(let x=-step;x<=W+step;x+=step){
   const y=surface+scale*surfaceWave(left+x/scale,t,view?.seed??7);
   if(x===-step)shore.moveTo(x,y);else shore.lineTo(x,y);
  }
  if(!waterContext){const water=new Path2D(shore);water.lineTo(W+step,H+reach);water.lineTo(-step,H+reach);water.closePath();ctx.clip(water)}
 }
 if(visible||!waterContext)drawWaterGradient(ctx,W,H,surface,scale,blend,scroll);
seabed(t,scroll,scale,worldFloor??H+15,menu,view,surface,theme,blend);
oceanLighting(ctx,W,H,t,scroll,surface,scale,view?.seed??47);
// Tiny distant bubbles catch daylight but disappear by volcanic dusk.
const bubbleAlpha=.19*Math.max(0,1-night/.65)**2;
if(bubbleAlpha>.001){
 for(const p of ambientBubbles(W,H,surface,scale,scroll,t,view?.seed??47,renderDetail())){
  const wx=scroll+(p.x-(view?.anchorX??0))/scale;
  if(view&&(p.depth>view.floorAt(wx)-12||overlapsCave(wx,p.r*2,view.caves)))continue;
  bubble(ctx,p.x,p.y,p.r,bubbleAlpha);
 }
}
// Small, independently layered shoals add life without competing with foreground hazards.
for(let layer=0;layer<(renderDetail()<.7?1:2);layer++){
 const seed=view?.seed??47,span=layer?780:620,direction=variation(layer,seed,141)>.5?1:-1;
 const parallax=.13+layer*.09,swimSpeed=8+variation(layer,seed,142)*10,heading=shoalHeading(direction,swimSpeed,view?.cameraSpeed??13,parallax);
 const offset=scroll*parallax-t*swimSpeed*direction,first=Math.floor(offset/span);
 for(let tile=first-2;tile<first+Math.ceil(W/span)+3;tile++){
  if(variation(tile,seed,143+layer)<.4)continue;
  const x=tile*span-offset+variation(tile,seed,145+layer)*170;if(x<-200||x>W+200)continue;
  const count=Math.max(2,Math.round((2+Math.floor(variation(tile,seed,147+layer)*3))*renderDetail())),kind=[0,1,3][Math.floor(variation(tile,seed,149+layer)*3)];
  const depth=90+variation(tile,seed,151+layer)*380,size=(9+variation(tile,seed,153+layer)*8)*(layer?1.12:.85);
  for(let j=0;j<count;j++){
   const xx=x+direction*j*30+(variation(j+tile,seed,155)-.5)*16;
   const yy=surface+(depth+Math.sin(j*2.1+tile)*24+Math.sin(t*(.35+variation(j+tile,seed,159)*.18)+j*1.7+tile*.7)*5)*scale;
   if(xx< -35||xx>W+35||yy< -35||yy>H+35)continue;
   if(view&&(yy>surface+(view.floorAt(scroll+(xx-view.anchorX)/scale)-45)*scale||overlapsCave(scroll+(xx-view.anchorX)/scale,size*2,view.caves)))continue;
   ctx.save();ctx.translate(xx,yy);ctx.globalAlpha=.16+layer*.065+variation(tile,seed,157)*.07;if(heading<0)ctx.scale(-1,1);fish(0,0,size*scale,Math.sin(t*.45+j+tile)*.025,t+j*.7+tile*.31,characters[kind],1,{effort:0,speed:1,impact:0,focus:0,air:false,ambient:true});ctx.restore();
  }
 }
}
ctx.restore();
 if(ctx!==skyContext){
  if(shore)compositeOcean(skyContext,shore,surface,reach);
  else{ctx.restore();ctx=skyContext;showLayer(waterContext!)}
 }
 if(shore){
  // The reflected light stays on the moving edge and is strongest at the crests.
  const glint=ctx.createLinearGradient(0,surface-reach,0,surface+reach);
  glint.addColorStop(0,'#d4f4e8a8');glint.addColorStop(.52,'#a1dcd54a');glint.addColorStop(1,'#76bdc324');
  ctx.strokeStyle=glint;ctx.lineWidth=Math.max(1,1.45*scale);ctx.stroke(shore);
 }
}

if(menu){const grad=ctx.createLinearGradient(0,0,W*.75,0);grad.addColorStop(0,'#e5eedb36');grad.addColorStop(.7,'#e5eedb00');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)}}
export function obstacle(type:string,x:number,y:number,r:number,t:number,waterline?:number,phase=0,variant=0,groundAngle=0,swimAngle=0,swimPhase?:number,sharkRight=false){
 t+=phase;ctx.save();ctx.translate(x,y);const unit=r/25;
 if(type==='anchor')chain(ctx,0,-r*.8,waterline===undefined?H+300:Math.max(0,y-r*.8-waterline),unit);
 let rendered=false;
 if(type==='jelly')rendered=drawAsset(ctx,'jelly',0,0,{width:r*2.05,height:r*3.1,anchorY:.28,rotation:Math.sin(t*1.2)*.025,motion:'jelly',time:t});
 else if(type==='mine'){
  const roll=Math.sin(t*.65)*.035;rendered=drawAsset(ctx,'mine',0,0,{width:r*2.1,height:r*2.1,rotation:roll});
  // Only the warning lamp breathes; the heavy metal shell keeps its shape.
  ctx.save();ctx.rotate(roll);const glow=ctx.createRadialGradient(0,0,0,0,0,r*.38);glow.addColorStop(0,'rgba(255,115,79,'+(.18+(Math.sin(t*2)+1)*.12)+')');glow.addColorStop(1,'#ff856e00');ctx.fillStyle=glow;ctx.fillRect(-r*.4,-r*.4,r*.8,r*.8);ctx.restore();
 }
 else if(type==='puffer')rendered=drawAsset(ctx,'enemy-puffer',0,0,{width:r*2.3,height:r*2.3,motion:'shark',time:t*.7});
 else if(type==='shark')rendered=drawAsset(ctx,['shark-reef','shark-hammer','shark-greatwhite'][variant%3],0,0,{width:r*3.5,height:r*1.9,rotation:(sharkRight?-swimAngle:swimAngle)+Math.sin(t*.9)*.01,flipX:sharkRight,motion:'shark',motionPhase:swimPhase,time:t*(variant===0?1.18:variant===2?.82:1)});
 else if(type==='coral')rendered=drawAsset(ctx,'danger-coral',0,r*1.5,{width:r*2.35,height:r*3,anchorY:1,rotation:groundAngle});
 else if(type==='rock'){ctx.save();ctx.translate(0,r);ctx.rotate(groundAngle);rendered=drawAsset(ctx,'danger-rock',0,0,{width:r*2.1,height:r*2,anchorY:1});ctx.restore()}
 else if(type==='boat'){
  const name=['boat-sail','boat-fishing','boat-speed'][variant%3],roll=Math.sin(t*(variant===2?1.1:.75))*.012/(r/25),line=waterline===undefined?-y:waterline-y,root=line+r*.32;
  // Register the hull to the actual wave and tint its submerged strip through the water.
  withSpriteLayer(-r*3,root-r*5,r*6,r*6,()=>{
  ctx.save();ctx.beginPath();ctx.rect(-r*3,-r*6,r*6,r*6+line);ctx.clip();rendered=drawAsset(ctx,name,0,root,{width:r*4.2,height:r*4.5,anchorY:1,rotation:roll});ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(-r*3,line,r*6,r*3);ctx.clip();drawAsset(ctx,name,0,root,{width:r*4.2,height:r*4.5,anchorY:1,alpha:.58,rotation:roll});ctx.restore();
  });
 }
 else if(type==='submarine'){
  rendered=drawAsset(ctx,variant%2?'sub-patrol':'sub-yellow',0,0,{width:r*3.9,height:r*2.25,anchorY:.57,rotation:Math.sin(t*.7)*.014});
  ctx.save();ctx.translate(r*1.65,r*.12);ctx.rotate(t*(variant%2?8:6));ctx.strokeStyle='#dbf1da9c';ctx.lineWidth=Math.max(1,r*.06);ctx.lineCap='round';for(let i=0;i<3;i++){ctx.rotate(Math.PI*2/3);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(r*.13,-r*.05,r*.2,r*.08);ctx.stroke()}ctx.restore();
  for(let i=0;i<3;i++){const u=((t*.8+i*.33)%1+1)%1;bubble(ctx,r*(1.95+u*.8),r*(.08-u*.25+Math.sin(t*2+i)*.07),r*(.035+u*.025),.4*(1-u))}
 }
 else if(type==='floe')rendered=drawIceFloe(ctx,r);
 else if(type==='airplane')rendered=drawAirplane(ctx,0,0,r,t,variant);
 else if(type==='bird')rendered=drawBird(ctx,0,0,r*2.6,t);
 else if(type==='hook')rendered=drawAsset(ctx,'hook',0,0,{width:r*1.45,height:r*2.5,anchorY:.6});
 else if(type==='net')withSpriteLayer(-r*1.4,-r*2.4,r*2.8,r*4.8,()=>{rendered=drawNet(ctx,r,t)});
 else if(type==='anchor')rendered=drawAsset(ctx,'anchor',0,0,{width:r*2.1,height:r*2.5});
 if(!rendered){
  if(type==='coral'){coral(0,r*1.5,r/35,'#e48d83',t)}
  else if(type==='puffer')fish(0,0,r*1.65,0,t,characters[2]);
  else{const g=ctx.createRadialGradient(-r*.3,-r*.4,1,0,0,r);g.addColorStop(0,'#9ab9b6');g.addColorStop(1,'#254859');ellipse(0,0,r*.8,r*.8,g as unknown as string)}
 }
 ctx.restore();
}
