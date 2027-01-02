import {smoothstep,variation} from './terrain';
import {surfaceWaveLimit} from './surface-waves';
import {waterPalette} from './themes';

// Each row has an equal share of light and dark samples. Neighboring pairs
// balance locally, so the gradient stays smooth even at a small render scale.
export const waterStripWidth=384;
const gradientDepth=1150;
export const crestPadding=surfaceWaveLimit+2;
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



// A seamless tile adds broad patches of warm and cool sand with finer grains
// between them. Transparent pixels let every world's own sand color show through.
export const sandWidth=320,sandHeight=224;
export function writeSandMaterial(data:Uint8ClampedArray){
 const width=sandWidth,height=sandHeight;
 function patches(x:number,y:number,cols:number,rows:number,salt:number){
  const u=x/width*cols,v=y/height*rows,col=Math.floor(u),row=Math.floor(v);
  const fx=smoothstep(u-col),fy=smoothstep(v-row);
  const sample=(i:number,j:number)=>variation((j%rows)*cols+i%cols,431,salt);
  const a=sample(col,row)*(1-fx)+sample(col+1,row)*fx;
  const b=sample(col,row+1)*(1-fx)+sample(col+1,row+1)*fx;
  return a+(b-a)*fy;
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const pixel=y*width+x;
  const broad=patches(x,y,3,4,45)-.5,fine=patches(x,y,13,9,46)-.5;
  const grain=variation(pixel,482,47)-.5,light=broad*.20+fine*.085+grain*.077;
  const i=pixel*4;
  data[i]=light>0?255:44;data[i+1]=light>0?242:51;data[i+2]=light>0?207:60;
  data[i+3]=Math.round(Math.abs(light)*255);
 }
}
