export type FishMotion={effort:number;speed:number;impact:number;focus:number;air:boolean;tailPhase?:number;ambient?:boolean;delight?:number;airJoy?:number;blendPortraitFrames?:boolean};
const idleCadence=[5.8,5.1,6.4,5.5,4.4,5.2,4.8];
/** Close briskly, then rebound as soon as the lids meet. */
export function fishExpression(time:number,phase:number,motion?:FishMotion){
 const period=4.6+phase*.17,elapsed=((time+phase*1.13)%period+period)%period;
 const age=elapsed-(period-.245),close=.085;
 let blink=0;
 if(age>=0){
  if(age<close){const u=age/close;blink=u*u*(3-2*u)}
  else blink=Math.max(0,1-(age-close)/.16)**1.65;
 }
 const impact=motion?.impact??0,joy=(motion?.airJoy??0)*(1-impact);
 const effort=Math.max(0,(motion?.effort??0)-.4);
 const squint=Math.min(.27,Math.max(0,(motion?.speed??1)-1)*.07+effort*.05+(motion?.focus??0)*.1);
 const rest=squint*(1-joy)+impact*.52;
 return {lid:rest+(1-rest)*blink,joy,tailRate:idleCadence[phase]??5.8,breath:Math.sin(time*2.1+phase)*.038};
}
