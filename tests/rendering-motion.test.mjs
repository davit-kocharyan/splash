import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {renderDensity,observeRender,renderDetail,physicsSteps}=await loadTS('../src/render-quality.ts');
const {ambientBubbles}=await loadTS('../src/ambient-bubbles.ts');
const {boatPose}=await loadTS('../src/motion.ts');
test('retina phones stay sharp even when background detail adapts to slow frames',()=>{
 assert.ok(renderDensity(390,844,3)>=2);for(let now=30;now<15000;now+=30)observeRender(now,30,20);
 assert.ok(renderDetail()<1);assert.ok(renderDensity(390,844,3)<2);assert.ok(renderDensity(390,844,3)>=1.5);assert.equal(renderDensity(390,844,1),1);
});
test('ambient bubbles keep their world depth while the camera pans',()=>{
 const a=ambientBubbles(390,844,-150,1,200,20,47),b=ambientBubbles(390,844,-240,1,200,20,47);
 const common=a.filter(p=>b.some(q=>Math.abs(p.depth-q.depth)<1e-9));assert.ok(common.length>4);
 for(const p of common){const q=b.find(q=>Math.abs(p.depth-q.depth)<1e-9);assert.ok(Math.abs(p.y-q.y-90)<1e-9);assert.equal(p.x,q.x)}
});
test('the shared boat pose remains seated at the waterline',()=>{
 for(let time=0;time<80;time+=.1)for(const phase of [0,2,5]){const p=boatPose(100,-3,time,phase);assert.ok(p.y>=1.2-1e-9&&p.y<=2.8+1e-9);assert.ok(Math.abs(p.x-100)<=6)}
});

test('isolated rendering respects its pixel budget in either orientation',()=>{
 for(const [w,h] of [[426,952],[952,426],[740,1280]]){
  const scale=renderDensity(w,h,3,true);
  assert.ok(scale>=1&&Math.floor(w*scale)*Math.floor(h*scale)<=Math.max(w*h,1080000));
 }
});
test('refresh jitter stays within one physics update while long frames subdivide',()=>{
 for(const ms of [15.9,16.6,16.7,17.1])assert.equal(physicsSteps(ms/1000),1);
 assert.equal(physicsSteps(.0334),2);assert.equal(physicsSteps(.1),6);
});
