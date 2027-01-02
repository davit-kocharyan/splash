/** Keep GPU fill rate bounded independently of the display's native resolution. */
let tier=0,windowStart=0,frames=0,frameTotal=0,workTotal=0,lastChange=0,fastSince=0;
let measuredFrame=0,measuredWork=0;
const budgets=[2000000,1350000,850000];
export function renderDensity(width:number,height:number,dpr:number,extraLayers=false){
 const phone=width<=760||height<=540&&width<=1100;
 const native=Math.max(1,dpr||1),area=Math.max(1,width*height);
 const budget=budgets[tier]*(extraLayers ? .54 : 1);
 return Math.max(1,Math.min(native,phone?2.5:1.75,Math.sqrt(budget/area)));
}
// Normal refresh jitter (e.g. 16.7 ms) should cost one physics update.
export function physicsSteps(seconds:number){return Math.max(1,Math.ceil(seconds/(.001+1/60)))}
export function renderDetail(){return[1,.75,.55][tier]}
export function renderTier(){return tier}
export function resetRenderTiming(){windowStart=0;frames=0;frameTotal=workTotal=0;fastSince=0}
/** Respond to sustained missed frames, with a long recovery delay to avoid oscillation. */
export function observeRender(now:number,frameMs:number,workMs:number){
 if(frameMs<=0||frameMs>200){resetRenderTiming();return false}
 if(!windowStart)windowStart=now;
 frames++;frameTotal+=frameMs;workTotal+=workMs;
 if(now-windowStart<2000||frames<30)return false;
 measuredFrame=frameTotal/frames;measuredWork=workTotal/frames;windowStart=now;frames=0;frameTotal=workTotal=0;
 if(measuredFrame>23||measuredWork>16){fastSince=0;if(tier<2&&now-lastChange>3000){tier++;lastChange=now;return true}}
 else if(measuredFrame<18&&measuredWork<10){if(!fastSince)fastSince=now;if(tier>0&&now-fastSince>18000&&now-lastChange>18000){tier--;lastChange=now;fastSince=0;return true}}
 else fastSince=0;
 return false;
}
export function renderStatus(){return{tier,pixelBudget:budgets[tier],meanFrameMs:measuredFrame,meanWorkMs:measuredWork}}
