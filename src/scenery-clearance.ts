export type CaveZone={start:number;length:number};
/** Reserve the full painted cave, including mouth shadows and the prop's own width. */
export function overlapsCave(x:number,width:number,caves:readonly CaveZone[]=[]){
 const half=width*.6;
 return caves.some(p=>{const margin=p.length*.1+40;return x+half>=p.start-margin&&x-half<=p.start+p.length+margin});
}
export function sceneryBlocked(x:number,width:number,occupied:readonly{x:number;width:number}[]=[],caves:readonly CaveZone[]=[]){
 return overlapsCave(x,width,caves)||occupied.some(p=>Math.abs(p.x-x)<p.width+width*.55);
}
