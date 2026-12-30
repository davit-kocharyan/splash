import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {caveNoticeDistance,caveMarkerLayout,stepCompass}=await loadTS('../src/cave-marker.ts');
test('cave notice gives faster swimmers enough advance warning and ends at the mouth',()=>{
 for(const speed of [175,240,350]){const distance=caveNoticeDistance(speed);assert.ok(distance/speed>=3.7);assert.equal(caveMarkerLayout(900,800,390,844,distance+1,distance),null);assert.ok(caveMarkerLayout(900,800,390,844,distance-160,distance));assert.equal(caveMarkerLayout(130,500,390,844,24,distance),null)}
});
test('the cave arrow points at the real entrance while the label stays on phone screens',()=>{
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390]]){
  for(const [targetX,targetY] of [[width+500,height+300],[width*.6,height*.7],[width*.6,-500]]){
   const m=caveMarkerLayout(targetX,targetY,width,height,450,900);assert.ok(m);assert.ok(m.x-28>=0&&m.x+28<=width);assert.ok(m.y-28>=0&&m.y+47<=height);
   const dx=targetX-width*.22,dy=targetY-height*.5,len=Math.hypot(dx,dy);assert.ok(Math.abs(Math.cos(m.angle)-dx/len)<1e-10);assert.ok(Math.abs(Math.sin(m.angle)-dy/len)<1e-10);
  }
 }
});

test('compass turns smoothly by the shortest route instead of spinning across north',()=>{
 let a=Math.PI-.04,v=0;const target=-Math.PI+.04;const first=stepCompass(a,v,target,1/60);assert.ok(first.angle>a);assert.ok(first.angle-a<.01);
 for(let i=0;i<120;i++){const next=stepCompass(a,v,target,1/60);assert.ok(Math.abs(next.velocity)<=7);a=next.angle;v=next.velocity}
 assert.ok(Math.abs(Math.atan2(Math.sin(target-a),Math.cos(target-a)))<.002);
 const left=caveMarkerLayout(800,900,390,844,450,900),right=caveMarkerLayout(-100,100,390,844,450,900);assert.equal(left.x,right.x);assert.equal(left.y,right.y);assert.notEqual(left.angle,right.angle);
});
