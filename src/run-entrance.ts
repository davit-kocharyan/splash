/** The automatic dive hands control over at the original starting depth. */
export const entranceDepth=130;
/** Cue timing follows the actual physics handoff, rather than a fixed animation timer. */
export function entranceCue(age:number,goAge=-1){
 const go=goAge>=0,elapsed=go?goAge:age;if(go&&elapsed>=.8)return undefined;
 const u=Math.max(0,Math.min(1,elapsed/(go?.24:.28))),v=u-1,ease=1+2.70158*v*v*v+1.70158*v*v;
 return{label:go?'GO!':'READY',go,opacity:Math.max(0,go?Math.min(1,elapsed/.06,(.8-elapsed)/.16):Math.min(1,age/.12)),scale:go?.7+.3*ease:.8+.2*ease};
}
