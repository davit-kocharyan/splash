import {surfaceWaveLimit} from './surface-waves';
import {waterPalette,type ThemeBlend} from './themes';

// Each row has an equal share of light and dark samples. Neighboring pairs
// balance locally, so the gradient stays smooth even at a small render scale.
export const waterStripWidth=384;
const gradientDepth=1150,crestPadding=surfaceWaveLimit+2;
export const waterStripHeight=crestPadding+gradientDepth+1;
export function writeWaterStrip(pixels:Uint8ClampedArray,world:number){
 const colors=waterPalette(world);
 // Precompute the depth curve once per world. The last two control points
 // coincide, letting the color settle into the abyss with a flat tangent.
 const curve=new Float32Array((gradientDepth+1)*3);
 for(let z=0;z<=gradientDepth;z++){
  const depth=z/gradientDepth,u=1-depth;
  const a=u**4,b=4*depth*u**3,c=6*depth**2*u*u,d=depth**3*(4*u+depth);
  for(let ch=0;ch<3;ch++)curve[z*3+ch]=a*colors[0][ch]+b*colors[1][ch]+c*colors[2][ch]+d*colors[3][ch];
 }
 // Broad, overlapping pockets of clearer water bend the color contours.
 // Integer frequencies make the horizontal join seamless.
 const pockets=new Float32Array(waterStripWidth/2);
 for(let i=0;i<pockets.length;i++){
  const phase=i/pockets.length*Math.PI*2;
  pockets[i]=Math.sin(phase)*34+Math.sin(phase*2+.8)*15+Math.cos(phase*3+.3)*6;
 }
 let random=0x15ab93;
 for(let y=0;y<waterStripHeight;y++){
  const z=Math.max(0,y-crestPadding),depth=z/gradientDepth;
  const haze=16*depth**2*(1-depth)**2;
  const strength=(1+depth*1.7)*Math.min(1,(waterStripHeight-1-y)/24);
  for(let x=0;x<waterStripWidth;x+=2){
   const sample=Math.round(z+pockets[x/2]*haze)*3;
   random=(Math.imul(random,1664525)+1013904223)>>>0;
   const offset=((random+.5)/4294967296*2-1)*strength;
   const index=(y*waterStripWidth+x)*4;
   for(let c=0;c<3;c++){
    pixels[index+c]=Math.round(curve[sample+c]+offset);
    pixels[index+4+c]=Math.round(curve[sample+c]-offset);
   }
   pixels[index+3]=pixels[index+7]=255;
  }
 }
}

const patterns=new Map<number,CanvasPattern>();
function waterPattern(ctx:CanvasRenderingContext2D,world:number){
 let pattern=patterns.get(world);
 if(!pattern){
  const strip=document.createElement('canvas');
  strip.width=waterStripWidth;strip.height=waterStripHeight;
  const source=strip.getContext('2d',{alpha:false})!;
  const image=source.createImageData(strip.width,strip.height);
  writeWaterStrip(image.data,world);
  source.putImageData(image,0,0);
  // Never sample the shallow first row across the bottom edge of a deep pocket.
  pattern=ctx.createPattern(strip,'repeat-x')!;
  patterns.set(world,pattern);
 }
 return pattern;
}

// Called inside the waterline clip. Share a strip across the viewport and
// keep it still relative to the surface as the camera changes depth.
export function drawWaterGradient(ctx:CanvasRenderingContext2D,width:number,height:number,surface:number,scale:number,blend:ThemeBlend,scroll=0){
 // Cover the tallest wave even on a short landscape viewport.
 const origin=surface-crestPadding*scale;
 const pixelHeight=scale;
 const bottom=origin+waterStripHeight*pixelHeight;
 ctx.save();
 if(bottom<height){
  const flatTop=Math.max(0,bottom-1);
  ctx.fillStyle='#03152d';
  ctx.fillRect(0,flatTop,width,height-flatTop);
 }
 if(bottom>0&&origin<height){
  const pixelWidth=2.5*scale,offset=(scroll*.065/2.5)%waterStripWidth;
  ctx.translate(0,origin);
  ctx.scale(pixelWidth,pixelHeight);ctx.translate(-offset,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
  const firstRow=Math.max(0,-origin/pixelHeight);
  const rows=Math.min(height-origin,bottom-origin)/pixelHeight-firstRow;
  ctx.fillStyle=waterPattern(ctx,blend.from);
  ctx.fillRect(offset,firstRow,width/pixelWidth,rows);
  if(blend.mix>0&&blend.to!==blend.from){
   ctx.globalAlpha*=blend.mix;
   ctx.fillStyle=waterPattern(ctx,blend.to);
   ctx.fillRect(offset,firstRow,width/pixelWidth,rows);
  }
 }
 ctx.restore();
}
