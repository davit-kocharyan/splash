import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {Onboarding}=await loadTS('../src/onboarding.ts');
const frame=(overrides={})=>({dt:.1,hold:false,y:280,vy:0,jumped:false,...overrides});
test('lessons require actual actions, collected gems and a successful dodge',()=>{
 const lesson=new Onboarding();for(let i=0;i<100;i++)lesson.update(frame());assert.equal(lesson.stage,0);
 for(let i=0;i<4;i++)lesson.update(frame({hold:true}));assert.equal(lesson.stage,1);
 for(let i=0;i<100;i++)lesson.update(frame({y:0}));assert.equal(lesson.stage,1);
 lesson.collect();lesson.collect();lesson.update(frame());assert.equal(lesson.stage,1);lesson.collect();lesson.update(frame());assert.equal(lesson.stage,2);
 lesson.update(frame({hold:true,y:100,vy:-200}));assert.equal(lesson.stage,2);lesson.update(frame({y:100,vy:-200}));assert.equal(lesson.stage,3);
 lesson.update(frame({y:8}));assert.equal(lesson.stage,3);lesson.update(frame({y:-1,jumped:true}));assert.equal(lesson.stage,4);
 lesson.miss();lesson.update(frame());assert.equal(lesson.stage,4);lesson.dodge();lesson.update(frame());assert.equal(lesson.active,false);
});
test('skipping is per run and a new lesson starts fresh',()=>{const first=new Onboarding();first.skip();assert.equal(first.active,false);const again=new Onboarding();assert.equal(again.stage,0);assert.equal(again.active,true)});

test('two practice hits are forgiven, the third is fatal, and retry restores all chances',()=>{
 const lesson=new Onboarding();lesson.stage=4;
 assert.equal(lesson.miss(),false);assert.equal(lesson.mineHitsLeft,2);
 assert.equal(lesson.miss(),false);assert.equal(lesson.mineHitsLeft,1);
 assert.equal(lesson.miss(),true);assert.equal(lesson.mineHitsLeft,0);
 assert.equal(lesson.avoided,false);assert.equal(lesson.retry,0);
 assert.equal(new Onboarding().mineHitsLeft,3);
});
