import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {overlapsCave,sceneryBlocked}=await loadTS('../src/scenery-clearance.ts');
test('decorations avoid cave interiors, mouth shadows and their own overhang',()=>{
 const caves=[{start:1000,length:1200}];
 for(const width of [40,100,250]){
  assert.equal(overlapsCave(1000,width,caves),true);assert.equal(overlapsCave(1600,width,caves),true);assert.equal(overlapsCave(2200,width,caves),true);
  assert.equal(overlapsCave(840-width*.5,width,caves),true);assert.equal(overlapsCave(2360+width*.5,width,caves),true);
  assert.equal(overlapsCave(840-width,width,caves),false);assert.equal(overlapsCave(2360+width,width,caves),false);
 }
});
test('nearby stones and foliage use the same cave/hazard exclusion rule',()=>{
 const caves=[{start:500,length:900}],occupied=[{x:2200,width:40}];
 assert.equal(sceneryBlocked(1450,100,occupied,caves),true);assert.equal(sceneryBlocked(2200,60,occupied,caves),true);
 assert.equal(sceneryBlocked(1850,60,occupied,caves),false);assert.equal(sceneryBlocked(100,100,[],[]),false);
});
