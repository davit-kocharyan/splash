// Node + ImageMagick. Coordinates refer to the original painted 372 x 302 portraits.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const publicDir=fileURLToPath(new URL('../public/',import.meta.url));
const width=372,height=302,frames=32,columns=8;
const atlas=execFileSync('magick',[path.join(publicDir,'fish-atlas-v2.webp'),'-depth','8','rgba:-'],{maxBuffer:10_000_000});

// Each outline isolates a painted appendage. The hinge is in the socket;
// angle is the rotation in degrees and tuck shortens the projected reach.
const fin=(outline,x,y,angle,tuck,phase=0)=>({outline,x,y,angle,tuck,phase});
const rigs={
 clown:[
  fin('M0 82 H86 Q91 119 108 139 L106 207 Q88 226 80 246 H0 Z',105,173,5,.11),
  fin('M246 202 C245 189 233 174 221 164 C201 135 177 146 168 162 C151 186 158 215 178 232 Q201 248 225 225 Q237 212 246 210 Z',240,200,5,.075,1.4)],
 flying:[
  fin('M0 112 H48 L92 166 L93 190 L38 249 H0 Z',92,178,3.6,.10),
  {...fin('M42 37 Q111 7 241 98 Q262 117 269 134 Q271 141 257 146 C216 155 177 168 146 154 Q109 141 85 108 Q62 74 42 49 Z',264,138,3.1,.035,.65),wing:true},
  {...fin('M266 178 Q270 182 260 194 C222 227 148 277 79 274 Q66 271 74 260 C103 223 124 194 157 184 Q189 173 226 177 Q257 173 266 178 Z',261,183,-2.7,.043,.81),wing:true}],
 puffer:[
  fin('M8 97 H57 L84 145 L86 181 L54 225 H7 Z',82,166,4,.09),
  fin('M211 163 Q211 172 207 179 Q193 192 181 199 C159 212 144 193 141 174 Q134 140 151 131 Q165 123 180 136 Q196 148 210 159 Z',207,166,4.2,.08,1.6)],
 sword:[
  fin('M0 105 Q42 117 61 174 L60 193 Q39 242 0 268 Z',58,184,3.5,.088),
  fin('M203 194 Q205 201 196 208 Q158 251 106 258 L99 252 Q122 231 144 205 Q151 193 174 194 Q193 189 203 194 Z',197,199,3.5,.055,1)],
 angler:[
  fin('M0 77 H54 Q79 87 98 132 L104 178 Q82 216 52 224 H0 Z',99,157,4.2,.09),
  fin('M213 186 Q221 198 210 213 Q193 246 168 247 C143 248 128 225 132 197 Q132 173 154 170 Q185 165 213 186 Z',208,197,3.8,.06,1.2),
  {...fin('M203 72 V0 H372 V143 H338 Q325 133 316 134 Q309 123 303 115 Q284 88 258 82 Q244 77 235 76 L232 86 Q221 94 211 89 Z',220,85,0,0),lure:true}],
 eel:[],
 dolphin:[
  fin('M6 129 Q47 126 90 158 L96 177 Q70 218 18 237 L4 235 Z',92,170,4.8,.065),
  fin('M250 144 Q255 156 242 176 Q222 211 178 225 Q154 234 157 219 Q176 196 187 169 Q192 153 213 144 Q235 135 250 144 Z',245,151,3.8,.045,1.4)]
};

const count=width*height;
function extractFrame(index){
 const x=index%4*384+6,y=Math.floor(index/4)*512+112,frame=Buffer.alloc(count*4);
 for(let row=0;row<height;row++){
  const at=((y+row)*1536+x)*4;
  atlas.copy(frame,row*width*4,at,at+width*4);
 }
 return frame;
}
function cutLayers(source,parts){
 const masks=parts.map(p=>execFileSync('magick',['-size',width+'x'+height,'xc:black','-fill','white','-draw',"path '"+p.outline+"'",'-depth','8','gray:-']));
 for(const [n,part] of parts.entries()){
  if(!part.wing)continue;
  // The fins behind Skye's blue wings are gold; keep those on the body plate.
  for(let i=0;i<count;i++){
   const [r,g,b]=source.subarray(i*4,i*4+3);
   if(r>b*1.12&&g>b*1.08)masks[n][i]=0;
  }
 }
 const body=Buffer.from(source),missing=new Uint8Array(count),owner=new Int32Array(count).fill(-1),queue=new Int32Array(count);
 const lureIndex=parts.findIndex(part=>part.lure);
 let head=0,end=0;
 for(let i=0;i<count;i++){
  const lureMask=lureIndex>=0?masks[lureIndex][i]:0;
  if(lureMask){
   // Open water lies behind the lure. Never extend forehead pigment into that gap.
   body[i*4+3]=Math.round(body[i*4+3]*(1-lureMask/255));
  }else if(source[4*i+3]>=2&&masks.some(mask=>mask[i]>=16)){
   missing[i]=1;continue;
  }
  owner[i]=i;queue[end++]=i;
 }
 while(head<end){
  const i=queue[head++],x=i%width;
  for(const j of [x?i-1:-1,x<width-1?i+1:-1,i-width,i+width]){
   if(j<0||j>=count||owner[j]>=0)continue;
   owner[j]=owner[i];queue[end++]=j;
  }
 }
 // Only a narrow rim of the plate is ever revealed. Diffuse adjacent pigment
 // in premultiplied alpha so an exposed rim cannot inherit block-shaped edges.
 const plate=new Float32Array(count*4);
 for(let i=0;i<count;i++){
  const from=owner[i]*4,alpha=body[from+3]/255;
  for(let c=0;c<3;c++)plate[i*4+c]=body[from+c]*alpha;
  plate[i*4+3]=alpha;
 }
 for(let pass=0;pass<60;pass++){
  for(let i=width+1;i<count-width-1;i++){
   if(!missing[i])continue;
   const at=i*4;
   for(let c=at;c<at+4;c++)plate[c]=(plate[c-4]+plate[c+4]+plate[c-width*4]+plate[c+width*4])*.25;
  }
 }
 for(let i=0;i<count;i++)if(missing[i]){
  const at=i*4,alpha=plate[at+3];
  for(let c=0;c<3;c++)body[at+c]=alpha?Math.round(plate[at+c]/alpha):0;
  body[at+3]=Math.round(255*alpha);
 }
 const layers=parts.map((part,n)=>{
  const pixels=Buffer.from(source);
  let left=width,right=0,top=height,bottom=0;
  for(let i=0;i<count;i++){
   pixels[i*4+3]=Math.round(pixels[i*4+3]*masks[n][i]/255);
   const x=i%width,y=Math.floor(i/width);
   if(part.lure&&x>270){
    const bulb=smooth((29-Math.hypot(x-327,y-78))/4);
    const stem=y<58?smooth((pixels[i*4+3]-145)/85):0;
    pixels[i*4+3]=Math.round(pixels[i*4+3]*Math.max(bulb,stem));
   }
   if(!pixels[i*4+3])continue;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  return {...part,pixels,left:Math.max(0,left-22),right:Math.min(width-1,right+22),top:Math.max(0,top-22),bottom:Math.min(height-1,bottom+22)};
 });
 return {body,layers};
}

// Bilinear sampling and compositing in premultiplied alpha keep fine edges clean.
function paint(target,at,texture,x,y){
 if(x<0||y<0||x>=width-1||y>=height-1)return;
 const col=Math.floor(x),row=Math.floor(y),fx=x-col,fy=y-row;
 let a=0,r=0,g=0,b=0;
 for(let k=0;k<4;k++){
  const dx=k&1,dy=k>>1,i=((row+dy)*width+col+dx)*4;
  const w=(dx?fx:1-fx)*(dy?fy:1-fy)*texture[i+3];
  a+=w;r+=texture[i]*w;g+=texture[i+1]*w;b+=texture[i+2]*w;
 }
 if(a<.5)return;
 const under=target[at+3]*(1-a/255),out=a+under;
 target[at]=Math.round((r+target[at]*under)/out);
 target[at+1]=Math.round((g+target[at+1]*under)/out);
 target[at+2]=Math.round((b+target[at+2]*under)/out);target[at+3]=Math.round(out);
}
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
for(const [index,[id,parts]] of Object.entries(rigs).entries()){
 const source=extractFrame(index),{body,layers}=cutLayers(source,parts);
 const sheetWidth=width*columns,sheet=Buffer.alloc(sheetWidth*height*(frames/columns)*4);
 for(let frame=0;frame<frames;frame++){
  const phase=2*Math.PI*frame/frames;
  const pose=id==='eel'?Buffer.alloc(count*4):Buffer.from(body);
  if(id==='eel'){
   // The eel's rear spine carries a traveling wave. The shoulders and head stay rigid.
   for(let x=0;x<width;x++){
    const rear=smooth((224-x)/210),lift=rear*7*Math.sin(phase-2.7*rear);
    for(let y=0;y<height;y++)paint(pose,(y*width+x)*4,source,x,y-lift);
   }
  }
  for(const part of layers){
   const beat=Math.sin(phase+part.phase),angle=part.angle*Math.PI/180*beat;
   const cos=Math.cos(angle),sin=Math.sin(angle),reach=1-part.tuck*(.5-.5*Math.cos(phase+part.phase));
   const lift=(1-Math.cos(phase-.12))*.5;
   if(part.lure){
    // The original glow was occluded by the forehead. Rebuild its soft fringe
    // behind the face so a moving bulb never carries that old silhouette.
    const cx=327+9*lift,cy=78-12*lift;
    for(let y=Math.max(0,Math.floor(cy-49));y<=cy+49;y++)for(let x=Math.floor(cx-49);x<Math.min(width,cx+49);x++){
     const fade=smooth((49-Math.hypot(x-cx,y-cy))/25)*smooth((width-1-x)/6);
     if(!fade)continue;
     const at=(y*width+x)*4,front=pose[at+3]/255,behind=.7*fade*(1-front),alpha=front+behind;
     if(!behind)continue;
     for(let c=0;c<3;c++)pose[at+c]=Math.round((pose[at+c]*front+[254,219,139][c]*behind)/alpha);
     pose[at+3]=Math.round(alpha*255);
    }
   }
   for(let y=part.top;y<=part.bottom;y++)for(let x=part.left;x<=part.right;x++){
    const dx=x-part.x,dy=y-part.y;
    let sx=part.x+(dx*cos+dy*sin)/reach,sy=part.y-dx*sin+dy*cos;
    if(part.lure){
     // The forehead socket stays put. The tip and its halo translate together
     // forward and upward, with all flex confined to the stalk between them.
     for(let i=0;i<3;i++){
      const free=smooth((sx-part.x-14)/58);
      sx=x-9*lift*free;sy=y+12*lift*free;
     }
    }
    paint(pose,(y*width+x)*4,part.pixels,sx,sy);
   }
  }
  for(let y=0;y<height;y++){
   const dst=((Math.floor(frame/columns)*height+y)*sheetWidth+frame%columns*width)*4;
   pose.copy(sheet,dst,y*width*4,(y+1)*width*4);
  }
 }
 execFileSync('magick',['-size',sheetWidth+'x'+height*(frames/columns),'-depth','8','rgba:-','-quality','85','-define','webp:alpha-quality=90',path.join(publicDir,'swim-'+id+'-v2.webp')],{input:sheet,maxBuffer:20_000_000});
 console.log('Baked '+id);
}
