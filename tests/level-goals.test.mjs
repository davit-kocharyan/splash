import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';
const {levelGoalMask,goalStarCount,recordLevelGoals}=await loadTS('../src/level-goals.ts');
test('legacy stars become matching task credits without reducing earned totals',()=>{
 assert.equal(levelGoalMask(0,undefined),0);assert.equal(levelGoalMask(1,undefined),1);
 assert.equal(levelGoalMask(2,undefined),3);assert.equal(levelGoalMask(2,1),3);
 assert.equal(levelGoalMask(3,undefined),7);assert.equal(levelGoalMask(2,5),5);
 assert.equal(levelGoalMask(1,'invalid'),1);
 for(let total=0;total<=3;total++)for(let old=0;old<=7;old++){
  const mask=levelGoalMask(total,old),count=goalStarCount(mask);
  assert.ok(count>=total);assert.equal(levelGoalMask(count,mask),mask);
 }
});
test('new task records keep special-task stars independent of the gem target',()=>{
 const result=recordLevelGoals(0,0,[true,false,true],true);
 assert.deepEqual(result,{mask:5,stars:2});assert.equal(result.mask&2,0);
});
test('replays retain earned tasks and award the remaining task once',()=>{
 const first=recordLevelGoals(0,0,[true,true,false],true);
 const second=recordLevelGoals(first.stars,first.mask,[true,false,true],true);
 assert.deepEqual(second,{mask:7,stars:3});assert.equal(goalStarCount(second.mask),3);
 assert.deepEqual(recordLevelGoals(3,7,[true,false,false],true),second);
});
test('failed runs add no new task stars and preserve legacy credit',()=>{
 assert.deepEqual(recordLevelGoals(1,1,[false,true,true],false),{mask:1,stars:1});
 assert.deepEqual(recordLevelGoals(2,undefined,[false,false,false],false),{mask:3,stars:2});
 assert.deepEqual(recordLevelGoals(2,undefined,[true,false,true],true),{mask:7,stars:3});
});
