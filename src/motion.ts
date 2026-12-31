/** Floating hazards move around stable origins; anchored scenery stays planted. */
export function floatingMotion(type:string,t:number,phase:number,baseY:number,floor:number){
 const frequency=type==='mine'?.32+(phase%6.28)*.035:.42+(phase%6.28)*.15;
 const amplitude=type==='mine'?7+phase*.7:type==='net'?5+phase: type==='hook'?30+phase*5:18+phase*2.8;
 const safe=Math.max(0,Math.min(amplitude,baseY-55,floor-baseY-65));
 const dy=Math.sin(t*frequency+phase)*safe+Math.sin(t*frequency*.47+phase*1.7)*safe*.14;
 const dx=Math.sin(t*(frequency*.53)+phase*.7)*(type==='mine'?2.5:type==='net'?6:type==='hook'?3:4+phase*.8);
 return {dx,dy};
}

/** Shared hull pose keeps the fishing rod, tether and boat together. */
export function boatPose(x:number,y:number,t:number,phase:number){
 return {x:x+Math.sin(t*(.3+phase*.04)+phase)*6,y:2+Math.sin(t*(.55+phase*.08)+phase)*.8};
}

/** Keep the entire gull airborne, including the bob at the bottom of a swoop. */
export function birdFlightY(base:number,target:number,r:number,t:number,phase:number,swoop:number){
 const safe=-r-16,b=Math.min(base,safe-18),goal=Math.min(target,safe-18),u=Math.max(0,Math.min(1,swoop));
 return Math.min(safe,b+(goal-b)*u+Math.sin(t*(.8+phase*.1)+phase)*12*(1-u*.7));
}
/** Level flight stays safely above the surface and never follows the player. */
export function airplaneFlightY(base:number,r:number,time:number,phase:number){return Math.min(-r*1.3-24,base+Math.sin(time*.65+phase)*7)}
