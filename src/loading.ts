type Entry={name:string;required:boolean;state:'loading'|'ready'|'failed';done:Promise<void>};
const entries:Entry[]=[],listeners=new Set<()=>void>();
export function loadingStatus(){const completed=entries.filter(e=>e.state!=='loading').length;return{total:entries.length,completed,progress:entries.length?Math.round(completed/entries.length*100):0,failed:entries.filter(e=>e.required&&e.state==='failed').map(e=>e.name),ready:entries.length>0&&completed===entries.length&&!entries.some(e=>e.required&&e.state==='failed')}}
export function trackTask(name:string,task:Promise<unknown>,required=true){
 const entry:Entry={name,required,state:'loading',done:Promise.resolve()};entries.push(entry);
 entry.done=task.then(()=>{entry.state='ready'},()=>{entry.state='failed'}).then(()=>{for(const listener of listeners)listener()});
}
/** Reuse the renderer's image; wait for decoding and any atlas preparation as well. */
export function trackImage(image:HTMLImageElement,name:string,prepare:()=>boolean|void=()=>true){
 trackTask(name,new Promise<void>((resolve,reject)=>{
  const loaded=async()=>{try{await image.decode();if(!image.naturalWidth||prepare()===false)throw new Error(name);resolve()}catch{reject(new Error(name))}};
  image.addEventListener('load',loaded,{once:true});image.addEventListener('error',()=>reject(new Error(name)),{once:true});
  if(image.complete&&image.currentSrc)queueMicrotask(()=>{if(image.naturalWidth)void loaded();else reject(new Error(name))});
 }));
}
export async function waitForAssets(update:(state:ReturnType<typeof loadingStatus>)=>void){const listener=()=>update(loadingStatus());listeners.add(listener);listener();await Promise.all(entries.map(e=>e.done));listeners.delete(listener);const state=loadingStatus();update(state);return state}
