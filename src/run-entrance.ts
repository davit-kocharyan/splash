/** The entrance ends at the original mid-water start, before the run clock begins. */
export const entranceSplashAt=.86,entranceDuration=1.46,entranceDepth=130;
export function entrancePose(age:number,height:number){
 const u=Math.max(0,Math.min(1,age/entranceSplashAt));
 if(age<entranceSplashAt)return{y:-height*(1-u*u),vy:height*2*u/entranceSplashAt,offsetX:-130*(1-u),rotation:.45+u*.5};
 // Water slows the dive smoothly to rest at the old starting depth, without a surface bounce.
 const duration=entranceDuration-entranceSplashAt,t=Math.max(0,Math.min(1,(age-entranceSplashAt)/duration)),t2=t*t,t3=t2*t,momentum=340*duration;
 const y=Math.max(0,Math.min(entranceDepth,(3*t2-2*t3)*entranceDepth+(t3-2*t2+t)*momentum));
 const vy=((6*t-6*t2)*entranceDepth+(3*t2-4*t+1)*momentum)/duration;
 return{y,vy,offsetX:0,rotation:.95*(1-t)*(1-t)};
}

/** Center-screen cue: Ready grows in, then Go pops at water entry during descent. */
export function entranceCue(age:number,playTime:number){
 const go=age>=entranceSplashAt,elapsed=go?Math.min(age,entranceDuration)-entranceSplashAt+(age>=entranceDuration?Math.max(0,playTime):0):age;
 if(go&&elapsed>=.8)return undefined;
 const u=Math.max(0,Math.min(1,elapsed/(go?.24:.28))),v=u-1,ease=1+2.70158*v*v*v+1.70158*v*v;
 const opacity=go?Math.min(1,elapsed/.06,(.8-elapsed)/.16):Math.min(1,age/.1,(entranceSplashAt-age)/.13);
 return{label:go?'GO!':'READY',go,opacity:Math.max(0,opacity),scale:go?.7+.3*ease:.8+.2*ease};
}
