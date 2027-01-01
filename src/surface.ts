/** Analytic critically damped float: settle into the water without tiny repeated jumps. */
export function surfaceStep(y:number,vy:number,time:number,dt:number){
 const target=(t:number)=>8+Math.sin(t*1.1)*1.5,targetV=(t:number)=>Math.cos(t*1.1)*1.65;
 const omega=5.5,z=y-target(time),v=vy-targetV(time),c=v+omega*z,decay=Math.exp(-omega*dt);
 return{y:target(time+dt)+(z+c*dt)*decay,vy:targetV(time+dt)+(v-omega*c*dt)*decay};
}
export function meaningfulSplash(speed:number,height=0){return Math.abs(speed)>110||height>12}

/** Vertical momentum sets the spray. The measured apex adds displaced water on entry. */
export function splashStrength(speed:number,height=0){
 const momentum=Math.max(0,(Math.abs(speed)-90)/370);
 const fall=Math.sqrt(Math.max(0,height)/240);
 return Math.min(1.9,.15+.95*momentum+.6*fall);
}
