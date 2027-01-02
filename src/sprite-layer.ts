// A small successful probe does not guarantee that full-size, rotated atlas
// draws preserve the ocean behind their clip. Isolate those draws on Android.
export const isolateClips=typeof navigator!=='undefined'&&/Android/i.test(navigator.userAgent);

// Keep the lighter backing-store budget for emulators and demonstrably
// affected renderers. Other phones retain their normal initial resolution.
function needsLighterSurfaces(){
 if(!isolateClips)return false;
 if(/sdk_gphone|Android SDK built for/i.test(navigator.userAgent))return true;
 const surface=document.createElement('canvas');surface.width=surface.height=32;
 const c=surface.getContext('2d');if(!c)return false;
 const sprite=document.createElement('canvas');sprite.width=sprite.height=24;
 sprite.getContext('2d')!.fillRect(10,10,4,4);
 c.fillStyle='#228844';c.fillRect(0,0,32,32);c.beginPath();c.arc(16,16,14,0,Math.PI*2);c.clip();
 c.globalAlpha=.8;c.drawImage(sprite,4,4);
 const pixel=c.getImageData(10,10,1,1).data;
 return pixel[0]!==34||pixel[1]!==136||pixel[2]!==68||pixel[3]!==255;
}
export const limitLayerResolution=needsLighterSurfaces();

// Draw only the touched portion into a reusable transparent surface. Each
// nesting level owns a buffer so overlapping props cannot erase one another.
const layers:CanvasRenderingContext2D[]=[];
let depth=0;
export function spriteLayer(target:CanvasRenderingContext2D,x:number,y:number,width:number,height:number,draw:(c:CanvasRenderingContext2D)=>void){
 if(!isolateClips){draw(target);return}
 const matrix=target.getTransform(),scale=Math.max(.5,Math.hypot(matrix.a,matrix.b),Math.hypot(matrix.c,matrix.d));
 const w=Math.ceil(width*scale),h=Math.ceil(height*scale);
 if(w<=0||h<=0)return;
 const c=layers[depth]??(layers[depth]=document.createElement('canvas').getContext('2d')!);
 if(c.canvas.width<w)c.canvas.width=Math.ceil(w/32)*32;
 if(c.canvas.height<h)c.canvas.height=Math.ceil(h/32)*32;
 c.clearRect(0,0,w+2,h+2);c.save();depth++;
 try{c.setTransform(scale,0,0,scale,-x*scale,-y*scale);c.imageSmoothingQuality=target.imageSmoothingQuality;draw(c)}
 finally{depth--;c.restore()}
 target.drawImage(c.canvas,0,0,w,h,x,y,w/scale,h/scale);
}
