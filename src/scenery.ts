import {trackImage} from './loading';
import {variation,noise,type OceanView} from './terrain';
import {contactShadow,sandColor} from './lighting';
import {mixRGB,seabedColor,type ThemeBlend} from './themes';
import {drawAsset} from './assets';
import {ctx,W,H,ellipse,path,strokeLine} from './art';
const atlas=new Image();trackImage(atlas,'Ocean backdrop');atlas.src='/reef-atlas-v2.webp';
const mod=(n:number,m:number)=>(n%m+m)%m;
/** Original generated scenery is an atlas; gameplay and collisions never depend on bitmap edges. */
export function drawReefLandmark(c:CanvasRenderingContext2D,which:number,x:number,floor:number,width:number,opacity=1){
 if(!atlas.complete||!atlas.naturalWidth)return;const w=atlas.naturalWidth/2,h=atlas.naturalHeight/2,destH=width*h/w;
 c.save();c.globalAlpha*=opacity;contactShadow(c,x+width*.04,floor-2,width*.48,width*.07,.24);c.drawImage(atlas,(which%2)*w,Math.floor(which/2)*h,w,h,x-width/2,floor-destH,width,destH);c.restore();
}
export function reefProp(which:number,x:number,floor:number,width:number,opacity=1){drawReefLandmark(ctx,which,x,floor,width,opacity)}

export function boulder(x:number,y:number,r:number,seed:number,alpha=1){
  if(drawAsset(ctx,'reef-rocks',x,y,{width:r*(1.8+variation(seed,0,1)*.45),height:r*1.4,anchorY:.88,alpha,flipX:variation(seed,0,2)>.5,rotation:(variation(seed,0,3)-.5)*.08}))return;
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

function groundSampler(scroll:number,s:number,floor:number,surface:number,view?:OceanView){return (x:number)=>view?surface+view.floorAt(scroll+(x-view.anchorX)/s)*s:floor+(noise((x+scroll*.2)/500,47,2)-.5)*18*s}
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
 const ground=groundSampler(scroll,s,floor,surface,view),seed=view?.seed??47,anchor=view?.anchorX??0;
 const project=(wx:number)=>view?anchor+(wx-scroll)*s:wx*s-scroll*.22*s;
 const depthAt=(wx:number)=>view?surface+view.floorAt(wx)*s:ground(project(wx));
 const position=view?scroll:scroll*.22;
 // Landmarks occur in uneven groups separated by clear sand, rather than on a fixed visual repeat.
 const landmarkSpan=1050,start=Math.floor((position-anchor/s)/landmarkSpan);
 for(let tile=start-1;tile<start+Math.ceil(W/(landmarkSpan*s))+3;tile++){
  if(theme>=2)break;
  if(tile!==0&&variation(tile,seed,66)<.27)continue;
  const wx=tile*landmarkSpan+220+variation(tile,seed,67)*520,x=project(wx);if(x<-450*s||x>W+450*s)continue;
  const kind=theme===1?0:Math.floor(variation(tile,seed,68)*4),width=(kind===0?390:290)*( .85+variation(tile,seed,69)*.45)*s;
  reefProp(kind,x,depthAt(wx)+12*s,width,menu?.94:.83);
 }
 const plantSpan=185,first=Math.floor((position-anchor/s)/plantSpan);
 for(let tile=first-2;tile<first+Math.ceil(W/(plantSpan*s))+4;tile++){
  if(variation(tile,seed,72)<.29)continue;
  const wx=tile*plantSpan+variation(tile,seed,73)*130,x=project(wx);if(x<-180*s||x>W+180*s)continue;
  if(theme>=3){if(tile%4===0)boulder(x,depthAt(wx)+4*s,(18+variation(tile,seed,81)*20)*s,tile,.8);continue}
  const which=theme===2?0:Math.floor(variation(tile,seed,74)*3),name=which===0?'kelp':which===1?'grass':'pink-coral';
  const width=(60+variation(tile,seed,75)*65)*s,height=(which===0?145:100)*( .8+variation(tile,seed,76)*.5)*s,y=depthAt(wx)+9*s;
  contactShadow(ctx,x+8*s,y,width*.5,width*.09,.16+variation(tile,seed,77)*.1);
  drawAsset(ctx,name,x,y,{width,height,anchorY:1,flipX:variation(tile,seed,78)>.5,shear:Math.sin(t*(.55+variation(tile,seed,79)*.4)+tile)*.022,alpha:.88});
  if(variation(tile,seed,80)>.61)boulder(x+width*.5,y+5*s,(15+variation(tile,seed,81)*23)*s,tile,.86);
 }
}
