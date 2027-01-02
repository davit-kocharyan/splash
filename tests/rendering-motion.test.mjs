import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {renderDensity,observeRender,renderDetail}=await loadTS('../src/render-quality.ts');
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
