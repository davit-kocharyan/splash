import {smoothstep,variation} from './terrain';

// A seamless tile adds broad patches of warm and cool sand with finer grains
// between them. Transparent pixels let every world's own sand color show through.
const width=320,height=224;
export function writeSandMaterial(data:Uint8ClampedArray){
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
let pattern:CanvasPattern|undefined;
const transform=new DOMMatrix();
export function sandMaterial(ctx:CanvasRenderingContext2D,scale:number,originX:number,originY:number){
 if(!pattern){
  const tile=document.createElement('canvas');tile.width=width;tile.height=height;
  const source=tile.getContext('2d')!,image=source.createImageData(width,height);
  writeSandMaterial(image.data);source.putImageData(image,0,0);pattern=ctx.createPattern(tile,'repeat')!;
 }
 const grainScale=1.35*scale;
 transform.a=transform.d=grainScale;
 transform.e=originX%(width*grainScale);transform.f=originY%(height*grainScale);
 pattern.setTransform(transform);return pattern;
}
