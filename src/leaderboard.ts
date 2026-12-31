/** Rival scores are samples; the player's period records are stored only on this device. */
export type LeaderboardMetric='points'|'distance';
export const leaderboardMetrics:[LeaderboardMetric,string][]=[['points','Points'],['distance','Distance']];
export type LeaderboardScope='week'|'month'|'all';
export const leaderboardScopes:[LeaderboardScope,string][]=[['week','This week'],['month','This month'],['all','All time']];
const rivals=[{name:'WaveWizard',score:28450,week:12860,month:23100},{name:'BubbleRocket',score:23100,week:14500,month:19600},{name:'CoralKid',score:18640,week:11280,month:15800},{name:'FinStorm',score:15280,week:9630,month:13400},{name:'BlueFin',score:12860,week:6840,month:10900},{name:'AquaDash',score:10420,week:7320,month:9360},{name:'DeepDiver',score:8740,week:4310,month:7320},{name:'ReefRider',score:6920,week:3860,month:5810},{name:'SunfishSprint',score:5180,week:2790,month:4380},{name:'BubbleFan',score:3460,week:1860,month:2890}];
const storageKey='splash-period-scores-v1';let records:Record<string,{score:number;started:number}>={};
try{const raw=JSON.parse(localStorage.getItem(storageKey)||'{}');for(const [key,value]of Object.entries(raw)){const r=value as {score:number;started:number};if(r&&Number.isFinite(r.score)&&r.score>0&&Number.isFinite(r.started))records[key]={score:Math.floor(r.score),started:r.started}}}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{}}
export function leaderboardPeriod(scope:LeaderboardScope,now=new Date()){
 if(scope==='all')return{key:'all',started:0};
 const start=new Date(now);start.setHours(0,0,0,0);if(scope==='week')start.setDate(start.getDate()-(start.getDay()+6)%7);else start.setDate(1);
 return{key:scope+':'+start.getFullYear()+'-'+(start.getMonth()+1)+'-'+start.getDate(),started:start.getTime()};
}
export function recordLeaderboardScore(score:number,at=new Date(),distance=0){
 for(const [metric,value]of [['points',score],['distance',distance]] as const){
  if(!Number.isFinite(value)||value<=0)continue;
  for(const scope of ['week','month','all'] as const){const p=leaderboardPeriod(scope,at),key=(metric==='distance'?'distance:':'')+p.key,old=records[key];if(!old||value>old.score)records[key]={score:Math.floor(value),started:p.started}}
 }
 const history=Object.entries(records).filter(([key])=>key!=='all'&&key!=='distance:all').sort((a,b)=>a[1].started-b[1].started);for(const [key]of history.slice(0,Math.max(0,history.length-320)))delete records[key];persist();
}
export function leaderboardScore(scope:LeaderboardScope,allTimeBest:number,now=new Date(),metric:LeaderboardMetric='points'){const n=records[(metric==='distance'?'distance:':'')+leaderboardPeriod(scope,now).key]?.score||0;return scope==='all'?Math.max(n,allTimeBest):n}
export function cleanPlayerName(value:string){return Array.from(value.replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ')).slice(0,18).join('')}
export function leaderboardEntries(name:string,bestScore:number,scope:LeaderboardScope='all',now=new Date(),metric:LeaderboardMetric='points'){
 const score=leaderboardScore(scope,bestScore,now,metric),player=cleanPlayerName(name);
 return[...rivals.map((r,i)=>({name:r.name,score:metric==='distance'?Math.floor((scope==='all'?r.score:r[scope])*(.085+(i%3)*.018)):scope==='all'?r.score:r[scope],isPlayer:false})),...(player&&score>0?[{name:player,score,isPlayer:true}]:[])].sort((a,b)=>b.score-a.score||Number(b.isPlayer)-Number(a.isPlayer)).map((r,i)=>({...r,rank:i+1,metric}));
}
export function playerLeaderboardRank(name:string,bestScore:number,scope:LeaderboardScope='week'){return leaderboardEntries(name,bestScore,scope).find(r=>r.isPlayer)?.rank}
export function clearLeaderboardRecords(){records={};persist()}
