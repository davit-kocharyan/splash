/** Fair attacks give a readable warning, commit to one lane, then recover. */
export const sharkBehavior={warning:[1.35,1.48,1.6],chargeSpeed:[130,112,96],patrolSpeed:[20,16,12],chargeDuration:.68,bossPeriod:7,bossWarning:1.8,bossCharge:.95,bossReach:125};
export function approachLane(y:number,target:number,speed:number,dt:number){const delta=target-y;return y+Math.sign(delta)*Math.min(Math.abs(delta),speed*dt)}
