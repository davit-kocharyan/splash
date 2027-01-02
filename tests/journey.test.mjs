import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {journeyLayout,journeyCurve,journeyWidth,journeyDashPattern}=await loadTS('../src/journey-layout.ts');
test('one continuous route contains every campaign level in order, across all six worlds',()=>{const route=journeyLayout();assert.equal(route.worlds.length,6);assert.deepEqual(route.nodes.map(n=>n.id),Array.from({length:35},(_,i)=>i+1));for(let i=1;i<route.nodes.length;i++){const a=route.nodes[i-1],b=route.nodes[i],curve=journeyCurve(a,b),numbers=curve.match(/-?[\d.]+/g).map(Number);assert.equal(numbers[0],a.x/100*journeyWidth);assert.equal(numbers[1],a.globalY);assert.equal(numbers.at(-2),b.x/100*journeyWidth);assert.equal(numbers.at(-1),b.globalY);assert.ok(b.globalY>a.globalY+150)}assert.equal(route.worlds.at(-1).top+route.worlds.at(-1).height,route.height)});
test('node labels, focus rings and chapter headings have room at the narrowest phone width',()=>{const route=journeyLayout();for(const chapter of route.worlds){assert.ok(chapter.nodes[0].y>=(chapter.world===0?100:210));for(const node of chapter.nodes){const x=node.x/100*320;assert.ok(x-77>=0&&x+77<=320);assert.ok(node.y+110<=chapter.height);assert.equal(node.globalY,chapter.top+node.y)}}});
test('Try Endless has room below every current dive, including each world finale',()=>{
 const base=journeyLayout();
 assert.ok(base.worlds.every(w=>w.inviteY===null));
 for(const current of base.nodes){
  const route=journeyLayout(current.id),section=route.worlds[current.world],y=section.inviteY;
  assert.equal(route.worlds.filter(w=>w.inviteY!==null).length,1);
  assert.ok(y-25>section.nodes[current.local-1].y+65);
  assert.ok(y+25<section.height);
  const next=route.nodes[current.id];
  if(next)assert.ok(section.top+y+25<next.globalY-60);
 }
});

test('dashes meet both coin rims across short and long connections',()=>{
 for(const length of [155,185,230,385])for(const radius of [38,39,40]){
  const pattern=journeyDashPattern(length,radius).split(' ').map(Number);
  assert.ok(pattern[0]>radius&&pattern.at(-2)>radius);
  assert.equal(pattern.length%2,0);
  assert.ok(pattern.slice(0,-1).every(n=>n>0));
  assert.ok(Math.abs(pattern.reduce((sum,n)=>sum+n,0)-length)<.001);
 }
});
