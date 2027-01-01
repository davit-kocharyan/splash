import test from 'node:test';import assert from 'node:assert/strict';import {loadTS} from './load-ts.mjs';
const {campaignBounty,canPlayLevel,fishPrices,fishStarGoals,affordableFish,upgradePrices}=await loadTS('../src/career.ts');
const {playtestConfig}=await loadTS('../src/playtest-config.ts');
const {fishBuild}=await loadTS('../src/fish-builds.ts');const {gameView}=await loadTS('../src/view.ts');
test('first clears and new stars pay once, and replay only pays the improved stars',()=>{
 let stars=Array(10).fill(0);stars[0]=2;const first=campaignBounty(stars,[]);assert.equal(first.total,65);assert.equal(first.firstClear,35);assert.equal(first.starBonus,30);
 assert.equal(campaignBounty(stars,first.ledger).total,0);stars[0]=3;const improved=campaignBounty(stars,first.ledger);assert.equal(improved.total,15);assert.equal(improved.firstClear,0);assert.equal(campaignBounty(stars,improved.ledger).total,0);
});
test('old campaign progress can claim the new rewards once, including the mastery chest',()=>{
 const stars=Array(10).fill(3),backfill=campaignBounty(stars,[]);assert.equal(backfill.total,1405);assert.equal(backfill.mastery,300);assert.equal(campaignBounty(stars,backfill.ledger,backfill.masteryClaimed).total,0);
});
test('stars open new levels when the temporary testing override is disabled',()=>{
 const original=playtestConfig.allLevelsOpen;playtestConfig.allLevelsOpen=false;try{
 const stars=Array(10).fill(0);assert.equal(canPlayLevel(stars,1),true);assert.equal(canPlayLevel(stars,2),false);stars[0]=1;assert.equal(canPlayLevel(stars,2),true);stars[1]=1;assert.equal(canPlayLevel(stars,3),false);stars[0]=2;assert.equal(canPlayLevel(stars,3),true);stars[9]=1;assert.equal(canPlayLevel(stars,10),true);
 const mastered=Array(10).fill(3);assert.ok(Array.from({length:10},(_,i)=>canPlayLevel(mastered,i+1)).every(Boolean));
 }finally{playtestConfig.allLevelsOpen=original}
});
test('temporary access opens valid nodes without granting stars or fish',()=>{const stars=Array(35).fill(0);assert.ok(Array.from({length:35},(_,i)=>canPlayLevel(stars,i+1)).every(Boolean));assert.equal(canPlayLevel(stars,0),false);assert.equal(canPlayLevel(stars,36),false);assert.ok(stars.every(n=>n===0));assert.equal(affordableFish(stars,10000,['clown']).length,0)});
test('two-star clears fund fish across the campaign when the player saves their gems',async()=>{
 const {adventureGemGoal}=await loadTS('../src/progression.ts');
 const stars=[],owned=['clown'],milestones=[];
 let pickups=0,spent=0;
 for(let level=1;level<=35;level++){
  stars.push(2);pickups+=adventureGemGoal(level);
  const balance=pickups+campaignBounty(stars,[]).total-spent;
  for(const fish of affordableFish(stars,balance,owned)){
   spent+=fishPrices[fish];owned.push(fish);milestones.push([fish,level]);
  }
 }
 assert.deepEqual(milestones,[['flying',3],['puffer',7],['sword',12],['angler',20],['eel',27],['dolphin',35]]);
 assert.equal(affordableFish([3],10000,['clown']).length,0);
 assert.ok(upgradePrices[0]<fishPrices.flying);
});
test('upgrades improve control and passives without making the world scroll faster',()=>{
 for(const id of Object.keys(fishPrices)){const base=fishBuild(id),up=fishBuild(id,5);assert.ok(up.control>base.control*1.2);assert.ok(up.magnet>base.magnet);assert.ok(up.jump>base.jump);assert.equal(up.cruise,base.cruise);if(base.cooldown)assert.ok(up.cooldown<base.cooldown*.7)}
 assert.ok(fishBuild('sword').control>fishBuild('clown').control*1.3);assert.ok(fishBuild('angler').magnet>fishBuild('clown').magnet*2);assert.ok(fishBuild('flying').gravity<fishBuild('clown').gravity*.75);
});
test('phone framing provides more reaction space while retaining usable sprite size',()=>{
 for(const [w,h] of [[390,844],[844,390],[320,568],[568,320]]){const view=gameView(w,h),oldZoom=Math.min(w/400,h/440,1.4),oldAhead=w*.73/oldZoom,newAhead=w*(1-view.playerX)/view.zoom;assert.ok(newAhead>oldAhead*1.25);assert.ok(56*view.zoom>32)}
});
test('save migration preserves existing progress even when browser storage cannot be written',async()=>{
 const data=await loadTS('../src/data.ts'),legacy={gems:70,unlocked:['clown','puffer'],selected:'puffer',upgrades:{puffer:1},stars:[3,2,1,0,0,0,0,0,0,0],bestScore:500,bestDistance:600};
 const before=globalThis.localStorage;globalThis.localStorage={getItem:()=>JSON.stringify(legacy),setItem:()=>{throw new Error('quota')}};
 try{const loaded=data.load();assert.equal(loaded.selected,'puffer');assert.equal(loaded.upgrades.puffer,1);assert.deepEqual(loaded.stars.slice(0,10),legacy.stars);assert.equal(loaded.stars.length,35);assert.ok(loaded.stars.slice(10).every(n=>n===0));assert.equal(loaded.gems,280);assert.equal(loaded.bestScore,500)}finally{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before}
});
