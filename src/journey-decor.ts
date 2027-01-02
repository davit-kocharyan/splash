import type {JourneySection} from './journey-layout';
import {journeyArtDefinitions} from './journey-art-data';
import {variation} from './terrain';
export type JourneyDecoration={art:number;x:number;y:number;width:number;height:number;flip:boolean;accent:number};
/** A sparse selection of distinct landmarks leaves room around the level path. */
export function journeyDecorations(section:JourneySection,w:number){
 const {world,height:h,inviteY}=section;
 const random=(i:number)=>variation(i,world*7919+1327,53),routeWidth=Math.min(720,w),offset=(w-routeWidth)/2;
 const nodes=section.nodes.map(n=>({x:offset+n.x/100*routeWidth,y:n.y}));
 const candidates:{prop:JourneyDecoration;cost:number}[][]=[];
 // Coral Paradise introduces the arch, pearl clam and sponges in order.
 // Later worlds open with their signature landmark and vary the remaining art.
 const order=world===0?[3,1,5,2,4,0]:[0,1,2,3,4,5];
 if(world!==0){
  for(let i=order.length-1;i>0;i--){const j=Math.floor(random(i+100)*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const index=order.indexOf(0);[order[0],order[index]]=[order[index],order[0]];
 }
 const pathX=(y:number)=>{let i=nodes.findIndex(n=>n.y>=y);if(i<0)return nodes[nodes.length-1].x;if(i===0)return nodes[0].x;const a=nodes[i-1],b=nodes[i];let lo=0,hi=1;for(let j=0;j<9;j++){const u=(lo+hi)/2,v=1.5*u-1.5*u*u+u*u*u;if(v<(y-a.y)/(b.y-a.y))lo=u;else hi=u}const t=(lo+hi)/2;return a.x+(b.x-a.x)*(t*t*(3-2*t))};
 // The first world heading is above the route. Give its first three dives
 // their own landmarks, then space the remaining art out along the chapter.
 const openingNodes=[0,1,2,5,7,9];
 const count=world===0?openingNodes.length:3;
 for(let i=0;i<count;i++){
  const art=order[i],f=journeyArtDefinitions[world].frames[art],aspect=f[2]*1.5/f[3];
  const size=world===0?[.90,.68,.78,1.12,.76,.94][i]:[.60,1.12,.76,.94][(i+world)%4];
  const base=Math.min(148,w*.26)*size*(.96+random(i+20)*.08);
  const slot=world===0?nodes[openingNodes[i]].y+base/aspect*.5:nodes[0].y+45+i*(h-nodes[0].y-130)/(count-1)+(random(i+50)-.5)*30;
  const preferred=world===0?i%2===1:(i+world)%2===0;
  const options:{prop:JourneyDecoration;cost:number}[]=[];
  for(const shrink of [1,.86,.73,.63])for(const dy of [0,-28,28,-56,56,-84,84,-112,112,-140,140])for(const side of [preferred,!preferred]){
   const width=Math.min(base*shrink,165*aspect),height=width/aspect,edge=10+random(i+40)*12,band=Math.min(w,1080),left=(w-band)/2,x=side?left+edge+width/2:left+band-edge-width/2,y=slot+dy;
   const l=x-width/2,r=x+width/2,top=y-height,bottom=y;
   if(top<(world===0?20:160)||bottom>h-60||l<6||r>w-6)continue;
   if(inviteY!==null&&top<inviteY+35&&bottom>inviteY-35&&l<w/2+115&&r>w/2-115)continue;
   if(nodes.some(n=>Math.hypot(Math.max(l-n.x,0,n.x-r),Math.max(top-n.y,0,n.y-bottom))<54))continue;
   let clear=true;for(let j=0;j<=8;j++){const yy=top+(bottom-top)*j/8,px=pathX(yy);if(px>=l-23&&px<=r+23){clear=false;break}}if(!clear)continue;
   const score=(1-shrink)*200+Math.abs(dy)*.3+(side===preferred?0:8);
   options.push({prop:{art,x,y,width,height,flip:random(i+60)>.5,accent:i},cost:score});
  }
  options.sort((a,b)=>a.cost-b.cost);candidates.push(options.slice(0,48));
 }
 const intersects=(p:JourneyDecoration,q:JourneyDecoration)=>
  p.x-p.width/2<q.x+q.width/2+10&&p.x+p.width/2>q.x-q.width/2-10&&
  p.y-p.height<q.y+12&&p.y>q.y-q.height-12;
 // Independent best placements are already optimal when their bounds are disjoint.
 const best=candidates.flatMap(options=>options.length?[options[0].prop]:[]);
 if(!best.some((p,i)=>best.some((q,j)=>j<i&&intersects(p,q))))return best.sort((a,b)=>a.y-b.y);
 type Route={items:JourneyDecoration[];cost:number};let routes:Route[]=[{items:[],cost:0}];
 for(const options of candidates){
  const next:Route[]=[];
  for(const route of routes){for(const {prop,cost}of options){
   if(route.items.some(p=>intersects(prop,p)))continue;
   next.push({items:[...route.items,prop],cost:route.cost+cost});
  }next.push({items:route.items,cost:route.cost+5000})}
  next.sort((a,b)=>a.cost-b.cost);routes=next.slice(0,48);
 }
 return routes[0].items.sort((a,b)=>a.y-b.y);
}
