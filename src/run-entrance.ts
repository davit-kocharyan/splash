/** The entrance ends at the original mid-water start, before the run clock begins. */
export const entranceSplashAt=.86,entranceDuration=1.46,entranceDepth=130;
export function entrancePose(age:number,height:number){
 const u=Math.max(0,Math.min(1,age/entranceSplashAt));
 if(age<entranceSplashAt)return{y:-height*(1-u*u),vy:height*2*u/entranceSplashAt,offsetX:-130*(1-u),rotation:.45+u*.5};
 // Water slows the dive smoothly to rest at the old starting depth, without a surface bounce.
 const duration=entranceDuration-entranceSplashAt,t=Math.max(0,Math.min(1,(age-entranceSplashAt)/duration)),t2=t*t,t3=t2*t,momentum=340*duration;
 const y=(3*t2-2*t3)*entranceDepth+(t3-2*t2+t)*momentum;
 const vy=((6*t-6*t2)*entranceDepth+(3*t2-4*t+1)*momentum)/duration;
 return{y,vy,offsetX:0,rotation:.95*(1-t)*(1-t)};
}
