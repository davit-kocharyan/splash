import {surfaceStep} from './surface';
/** A short, deterministic entrance; the run clock begins after the splash settles. */
export const entranceSplashAt=.86,entranceDuration=1.46;
export function entrancePose(age:number,height:number){
 const u=Math.max(0,Math.min(1,age/entranceSplashAt));
 if(age<entranceSplashAt)return{y:-height*(1-u*u),vy:height*2*u/entranceSplashAt,offsetX:-130*(1-u),rotation:.45+u*.5};
 const elapsed=Math.max(0,age-entranceSplashAt),water=surfaceStep(0,340,0,elapsed);
 return{...water,offsetX:0,rotation:.95*Math.exp(-elapsed*7)};
}
