import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {entranceCue,entranceDepth}=await loadTS('../src/run-entrance.ts');
test('Ready waits for the actual dive handoff rather than a fixed animation clock',()=>{
 assert.equal(entranceDepth,130);assert.equal(entranceCue(.1,-1).label,'READY');assert.equal(entranceCue(3,-1).label,'READY');assert.equal(entranceCue(1.4,0).label,'GO!');
});
test('cue scale and fade are continuous around the control handoff',()=>{
 assert.ok(entranceCue(.02,-1).scale<entranceCue(.25,-1).scale);
 assert.ok(entranceCue(1.4,.1).scale>entranceCue(1.4,0).scale);
 assert.ok(entranceCue(1.4,.7).opacity<1);assert.equal(entranceCue(1.4,.9),undefined);
});
