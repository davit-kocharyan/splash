import {rockBand,rockBandPoint,rockCreases} from './cave-geology';
import {ctx,W,H} from './art';
import {renderDetail} from './render-quality';
import {caveMaterialReady} from './materials';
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
/** Broad weathered rock faces and recessed water conform to the shared collision profiles. */
function paintPassage(p:Passage,c:CanvasRenderingContext2D,toX:(x:number)=>number,toY:(y:number)=>number,s:number,detailed=true){
 const ceiling:number[]=[],floor:number[]=[],roof:number[]=[],base:number[]=[],samples=Math.max(84,Math.ceil(p.length/18));
 for(let i=0;i<=samples;i++){const wx=p.start+i*p.length/samples,x=toX(wx),w=passageWalls(p,wx);ceiling.push(x,toY(w.ceiling));floor.push(x,toY(w.floor));roof.push(x,toY(w.roofTop));base.push(x,toY(w.rockBottom))}
 const reverse=(points:number[])=>{const out:number[]=[];for(let i=points.length-2;i>=0;i-=2)out.push(points[i],points[i+1]);return out};
 const roofShape=[...roof,...reverse(ceiling)],floorShape=[...floor,...reverse(base)],inside=[...ceiling,...reverse(floor)];
 c.save();
 for(let i=0;i<6;i++){const wx=p.start+(i+.5)*p.length/6,w=passageWalls(p,wx);contactShadow(c,toX(wx),toY(w.ground)+3*s,p.length*s*.17,(p.raised?22:11)*s,p.raised?.12:.22)}
 // Open-water blue fades into a deep interior, then back out at the far mouth.
 const darkness=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);darkness.addColorStop(0,'#052e4200');darkness.addColorStop(.1,'#06283c45');darkness.addColorStop(.3,'#021728b8');darkness.addColorStop(.7,'#021728c9');darkness.addColorStop(.92,'#06283c45');darkness.addColorStop(1,'#052e4200');fillPath(c,inside,darkness as unknown as string);
 c.save();c.beginPath();traceRock(c,inside);c.clip();
 // Dim distant folds suggest a cavern behind the route, without fake collidable rocks.
 for(let i=0;i<3;i++){const x=p.start+p.length*(.24+i*.25),w=passageWalls(p,x),xx=toX(x),cy=toY((w.ceiling+w.floor)/2),rx=p.length*s*(.13+variation(i,p.seed,91)*.05),ry=(w.floor-w.ceiling)*s*.75;const g=c.createRadialGradient(xx,cy,0,xx,cy,Math.max(rx,ry));g.addColorStop(0,'#0012202d');g.addColorStop(1,'#00122000');c.fillStyle=g;c.beginPath();c.ellipse(xx,cy,rx,ry,-.12+i*.1,0,Math.PI*2);c.fill()}
 c.restore();
 const palettes=[['#617d7c','#476c73','#2d5365','#16394e'],['#1b3b4a','#294d59','#3a626b','#5b7d7c']],cuts=[0,.2,.46,.73,1];
 for(const isRoof of [true,false]){
  const shape=isRoof?roofShape:floorShape;c.save();c.beginPath();traceRock(c,shape);c.clip();
  for(let band=0;band<cuts.length-1;band++){
   const raw=rockBand(p,isRoof,cuts[band],cuts[band+1]),points=raw.map((v,i)=>i%2?toY(v):toX(v)),color=palettes[isRoof?0:1][band];
   fillPath(c,points,color);const shade=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);shade.addColorStop(0,'#c1e0cd1a');shade.addColorStop(.3,'#0b2c3c0a');shade.addColorStop(.58,'#08263724');shade.addColorStop(1,'#8dbaad12');fillPath(c,points,shade as unknown as string);
  }
  // A few large water-worn hollows replace the former grid of small stones.
  for(let i=0;i<Math.ceil(p.length/280);i++){
   const wx=p.start+95+i*280+variation(i,p.seed,isRoof?93:94)*110;if(wx>p.start+p.length-45)continue;
   const w=passageWalls(p,wx),thickness=isRoof?w.ceiling-w.roofTop:w.rockBottom-w.floor,xx=toX(wx),yy=toY(rockBandPoint(p,wx,.45,isRoof)),rx=(48+variation(i,p.seed,95)*58)*s,ry=Math.min(30,thickness*.25)*s;
   if(ry<3*s)continue;const hollow=c.createRadialGradient(xx-rx*.12,yy-ry*.2,0,xx,yy,rx);hollow.addColorStop(0,'#092a3c27');hollow.addColorStop(.65,'#163a4610');hollow.addColorStop(1,'#163a4600');c.fillStyle=hollow;c.beginPath();c.ellipse(xx,yy,rx,ry,-.12,0,Math.PI*2);c.fill();
  }
  if(detailed)for(const crease of rockCreases(p)){
   if(crease.roof!==isRoof)continue;const x=toX(crease.x),a=toY(rockBandPoint(p,crease.x,crease.depth,isRoof)),b=toY(rockBandPoint(p,crease.x,.84,isRoof));c.beginPath();c.moveTo(x-crease.width*s*.3,a);c.bezierCurveTo(x+crease.width*s*.4,a+(b-a)*.25,x-crease.width*s*.2,a+(b-a)*.65,x+crease.width*s*.35,b);c.strokeStyle='#0b293c45';c.lineWidth=1.3*s;c.lineCap='round';c.stroke();
  }
  c.restore();
 }
 // Recessed rounded rims define real ceiling/floor edges and their carved ledges.
 for(const [points,isRoof]of [[ceiling,true],[floor,false]] as const){
  const rim=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);rim.addColorStop(0,'#739c9c00');rim.addColorStop(.12,isRoof?'#06263d88':'#87a69c65');rim.addColorStop(.8,isRoof?'#06263d99':'#87a69c50');rim.addColorStop(1,'#739c9c00');
  c.beginPath();for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);c.strokeStyle=rim;c.lineWidth=(isRoof?4:2.2)*s;c.lineJoin='round';c.lineCap='round';c.stroke();
 }
 // Sparse embedded growth forms small irregular clusters, rather than a repeating light strip.
 for(let i=0;i<Math.ceil(p.length/420);i++){
  if(variation(i,p.seed,101)<.45)continue;const wx=p.start+130+i*420+variation(i,p.seed,102)*100;if(wx>p.start+p.length-80)continue;const w=passageWalls(p,wx),side=variation(i,p.seed,103)>.5,xx=toX(wx),yy=toY(side?w.ceiling-4:w.floor+4);
  for(let j=0;j<3;j++)dot(c,xx+(j-1)*4*s,yy+Math.sin(j*2+i)*3*s,(1+variation(j+i,p.seed,104))*s,1.5*s,'#8ad6bd50');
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
