import {passageWalls,type Passage} from './endless';
import {entityFootprint} from './clearance';
export type LayoutEntity={type:string;x:number;y:number;baseX:number;baseY:number;r:number;phase:number;cave?:Passage;boss:boolean};
export type HazardSpace={left:number;right:number;top:number;bottom:number};
export const isPickup=(type:string)=>type==='gem'||type==='hidden'||type==='treasure'||type.startsWith('power:');
export const isHazard=(type:string)=>!isPickup(type)&&type!=='current';
/** Include the entire motion cycle, not just a hazard's initial pose. */
export function hazardSpace(e:LayoutEntity,floorAt:(x:number)=>number,lookahead=1200):HazardSpace{
 const f=entityFootprint(e.type,e.r),x=e.baseX,y=e.baseY,pad=28;
 let dx=0,up=0,down=0,left=0;
 if(['mine','jelly','puffer','net'].includes(e.type)){
  const amplitude=e.type==='mine'?7+e.phase*.7:e.type==='net'?5+e.phase:18+e.phase*2.8;
  up=down=amplitude*1.14*(e.cave?.16:1);dx=e.type==='mine'?3:10;
 }
 if(e.type==='hook'){dx=12;up=Math.max(0,y-24);down=5}
 if(e.type==='anchor'){up=Math.max(0,y-12);down=Math.max(0,floorAt(x)+100-y)}
 if(e.type==='floe'){dx=6;up=down=2}
 if(e.type==='ice'){dx=14;up=down=3}
 if(e.type==='kelp')dx=e.r*1.27;
 if(e.type==='boat'){dx=6;up=e.r*3.5;down=3}
 if(e.type==='bird'){left=Math.max(350,lookahead*65/215+50);up=Math.max(0,y+220);down=Math.max(0,-e.r-16-y)}
 if(e.type==='airplane'){left=Math.max(350,lookahead*.23+70);up=down=7}
 if(e.type==='shark'){left=650;up=Math.max(0,y-70);let deepest=floorAt(x);for(let i=1;i<=8;i++)deepest=Math.max(deepest,floorAt(x-left*i/8));down=Math.max(0,deepest-45-y)}
 if(e.type==='submarine'){left=Math.max(400,lookahead*.2+80);let shallow=floorAt(x);for(let i=1;i<=8;i++)shallow=Math.min(shallow,floorAt(x-left*i/8));up=Math.max(16,y-Math.max(95,shallow-85));down=16}
 return{left:x-f.left-dx-left-pad,right:x+f.right+dx+pad,top:y-f.up-up-pad,bottom:y+f.down+down+pad};
}
export function spaceContains(space:HazardSpace,x:number,y:number,padding=0){return x>=space.left-padding&&x<=space.right+padding&&y>=space.top-padding&&y<=space.bottom+padding}
type Band={lo:number;hi:number;regions:Map<number,string>};
type GeometryCache=Map<string,Band[]>;
/** Fish-sized open bands across a reward, including sand, rounded mouths and ledges. */
function openBands(x:number,r:number,passages:Passage[],floorAt:(x:number)=>number,grounded=false,cache?:GeometryCache){
 const key=x.toFixed(3)+':'+r+':'+grounded,cached=cache?.get(key);if(cached)return cached;
 const side=Math.max(30,r+12),margin=grounded?25:30;let ground=Infinity;
 for(let i=0;i<=8;i++)ground=Math.min(ground,floorAt(x-side+side*2*i/8));
 let bands:Band[]=[{lo:-125,hi:ground-margin,regions:new Map()}];
 for(const p of passages){
  if(x+side<p.start||x-side>p.start+p.length)continue;
  let roofPresent=false,roof=Infinity,ceiling=-Infinity,floor=Infinity,bottom=-Infinity;
  const a=Math.max(p.start,x-side),b=Math.min(p.start+p.length,x+side);
  for(let i=0;i<=10;i++){const w=passageWalls(p,a+(b-a)*i/10);roofPresent ||= w.ceiling-w.roofTop>3;roof=Math.min(roof,w.roofTop);ceiling=Math.max(ceiling,w.ceiling);floor=Math.min(floor,w.floor);bottom=Math.max(bottom,w.rockBottom)}
  const openings=[{lo:-125,hi:(roofPresent?roof:floor)-margin,region:'above'},{lo:roofPresent?ceiling+margin:-125,hi:floor-margin,region:'tunnel'},...(p.raised?[{lo:bottom+margin,hi:ground-margin,region:'below'}]:[])];
  bands=bands.flatMap(band=>openings.map(open=>({lo:Math.max(band.lo,open.lo),hi:Math.min(band.hi,open.hi),regions:new Map([...band.regions,[p.id,open.region] as [number,string]])}))).filter(b=>b.lo<=b.hi);
 }
 cache?.set(key,bands);return bands;
}
export function pickupGeometryClear(x:number,y:number,r:number,passages:Passage[],floorAt:(x:number)=>number,cache?:GeometryCache){return openBands(x,r,passages,floorAt,false,cache).some(b=>y>=b.lo&&y<=b.hi)}
/** Used by attraction too, so magnets never drag gems through a wall or sand bank. */
export function pickupLineClear(a:{x:number;y:number},b:{x:number;y:number},passages:Passage[],floorAt:(x:number)=>number){
 const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/16));
 for(let i=0;i<=steps;i++){const u=i/steps,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;if(y>floorAt(x)+5)return false;
  for(const p of passages){if(x<p.start||x>p.start+p.length)continue;const w=passageWalls(p,x);if(w.ceiling-w.roofTop>3&&y+10>=w.roofTop&&y-10<=w.ceiling||y+10>=w.floor&&y-10<=w.rockBottom)return false}
 }return true;
}
export type PickupAnchor={x:number;y:number;regions:Map<number,string>};
export function pickupCandidates(e:LayoutEntity,spaces:HazardSpace[],passages:Passage[],floorAt:(x:number)=>number,speed:number,previous?:PickupAnchor,finish=Infinity,neighbors:LayoutEntity[]=[],cache?:GeometryCache):PickupAnchor[]{
 const grounded=e.type==='treasure',shifts=grounded||e.type.startsWith('power:')?[0,-48,48,-96,96,-160,160]:[0];
 const candidates:{point:PickupAnchor;cost:number}[]=[];
 for(const shift of shifts){const x=e.baseX+shift;if(x<60||x>=finish-80||previous&&x<=previous.x+12)continue;
  let bands=openBands(x,e.r,passages,floorAt,grounded,cache);
  if(previous){const travel=(x-previous.x)/Math.max(160,speed),reach=Math.max(12,travel*210);
   bands=bands.map(b=>({...b,lo:Math.max(b.lo,previous.y-reach),hi:Math.min(b.hi,previous.y+reach)})).filter(b=>b.lo<=b.hi&&[...b.regions].every(([id,lane])=>!previous.regions.has(id)||previous.regions.get(id)===lane));
  }
  // Subtract all reserved hazard sweeps, with room for both the fish and gem art.
  for(const space of spaces){if(x<space.left-e.r||x>space.right+e.r)continue;
   bands=bands.flatMap(b=>space.bottom+e.r<b.lo||space.top-e.r>b.hi?[b]:[{...b,hi:Math.min(b.hi,space.top-e.r-1)},{...b,lo:Math.max(b.lo,space.bottom+e.r+1)}].filter(v=>v.lo<=v.hi));
  }
  for(const band of bands){
   const desired=grounded?floorAt(x)-27:Math.max(-125,e.baseY),clamp=(v:number)=>Math.max(band.lo,Math.min(band.hi,v));
   const ys=grounded?[clamp(desired)]:[clamp(desired),clamp(previous?.y??desired),band.lo+Math.min(3,(band.hi-band.lo)/2),band.hi-Math.min(3,(band.hi-band.lo)/2),(band.lo+band.hi)/2];
   for(const y of ys){
    if(grounded&&Math.abs(y-desired)>5)continue;
    if(neighbors.some(p=>Math.abs(p.x-x)<e.r+p.r+10&&Math.abs(p.y-y)<e.r+p.r+10))continue;
    if(previous){
     const steps=Math.max(1,Math.ceil((x-previous.x)/20));let clear=true;
     for(let i=1;i<=steps;i++){const u=i/steps,wx=previous.x+(x-previous.x)*u,wy=previous.y+(y-previous.y)*u;
      if(!pickupGeometryClear(wx,wy,8,passages,floorAt,cache)||spaces.some(s=>spaceContains(s,wx,wy,8))){clear=false;break}
     }if(!clear)continue;
    }
    const score=Math.abs(y-e.baseY)+Math.abs(shift)*.7;
    if(!candidates.some(c=>Math.abs(c.point.x-x)<1&&Math.abs(c.point.y-y)<5))candidates.push({point:{x,y,regions:band.regions},cost:score});
   }
  }
 }
 return candidates.sort((a,b)=>a.cost-b.cost).slice(0,8).map(c=>c.point);
}

/** Keep several possible routes so a trail starts steering before the next obstacle. */
export function planPickupTrail(items:LayoutEntity[],spaces:HazardSpace[],passages:Passage[],floorAt:(x:number)=>number,speedAt:(x:number)=>number,finish:number,neighbors:LayoutEntity[],initial?:PickupAnchor){
 type Route={last:PickupAnchor|undefined;points:(PickupAnchor|null)[];cost:number};
 const cache:GeometryCache=new Map();
 let routes:Route[]=[{last:initial,points:[],cost:0}];
 for(const item of items){
  const next:Route[]=[];
  for(const route of routes){
   for(const point of pickupCandidates(item,spaces,passages,floorAt,speedAt(item.baseX),route.last,finish,neighbors,cache)){
    next.push({last:point,points:[...route.points,point],cost:route.cost+Math.abs(point.y-item.baseY)+Math.abs(point.x-item.baseX)*.7+(route.last?Math.abs(point.y-route.last.y)*.1:0)});
   }
   next.push({last:route.last,points:[...route.points,null],cost:route.cost+2400});
  }
  next.sort((a,b)=>a.cost-b.cost);routes=[];
  for(const route of next){if(routes.some(r=>r.last===route.last||r.last&&route.last&&Math.abs(r.last.x-route.last.x)<1&&Math.abs(r.last.y-route.last.y)<5))continue;routes.push(route);if(routes.length===6)break}
 }
 return routes[0]?.points||items.map(()=>null);
}
