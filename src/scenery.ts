import {preloadWater,waterReady} from './water-gradient';
import {sandMaterial} from './sand-material';
import {variation,noise,smoothstep,terrainSeat,type OceanView} from './terrain';
import {contactShadow,sandColor} from './lighting';
import {mixRGB,seabedColor,type ThemeBlend} from './themes';
import {drawAsset,hasAsset} from './assets';
import {sceneryBlocked} from './scenery-clearance';
import {getJourneyArtwork,loadJourneyArtwork,drawJourneyArtwork} from './journey-art';
import {ctx,W,H,seatedSprite,ellipse,path,strokeLine} from './art';
const worldRequests=new Set<number>();
export function prepareWorldScenery(world:number){if(worldRequests.has(world)||getJourneyArtwork(world)&&waterReady(world))return;worldRequests.add(world);void Promise.all([loadJourneyArtwork(world),preloadWater(world)]).then(()=>worldRequests.delete(world)).catch(()=>{setTimeout(()=>worldRequests.delete(world),5000)})}
const mod=(n:number,m:number)=>(n%m+m)%m;
/** Original generated scenery is an atlas; gameplay and collisions never depend on bitmap edges. */
export function drawReefLandmark(c:CanvasRenderingContext2D,which:number,x:number,floor:number,width:number,opacity=1){
 const name='reef-'+which;if(!hasAsset(name))return;
 c.save();c.globalAlpha*=opacity;
 c.save();c.filter='none';contactShadow(c,x+width*.04,floor-2,width*.4,width*.055,.24);c.restore();
 drawAsset(c,name,x,floor,{width,anchorY:1});c.restore();
}
export function reefProp(which:number,x:number,floor:number,width:number,opacity=1){drawReefLandmark(ctx,which,x,floor,width,opacity)}

export function boulder(x:number,y:number,r:number,seed:number,alpha=1,angle=0,art='reef-rocks'){
  if(drawAsset(ctx,art,x,y,{width:r*(1.8+variation(seed,0,1)*.45),height:r*1.4,anchorY:1,alpha,flipX:variation(seed,0,2)>.5,rotation:angle+(variation(seed,0,3)-.5)*.025}))return;
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);
  const g=ctx.createLinearGradient(-r*.5,-r,r*.5,r*.4);g.addColorStop(0,'#b1d6d3');g.addColorStop(.28,'#7fa8b2');g.addColorStop(.7,'#456e88');g.addColorStop(1,'#24445f');
  ctx.beginPath();ctx.moveTo(-r*.85,0);ctx.bezierCurveTo(-r*1.1,-r*.35,-r*.68,-r*.92,-r*.18,-r*.88);ctx.bezierCurveTo(r*.25,-r*(.9+Math.sin(seed)*.08),r*.9,-r*.68,r*.92,-r*.25);ctx.quadraticCurveTo(r*1.1,r*.16,0,r*.14);ctx.quadraticCurveTo(-r*.7,r*.13,-r*.85,0);ctx.fillStyle=g;ctx.fill();
  path([-r*.7,-r*.5,-r*.18,-r*.82,r*.2,-r*.61,-r*.05,-r*.2],'#c9e6db27');path([-r*.05,-r*.2,r*.2,-r*.61,r*.75,-r*.42,r*.49,-r*.08],'#91b7c12d');
  ctx.beginPath();ctx.moveTo(-r*.67,-r*.56);ctx.quadraticCurveTo(-r*.2,-r*.88,r*.19,-r*.78);ctx.strokeStyle='#d4f1dc60';ctx.lineWidth=2;ctx.stroke();
  ellipse(-r*.38,-r*.73,r*.2,r*.06,'#85c96f70');ctx.restore();
}
// Cache depths on a world-space grid. Moving the camera only changes the projection.
const groundCells=new Float64Array(256).fill(NaN),depths=new Float64Array(256);
let groundSeed=NaN;
function groundSampler(scroll:number,s:number,floor:number,surface:number,view?:OceanView){
 if(!view)return (x:number)=>floor+(noise((x+scroll*.2)/500,47,2)-.5)*18*s;
 if(groundSeed!==view.seed){groundCells.fill(NaN);groundSeed=view.seed}
 const at=(cell:number)=>{
  const slot=cell&255;
  if(groundCells[slot]!==cell){groundCells[slot]=cell;depths[slot]=view.floorAt(cell*16)}
  return depths[slot];
 };
 return (x:number)=>{
  const position=(scroll+(x-view.anchorX)/s)/16,cell=Math.floor(position),u=position-cell;
  return surface+(at(cell)*(1-u)+at(cell+1)*u)*s;
 };
}
let seatSeed=-1;const seats=new Map<string,ReturnType<typeof terrainSeat>>();
function scenerySeat(seed:number,wx:number,width:number,view:OceanView){
 if(seatSeed!==seed){seats.clear();seatSeed=seed}const key=wx+':'+width,old=seats.get(key);if(old)return old;
 const value=terrainSeat(wx,width,view.floorAt);seats.set(key,value);if(seats.size>256)seats.delete(seats.keys().next().value!);return value;
}
function drawSand(ground:(x:number)=>number,scroll:number,s:number,floor:number,surface:number,view?:OceanView,theme=0,blend:ThemeBlend={from:theme,to:theme,mix:0}){
 const depth=view?.floorAt(scroll)??635,baseColor=mixRGB(seabedColor(blend.from,sandColor(depth)),seabedColor(blend.to,sandColor(depth)),blend.mix);
 const shade=.12+.34*smoothstep((depth-620)/650),color=mixRGB(baseColor,[2,15,42],shade);
 const lightTop=view?surface+520*s:floor-20*s,lightRange=(view?830:300)*s;
 const gradient=ctx.createLinearGradient(0,lightTop,0,lightTop+lightRange);
 for(const u of [0,.25,.5,.75,1]){
  const light=smoothstep(u);
  gradient.addColorStop(u,`rgb(${color.map(c=>Math.round((c+9)*(1-light)+c*.80*light)).join(',')})`);
 }
 ctx.beginPath();ctx.moveTo(-20,H+25);
 for(let x=-20;x<=W+25;x+=18)ctx.lineTo(x,ground(x));
 ctx.lineTo(W+25,H+25);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
 const originX=view?view.anchorX-scroll*s:-scroll*.22*s;
 ctx.fillStyle=sandMaterial(ctx,s,originX,view?surface:floor);ctx.fill();
}
export function seabed(t:number,scroll:number,s:number,floor:number,menu=false,view?:OceanView,surface=0,theme=0,blend:ThemeBlend={from:theme,to:theme,mix:0}){
 if(view&&surface+(565-370)*s>H)return;
 const ground=groundSampler(scroll,s,floor,surface,view);
 if(Math.min(...[0,W*.25,W*.5,W*.75,W].map(ground))>H+370*s)return;
 if(!view||surface+565*s<H+2)drawSand(ground,scroll,s,floor,surface,view,theme,blend);
 seabedProps(ground,t,scroll,s,menu,view,surface,theme);
}
function seabedProps(ground:(x:number)=>number,t:number,scroll:number,s:number,menu:boolean,view:OceanView|undefined,surface:number,world:number){
 const seed=view?.seed??47,anchor=view?.anchorX??0,stage=view?.level??1;
 const project=(wx:number)=>view?anchor+(wx-scroll)*s:wx*s-scroll*.22*s;
 const occupied=view?.occupied||[],landmarkSeats:{x:number;width:number}[]=[],blocked=(x:number,width:number)=>sceneryBlocked(x,width,occupied,view?.caves);
 const position=view?scroll:scroll*.22,seat=(wx:number,width:number)=>view?scenerySeat(seed,wx,width,view):terrainSeat(wx,width,x=>ground(project(x))/s);
 const baseY=(depth:number,inset:number)=>(view?surface:0)+(depth+inset)*s;
 // Bury each base along the local sand contour at its chosen depth layer.
 const clipSand=(inset:number,left:number,right:number)=>{
  const top=Math.min(ground(left),ground(right))-600*s;
  ctx.beginPath();ctx.moveTo(left,top);ctx.lineTo(right,top);
  for(let x=right;x>left;x-=12)ctx.lineTo(x,ground(x)+inset*s);
  ctx.lineTo(left,ground(left)+inset*s);ctx.closePath();ctx.clip();
 };
 ctx.save();
 const worldAt=(wx:number)=>view?.sceneryWorldAt?.(wx,seed)??world;
 const span=980+(stage%3)*90,firstLandmark=Math.floor((position-anchor/s)/span);
 const kinds=world===1?[0,0,3,1]:world===2?[2,1,2,3]:world>=3?[1,3,1,1]:stage<3?[2,1,2,3]:[0,1,2,3];
 for(let tile=firstLandmark-1;tile<firstLandmark+Math.ceil(W/(span*s))+3;tile++){
  if(tile!==1&&variation(tile,seed,66)<.31)continue;
  const wx=tile*span+180+variation(tile,seed,67)*500,theme=worldAt(wx);
  const kind=view&&tile===1?[3,0,0,0,0,0][theme]:view?mod(tile+Math.floor(variation(stage,seed,68)*6),6):kinds[Math.floor(variation(tile,seed,68)*kinds.length)],worldWidth=(view?(theme===1&&kind===5?150:theme===0&&[0,2,5].includes(kind)?200:230):kind===0?300:kind===1?255:220)*(.85+variation(tile,seed,69)*.42)*(view?.82:1)*[.72,.86,1][Math.floor(variation(tile,seed,225)*3)],p=seat(wx,worldWidth);
  if(p.roughness>35||blocked(p.x,worldWidth))continue;const layer=Math.floor(variation(tile,seed,225)*3),inset=view?[7,22,43][layer]:0,x=project(p.x),y=baseY(p.y,inset+worldWidth*.055);landmarkSeats.push({x:p.x,width:worldWidth});if(x< -worldWidth*s||x>W+worldWidth*s||y-worldWidth*1.5*s>H+40||y< -40)continue;
  const sheet=view?getJourneyArtwork(theme):undefined;if(view&&!sheet)prepareWorldScenery(theme);
  if(view&&!sheet)continue;
  if(sheet)contactShadow(ctx,x,ground(x)+inset*s,worldWidth*s*.4,worldWidth*s*.055,.2,p.angle);
  seatedSprite(view?[seed,stage,theme,'landmark',tile,s].join(':'):undefined,x-worldWidth*s*.85,y-worldWidth*s*1.55,worldWidth*s*1.7,worldWidth*s*1.85,y,0,1,()=>{ctx.save();clipSand(inset,x-worldWidth*s*.85,x+worldWidth*s*.85);ctx.translate(x,y);ctx.rotate(p.angle);if(sheet){drawJourneyArtwork(ctx,sheet,kind,0,0,worldWidth*s,Math.min(view?240:300,worldWidth*1.25)*s,variation(tile,seed,70)>.5,[.7,.82,.94][layer])}else if(!view){if(theme===3)ctx.filter='saturate(.35) brightness(1.25)';else if(theme===4)ctx.filter='saturate(.6) brightness(.8)';reefProp(kind,0,0,worldWidth*s,menu?.94:.9)}ctx.restore()});
 }
 const plantSpan=235+(stage%4)*18,first=Math.floor((position-anchor/s)/plantSpan);
 for(let tile=first-2;tile<first+Math.ceil(W/(plantSpan*s))+4;tile++){
  const wx=tile*plantSpan+variation(tile,seed,73)*115,theme=worldAt(wx);
  if(noise(tile*.27,seed,172)<.34||variation(tile,seed,72)<(theme===3||theme===4?.48:.38))continue;
  const families=theme===1?['eelgrass','grass','tube-sponge','sea-fan']:theme===2?['kelp','eelgrass','kelp','sea-fan']:theme===3?['grass','anemone','eelgrass']:theme===4?['tube-sponge','pink-coral','anemone']:theme===5?['sea-fan','anemone','eelgrass','tube-sponge']:stage%3===1?['grass','eelgrass','anemone','kelp']:stage%3===2?['sea-fan','tube-sponge','pink-coral','grass']:['kelp','anemone','sea-fan','eelgrass'];
  const name=families[Math.floor(variation(tile,seed,74)*families.length)],plantScale=view?(name==='kelp'||name==='eelgrass'?.9:.82):1,worldWidth=(48+variation(tile,seed,75)*67)*plantScale,p=seat(wx,worldWidth),inset=view?6+variation(tile,seed,226)*30:0,x=project(p.x),y=baseY(p.y,inset+worldWidth*.045);
  if(x< -150*s||x>W+150*s||blocked(p.x,worldWidth)||landmarkSeats.some(p=>Math.abs(p.x-wx)<p.width*.43+worldWidth*.5))continue;const tall=name==='kelp'||name==='eelgrass',height=(tall?170:85)*( .72+variation(tile,seed,76)*.65)*s*plantScale,phase=tile*1.19+seed*.002,sway=Math.sin(t*(.43+variation(tile,seed,79)*.4)+phase)*(tall?.04:.012);
  if(y-height>H+35||y< -35)continue;
  contactShadow(ctx,x,ground(x)+inset*s,worldWidth*s*.36,worldWidth*s*.045,.16,p.angle);seatedSprite(view?[seed,stage,theme,'plant',tile,s].join(':'):undefined,x-worldWidth*s*.6-height*.46,y-height*1.2,(worldWidth*s*.6+height*.46)*2,height*1.5,y,sway,1+Math.sin(t*.85+phase)*.008,()=>{ctx.save();clipSand(inset,x-worldWidth*s-height*.12,x+worldWidth*s+height*.12);ctx.translate(x,y);ctx.rotate(p.angle);drawAsset(ctx,theme===3?'frozen-'+name:name,0,0,{width:worldWidth*s,height,anchorY:1,flipX:variation(tile,seed,78)>.5,alpha:.9});ctx.restore()});
  if(variation(tile,seed,80)>.7){const rx=wx+worldWidth*.45,radius=12+variation(tile,seed,81)*24,rock=seat(rx,radius*2.25);if(rock.roughness>14||blocked(rock.x,100))continue;const px=project(rock.x),py=baseY(rock.y,inset+radius*.1);if(py< -40||py-65*s>H+40)continue;seatedSprite(view?[seed,stage,theme,'stone',tile,s].join(':'):undefined,px-radius*s*2,py-radius*s*2,radius*s*4,radius*s*3,py,0,1,()=>{ctx.save();clipSand(inset,px-85*s,px+85*s);boulder(px,py,radius*s,tile,.86,rock.angle,theme===3?'frozen-rocks':theme===4?'volcanic-rocks':'reef-rocks');ctx.restore()})}
 }
 ctx.restore();
}
