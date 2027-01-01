import {smoothstep,variation} from './terrain';

// Negative heights are crests. All dimensions are in course coordinates.
export const surfaceWaveLimit=22;
const groupLength=2300;
export function surfaceWave(x:number,time:number,seed:number){
 const phase=(seed%997)*.039;
 const drift=x*.018+time*.94+.75*Math.sin(time*.23+phase);
 const ripples=1.8*Math.sin(drift+phase)+1.1*Math.sin(x*.042-time*1.75+.55*Math.sin(time*.37-phase));
 const along=x-time*56,group=Math.floor(along/groupLength);
 const center=(group+.46+.08*variation(group,seed,270))*groupLength;
 const radius=480+variation(group,seed,271)*560;
 const envelope=smoothstep(1-Math.abs(along-center)/radius);
 if(!envelope)return ripples;
 const speed=55+variation(group,seed,272)*85,wavelength=200+variation(group,seed,273)*240;
 const theta=(x-center-time*speed)*2*Math.PI/wavelength;
 const crest=Math.cos(theta);
 const height=7+variation(group,seed,274)*9;
 return ripples-envelope*height*(crest+.14*Math.cos(2*theta));
}

/** Entity depths are relative to the sea. Fade the surface motion out away from it. */
export function surfaceLift(x:number,depth:number,time:number,seed:number){
 const influence=1-Math.abs(depth)/95;
 return influence<=0?0:surfaceWave(x,time,seed)*smoothstep(influence);
}
