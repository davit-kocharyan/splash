import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';const {surfaceStep,meaningfulSplash,splashStrength}=await loadTS('../src/surface.ts');
test('idle fish settles into a slow surface float without crossing the waterline',()=>{for(const dt of [1/30,1/60,1/120]){let y=130,vy=0,t=0;const settled=[];while(t<15){({y,vy}=surfaceStep(y,vy,t,dt));t+=dt;assert.ok(y>0);if(t>3){settled.push(y);assert.ok(Math.abs(vy)<2)}}assert.ok(Math.max(...settled)-Math.min(...settled)<3.2)}});
test('released water-entry momentum settles without another automatic jump',()=>{for(const velocity of [150,350,600]){let y=2,vy=velocity;for(let t=0;t<6;t+=1/60){({y,vy}=surfaceStep(y,vy,t,1/60));assert.ok(y>0&&y<50)}assert.ok(y>6&&y<10)}});
test('small surface crossings are silent while genuine leaps retain splash feedback',()=>{for(const v of [-50,-8,0,15,100])assert.equal(meaningfulSplash(v,2),false);assert.equal(meaningfulSplash(-250),true);assert.equal(meaningfulSplash(300,200),true);assert.equal(meaningfulSplash(60,20),true)});

test('spray gains strength with launch speed, landing speed and measured airtime height, up to a fixed budget',()=>{
 assert.ok(splashStrength(-120)<splashStrength(-320));
 assert.ok(splashStrength(280,25)<splashStrength(280,190));
 assert.ok(splashStrength(280,190)<splashStrength(470,190));
 assert.equal(splashStrength(1400,1200),1.9);
});

const {surfaceWave,surfaceWaveLimit,surfaceLift}=await loadTS('../src/surface-waves.ts');
test('swell groups have quiet gaps, smooth boundaries and crests covered by the water fill',()=>{
 for(const seed of [0,37,9183]){
  let largestCrest=0;
  for(let x=-2400;x<18000;x+=25){
   const height=surfaceWave(x,11,seed);
   assert.ok(Math.abs(height)<surfaceWaveLimit);
   largestCrest=Math.max(largestCrest,-height);
   assert.ok(Math.abs(surfaceWave(x,11+1/60,seed)-height)<1.6);
  }
  assert.ok(largestCrest>10);
  for(let group=-1;group<8;group++){
   const edge=group*2300+11*56;
   assert.ok(Math.abs(surfaceWave(edge,11,seed))<=2.9);
   assert.ok(Math.abs(surfaceWave(edge-.001,11,seed)-surfaceWave(edge+.001,11,seed))<.001);
  }
 }
});
test('surface crossings follow the crest while deep and airborne objects stay steady',()=>{
 const wave=surfaceWave(1000,2,43);
 assert.equal(surfaceLift(1000,0,2,43),wave);
 for(const depth of [-300,-95,95,500])assert.equal(surfaceLift(1000,depth,2,43),0);
 assert.ok(Math.abs(surfaceLift(1000,50,2,43))<Math.abs(wave));
});
