import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {createPassage,passageWalls}=await loadTS('../src/endless.ts');const {rockBand,rockBandPoint,rockCreases}=await loadTS('../src/cave-geology.ts');
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
test('irregular rock layers stay inside the real collidable cave shell',()=>{
 for(const tier of [0,3,7])for(const seed of [7,29,81]){const p=createPassage(2000,seed,random(seed),{tier,terrainSeed:9173});for(const roof of [true,false])for(let i=0;i<=60;i++){const x=p.start+p.length*i/60,w=passageWalls(p,x),outer=roof?w.roofTop:w.rockBottom,inner=roof?w.ceiling:w.floor;let previous=outer;for(const q of [0,.2,.46,.73,1]){const y=rockBandPoint(p,x,q,roof);assert.ok(y>=Math.min(outer,inner)-1e-8&&y<=Math.max(outer,inner)+1e-8);assert.ok(roof?y>=previous-1e-8:y<=previous+1e-8);previous=y}assert.equal(rockBandPoint(p,x,0,roof),outer);assert.ok(Math.abs(rockBandPoint(p,x,1,roof)-inner)<1e-8)}assert.deepEqual(rockBand(p,true,.2,.46),rockBand(p,true,.2,.46));assert.ok(rockCreases(p).every(c=>c.x>p.start&&c.x<p.start+p.length))}
});
