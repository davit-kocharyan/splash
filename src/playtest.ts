/** Local-only balancing data, bounded and never sent to a server. Not a player record system. */
export type RunSample={level:number;world:number;fish:string;win:boolean;cause:string;progress:number;seconds:number;frames:number;slowFrames:number;meanFrameMs:number};
const key='splash-playtest-v1';let samples:RunSample[]=[];try{samples=JSON.parse(localStorage.getItem(key)||'[]').slice(-60)}catch{}
export function logRun(sample:RunSample){samples.push(sample);samples=samples.slice(-60);try{localStorage.setItem(key,JSON.stringify(samples))}catch{}}
export function retryPressure(level:number,enabled:boolean){if(!enabled)return 1;let failures=0;for(let i=samples.length-1;i>=0;i--){const s=samples[i];if(s.level!==level)continue;if(s.win)break;failures++}return failures>=6?.88:failures>=4?.92:failures>=2?.96:1}
export function playtestReport(){return {version:1,scope:'local device only',runs:samples.map(s=>({...s}))}}

export function clearPlaytest(){samples=[];try{localStorage.removeItem(key)}catch{}}
