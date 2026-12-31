import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {SceneryReservations}=await loadTS('../src/scenery-reservations.ts');
test('collecting or reusing an entity never changes its reserved scenery space',()=>{
 const spaces=new SceneryReservations(),chest={x:1000,r:22,active:true};spaces.reserve(chest.x,chest.r*1.7);
 const before=spaces.near(900,300,700);chest.active=false;chest.x=3000;spaces.reserve(chest.x,30);
 assert.deepEqual(spaces.near(900,300,700),before);
 spaces.reserve(1000,22*1.7);assert.equal(spaces.near(1000,100,100).length,1);
});
test('old scenery reservations can be retired and each new run resets them',()=>{
 const spaces=new SceneryReservations();for(let x=0;x<10000;x+=100)spaces.reserve(x,30);
 spaces.prune(8000);assert.equal(spaces.near(1000,100,100).length,0);assert.ok(spaces.near(9000,100,100).length>0);
 spaces.clear();assert.equal(spaces.near(9000,100,100).length,0);
});
