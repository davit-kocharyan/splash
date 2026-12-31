/** Repeatable section rhythms vary by level, rather than restarting with each world. */
export function courseSection(level:number,section:number){
 const patterns=[[0,1,0,2,1,0],[1,2,1,0,2,1],[2,1,0,1,2,0],[1,0,2,1,0,2]];
 const rhythm=patterns[(level-1)%patterns.length],safeLane=rhythm[(section+Math.floor(level/5))%rhythm.length];
 const crossing=level>=6&&section%(level<12?4:level<23?3:2)===0;
 return {safeLane:crossing&&safeLane===0?1:safeLane,surface:crossing,curve:1+(level+section)%3};
}
