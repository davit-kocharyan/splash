export const jumpRewardConfig={minimumHeight:8,pointsPerMeter:12,roundTo:10,popupDuration:.95};
/** Height uses the same world-to-meter scale as distance and the depth readout. */
export function jumpReward(heightWorld:number){
 const heightMeters=Math.round(Math.max(0,heightWorld)*.08*10)/10;
 const basePoints=heightMeters<jumpRewardConfig.minimumHeight?0:Math.round(heightMeters*jumpRewardConfig.pointsPerMeter/jumpRewardConfig.roundTo)*jumpRewardConfig.roundTo;
 return {heightMeters,basePoints};
}

export const jumpObstacles:Record<string,{width:number;top:number;points:number;label:string}>={
 boat:{width:2.1,top:2.6,points:120,label:'Boat jump!'},
 floe:{width:1.5,top:.85,points:100,label:'Ice floe jump!'},
 bird:{width:1.3,top:.85,points:160,label:'Bird jump!'},
 airplane:{width:1.9,top:1.15,points:200,label:'Plane jump!'}
};

export type JumpCrossing='ahead'|'over'|'missed'|'cleared';
// Relative coordinates include the obstacle's movement. Track from its front
// edge to its back, checking the fish's lowest point throughout the crossing.
export function jumpCrossing(state:JumpCrossing,fromX:number,toX:number,halfWidth:number,
 clearanceBefore:number,clearanceAfter:number,eligible:boolean):JumpCrossing{
 if(state==='cleared'||state==='missed'||toX< -halfWidth)return state;
 if(!eligible||toX<=fromX||state==='ahead'&&fromX> -halfWidth)return 'missed';
 const delta=toX-fromX,start=Math.max(0,(-halfWidth-fromX)/delta),end=Math.min(1,(halfWidth-fromX)/delta);
 const change=clearanceAfter-clearanceBefore;
 if(Math.min(clearanceBefore+start*change,clearanceBefore+end*change)<0)return 'missed';
 return toX>=halfWidth?'cleared':'over';
}
