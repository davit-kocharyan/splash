import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';
const {endlessStages,endlessDifficulty,createPassage,passageCenter,passageHalfGap,passageWalls,passageCollision}=await loadTS('../src/endless.ts');
const {seabedDepth}=await loadTS('../src/terrain.ts');
const random=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
test('speed increases smoothly and hard content arrives at 230 meters',()=>{
 let previous=endlessDifficulty(0).speed;
 for(let distance=0;distance<=2000;distance+=.25){const d=endlessDifficulty(distance);assert.ok(d.speed>=previous);assert.ok(d.speed-previous<.002);previous=d.speed}
 assert.equal(endlessDifficulty(230).name,'Hard');assert.equal(endlessDifficulty(560).name,'Abyss');assert.ok(endlessDifficulty(230).speed>=1.75);
});
test('passage geometry is reproducible for a seeded random stream',()=>{
 assert.deepEqual(createPassage(8000,3,random(42)),createPassage(8000,3,random(42)));
 assert.notDeepEqual(createPassage(8000,3,random(42)),createPassage(8000,3,random(43)));
});
test('caves and their roofs stay submerged, leaving a usable open-water bypass',()=>{
 for(const stage of endlessStages)for(let seed=1;seed<=60;seed++){
  const p=createPassage(Math.max(1,stage.at/.08),seed,random(seed));
  for(let j=0;j<=50;j++){
   const x=p.start+p.length*j/50,center=passageCenter(p,x),gap=passageHalfGap(p,x);
   assert.ok(center-gap>0);assert.ok(center+20<seabedDepth(x,p.terrainSeed)-14);
   const walls=passageWalls(p,x);assert.ok(walls.roofTop>75);assert.ok(walls.rockBottom<=walls.ground+15);
   assert.equal(passageCollision(p,x,30,x+1,30),false);
   assert.equal(passageCollision(p,x,center,x+1,passageCenter(p,x+1)),false);
  }
 }
});
test('both rock bands collide, with swept contacts and safe surface bypass',()=>{
 const p=createPassage(8000,2,random(19)),x=p.start+p.length*.5,c=passageCenter(p,x),g=passageHalfGap(p,x);
 assert.equal(passageCollision(p,x,c-g,x+1,c-g),true);
 assert.equal(passageCollision(p,x,c+g,x+1,c+g),true);
 assert.equal(passageCollision(p,p.start-100,0,p.start+p.length+100,0),false);
 const roof=passageWalls(p,p.start+130);const rockY=(roof.roofTop+roof.ceiling)/2;
 assert.equal(passageCollision(p,p.start-100,rockY,p.start+180,rockY),true);
 assert.equal(passageCollision(p,x,roof.rockBottom+40,x+1,roof.rockBottom+40),false);
 assert.equal(passageCollision(p,p.start-100,c,p.start-40,c),false);
});
test('mouths are wider than the interior and later passages demand more precision',()=>{
 const early=createPassage(1650,1,random(9)),late=createPassage(14000,8,random(9));
 assert.ok(early.gap>late.gap);assert.ok(late.length>early.length);
 assert.ok(passageHalfGap(late,late.start)>passageHalfGap(late,late.start+late.length*.5));
});
