import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';

const {writeWaterStrip,waterStripWidth:w,waterStripHeight:h}=await loadTS('../src/water-gradient.ts');
const {waterPalette}=await loadTS('../src/themes.ts');

test('water dithering preserves each palette and breaks up flat color bands in deep water',()=>{
 for(let world=0;world<6;world++){
  const pixels=new Uint8ClampedArray(w*h*4),palette=waterPalette(world);
  writeWaterStrip(pixels,world);
  const mean=(y,c)=>{
   let sum=0;
   for(let x=0;x<w;x++)sum+=pixels[(y*w+x)*4+c];
   return sum/w;
  };
  for(let c=0;c<3;c++){
   assert.equal(mean(10,c),palette[0][c]);
   assert.equal(mean(h-1,c),palette[3][c]);
   // The slope stays continuous through the former midwater color stops.
   for(const y of [355,815]){
    const slopeBefore=(mean(y,c)-mean(y-15,c))/15;
    const slopeAfter=(mean(y+15,c)-mean(y,c))/15;
    assert.ok(Math.abs(slopeAfter-slopeBefore)<.035);
   }
   assert.ok(Math.abs(mean(h-1,c)-mean(h-17,c))<.25);
  }
  const patchMean=(x,y)=>{
   const i=(y*w+x)*4+1;
   return (pixels[i]+pixels[i+4])/2;
  };
  const middle=Array.from({length:w/2},(_,i)=>patchMean(i*2,585));
  assert.ok(Math.max(...middle)-Math.min(...middle)>3);
  assert.ok(Math.abs(middle[0]-middle.at(-1))<=1);
  for(let y=816;y<h-25;y+=7){
   const row=Array.from({length:12},(_,x)=>pixels[(y*w+x)*4+2]);
   assert.ok(Math.max(...row)-Math.min(...row)>=1);
   assert.ok(Math.max(...row)-Math.min(...row)<=6);
   for(let x=0;x<w;x++)assert.equal(pixels[(y*w+x)*4+3],255);
  }
 }
});
