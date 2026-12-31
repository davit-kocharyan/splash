/** Bits represent finish, gem target and special task, in display order. */
export function goalStarCount(mask:number){return [1,2,4].filter(bit=>(mask&bit)!==0).length}
export function levelGoalMask(stars:number,stored:unknown){
 const total=Math.max(0,Math.min(3,Math.floor(stars)||0));
 let mask=typeof stored==='number'&&Number.isInteger(stored)&&stored>=0?stored&7:0;
 if(total>0||mask)mask|=1;
 // Old saves recorded only a total. Preserve that credit by assigning unrecorded
 // optional stars in display order, rather than showing two conflicting totals.
 for(const bit of [2,4])if(goalStarCount(mask)<total)mask|=bit;
 return mask;
}
/** Completed tasks persist across successful replays; a failed run earns no stars. */
export function recordLevelGoals(previousStars:number,stored:unknown,objectives:boolean[],win:boolean){
 const previous=levelGoalMask(previousStars,stored),earned=win?objectives.reduce((mask,done,i)=>mask|(done&&i<3?1<<i:0),1):0,mask=previous|earned;
 return {mask,stars:goalStarCount(mask)};
}
