import {trackImage} from './loading';
import {subjectFrames} from './atlas-frames';
import {variation,noise,terrainSeat,type OceanView} from './terrain';
import {contactShadow,sandColor} from './lighting';
import {mixRGB,seabedColor,type ThemeBlend} from './themes';
import {drawAsset} from './assets';
import {filteredSprite} from './sprite-cache';
import {sceneryBlocked} from './scenery-clearance';
import {getJourneyArtwork,loadJourneyArtwork,drawJourneyArtwork} from './journey-art';
import {ctx,W,H,ellipse,path,strokeLine} from './art';
const atlas=new Image();const landmarkFrames:{x:number;y:number;w:number;h:number}[]=[];
trackImage(atlas,'Ocean backdrop',()=>{
 const names=['reef-0','reef-1','reef-2','reef-3'],frames=subjectFrames(atlas,2,2,names);
 if(frames.size!==names.length)return false;
 landmarkFrames.splice(0,landmarkFrames.length,...names.map(name=>frames.get(name)!));return true;
});atlas.src='/reef-atlas-v2.webp';
const worldRequests=new Set<number>();
export function prepareWorldScenery(world:number){if(getJourneyArtwork(world)||worldRequests.has(world))return;worldRequests.add(world);void loadJourneyArtwork(world).then(()=>worldRequests.delete(world)).catch(()=>{setTimeout(()=>worldRequests.delete(world),5000)})}
const mod=(n:number,m:number)=>(n%m+m)%m;
/** Original generated scenery is an atlas; gameplay and collisions never depend on bitmap edges. */
export function drawReefLandmark(c:CanvasRenderingContext2D,which:number,x:number,floor:number,width:number,opacity=1){
 const frame=landmarkFrames[which];if(!frame)return;const destH=width*frame.h/frame.w;
 const sprite=filteredSprite(atlas,frame,c.filter),f=sprite.frame;c.save();c.filter='none';c.globalAlpha*=opacity;contactShadow(c,x+width*.04,floor-2,width*.4,width*.055,.24);c.drawImage(sprite.image,f.x,f.y,f.w,f.h,x-width/2,floor-destH,width,destH);c.restore();
}
export function reefProp(which:number,x:number,floor:number,width:number,opacity=1){drawReefLandmark(ctx,which,x,floor,width,opacity)}

export function boulder(x:number,y:number,r:number,seed:number,alpha=1,angle=0){
  if(drawAsset(ctx,'reef-rocks',x,y,{width:r*(1.8+variation(seed,0,1)*.45),height:r*1.4,anchorY:1,alpha,flipX:variation(seed,0,2)>.5,rotation:angle+(variation(seed,0,3)-.5)*.025}))return;
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);
  const g=ctx.createLinearGradient(-r*.5,-r,r*.5,r*.4);g.addColorStop(0,'#b1d6d3');g.addColorStop(.28,'#7fa8b2');g.addColorStop(.7,'#456e88');g.addColorStop(1,'#24445f');
  ctx.beginPath();ctx.moveTo(-r*.85,0);ctx.bezierCurveTo(-r*1.1,-r*.35,-r*.68,-r*.92,-r*.18,-r*.88);ctx.bezierCurveTo(r*.25,-r*(.9+Math.sin(seed)*.08),r*.9,-r*.68,r*.92,-r*.25);ctx.quadraticCurveTo(r*1.1,r*.16,0,r*.14);ctx.quadraticCurveTo(-r*.7,r*.13,-r*.85,0);ctx.fillStyle=g;ctx.fill();
  path([-r*.7,-r*.5,-r*.18,-r*.82,r*.2,-r*.61,-r*.05,-r*.2],'#c9e6db27');path([-r*.05,-r*.2,r*.2,-r*.61,r*.75,-r*.42,r*.49,-r*.08],'#91b7c12d');
  ctx.beginPath();ctx.moveTo(-r*.67,-r*.56);ctx.quadraticCurveTo(-r*.2,-r*.88,r*.19,-r*.78);ctx.strokeStyle='#d4f1dc60';ctx.lineWidth=2;ctx.stroke();
  ellipse(-r*.38,-r*.73,r*.2,r*.06,'#85c96f70');ctx.restore();
}
export function distantReef(t:number,scroll:number,surface:number,s:number,floor:number,theme:number,view?:OceanView){
 const seed=view?.seed??31;
 for(let layer=0;layer<3;layer++){
  const offset=scroll*(.025+layer*.035),base=floor+(20+layer*23)*s;
  const g=ctx.createLinearGradient(0,base-400*s,0,base);g.addColorStop(0,['#147c9c','#126389','#154e73'][layer]);g.addColorStop(1,'#063353');
  ctx.save();ctx.globalAlpha=.12+layer*.04;ctx.beginPath();ctx.moveTo(-40,H+40);
  for(let x=-40;x<=W+40;x+=24){const wx=x/s+offset;const height=(80+noise(wx/670,seed,51+layer)*230+noise(wx/210,seed,55+layer)*70)*s;ctx.lineTo(x,base-height)}ctx.lineTo(W+40,H+40);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.restore();
 }
}

let samplerKey='',lastSampler:(x:number)=>number=()=>0;
function groundSampler(scroll:number,s:number,floor:number,surface:number,view?:OceanView){
 const key=[scroll,s,floor,surface,view?.seed??47].join(':');if(key===samplerKey)return lastSampler;
 samplerKey=key;const points=new Map<number,number>();
 const at=(i:number)=>{let y=points.get(i);if(y===undefined){const x=i*18;y=view?surface+view.floorAt(scroll+(x-view.anchorX)/s)*s:floor+(noise((x+scroll*.2)/500,47,2)-.5)*18*s;points.set(i,y)}return y};
 return lastSampler=(x:number)=>{const i=Math.floor(x/18),u=x/18-i;return at(i)*(1-u)+at(i+1)*u};
}
let seatSeed=-1;const seats=new Map<string,ReturnType<typeof terrainSeat>>();
function scenerySeat(seed:number,wx:number,width:number,view:OceanView){
 if(seatSeed!==seed){seats.clear();seatSeed=seed}const key=wx+':'+width,old=seats.get(key);if(old)return old;
 const value=terrainSeat(wx,width,view.floorAt);seats.set(key,value);if(seats.size>256)seats.delete(seats.keys().next().value!);return value;
}
function drawSand(scroll:number,s:number,floor:number,surface:number,view?:OceanView,theme=0,blend:ThemeBlend={from:theme,to:theme,mix:0}){
 const ground=groundSampler(scroll,s,floor,surface,view),depth=view?.floorAt(scroll)??635,color=mixRGB(seabedColor(blend.from,sandColor(depth)),seabedColor(blend.to,sandColor(depth)),blend.mix),top=Math.min(...[0,W*.25,W*.5,W*.75,W].map(ground));
 const gradient=ctx.createLinearGradient(0,top-15*s,0,top+250*s);gradient.addColorStop(0,`rgb(${color.map(v=>Math.min(255,v+18)).join(',')})`);gradient.addColorStop(.18,`rgb(${color.join(',')})`);gradient.addColorStop(1,`rgb(${color.map(v=>Math.round(v*.72)).join(',')})`);
 ctx.beginPath();ctx.moveTo(-20,H+25);for(let x=-20;x<=W+25;x+=18)ctx.lineTo(x,ground(x));ctx.lineTo(W+25,H+25);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
 for(let j=0;j<3;j++){
  ctx.beginPath();for(let x=-20;x<=W+25;x+=18){const y=ground(x)+(28+j*47)*s+Math.sin((x/s+scroll*.26)*(.003+j*.001)+j*3)*10*s;x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.lineTo(W+25,H+25);ctx.lineTo(-20,H+25);ctx.closePath();ctx.fillStyle=['#fff0bc17','#dcab7219','#6b7b7814'][j];ctx.fill();
 }
 return ground;
}
export function seabed(t:number,scroll:number,s:number,floor:number,menu=false,view?:OceanView,surface=0,theme=0,blend:ThemeBlend={from:theme,to:theme,mix:0}){
 const ground=groundSampler(scroll,s,floor,surface,view);
 if(Math.min(...[0,W*.25,W*.5,W*.75,W].map(ground))>H+370*s)return;
 drawSand(scroll,s,floor,surface,view,theme,blend);
 ctx.save();ctx.globalAlpha*=1-blend.mix;seabedProps(t,scroll,s,floor,menu,view,surface,blend.from);ctx.restore();
 if(blend.mix>0){ctx.save();ctx.globalAlpha*=blend.mix;seabedProps(t,scroll,s,floor,menu,view,surface,blend.to);ctx.restore()}
}
function seabedProps(t:number,scroll:number,s:number,floor:number,menu:boolean,view:OceanView|undefined,surface:number,theme:number){
 const ground=groundSampler(scroll,s,floor,surface,view),seed=view?.seed??47,anchor=view?.anchorX??0,stage=view?.level??1;
 const project=(wx:number)=>view?anchor+(wx-scroll)*s:wx*s-scroll*.22*s;
 const depthAt=(wx:number)=>view?surface+view.floorAt(wx)*s:ground(project(wx));
 const occupied=view?.occupied||[],landmarkSeats:{x:number;width:number}[]=[],blocked=(x:number,width:number)=>sceneryBlocked(x,width,occupied,view?.caves);
 const position=view?scroll:scroll*.22,seat=(wx:number,width:number)=>view?scenerySeat(seed,wx,width,view):{x:wx,y:0,angle:0,roughness:0};
 // Only bury the lowest part of foliage; a rising bank must never slice its branches.
 const clipSand=(root:number|undefined,left:number,right:number)=>{left=Math.max(-50,left);right=Math.min(W+50,right);ctx.beginPath();ctx.moveTo(left,-50);ctx.lineTo(right,-50);for(let x=right;x>left;x-=18)ctx.lineTo(x,root===undefined?ground(x)+s:Math.max(ground(x)+s,root-8*s));ctx.lineTo(left,root===undefined?ground(left)+s:Math.max(ground(left)+s,root-8*s));ctx.closePath();ctx.clip()};
 ctx.save();
 const sheet=view?getJourneyArtwork(theme):undefined;if(view&&!sheet)prepareWorldScenery(theme);
 const span=980+(stage%3)*90,firstLandmark=Math.floor((position-anchor/s)/span),kinds=theme===1?[0,0,3,1]:theme===2?[2,1,2,3]:theme>=3?[1,3,1,1]:stage<3?[2,1,2,3]:[0,1,2,3];
 for(let tile=firstLandmark-1;tile<firstLandmark+Math.ceil(W/(span*s))+3;tile++){
  if(tile!==1&&variation(tile,seed,66)<.31)continue;const kind=view&&tile===1?[3,0,0,0,0,0][theme]:view?mod(tile+Math.floor(variation(stage,seed,68)*6),6):kinds[Math.floor(variation(tile,seed,68)*kinds.length)],worldWidth=(view?(theme===1&&kind===5?150:theme===0&&[0,2,5].includes(kind)?200:230):kind===0?300:kind===1?255:220)*(.85+variation(tile,seed,69)*.42)*(view?.82:1)*[.72,.86,1][Math.floor(variation(tile,seed,225)*3)],wx=tile*span+180+variation(tile,seed,67)*500,p=seat(wx,worldWidth);
  if(p.roughness>35||blocked(p.x,worldWidth))continue;const layer=Math.floor(variation(tile,seed,225)*3),inset=view?[7,22,43][layer]:0,x=project(p.x),y=depthAt(p.x)+(view?(p.y-view.floorAt(p.x)+inset)*s:3*s);landmarkSeats.push({x:p.x,width:worldWidth});if(x< -worldWidth*s||x>W+worldWidth*s||y-worldWidth*1.5*s>H+40||y< -40)continue;
  ctx.save();clipSand(y+4*s,x-worldWidth*s*.85,x+worldWidth*s*.85);ctx.translate(x,y);ctx.rotate(p.angle);if(sheet){contactShadow(ctx,0,-2*s,worldWidth*s*.4,worldWidth*s*.055,.2);drawJourneyArtwork(ctx,sheet,kind,0,0,worldWidth*s,Math.min(view?240:300,worldWidth*1.25)*s,variation(tile,seed,70)>.5,[.7,.82,.94][layer])}else if(!view){if(theme===3)ctx.filter='saturate(.35) brightness(1.25)';else if(theme===4)ctx.filter='saturate(.6) brightness(.8)';reefProp(kind,0,0,worldWidth*s,menu?.94:.9)}ctx.restore();
 }
 const families=theme===1?['eelgrass','grass','tube-sponge','sea-fan']:theme===2?['kelp','eelgrass','kelp','sea-fan']:theme===3?['grass','anemone','eelgrass']:theme===4?['tube-sponge','pink-coral','anemone']:theme===5?['sea-fan','anemone','eelgrass','tube-sponge']:stage%3===1?['grass','eelgrass','anemone','kelp']:stage%3===2?['sea-fan','tube-sponge','pink-coral','grass']:['kelp','anemone','sea-fan','eelgrass'];
 const plantSpan=235+(stage%4)*18,first=Math.floor((position-anchor/s)/plantSpan);
 for(let tile=first-2;tile<first+Math.ceil(W/(plantSpan*s))+4;tile++){
  if(noise(tile*.27,seed,172)<.34||variation(tile,seed,72)<(theme===3||theme===4?.48:.38))continue;const wx=tile*plantSpan+variation(tile,seed,73)*115,name=families[Math.floor(variation(tile,seed,74)*families.length)],plantScale=view?(name==='kelp'||name==='eelgrass'?.9:.82):1,worldWidth=(48+variation(tile,seed,75)*67)*plantScale,p=seat(wx,worldWidth*.45),inset=view?6+variation(tile,seed,226)*30:0,x=project(p.x),y=depthAt(p.x)+(view?p.y-view.floorAt(p.x)+inset:3)*s;
  if(x< -150*s||x>W+150*s||blocked(p.x,worldWidth)||landmarkSeats.some(p=>Math.abs(p.x-wx)<p.width*.43+worldWidth*.5))continue;const tall=name==='kelp'||name==='eelgrass',height=(tall?170:85)*( .72+variation(tile,seed,76)*.65)*s*plantScale,phase=tile*1.19+seed*.002,sway=Math.sin(t*(.43+variation(tile,seed,79)*.4)+phase)*(tall?.04:.012);
  if(y-height>H+35||y< -35)continue;
  contactShadow(ctx,x,y-3*s,worldWidth*s*.36,worldWidth*s*.045,.16);ctx.save();clipSand(y+4*s,x-worldWidth*s-height*.12,x+worldWidth*s+height*.12);ctx.translate(x,y);ctx.rotate(p.angle*.55);if(theme===3)ctx.filter='saturate(.45) brightness(1.15)';drawAsset(ctx,name,0,0,{width:worldWidth*s,height:height*(1+Math.sin(t*.85+phase)*.008),anchorY:1,flipX:variation(tile,seed,78)>.5,shear:sway,alpha:.9});ctx.restore();
  if(variation(tile,seed,80)>.7){const rx=wx+worldWidth*.45,rock=seat(rx,55);if(rock.roughness>14||blocked(rock.x,100))continue;const px=project(rock.x),py=depthAt(rock.x)+(view?rock.y-view.floorAt(rock.x)+inset:3)*s;if(py< -40||py-65*s>H+40)continue;ctx.save();clipSand(py+4*s,px-85*s,px+85*s);if(theme===3)ctx.filter='saturate(.25) brightness(1.3)';if(theme===4)ctx.filter='saturate(.4) brightness(.7)';boulder(px,py,(12+variation(tile,seed,81)*24)*s,tile,.86,rock.angle);ctx.restore()}
 }
 ctx.restore();
}
