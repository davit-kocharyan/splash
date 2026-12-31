import {variation} from './terrain';
/** Camera bounds select particles; their world depths never depend on camera height. */
export function ambientBubbles(w:number,h:number,surface:number,scale:number,scroll:number,time:number,seed:number,detail=1){
 const top=Math.max(0,-surface/scale),bottom=(h-surface)/scale,items:{x:number;y:number;depth:number;r:number}[]=[];if(bottom<0)return items;
 for(let i=0;i<Math.round(12*detail);i++){
  const speed=8+i%4,phase=variation(i,seed,401)*720,first=Math.floor((top+time*speed-phase)/720),last=Math.ceil((bottom+time*speed-phase)/720);
  for(let row=first;row<=last;row++){const depth=row*720+phase-time*speed;if(depth<18||depth<top||depth>bottom)continue;
   const x=((i*137.3+variation(row,seed,402+i)*71-scroll*.13)%(w+30)+w+30)%(w+30)-15;
   items.push({x,y:surface+depth*scale,depth,r:1.2+variation(i,seed,403)*1.1});
  }
 }return items;
}
