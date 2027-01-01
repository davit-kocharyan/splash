export type LessonFrame={dt:number;hold:boolean;y:number;vy:number;jumped:boolean};
export const lessonSteps=[
 {title:'Hold to dive',detail:'Head down toward the blue gems.'},
 {title:'Collect 3 blue gems',detail:'Tap and release to stay with the trail.'},
 {title:'Release to swim up',detail:'Let go and ride your momentum upward.'},
 {title:'Jump out of the water',detail:'Keep released to leap above the surface.'},
 {title:'Dive beneath the mine',detail:'Hold again. The blue gems mark a safe route.'}
];
/** Only player actions advance lessons; entry physics and elapsed time cannot finish them. */
export class Onboarding{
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
