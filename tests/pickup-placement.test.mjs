import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';

const {planPickupTrail}=await loadTS('../src/pickup-placement.ts');
const trail=[200,300,400,500].map(x=>({type:'gem',x,y:160,baseX:x,baseY:160,r:9,phase:0,boss:false}));
const plan=hazards=>planPickupTrail(trail,hazards,[],()=>600,()=>200,Infinity,[]);

test('an open trail keeps every authored gem position',()=>{
 assert.deepEqual(plan([]).map(({x,y})=>[x,y]),trail.map(({x,y})=>[x,y]));
});

test('a hazard between gems still requires a safe connecting route',()=>{
 const points=plan([{left:335,right:365,top:140,bottom:180}]);
 assert.ok(points.every(Boolean));
 const y=(points[1].y+points[2].y)/2;
 assert.ok(y<132||y>188);
});
