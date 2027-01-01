import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';

const {writeWaterStrip,waterStripWidth:w,waterStripHeight:h}=await loadTS('../src/water-gradient.ts');
const {waterPalette}=await loadTS('../src/themes.ts');

test('water dithering preserves each palette and breaks up flat color bands in deep water',()=>{
 for(let world=0;world<6;world++){
  const pixels=new Uint8ClampedArray(w*h*4),palette=waterPalette(world);
  writeWaterStrip(pixels,world);
  for(const [y,expected] of [[10,palette[0]],[355,palette[1]],[815,palette[2]],[1160,palette[3]]]){
   for(let c=0;c<3;c++){
    const row=Array.from({length:w},(_,x)=>pixels[(y*w+x)*4+c]);
    assert.equal(row.reduce((a,b)=>a+b)/w,expected[c]);
    if(y===h-1)assert.ok(row.every(v=>v===expected[c]));
    else assert.ok(new Set(row).size>1);
   }
  }
  for(let y=816;y<h-17;y+=7){
   const mix=(y-815)/345;
   for(let c=0;c<3;c++){
    const ideal=palette[2][c]*(1-mix)+palette[3][c]*mix;
    let total=0;
    for(let x=0;x<w;x++){
     const offset=(y*w+x)*4;
     assert.ok(Math.abs(pixels[offset+c]-ideal)<=1.5);
     assert.equal(pixels[offset+3],255);
     total+=pixels[offset+c];
    }
    assert.ok(Math.abs(total/w-ideal)<.25);
   }
  }
 }
});
