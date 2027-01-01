/** Local-only balancing data, bounded and never sent to a server. Not a player record system. */
export type RunSample={startedAt?:number;endedAt?:number;pressure?:number;upgrade?:number;collectedGems?:number;surfaceGems?:number;caveGems?:number;level:number;world:number;fish:string;win:boolean;cause:string;progress:number;seconds:number;frames:number;slowFrames:number;meanFrameMs:number};
const key='splash-playtest-v1';let samples:RunSample[]=[];try{samples=JSON.parse(localStorage.getItem(key)||'[]').slice(-60)}catch{}
export function logRun(sample:RunSample,continued=false){
 if(continued)samples=samples.filter(r=>r.startedAt!==sample.startedAt||r.level!==sample.level);
 samples.push(sample);samples=samples.slice(-60);try{localStorage.setItem(key,JSON.stringify(samples))}catch{}}
export function retryPressure(level:number,enabled:boolean){if(!enabled)return 1;let failures=0;for(let i=samples.length-1;i>=0;i--){const s=samples[i];if(s.level!==level)continue;if(s.win)break;failures++}return failures>=6?.88:failures>=4?.92:failures>=2?.96:1}
export function playtestReport(){
 const groups=new Map<string,{level:number;fish:string;upgrade:number;assisted:boolean;runs:number;wins:number;firstClearAttempt:number|null;quickRetries:number}>();
 samples.forEach((run,i)=>{
  if(!run.level)return;
  const upgrade=run.upgrade??0,assisted=(run.pressure??1)<1,key=[run.level,run.fish,upgrade,assisted].join('/');
  const row=groups.get(key)??{level:run.level,fish:run.fish,upgrade,assisted,runs:0,wins:0,firstClearAttempt:null,quickRetries:0};
  row.runs++;if(run.win){row.wins++;row.firstClearAttempt??=row.runs}
  const previous=samples[i-1];
  if(previous?.level===run.level&&!previous.win&&run.startedAt&&previous.endedAt&&run.startedAt-previous.endedAt<=30000)row.quickRetries++;
  groups.set(key,row);
 });
 return {version:2,scope:'local device only',sampleLimit:60,adventure:[...groups.values()],runs:samples.map(s=>({...s}))}
}

export function clearPlaytest(){samples=[];try{localStorage.removeItem(key)}catch{}}
