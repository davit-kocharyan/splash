import test from 'node:test';import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';
const {seabedDepth,seabedSlope}=await loadTS('../src/terrain.ts');
const {createPassage,passageWalls,passageCenter,passageCollision}=await loadTS('../src/endless.ts');
const {adventureDifficulty}=await loadTS('../src/progression.ts');
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
test('terrain is seeded, continuous, and contains shallow shelves and deep pockets',()=>{
 for(const seed of [7,31,9173,12556]){let min=Infinity,max=-Infinity;for(let x=0;x<20000;x+=10){const y=seabedDepth(x,seed);assert.equal(y,seabedDepth(x,seed));assert.ok(Math.abs(seabedDepth(x+1,seed)-y)<1.4);min=Math.min(min,y);max=Math.max(max,y)}assert.ok(min<690);assert.ok(max>860)}
 assert.notEqual(seabedDepth(1900,7),seabedDepth(1900,31));
});
test('caves have thick rounded mouth faces, seated formations, and real underpasses',()=>{
 let grounded=0,raised=0;for(let i=1;i<=150;i++){
  const p=createPassage(i*1100,i,random(i*39),{terrainSeed:31});p.raised?raised++:grounded++;
  const mouth=passageWalls(p,p.start+28),exit=passageWalls(p,p.start+p.length-28);assert.ok(mouth.ceiling-mouth.roofTop>12&&exit.ceiling-exit.roofTop>12);
  for(let j=1;j<20;j++){const x=p.start+p.length*j/20,w=passageWalls(p,x);assert.ok(w.roofTop>70);assert.ok(w.floor<w.rockBottom);assert.equal(passageCollision(p,x,30,x+1,30),false);
   if(p.raised){const y=(w.ground+w.rockBottom)/2;assert.ok(w.ground-w.rockBottom>=105);assert.equal(passageCollision(p,x,y,x+1,y),false)}else assert.ok(w.rockBottom>=w.ground);
   const center=passageCenter(p,x);assert.equal(passageCollision(p,x,center,x+1,passageCenter(p,x+1)),false);
  }
 }
 assert.ok(grounded>50);assert.ok(raised>8);
});
test('Adventure increases forward speed, density, combinations, and introduced mechanics',()=>{
 let speed=0,spacing=Infinity;for(let level=1;level<=10;level++){const d=adventureDifficulty(level,.5);assert.ok(d.speed>=speed);assert.ok(d.spacing<spacing);speed=d.speed;spacing=d.spacing;assert.ok(adventureDifficulty(level,.9).spacing<=adventureDifficulty(level,.1).spacing)}
 assert.equal(adventureDifficulty(1).caves,false);assert.equal(adventureDifficulty(5).caves,true);assert.equal(adventureDifficulty(1).hazards,1);assert.equal(adventureDifficulty(10).hazards,3);
});

test('prop bases meet the sand across their entire width on either bank',async()=>{
 const {terrainSeat}=await loadTS('../src/terrain.ts');
 for(const direction of [-1,1])for(const width of [30,49,100,235]){
  const floor=x=>600+direction*.62*x+4*Math.sin(x/40);
  const seat=terrainSeat(120,width,floor);
  for(let dx=-width/2;dx<=width/2;dx+=1){
   assert.ok(seat.y+Math.tan(seat.angle)*dx>=floor(seat.x+dx));
  }
 }
});
