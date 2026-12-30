/** Find whole painted subjects, including fine tips that cross nominal atlas gutters. */
export type Frame={x:number;y:number;w:number;h:number};
export function subjectFrames(image:HTMLImageElement,cols:number,rows:number,names:string[]){
 const width=image.naturalWidth,height=image.naturalHeight;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const context=canvas.getContext('2d',{willReadFrequently:true})!;context.drawImage(image,0,0);
 const data=context.getImageData(0,0,width,height).data,seen=new Uint8Array(width*height),queue=new Int32Array(width*height);
 const found=new Map<number,{area:number;l:number;t:number;r:number;b:number}>();
 for(let start=0;start<seen.length;start++){
  if(seen[start]||data[start*4+3]<8)continue;
  let read=0,write=1,l=width,t=height,r=0,b=0,sumX=0,sumY=0;queue[0]=start;seen[start]=1;
  while(read<write){const pixel=queue[read++],x=pixel%width,y=Math.floor(pixel/width);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);sumX+=x;sumY+=y;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=x+dx,ny=y+dy;if(nx<0||nx>=width||ny<0||ny>=height)continue;
    const next=ny*width+nx;if(!seen[next]&&data[next*4+3]>=8){seen[next]=1;queue[write++]=next}
   }
  }
  if(write<30)continue;
  const column=Math.min(cols-1,Math.floor(sumX/write/width*cols)),row=Math.min(rows-1,Math.floor(sumY/write/height*rows));
  const index=row*cols+column;if(write>(found.get(index)?.area||0))found.set(index,{area:write,l,t,r,b});
 }
 const frames=new Map<string,Frame>();
 names.forEach((name,index)=>{const f=found.get(index);if(f){const x=Math.max(0,f.l-2),y=Math.max(0,f.t-2);frames.set(name,{x,y,w:Math.min(width-x,f.r+3-x),h:Math.min(height-y,f.b+3-y)})}});
 return frames;
}
