const key='splash-level-unlocks-v1';let pending:number[]=[];
try{pending=JSON.parse(localStorage.getItem(key)||'[]').filter((id:unknown)=>Number.isInteger(id)&&Number(id)>1&&Number(id)<=35)}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(pending))}catch{}}
export function queueLevelUnlocks(ids:number[]){pending=[...new Set([...pending,...ids])];persist()}
export function pendingLevelUnlocks(){return [...pending]}
export function finishLevelUnlock(id:number){pending=pending.filter(n=>n!==id);persist()}
export function clearLevelUnlocks(){pending=[];persist()}
/** One short celebration on the map; it never blocks scrolling or a Play tap. */
export function animateLevelUnlocks(panel:HTMLElement,ids:number[],faceHTML:(id:number)=>string){
 let stopped=false;const timers=new Map<number,()=>void>(),decorations:HTMLElement[]=[];
 const wait=(ms:number)=>new Promise<void>(resolve=>{const timer=window.setTimeout(()=>{timers.delete(timer);resolve()},ms);timers.set(timer,resolve)});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 void(async()=>{for(const id of ids){
  if(stopped||!panel.isConnected)break;
  const node=panel.querySelector<HTMLElement>(`[data-level="${id}"]`),stop=node?.closest<HTMLElement>('.journey-stop');if(!node||!stop)continue;
  const head=innerWidth>=1200?90:155;panel.scrollTo({top:Math.max(0,panel.scrollTop+node.getBoundingClientRect().top-panel.getBoundingClientRect().top-head-(panel.clientHeight-head)*.35),behavior:reduced?'instant':'smooth'});
  await wait(reduced?0:300);if(stopped||!panel.isConnected)break;
  stop.classList.add('journey-unlocking');const path=panel.querySelector<SVGElement>(`[data-to-level="${id}"]`);path?.classList.add('charted','journey-path-unlocking');
  await wait(reduced?0:320);if(stopped||!panel.isConnected)break;
  const face=node.querySelector<HTMLElement>('.journey-node-face');if(face)face.innerHTML=faceHTML(id);stop.classList.remove('awaiting-unlock');stop.classList.add('journey-unlocked-pop');
  const burst=document.createElement('span');burst.className='journey-unlock-burst';burst.setAttribute('aria-hidden','true');burst.innerHTML=Array.from({length:12},(_,i)=>`<i style="--spark:${i}"></i>`).join('')+'<b>Unlocked!</b>';stop.append(burst);decorations.push(burst);
  await wait(reduced?450:1200);if(stopped)break;burst.remove();stop.classList.remove('journey-unlocking','journey-unlocked-pop');path?.classList.remove('journey-path-unlocking');finishLevelUnlock(id);
 }})();
 return()=>{stopped=true;for(const [timer,resolve]of timers){clearTimeout(timer);resolve()}timers.clear();for(const el of decorations)el.remove();for(const id of ids){const path=panel.querySelector<SVGElement>(`[data-to-level="${id}"]`);path?.classList.add('charted');path?.classList.remove('journey-path-unlocking');const node=panel.querySelector<HTMLElement>(`[data-level="${id}"]`),face=node?.querySelector<HTMLElement>('.journey-node-face');if(face)face.innerHTML=faceHTML(id);node?.closest('.journey-stop')?.classList.remove('awaiting-unlock','journey-unlocking','journey-unlocked-pop')}};
}
