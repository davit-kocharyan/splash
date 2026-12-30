export const jumpRewardConfig={minimumHeight:8,pointsPerMeter:12,roundTo:10,popupDuration:.95};
/** Height uses the same world-to-meter scale as distance and the depth readout. */
export function jumpReward(heightWorld:number){
 const heightMeters=Math.round(Math.max(0,heightWorld)*.08*10)/10;
 const basePoints=heightMeters<jumpRewardConfig.minimumHeight?0:Math.round(heightMeters*jumpRewardConfig.pointsPerMeter/jumpRewardConfig.roundTo)*jumpRewardConfig.roundTo;
 return {heightMeters,basePoints};
}
