export type LessonFrame={dt:number;hold:boolean;y:number;vy:number;jumped:boolean};
export const lessonSteps=[
 {title:'Hold to dive',detail:'Head down toward the blue gems.'},
 {title:'Collect 3 blue gems',detail:'Tap and release to stay with the trail.'},
 {title:'Release to swim up',detail:'Let go and ride your momentum upward.'},
 {title:'Jump out of the water',detail:'Keep released to leap above the surface.'},
 {title:'Dive beneath the mine',detail:'Hold again. The blue gems mark a safe route.'}
];
// Plan the whole dive and ascent together. Lesson changes only update the coach.
export function practiceGemTrail(playerX:number,visibleAhead:number,speed:number,pickupStartX:number){
 const first=Math.max(pickupStartX,playerX+Math.max(visibleAhead+48,speed*1.45));
 const deep=[0,65,130].map(offset=>({x:first+offset,y:280}));
 const releaseX=deep[2].x;
 const ascent=[[.48,244],[.75,190],[.99,118],[1.20,53],[1.39,-9],[1.56,-65]];
 return [...deep,...ascent.map(([seconds,y])=>({x:releaseX+speed*seconds,y}))];
}

// Leave room for the approach gems and the final retry's 245-unit dive guide.
export function practiceMineX(playerX:number,visibleAhead:number,speed:number,misses:number,trailEnd:number){
 return Math.max(playerX+visibleAhead+245+48,playerX+speed*(misses>=2?4:2.7),trailEnd+245+48);
}
/** Only player actions advance lessons; entry physics and elapsed time cannot finish them. */
export class Onboarding{
 trailEnd=-Infinity;
 stage=0;gems=0;held=0;retry=0;misses=0;avoided=false;skipped=false;
 get active(){return !this.skipped&&this.stage<lessonSteps.length}
 get cue(){return lessonSteps[Math.min(this.stage,lessonSteps.length-1)]}
 collect(){if(this.active&&this.stage<=1)this.gems++}
 dodge(){if(this.stage===4)this.avoided=true}
 get mineHitsLeft(){return Math.max(0,3-this.misses)}
 miss(){
  this.misses++;this.retry=this.mineHitsLeft>0?2.4:0;
  return this.mineHitsLeft===0;
 }
 skip(){this.skipped=true}
 update(frame:LessonFrame){
  if(!this.active)return;this.retry=Math.max(0,this.retry-frame.dt);this.held=frame.hold?this.held+frame.dt:0;
  const next=this.stage===0?frame.hold&&this.held>=.3&&frame.y>=250:this.stage===1?this.gems>=3:this.stage===2?!frame.hold&&frame.y<160&&frame.vy< -80:this.stage===3?frame.jumped:this.avoided;
  if(next){this.stage++;this.held=0}
 }
}
