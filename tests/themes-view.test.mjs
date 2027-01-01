import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {endlessTheme,endlessSceneryWorld,metersPerWorldUnit,waterColors,mixRGB,seabedColor}=await loadTS('../src/themes.ts'),{worldViewport,gameView}=await loadTS('../src/view.ts');
const colors=d=>waterColors(endlessTheme(d)).flatMap(c=>c.match(/[\d.]+/g).map(Number));
test('Endless palettes blend continuously across all chapter boundaries and the loop',()=>{for(let boundary=500;boundary<=6500;boundary+=500){const start=endlessTheme(boundary-60),mid=endlessTheme(boundary),end=endlessTheme(boundary+60);assert.equal(mid.mix,.5);assert.equal(start.from,mid.from);assert.equal(end.from,mid.to);let prev=colors(boundary-65);for(let d=boundary-64.9;d<=boundary+65;d+=.1){const next=colors(d);assert.ok(next.every((v,i)=>Math.abs(v-prev[i])<.3));prev=next}const before=colors(boundary-.001),after=colors(boundary+.001);assert.ok(before.every((v,i)=>Math.abs(v-after[i])<.01));const a=seabedColor(mid.from,[240,200,130]),b=seabedColor(mid.to,[240,200,130]);assert.deepEqual(mixRGB(a,b,.5),a.map((v,i)=>(v+b[i])/2))}assert.deepEqual(endlessTheme(0),{from:0,to:0,mix:0})});
test('generation, simulation and cleanup stay beyond both edges at phone, desktop and ultrawide sizes',()=>{for(const [w,h]of [[390,844],[844,390],[1440,900],[1920,1080],[3440,1440],[5120,1440]]){const view=gameView(w,h),v=worldViewport(w,h),anchor=w*view.playerX;assert.ok(anchor-v.retireBehind*view.zoom<=-200);assert.ok(anchor+v.generateAhead*view.zoom>=w+500);assert.ok(anchor+v.updateAhead*view.zoom>=w+200);assert.ok(v.generateAhead>v.updateAhead)}});

test('Endless seabed positions mix neighboring worlds across each border, including the loop',()=>{
 for(let region=1;region<=12;region++){
  const boundary=region*500,previous=(region-1)%6,next=region%6;
  const worldAt=meters=>endlessSceneryWorld(meters/metersPerWorldUnit,37);
  assert.equal(worldAt(boundary-61),previous);
  assert.equal(worldAt(boundary+61),next);
  const sites=Array.from({length:81},(_,i)=>boundary-40+i);
  const worlds=sites.map(worldAt);
  assert.deepEqual(new Set(worlds),new Set([previous,next]));
  assert.deepEqual(sites.reverse().map(worldAt),worlds.reverse());
 }
});
