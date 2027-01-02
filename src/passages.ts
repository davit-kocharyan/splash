import {caveMaterialReady,caveSurfaces} from './materials';
import {ctx,W,H} from './art';
import {renderDetail} from './render-quality';
import {contactShadow} from './lighting';
import {noise,smoothstep,variation} from './terrain';
import {passageCenter,passageWalls,type Passage} from './endless';
function traceRock(c:CanvasRenderingContext2D,raw:number[]){
 const points:number[]=[];for(let i=0;i<raw.length;i+=2)if(!points.length||Math.hypot(raw[i]-points[points.length-2],raw[i+1]-points[points.length-1])>.001)points.push(raw[i],raw[i+1]);
 if(points.length>4&&Math.hypot(points[0]-points[points.length-2],points[1]-points[points.length-1])<.001)points.splice(-2);
 const count=points.length/2;
 for(let i=0;i<count;i++){
  const prev=(i+count-1)%count,next=(i+1)%count,x=points[i*2],y=points[i*2+1],px=points[prev*2],py=points[prev*2+1],nx=points[next*2],ny=points[next*2+1];
  const before=Math.hypot(px-x,py-y)||1,after=Math.hypot(nx-x,ny-y)||1,r=Math.min(12,before*.45,after*.45);
  const ax=x+(px-x)*r/before,ay=y+(py-y)*r/before,bx=x+(nx-x)*r/after,by=y+(ny-y)*r/after;
  if(i===0)c.moveTo(ax,ay);else c.lineTo(ax,ay);c.quadraticCurveTo(x,y,bx,by);
 }
 c.closePath();
}
function fillPath(c:CanvasRenderingContext2D,points:number[],fill:string|CanvasGradient,stroke?:string,width=1){c.beginPath();traceRock(c,points);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}

function dot(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
const wallProfiles=new WeakMap<Passage,{x:number;walls:ReturnType<typeof passageWalls>}[]>();
function sampledWalls(p:Passage){
 let profile=wallProfiles.get(p);
 if(!profile){
  const steps=Math.max(84,Math.ceil(p.length/18));
  profile=Array.from({length:steps+1},(_,i)=>{
   const x=p.start+i*p.length/steps;
   return {x,walls:passageWalls(p,x)};
  });
  wallProfiles.set(p,profile);
 }
 return profile;
}
/** Broad weathered rock faces and recessed water conform to the shared collision profiles. */
function paintPassage(p:Passage,c:CanvasRenderingContext2D,toX:(x:number)=>number,toY:(y:number)=>number,s:number){
 const ceiling:number[]=[],floor:number[]=[],roof:number[]=[],base:number[]=[],profile=sampledWalls(p),samples=profile.length-1;
 for(const {x:wx,walls:w} of profile){const x=toX(wx);ceiling.push(x,toY(w.ceiling));floor.push(x,toY(w.floor));roof.push(x,toY(w.roofTop));base.push(x,toY(w.rockBottom))}
 const reverse=(points:number[])=>{const out:number[]=[];for(let i=points.length-2;i>=0;i-=2)out.push(points[i],points[i+1]);return out};
 const roofShape=[...roof,...reverse(ceiling)],floorShape=[...floor,...reverse(base)],inside=[...ceiling,...reverse(floor)];
 c.save();
 for(let i=0;i<6;i++){const wx=p.start+(i+.5)*p.length/6,w=passageWalls(p,wx);contactShadow(c,toX(wx),toY(w.ground)+3*s,p.length*s*.17,(p.raised?22:11)*s,p.raised?.12:.22)}
 // Open-water blue fades into a deep interior, then back out at the far mouth.
 const darkness=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);
 const distantLedge:number[]=[];
 const ledgeShade=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);
 let deepest=0,bestScore=-1,bestRoom=0,previousCover=-1;
 for(let i=0;i<=samples;i++){
  const u=i/samples,along=p.length*u;
  let room=Math.min(along,p.length-along);
  for(const shaft of p.shafts)room=Math.min(room,Math.abs(u-shaft.u)*p.length-shaft.half);
  const cover=smoothstep(room/Math.min(190,p.length*.21));
  if(cover!==previousCover){
   if(i>0){
    const previousU=(i-1)/samples;
    darkness.addColorStop(previousU,`rgba(7,36,59,${.76*previousCover})`);
    ledgeShade.addColorStop(previousU,`rgba(13,53,69,${.32*previousCover})`);
   }
   darkness.addColorStop(u,`rgba(7,36,59,${.76*cover})`);
   ledgeShade.addColorStop(u,`rgba(13,53,69,${.32*cover})`);
   previousCover=cover;
  }
  const gap=floor[2*i+1]-ceiling[2*i+1];
  distantLedge.push(floor[2*i],floor[2*i+1]-gap*(.11+.2*noise(along/245,p.seed,146)));
  const score=cover*Math.min(room,310)*gap;
  if(score>bestScore){bestScore=score;deepest=i;bestRoom=room}
 }
 fillPath(c,inside,darkness);
 c.save();c.beginPath();traceRock(c,inside);c.clip();
 const material=caveSurfaces();
 // A single feathered alcove sits in a sheltered chamber. It stays in world
 // coordinates through bends, and its painted edges disappear before a shaft.
 if(material && bestRoom>60){
  const k=deepest*2,gap=floor[k+1]-ceiling[k+1];
  const width=Math.min(bestRoom*1.8*s,gap*2.6),height=width*material.alcove.height/material.alcove.width;
  c.save();c.globalAlpha*=.43;
  c.drawImage(material.alcove,floor[k]-width/2,(floor[k+1]+ceiling[k+1]-height)/2,width,height);
  c.restore();
 }
 fillPath(c,[...distantLedge,...reverse(floor)],ledgeShade);
 c.restore();
 for(const isRoof of [true,false]){
  const shape=isRoof?roofShape:floorShape;c.save();c.beginPath();traceRock(c,shape);c.clip();
  const stone=c.createLinearGradient(0,toY(120),0,toY(950));stone.addColorStop(0,'#667780');stone.addColorStop(.5,'#425260');stone.addColorStop(1,'#303d4b');fillPath(c,shape,stone);
  if(material){
   const span=(isRoof?438:387)*(p.kind==='terrace'?.78:p.kind==='bell'?1.12:1);
   const offset=variation(0,p.seed,isRoof?112:113)*span;
   const pattern=c.createPattern(material.stone,'repeat')!;
   pattern.setTransform(new DOMMatrix().translate(toX(p.start-offset),toY(0)).scale(span*s/material.stone.width));
   c.save();c.globalAlpha*=isRoof?.66:.6;c.fillStyle=pattern;
   c.fillRect(toX(p.start),toY(0),p.length*s,1300*s);c.restore();
  }
  c.fillStyle={shelf:'#b4a07925',bell:'#38698228',terrace:'#52567c30'}[p.kind];
  c.fillRect(toX(p.start),toY(0),p.length*s,1300*s);
  const recess=c.createLinearGradient(0,toY(isRoof?p.entry-200:p.entry),0,toY(isRoof?p.entry:p.entry+250));recess.addColorStop(0,'#07192a00');recess.addColorStop(1,'#07192a50');fillPath(c,shape,recess);
  const lip=isRoof?ceiling:floor;
  c.beginPath();c.moveTo(lip[0],lip[1]);for(let i=2;i<lip.length;i+=2)c.lineTo(lip[i],lip[i+1]);
  c.lineJoin='round';c.lineCap='round';
  for(const [width,color] of (isRoof?[[24,'#102e4119'],[12,'#102e412a'],[5,'#102e4140']]:[[13,'#e3d9ae13'],[5,'#e3d9ae24']]) as [number,string][]){
   c.lineWidth=width*s;c.strokeStyle=color;c.stroke();
  }
  c.restore();
 }
 // Recessed rounded rims define real ceiling/floor edges and their carved ledges.
 for(const [points,isRoof]of [[ceiling,true],[floor,false]] as const){
  const rim=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);rim.addColorStop(0,'#a1acb500');rim.addColorStop(.12,isRoof?'#06263d88':'#b2aca565');rim.addColorStop(.8,isRoof?'#06263d99':'#b2aca550');rim.addColorStop(1,'#a1acb500');
  c.beginPath();for(let i=0;i<points.length;i+=2)i&&(!isRoof||Math.abs(points[i+1]-roof[i+1])>3*s)?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);c.strokeStyle=rim;c.lineWidth=(isRoof?4:2.2)*s;c.lineJoin='round';c.lineCap='round';c.stroke();
 }
 // Sparse embedded growth forms small irregular clusters, rather than a repeating light strip.
 for(let i=0;i<Math.ceil(p.length/420);i++){
  if(variation(i,p.seed,101)<.45)continue;const wx=p.start+130+i*420+variation(i,p.seed,102)*100;if(wx>p.start+p.length-80)continue;const w=passageWalls(p,wx),side=variation(i,p.seed,103)>.5;if(side&&w.roofAmount<.5)continue;const xx=toX(wx),yy=toY(side?w.ceiling-4:w.floor+4);
  for(let j=0;j<3;j++)dot(c,xx+(j-1)*4*s,yy+Math.sin(j*2+i)*3*s,(1+variation(j+i,p.seed,104))*s,1.5*s,'#8ad6bd50');
 }
 c.restore();
}

type CaveTile={canvas:HTMLCanvasElement;left:number;width:number};
type CaveArt={canvas:HTMLCanvasElement;left:number;top:number;width:number;height:number;textured:boolean;tiles:CaveTile[];next:number;density:number};
const cached=new WeakMap<Passage,CaveArt>(),pending=new Map<Passage,()=>void>();
let preparing=true;
export function suspendPassageArt(){
 preparing=false;
 for(const cancel of pending.values())cancel();
 pending.clear();
}
export function resumePassageArt(passages:readonly Passage[]){
 if(preparing)return;
 preparing=true;
 for(const passage of passages)preparePassage(passage);
}
function bakePassage(p:Passage){
 const padding=p.length*.1+32,left=p.start-padding,width=p.length+padding*2;
 let top=Infinity,bottom=-Infinity;
 for(let i=0;i<=84;i++){const w=passageWalls(p,p.start+i*p.length/84);top=Math.min(top,w.roofTop);bottom=Math.max(bottom,w.rockBottom,w.ground)}
 top-=40;bottom+=40;const height=bottom-top;
 const targetDensity=Math.min(1.5,4094/height,Math.sqrt(2000000/(width*height)));
 const density=Math.max(1,Math.floor(targetDensity*512))/512;
 // A small complete preview prevents an invisible shell while detailed tiles warm ahead.
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(width*.22);canvas.height=Math.ceil(height*.22);
 const c=canvas.getContext('2d')!;c.scale(.22,.22);paintPassage(p,c,x=>x-left,y=>y-top,1);
 const art:CaveArt={canvas,left,top,width,height,textured:caveMaterialReady(),tiles:[],next:0,density};cached.set(p,art);return art;
}
/** One bounded tile per idle task avoids baking a whole long cave in a gameplay frame. */
export function preparePassage(p:Passage){
 if(!preparing||pending.has(p))return;let art=cached.get(p);
 if(art&&art.textured===caveMaterialReady()&&art.next>=art.width)return;
 const paint=(deadline?:IdleDeadline)=>{
  if(deadline&&!deadline.didTimeout&&deadline.timeRemaining()<4){schedule();return}
  if(!art||art.textured!==caveMaterialReady()){art=bakePassage(p);schedule();return}
  const width=Math.min(512,art.width-art.next),left=art.left+art.next,pad=16;
  if(width>0){
   const canvas=document.createElement('canvas');canvas.width=Math.ceil((width+pad*2)*art.density);canvas.height=Math.ceil(art.height*art.density);
   const c=canvas.getContext('2d')!;c.scale(art.density,art.density);paintPassage(p,c,x=>x-left+pad,y=>y-art!.top,1);
   art.tiles.push({canvas,left,width});art.next+=width;
  }
  if(art.next<art.width)schedule();else pending.delete(p);
 };
 const schedule=()=>{
  if(typeof window.requestIdleCallback==='function'){
   const id=window.requestIdleCallback(paint,{timeout:1000});pending.set(p,()=>window.cancelIdleCallback(id));
  }else{
   const id=window.setTimeout(paint,16);pending.set(p,()=>window.clearTimeout(id));
  }
 };schedule();
}
export function drawPassage(p:Passage,toX:(x:number)=>number,toY:(y:number)=>number,s:number,t:number){
 let art=cached.get(p);if(!art)art=bakePassage(p);preparePassage(p);
 const x=toX(art.left),y=toY(art.top),width=art.width*s,height=art.height*s;
 if(x+width<0||x>W||y+height<0||y>H)return;
 // Upload and resample only the visible part of a long cave texture.
 const left=Math.max(0,x),top=Math.max(0,y),right=Math.min(W,x+width),bottom=Math.min(H,y+height);
 // Adjacent translucent tiles must share a backing-pixel edge. Use the
 // padded source beyond that edge to preserve the world-space texture phase.
 const {a,e}=ctx.getTransform();
 const snap=(v:number)=>(Math.round(v*a+e)-e)/a;
 const previewLeft=art.next===0?left:Math.max(left,snap(toX(art.left+art.next)));
 if(art.next<art.width&&right>previewLeft&&bottom>top)ctx.drawImage(art.canvas,(previewLeft-x)/width*art.canvas.width,(top-y)/height*art.canvas.height,(right-previewLeft)/width*art.canvas.width,(bottom-top)/height*art.canvas.height,previewLeft,top,right-previewLeft,bottom-top);
 // Detailed tiles replace the preview without changing any silhouettes or positions.
 for(const tile of art.tiles){
  const tx=toX(tile.left),tw=tile.width*s,l=Math.max(left,snap(tx)),r=Math.min(right,snap(tx+tw));if(r<=l)continue;
  const d=art.density;
  ctx.drawImage(tile.canvas,(16+(l-tx)/s)*d,(top-y)/s*d,(r-l)/s*d,(bottom-top)/s*d,l,top,r-l,bottom-top);
 }
 // Only drifting suspended particles need to be painted on every frame.
 for(let i=0;i<Math.round(6*renderDetail());i++){
  const wx=p.start+((i*167+t*(4+variation(i,p.seed,19)*5))%p.length),cy=passageCenter(p,wx)+Math.sin(i*7+t*.3)*p.gap*.25;
  const px=toX(wx),py=toY(cy);if(px>=0&&px<=W&&py>=0&&py<=H)dot(ctx,px,py,s,s,'#c7fbe026');
 }
}
