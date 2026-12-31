import {ctx,W,H} from './art';
import {renderDetail} from './render-quality';
import {caveMaterial,caveMaterialReady} from './materials';
import {contactShadow} from './lighting';
import {variation} from './terrain';
import {passageCenter,passageHalfGap,passageWalls,type Passage} from './endless';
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
function fillPath(c:CanvasRenderingContext2D,points:number[],fill:string,stroke?:string,width=1){c.beginPath();traceRock(c,points);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}

function dot(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
/** Geometry and collisions still share the same world-space wall profiles. */
function paintPassage(p:Passage,c:CanvasRenderingContext2D,toX:(x:number)=>number,toY:(y:number)=>number,s:number,detailed=true){
 const ceiling:number[]=[],floor:number[]=[],roof:number[]=[],base:number[]=[];
 const samples=Math.max(84,Math.ceil(p.length/18));
 for(let i=0;i<=samples;i++){
  const wx=p.start+i*p.length/samples,x=toX(wx),w=passageWalls(p,wx);
  ceiling.push(x,toY(w.ceiling));floor.push(x,toY(w.floor));roof.push(x,toY(w.roofTop));base.push(x,toY(w.rockBottom));
 }
 const reverse=(points:number[])=>{const result:number[]=[];for(let i=points.length-2;i>=0;i-=2)result.push(points[i],points[i+1]);return result};
 const roofShape=[...roof,...reverse(ceiling)],floorShape=[...floor,...reverse(base)],inside=[...ceiling,...reverse(floor)];
 const topY=Math.min(...roof.filter((_,i)=>i%2===1)),bottomY=Math.max(...base.filter((_,i)=>i%2===1));
 const trace=(points:number[])=>traceRock(c,points);
 c.save();
 // Broad, soft ground contact is stronger for a seated cave and dispersed below an arch.
 for(let i=0;i<6;i++){const wx=p.start+(i+.5)*p.length/6,w=passageWalls(p,wx);contactShadow(c,toX(wx),toY(w.ground)+3*s,p.length*s*.17,(p.raised?22:11)*s,p.raised?.13:.24)}
 // Darkness fades out before either mouth instead of ending on a rectangular water seam.
 const darkness=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);
 darkness.addColorStop(0,'#00152700');darkness.addColorStop(.12,'#00182d35');darkness.addColorStop(.37,'#00162b8c');darkness.addColorStop(.68,'#00162b9a');darkness.addColorStop(.9,'#00182d35');darkness.addColorStop(1,'#00152700');fillPath(c,inside,darkness as unknown as string);
 const stone=c.createLinearGradient(0,toY(p.entry-p.gap),0,toY(p.entry+p.gap));stone.addColorStop(0,'#7c858b');stone.addColorStop(.4,'#4a5969');stone.addColorStop(1,'#233b50');
 fillPath(c,roofShape,stone as unknown as string);fillPath(c,floorShape,stone as unknown as string);c.shadowBlur=0;c.shadowOffsetY=0;
 c.save();c.beginPath();trace(roofShape);trace(floorShape);c.clip();
 const material=detailed?caveMaterial(c,s,p.seed,toX(p.start),toY(0)):null;if(material){c.fillStyle=material;c.fillRect(toX(p.start)-4*s,topY,p.length*s+8*s,bottomY-topY)}
 // Local face shading gives each formation its own volume instead of repeating reef props.
 const shade=c.createLinearGradient(0,toY(p.entry-p.gap),0,toY(p.entry+p.gap));shade.addColorStop(0,'#c4d5d31a');shade.addColorStop(.4,'#0b2a4160');shade.addColorStop(1,'#071f3978');c.fillStyle=shade;c.fillRect(toX(p.start)-4*s,topY,p.length*s+8*s,bottomY-topY);
 // Irregular embedded blocks and mineral seams give the shell its own structure.
 for(let i=0;i<Math.ceil(p.length/115);i++){
  if(variation(i,p.seed,40)<.22)continue;
  const wx=p.start+35+i*115+variation(i,p.seed,41)*50;if(wx>p.start+p.length-20)continue;
  const w=passageWalls(p,wx),side=i%2?1:-1,x=toX(wx),inner=side<0?w.ceiling:w.floor,outer=side<0?w.roofTop:w.rockBottom;
  const y=toY(inner+(outer-inner)*(.2+variation(i,p.seed,42)*.5)),rx=(28+variation(i,p.seed,43)*38)*s,ry=(16+variation(i,p.seed,44)*21)*s;
  const face=c.createLinearGradient(x-rx,y-ry,x+rx,y+ry);face.addColorStop(0,'#c1cdcb32');face.addColorStop(.4,'#64768119');face.addColorStop(1,'#061d3657');
  fillPath(c,[x-rx,y,x-rx*.7,y-ry*.8,x+rx*.15,y-ry,x+rx,y-ry*.15,x+rx*.7,y+ry,x-rx*.4,y+ry*.7],face as unknown as string,'#102d433a',1*s);
 }
 c.restore();
 // Real collidable ledges have a worn lip and a darker stone face behind it.
 for(const feature of p.features){
  c.beginPath();for(let i=0;i<=16;i++){
   const wx=p.start+feature.u*p.length+(i/16-.5)*feature.width*1.7,w=passageWalls(p,wx),x=toX(wx),y=toY(feature.side<0?w.ceiling:w.floor);
   if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
  }
  c.strokeStyle=feature.side<0?'#203b4fa0':'#b0beb45e';c.lineWidth=2.5*s;c.stroke();
 }
 // Subtle, feathered ambient occlusion sits behind the inner roof and floor.
 for(const points of [ceiling,floor]){
  c.save();c.beginPath();trace(inside);c.clip();c.beginPath();for(let i=8;i<points.length-8;i+=2)i===8?c.moveTo(points[i],points[i+1]):c.lineTo(points[i],points[i+1]);c.strokeStyle='#06263f75';c.lineWidth=4*s;c.stroke();c.restore();
 }
 // Uneven, sparse bioluminescent growth guides the route without a repeated light strip.
 for(let i=0;i<Math.floor(p.length/95);i++){
  if(variation(i,p.seed,11)<.45)continue;
  const wx=p.start+55+i*95+variation(i,p.seed,12)*55;if(wx>p.start+p.length-40)continue;
  const cy=passageCenter(p,wx),gap=passageHalfGap(p,wx),dir=variation(i,p.seed,13)>.5?1:-1,x=toX(wx),y=toY(cy+dir*(gap-6));
  const glow=c.createRadialGradient(x,y,0,x,y,10*s);glow.addColorStop(0,'#8affd54a');glow.addColorStop(1,'#8affd500');dot(c,x,y,10*s,10*s,glow as unknown as string);dot(c,x,y,(1.5+variation(i,p.seed,15))*s,2.4*s,'#a1f6d0');
 }
 // A few dedicated slate pebbles blend the mouth into the sand without reef sprites.
 for(const wx of [p.start+18,p.start+p.length-20]){
  const w=passageWalls(p,wx),x=toX(wx),y=toY(w.rockBottom);
  for(let i=0;i<3;i++){const r=(11+variation(i,p.seed,22)*13)*s,xx=x+(i-1)*19*s;const g=c.createLinearGradient(xx-r,y-r,xx+r,y);g.addColorStop(0,'#8e9a9f');g.addColorStop(1,'#31475c');fillPath(c,[xx-r,y,xx-r*.8,y-r*.7,xx-r*.1,y-r,xx+r*.7,y-r*.7,xx+r,y],g as unknown as string,'#293f5260',.7*s)}
 }
 c.restore();
}

type CaveTile={canvas:HTMLCanvasElement;left:number;width:number};
type CaveArt={canvas:HTMLCanvasElement;left:number;top:number;width:number;height:number;textured:boolean;tiles:CaveTile[];next:number;density:number};
const cached=new WeakMap<Passage,CaveArt>(),pending=new WeakSet<Passage>();
function bakePassage(p:Passage){
 const padding=p.length*.1+32,left=p.start-padding,width=p.length+padding*2;
 let top=Infinity,bottom=-Infinity;
 for(let i=0;i<=84;i++){const w=passageWalls(p,p.start+i*p.length/84);top=Math.min(top,w.roofTop);bottom=Math.max(bottom,w.rockBottom,w.ground)}
 top-=40;bottom+=40;const height=bottom-top,density=Math.min(1.5,4094/height,Math.sqrt(2000000/(width*height)));
 // A small complete preview prevents an invisible shell while detailed tiles warm ahead.
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(width*.22);canvas.height=Math.ceil(height*.22);
 const c=canvas.getContext('2d')!;c.scale(.22,.22);paintPassage(p,c,x=>x-left,y=>y-top,1,false);
 const art:CaveArt={canvas,left,top,width,height,textured:caveMaterialReady(),tiles:[],next:0,density};cached.set(p,art);return art;
}
/** One bounded tile per idle task avoids baking a whole long cave in a gameplay frame. */
export function preparePassage(p:Passage){
 if(pending.has(p))return;let art=cached.get(p);
 if(art&&art.textured===caveMaterialReady()&&art.next>=art.width)return;
 pending.add(p);
 const paint=()=>{
  if(!art||art.textured!==caveMaterialReady())art=bakePassage(p);
  const width=Math.min(512,art.width-art.next),left=art.left+art.next,pad=16;
  if(width>0){
   const canvas=document.createElement('canvas');canvas.width=Math.ceil((width+pad*2)*art.density);canvas.height=Math.ceil(art.height*art.density);
   const c=canvas.getContext('2d')!;c.scale(art.density,art.density);paintPassage(p,c,x=>x-left+pad,y=>y-art!.top,1);
   art.tiles.push({canvas,left,width});art.next+=width;
  }
  if(art.next<art.width)schedule();else pending.delete(p);
 };
 const schedule=()=>{if('requestIdleCallback' in window)window.requestIdleCallback(paint,{timeout:1000});else setTimeout(paint,16)};schedule();
}
export function drawPassage(p:Passage,toX:(x:number)=>number,toY:(y:number)=>number,s:number,t:number){
 let art=cached.get(p);if(!art)art=bakePassage(p);preparePassage(p);
 const x=toX(art.left),y=toY(art.top),width=art.width*s,height=art.height*s;
 if(x+width<0||x>W||y+height<0||y>H)return;
 // Upload and resample only the visible part of a long cave texture.
 const left=Math.max(0,x),top=Math.max(0,y),right=Math.min(W,x+width),bottom=Math.min(H,y+height);
 const previewLeft=Math.max(left,toX(art.left+art.next));
 if(right>previewLeft&&bottom>top)ctx.drawImage(art.canvas,(previewLeft-x)/width*art.canvas.width,(top-y)/height*art.canvas.height,(right-previewLeft)/width*art.canvas.width,(bottom-top)/height*art.canvas.height,previewLeft,top,right-previewLeft,bottom-top);
 // Detailed tiles replace the preview without changing any silhouettes or positions.
 for(const tile of art.tiles){
  const tx=toX(tile.left),tw=tile.width*s,l=Math.max(0,tx),r=Math.min(W,tx+tw);if(r<=l)continue;
  const d=art.density;
  ctx.drawImage(tile.canvas,(16+(l-tx)/s)*d,(top-y)/s*d,(r-l)/s*d,(bottom-top)/s*d,l,top,r-l,bottom-top);
 }
 // Only drifting suspended particles need to be painted on every frame.
 for(let i=0;i<Math.round(6*renderDetail());i++){
  const wx=p.start+((i*167+t*(4+variation(i,p.seed,19)*5))%p.length),cy=passageCenter(p,wx)+Math.sin(i*7+t*.3)*p.gap*.25;
  const px=toX(wx),py=toY(cy);if(px>=0&&px<=W&&py>=0&&py<=H)dot(ctx,px,py,s,s,'#c7fbe026');
 }
}
