export type SceneryReservation={x:number;width:number};
/** Generation-time space remains occupied after rewards/hazards disappear. */
export class SceneryReservations{
 private buckets=new Map<number,Map<string,SceneryReservation>>();private version=0;private queryKey='';private nearby:SceneryReservation[]=[];
 reserve(x:number,width:number){
  const bucket=Math.floor(x/256),key=x.toFixed(2)+':'+width.toFixed(2);let items=this.buckets.get(bucket);if(!items){items=new Map();this.buckets.set(bucket,items)}
  if(items.has(key))return;items.set(key,{x,width});this.version++;
 }
 clear(){this.buckets.clear();this.version++;this.queryKey='';this.nearby=[]}
 near(x:number,left:number,right:number):readonly SceneryReservation[]{
  const lo=Math.floor((x-left-500)/256),hi=Math.ceil((x+right+500)/256),key=lo+':'+hi+':'+this.version;if(key===this.queryKey)return this.nearby;
  this.queryKey=key;this.nearby=[];for(let bucket=lo;bucket<=hi;bucket++){const items=this.buckets.get(bucket);if(items)this.nearby.push(...items.values())}return this.nearby;
 }
 prune(before:number){let changed=false;for(const bucket of this.buckets.keys())if((bucket+1)*256<before){this.buckets.delete(bucket);changed=true}if(changed)this.version++}
}
