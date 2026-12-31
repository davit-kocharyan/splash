import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {entrancePose,entranceCue,entranceSplashAt,entranceDuration,entranceDepth}=await loadTS('../src/run-entrance.ts');
test('Go transitions exactly at water entry while the fish is still descending',()=>{
 assert.equal(entranceCue(entranceSplashAt-.01,0).label,'READY');
 assert.equal(entranceCue(entranceSplashAt,0).label,'GO!');
 assert.equal(entrancePose(entranceSplashAt,400).y,0);
 assert.ok(entrancePose(entranceSplashAt+.05,400).vy>0);
});
test('the underwater entrance settles at the original depth without a bounce',()=>{
 let previous=0;for(let age=entranceSplashAt;age<entranceDuration;age+=.005){const pose=entrancePose(age,400);assert.ok(pose.y>=previous&&pose.y<=entranceDepth);previous=pose.y}
 const end=entrancePose(entranceDuration,400);assert.equal(end.y,entranceDepth);assert.equal(end.vy,0);
});
test('cue scaling and fade finish cleanly after the transition',()=>{
 assert.ok(entranceCue(.02,0).scale<entranceCue(.25,0).scale);
 assert.ok(entranceCue(entranceSplashAt+.1,0).scale>entranceCue(entranceSplashAt,0).scale);
 assert.ok(entranceCue(entranceDuration,.1).opacity<1);
 assert.equal(entranceCue(entranceDuration,.3),undefined);
});
