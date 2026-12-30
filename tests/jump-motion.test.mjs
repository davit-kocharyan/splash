import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {jumpReward}=await loadTS('../src/jump-rewards.ts');const {floatingMotion}=await loadTS('../src/motion.ts');
test('high jump rewards have a meaningful threshold and rise with actual height',()=>{
 assert.equal(jumpReward(90).basePoints,0);assert.equal(jumpReward(100).heightMeters,8);assert.ok(jumpReward(100).basePoints>0);
 assert.ok(jumpReward(300).basePoints>jumpReward(150).basePoints);assert.equal(jumpReward(225).heightMeters,18);assert.equal(jumpReward(-10).basePoints,0);
});
test('floating hazards bob and drift with individual phases and stay within bounded routes',()=>{
 for(const type of ['mine','jelly','puffer','hook','net']){
  const a=floatingMotion(type,0,.3,220,700),b=floatingMotion(type,2,.3,220,700),c=floatingMotion(type,2,4.7,220,700);assert.notDeepEqual(a,b);assert.notDeepEqual(b,c);
  for(let t=0;t<40;t+=.25){const m=floatingMotion(type,t,5.8,220,700);assert.ok(Math.abs(m.dy)<100);assert.ok(Math.abs(m.dx)<15)}
 }
});
