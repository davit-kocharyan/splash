import {trackImage} from './loading';
import {rasterImage} from './raster-image';

// Finish the seam blending while the loading screen is up, before a dive can reach a cave.
let decodedMaterials=0;
function materialDecoded(){if(++decodedMaterials===2)caveSurfaces()}
const cliffFace=new Image();
trackImage(cliffFace,'Cave cliffs',materialDecoded);
cliffFace.src='/reef-limestone.webp';
const grotto=new Image();
trackImage(grotto,'Grotto interior',materialDecoded);
grotto.src='/reef-grotto.webp';
export function caveMaterialReady(){return grotto.complete && grotto.naturalWidth>0 && cliffFace.complete && cliffFace.naturalWidth>0}

function surface(width:number,height:number){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 return canvas.getContext('2d')!;
}

// Fold the leading margin onto the trailing edge. The next repeat starts at
// the very next source pixel in both directions, without a mirrored motif.
function blendRepeat(source:HTMLCanvasElement,horizontal:boolean){
 const {width,height}=source;
 const margin=Math.round((horizontal?width:height)*.14);
 const dx=horizontal?margin:0,dy=horizontal?0:margin;
 const result=surface(width-dx,height-dy);
 result.drawImage(source,-dx,-dy);
 const band=surface(horizontal?margin:width,horizontal?height:margin);
 band.drawImage(source,0,0);
 const mask=band.createLinearGradient(0,0,dx,dy);
 mask.addColorStop(0,'transparent');mask.addColorStop(1,'black');
 band.globalCompositeOperation='destination-in';
 band.fillStyle=mask;band.fillRect(0,0,band.canvas.width,band.canvas.height);
 result.drawImage(band.canvas,horizontal?width-2*dx:0,horizontal?0:height-2*dy);
 return result.canvas;
}

let stone:HTMLCanvasElement,alcove:HTMLCanvasElement;
export function caveSurfaces(){
 if(!caveMaterialReady())return;
 if(!stone){
  const source=surface(512,512);
  source.drawImage(rasterImage(cliffFace),0,0,512,512);
  stone=blendRepeat(blendRepeat(source.canvas,true),false);
  const g=surface(600,Math.round(600*grotto.naturalHeight/grotto.naturalWidth));
  g.drawImage(rasterImage(grotto),0,0,g.canvas.width,g.canvas.height);
  g.scale(g.canvas.width/2,g.canvas.height/2);
  const fade=g.createRadialGradient(1,1,0,1,1,1);
  fade.addColorStop(0,'black');fade.addColorStop(.45,'#000e');fade.addColorStop(1,'transparent');
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,2,2);
  alcove=g.canvas;
 }
 return {stone,alcove};
}
