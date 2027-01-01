import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {adventureDifficulty,adventureDuration,adventureGemGoal}=await loadTS('../src/progression.ts');
const {endlessDifficulty,endlessStages,createPassage,passageBend,passageWalls,passageCollision,passageCenter}=await loadTS('../src/endless.ts');
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296};
test('Adventure grows smoothly across all levels without world resets or a late plateau',()=>{
 let previous;
 for(let level=1;level<=35;level++){
  const d=adventureDifficulty(level,.5),duration=adventureDuration(level),distance=175*d.speed*duration,gemGoal=adventureGemGoal(level);
  if(previous){assert.ok(d.speed>previous.speed);assert.ok(d.speed/previous.speed<1.08);assert.ok(d.spacing<previous.spacing);assert.ok(duration>previous.duration);if(level>10)assert.ok(duration-previous.duration<=12);assert.ok(distance>previous.distance);assert.ok(gemGoal>previous.gemGoal);assert.ok(d.tier>=previous.tier);assert.ok(d.pairedChance>=previous.pairedChance)}
  assert.ok(adventureDifficulty(level,1).speed/adventureDifficulty(level,0).speed<=1.021);assert.ok(d.spacing/(175*d.speed)>1.5);previous={...d,duration,distance,gemGoal};
 }
 assert.equal(adventureDifficulty(2).caves,false);assert.equal(adventureDifficulty(3).caves,true);assert.equal(adventureDifficulty(35).tier,7);
 assert.ok(adventureDifficulty(10).speed/adventureDifficulty(1).speed<1.6);assert.ok(adventureDifficulty(35).speed/adventureDifficulty(1).speed>2.2);
 assert.deepEqual([1,2,3,4].map(adventureDuration),[22,38,44,50]);assert.deepEqual([10,15,20,25,30,35].map(adventureDuration),[74,105,145,190,240,300]);assert.equal(adventureGemGoal(1),12);
});
test('Endless reaches hard water quickly and keeps escalating beyond its last named stage',()=>{
 let x=0,time=0;while(x*.08<230){x+=175*endlessDifficulty(x*.08).speed/60;time+=1/60}assert.ok(time<16&&time>8);assert.ok(endlessDifficulty(1180).speed>=2.8);assert.ok(endlessDifficulty(2000).speed>endlessDifficulty(1180).speed);assert.ok(endlessDifficulty(100000).speed<3.2);
});
test('late caves genuinely bend both ways and include collidable internal ledges',()=>{
 let raised=0,ledges=0;
 for(let tier=0;tier<endlessStages.length;tier++)for(let seed=1;seed<=24;seed++){
  const p=createPassage(1400+seed*400,seed,random(seed*31),{tier,terrainSeed:9173});if(p.raised)raised++;
  const front=passageWalls(p,p.start+28);assert.ok(front.ceiling-front.roofTop>=18);assert.ok(front.rockBottom-front.floor>25);
  if(tier>=2){assert.ok(passageBend(p,p.start+p.length*.25)*passageBend(p,p.start+p.length*.75)<0);assert.ok(p.features.length>=1)}
  for(let i=0;i<=120;i++){const x=p.start+p.length*i/120,w=passageWalls(p,x);assert.ok(w.floor-w.ceiling>=105);assert.ok(w.roofTop>=95);assert.ok(w.ceiling>=w.roofTop);assert.ok(w.rockBottom>=w.floor);assert.equal(passageCollision(p,x,30,x+1,30),false)}
  for(const f of p.features){const x=p.start+p.length*f.u,w=passageWalls(p,x),y=f.side<0?w.ceiling+3:w.floor-3;assert.equal(passageCollision(p,x,y,x+1,y),true);assert.equal(passageCollision(p,x,passageCenter(p,x),x+1,passageCenter(p,x+1)),false);ledges++}
 }
 assert.ok(raised>10);assert.ok(ledges>300);
});

const {courseSection}=await loadTS('../src/course-director.ts');
test('later campaigns demand lane changes and frequent surface crossings',()=>{
 const early=Array.from({length:24},(_,i)=>courseSection(3,i)),late=Array.from({length:24},(_,i)=>courseSection(35,i));
 assert.equal(early.filter(p=>p.surface).length,0);assert.equal(late.filter(p=>p.surface).length,12);
 assert.ok(new Set(late.map(p=>p.safeLane)).size===3);assert.ok(late.every(p=>!p.surface||p.safeLane!==0));
 assert.notDeepEqual(late,Array.from({length:24},(_,i)=>courseSection(34,i)));
});
test('late Adventure caves grow longer and add chambers and multiple bends with traversable clearance',()=>{
 for(const level of [3,12,22,35])for(let seed=1;seed<=12;seed++){
  const d=adventureDifficulty(level,.5),p=createPassage(2400,seed,random(seed*41),{tier:d.tier,terrainSeed:9173,lengthScale:d.caveLength,curves:d.caveCurves,travelSpeed:175*d.speed,chamber:Math.max(0,level-8)*1.4});
  assert.equal(p.curve,d.caveCurves);if(level===35)assert.ok(p.length>4100);
  for(let i=0;i<=180;i++){const w=passageWalls(p,p.start+p.length*i/180);assert.ok(w.floor-w.ceiling>=105);assert.ok(w.roofTop>=95);assert.ok(w.floor>w.ceiling)}
 }
});
