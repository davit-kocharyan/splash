import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {airplaneFlightY}=await loadTS('../src/motion.ts');
const {hazardSpace,spaceContains}=await loadTS('../src/pickup-placement.ts');
const {skyColors,nightAmount,worldAmount,endlessTheme}=await loadTS('../src/themes.ts');
test('planes stay entirely airborne on a steady bounded lane',()=>{
 for(const base of [-20,-106,-200])for(const phase of [0,2,5])for(let t=0;t<100;t+=.1){const y=airplaneFlightY(base,22,t,phase);assert.ok(y+22*1.3<=-24+1e-9)}
});
test('aircraft and floe motion envelopes keep collectibles outside their swept paths',()=>{
 const plane={type:'airplane',x:900,y:-106,baseX:900,baseY:-106,r:22,phase:2,boss:false},space=hazardSpace(plane,()=>500,1200);
 for(let t=0;t<1200/215;t+=.1)assert.ok(spaceContains(space,900-36*t,airplaneFlightY(-106,22,t,2)));
 const floe={...plane,type:'floe',y:-5,baseY:-5,r:30},iceSpace=hazardSpace(floe,()=>500);
 for(let t=0;t<20;t+=.1)assert.ok(spaceContains(iceSpace,900+Math.sin(t*.4+2)*6,-5+Math.sin(t*.75+2)*2));
});
test('night, sky colors and frozen snowfall blend continuously through all Endless worlds',()=>{
 assert.equal(nightAmount({from:0,to:0,mix:0}),0);assert.equal(nightAmount({from:3,to:3,mix:0}),1);assert.equal(worldAmount({from:3,to:3,mix:0},3),1);
 for(let boundary=500;boundary<=6000;boundary+=500){const a=endlessTheme(boundary-.001),b=endlessTheme(boundary+.001);
  const rgb=blend=>skyColors(blend).flatMap(s=>s.match(/[\d.]+/g).map(Number));assert.ok(rgb(a).every((n,i)=>Math.abs(n-rgb(b)[i])<.01));
  assert.ok(Math.abs(nightAmount(a)-nightAmount(b))<.001);assert.ok(Math.abs(worldAmount(a,3)-worldAmount(b,3))<.001);
 }
});

test('moon altitude stays fixed during dives and travel has distant horizontal parallax',async()=>{
 const {moonPose}=await loadTS('../src/sky.ts');
 for(const [w,h,scale]of [[390,844,.8125],[844,390,.736],[1440,900,1.3]]){
  const surface=h*.48-100*scale,a=moonPose(w,h,surface,scale,47),b=moonPose(w,h,surface-90,scale,47);
  assert.equal(a.radius,b.radius);assert.equal(a.x,b.x);assert.equal(a.y,b.y);const travel=moonPose(w,h,surface,scale,47,1000);assert.ok(a.x>travel.x&&a.x-travel.x<=6);assert.equal(a.y,travel.y);
  for(const distance of [0,5000,20000,90000,400000]){const moon=moonPose(w,h,surface,scale,47,distance);assert.ok(moon.x+moon.radius<w*.63)}
  assert.ok(a.y-a.radius>0);assert.ok(a.y+a.radius<surface);
 }
});
