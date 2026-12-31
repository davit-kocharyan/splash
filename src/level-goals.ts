/** Bits represent finish, gem target and special task, in display order. */
export function levelGoalMask(stars:number,stored:unknown){
 const certain=stars>=3?7:stars>0?1:0;
 return certain|(typeof stored==='number'&&Number.isInteger(stored)&&stored>=0?stored&7:0);
}
export function goalStarCount(mask:number){return [1,2,4].filter(bit=>(mask&bit)!==0).length}
/** Completed tasks persist across successful replays; a failed run earns no stars. */
export function recordLevelGoals(previousStars:number,stored:unknown,objectives:boolean[],win:boolean){
 const previous=levelGoalMask(previousStars,stored),earned=win?objectives.reduce((mask,done,i)=>mask|(done&&i<3?1<<i:0),1):0,mask=previous|earned;
 return {mask,stars:Math.max(previousStars,goalStarCount(mask))};
}
