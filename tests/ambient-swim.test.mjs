import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {shoalHeading}=await loadTS('../src/ambient-swim.ts');
test('shoals face their projected motion at rest, cruise, slow power and turbo speeds',()=>{
 for(const direction of [-1,1])for(const swim of [8,13,18])for(const camera of [0,13,100,175,350,700])for(const parallax of [.13,.22]){
  const t=20,dt=1/60,scroll=camera*t,x=500-scroll*parallax+t*swim*direction,next=500-(scroll+camera*dt)*parallax+(t+dt)*swim*direction;
  if(Math.abs(next-x)>1e-7)assert.equal(shoalHeading(direction,swim,camera,parallax),Math.sign(next-x));
 }
});
test('a right-swimming fish overtaken by the camera no longer appears to reverse-swim',()=>{
 assert.equal(shoalHeading(1,12,175,.13),-1);assert.equal(shoalHeading(1,12,0,.13),1);
});
