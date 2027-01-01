import {waterPalette,type ThemeBlend} from './themes';

// Each row has an equal share of light and dark samples. Neighboring pairs
// balance locally, so the gradient stays smooth even at a small render scale.
export const waterStripWidth=64;
const gradientDepth=1150,crestPadding=10;
export const waterStripHeight=crestPadding+gradientDepth+1;
export function writeWaterStrip(pixels:Uint8ClampedArray,world:number){
 const colors=waterPalette(world),stops=[0,.3,.7,1];
 const row=new Float64Array(3);
 let random=0x15ab93,segment=0;
 for(let y=0;y<waterStripHeight;y++){
  const depth=Math.max(0,y-crestPadding)/gradientDepth;
  if(segment<2&&depth>stops[segment+1])segment++;
  const mix=(depth-stops[segment])/(stops[segment+1]-stops[segment]);
  for(let c=0;c<3;c++)row[c]=colors[segment][c]+(colors[segment+1][c]-colors[segment][c])*mix;
  const strength=Math.min(1,(waterStripHeight-1-y)/16);
  for(let x=0;x<waterStripWidth;x+=2){
   random=(Math.imul(random,1664525)+1013904223)>>>0;
   const offset=((random+.5)/4294967296*2-1)*strength;
   const index=(y*waterStripWidth+x)*4;
   for(let c=0;c<3;c++){
    pixels[index+c]=Math.round(row[c]+offset);
    pixels[index+4+c]=Math.round(row[c]-offset);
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
  pattern=ctx.createPattern(strip,'repeat')!;
  patterns.set(world,pattern);
 }
 return pattern;
}

// Called inside the waterline clip. Share a strip across the viewport and
// keep it still relative to the surface as the camera changes depth.
export function drawWaterGradient(ctx:CanvasRenderingContext2D,width:number,height:number,surface:number,scale:number,blend:ThemeBlend){
 // Cover the tallest wave even on a short landscape viewport.
 const origin=surface-9;
 const pixelHeight=(9+gradientDepth*scale)/(crestPadding+gradientDepth);
 const bottom=origin+waterStripHeight*pixelHeight;
 ctx.save();
 if(bottom<height){
  const flatTop=Math.max(0,bottom-1);
  ctx.fillStyle='#03152d';
  ctx.fillRect(0,flatTop,width,height-flatTop);
 }
 if(bottom>0&&origin<height){
  ctx.translate(0,origin);
  ctx.scale(1,pixelHeight);
  ctx.imageSmoothingEnabled=false;
  const firstRow=Math.max(0,-origin/pixelHeight);
  const rows=Math.min(height-origin,bottom-origin)/pixelHeight-firstRow;
  ctx.fillStyle=waterPattern(ctx,blend.from);
  ctx.fillRect(0,firstRow,width,rows);
  if(blend.mix>0&&blend.to!==blend.from){
   ctx.globalAlpha*=blend.mix;
   ctx.fillStyle=waterPattern(ctx,blend.to);
   ctx.fillRect(0,firstRow,width,rows);
  }
 }
 ctx.restore();
}
