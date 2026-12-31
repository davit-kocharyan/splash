import {test,beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {loadTS} from './load-ts.mjs';
const {recordLeaderboardScore,leaderboardScore,leaderboardEntries,playerLeaderboardRank,clearLeaderboardRecords}=await loadTS('../src/leaderboard.ts');
beforeEach(()=>clearLeaderboardRecords());
test('a new Monday resets the weekly board while keeping the month and historical best',()=>{
 recordLeaderboardScore(9000,new Date(2027,0,4,12));
 assert.equal(leaderboardScore('week',12000,new Date(2027,0,10,23)),9000);
 assert.equal(leaderboardScore('week',12000,new Date(2027,0,11,0)),0);
 assert.equal(leaderboardScore('month',12000,new Date(2027,0,11)),9000);
 assert.equal(leaderboardScore('all',12000,new Date(2027,0,11)),12000);
});
test('month boundaries reset the month and lower runs cannot overwrite a period best',()=>{
 recordLeaderboardScore(9000,new Date(2027,0,30));recordLeaderboardScore(7000,new Date(2027,0,31));
 assert.equal(leaderboardScore('month',0,new Date(2027,0,31)),9000);
 assert.equal(leaderboardScore('month',0,new Date(2027,1,1)),0);
 assert.equal(leaderboardScore('all',0,new Date(2027,1,1)),9000);
});
test('undated legacy bests stay in All Time and never create a false weekly rank',()=>{
 assert.equal(leaderboardEntries('Player',20000,'week').some(r=>r.isPlayer),false);
 assert.equal(playerLeaderboardRank('Player',20000,'week'),undefined);
 assert.equal(leaderboardEntries('Player',20000,'all').find(r=>r.isPlayer).score,20000);
 recordLeaderboardScore(7777);
 const rank=playerLeaderboardRank('Player',20000,'week');
 assert.ok(rank>0);assert.equal(leaderboardEntries('Player',20000,'week').find(r=>r.isPlayer).rank,rank);
});
test('points and distance keep independent bests and reset in the same periods',()=>{
 const day=new Date(2027,0,4,12);recordLeaderboardScore(9000,day,430);recordLeaderboardScore(4000,day,900);
 assert.equal(leaderboardScore('week',0,day),9000);assert.equal(leaderboardScore('week',0,day,'distance'),900);
 assert.equal(leaderboardScore('week',0,new Date(2027,0,11),'distance'),0);
 assert.equal(leaderboardScore('all',1200,new Date(2027,0,11),'distance'),1200);
 const board=leaderboardEntries('ReefTester',0,'week',day,'distance');assert.equal(board.find(r=>r.isPlayer).score,900);assert.ok(board.every(r=>r.metric==='distance'));assert.ok(board.every((r,i)=>!i||board[i-1].score>=r.score));
 assert.equal(board.some(r=>['Nori','Maya','Kai','Ari','Sunny'].includes(r.name)),false);
});
