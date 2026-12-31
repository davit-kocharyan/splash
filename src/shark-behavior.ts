/** Fair attacks give a readable warning, commit to one lane, then recover. */
export const sharkBehavior={warning:[1.35,1.48,1.6],chargeSpeed:[130,112,96],patrolSpeed:[20,16,12],chargeDuration:.68,bossPeriod:7,bossWarning:1.8,bossCharge:.95,bossReach:125};
export function approachLane(y:number,target:number,speed:number,dt:number){const delta=target-y;return y+Math.sign(delta)*Math.min(Math.abs(delta),speed*dt)}

/** Critically damped steering rounds turns without snapping to or overshooting a committed lane. */
export function sharkSteering(y:number,velocity:number,target:number,maxSpeed:number,dt:number){
 const omega=3.8,z=y-target,k=velocity+omega*z,decay=Math.exp(-omega*dt),next=target+(z+k*dt)*decay;
 const step=Math.max(-maxSpeed*dt,Math.min(maxSpeed*dt,next-y)),speed=Math.max(-maxSpeed,Math.min(maxSpeed,(velocity-omega*k*dt)*decay));
 return{y:y+step,velocity:speed};
}
export function sharkLaneOffset(time:number,phase:number,stage:number,age:number){
 if(stage===1)return Math.sin(Math.min(1,age/sharkBehavior.chargeDuration)*Math.PI)*Math.sin(phase)*12;
 const amplitude=stage===0?3:12;
 return Math.sin(time*.68+phase)*amplitude+Math.sin(time*.33+phase*1.7)*amplitude*.25;
}
export function sharkPitch(previous:number,vx:number,vy:number,dt:number){
 const target=Math.max(-.24,Math.min(.24,Math.atan2(-vy,Math.abs(vx)+70)));
 return previous+(target-previous)*(1-Math.exp(-dt*5));
}
