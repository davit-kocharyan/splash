import {cliffFace} from './materials';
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
 const darkness=c.createLinearGradient(toX(p.start),0,toX(p.start+p.length),0);
 const stops=[{at:0,alpha:0},{at:.1,alpha:.3},{at:.28,alpha:.69},{at:.72,alpha:.72},{at:.9,alpha:.32},{at:1,alpha:0}];
 for(const shaft of p.shafts){
  for(const offset of [-1.65,-1,0,1,1.65])stops.push({at:shaft.u+offset*shaft.half/p.length,alpha:Math.abs(offset)>1?.55:0});
 }
 for(const stop of stops.sort((a,b)=>a.at-b.at)){
  const w=passageWalls(p,p.start+p.length*stop.at);
  darkness.addColorStop(stop.at,`rgba(4,27,47,${stop.alpha*w.roofAmount})`);
 }
 fillPath(c,inside,darkness as unknown as string);
 c.save();c.beginPath();traceRock(c,inside);c.clip();
 // Dim distant folds suggest a cavern behind the route, without fake collidable rocks.
 for(let i=0;i<3;i++){const x=p.start+p.length*(.24+i*.25),w=passageWalls(p,x),xx=toX(x),cy=toY((w.ceiling+w.floor)/2),rx=p.length*s*(.13+variation(i,p.seed,91)*.05),ry=(w.floor-w.ceiling)*s*.75;const g=c.createRadialGradient(xx,cy,0,xx,cy,Math.max(rx,ry));g.addColorStop(0,'#0012202d');g.addColorStop(1,'#00122000');c.fillStyle=g;c.beginPath();c.ellipse(xx,cy,rx,ry,-.12+i*.1,0,Math.PI*2);c.fill()}
 for(const u of [.08,.40,.88]){
  const wx=p.start+(u+.05*variation(Math.round(100*u),p.seed,121))*p.length,w=passageWalls(p,wx);
  if(w.roofAmount<.8)continue;
  const x=toX(wx),top=toY(w.ceiling)-24*s,bottom=toY(w.floor)+32*s,mid=(top+bottom)/2,width=(55+35*variation(Math.round(u*100),p.seed,122))*s;
  const shade=c.createLinearGradient(x-width,0,x+width*1.8,0);
  shade.addColorStop(0,'#163c5090');shade.addColorStop(.35,'#4165768c');shade.addColorStop(1,'#16384a80');
  c.beginPath();c.moveTo(x-width,top);c.bezierCurveTo(x+width*.15,mid,x-width*.35,mid,x-width*1.3,bottom);
  c.lineTo(x+width*1.7,bottom);c.bezierCurveTo(x+width*.45,mid,x+width*.65,mid,x+width*1.9,top);c.closePath();c.fillStyle=shade;c.fill();
 }
 c.restore();
 // Large painted cliff faces break up the shell; clipping keeps every visible rock
 // inside the exact collidable boundary. These are cached once, never tiled per frame.
 for(const isRoof of [true,false]){
  const shape=isRoof?roofShape:floorShape;c.save();c.beginPath();traceRock(c,shape);c.clip();
  const stone=c.createLinearGradient(0,toY(120),0,toY(950));stone.addColorStop(0,'#667780');stone.addColorStop(.5,'#425260');stone.addColorStop(1,'#303d4b');fillPath(c,shape,stone as unknown as string);
  if(caveMaterialReady()){
   // Each shell shares a continuous section of cliff. Mirror adjoining panels to
   // preserve the rock grain across the seams of even the longest galleries.
   const span=isRoof?1110:870,offset=variation(0,p.seed,isRoof?112:113)*span;
   for(let i=0;i*span-offset<p.length;i++){
    const x=toX(p.start+i*span-offset),top=toY(isRoof?65:300);
    c.save();c.translate(x+(i%2?span*s:0),top);c.scale(i%2?-1:1,1);
    c.drawImage(cliffFace,0,0,span*s,(isRoof?1050:970)*s);c.restore();
   }
  }
  const recess=c.createLinearGradient(0,toY(isRoof?p.entry-200:p.entry),0,toY(isRoof?p.entry:p.entry+250));recess.addColorStop(0,'#07192a00');recess.addColorStop(1,'#07192a50');fillPath(c,shape,recess as unknown as string);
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
