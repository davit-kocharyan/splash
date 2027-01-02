import {patternTile} from './pattern-tile';
import {trackImage} from './loading';
import {sandWidth,sandHeight} from './ocean-textures';

let tile:HTMLCanvasElement;
const image=new Image();
trackImage(image,'Seabed texture',()=>{
 tile=patternTile(image,false);
});
image.src='/seabed-grain.webp';
let pattern:CanvasPattern|undefined;
const transform=new DOMMatrix();
export function sandMaterial(ctx:CanvasRenderingContext2D,scale:number,originX:number,originY:number){
 pattern??=ctx.createPattern(tile,'repeat')!;
 const grainScale=1.35*scale;
 transform.a=transform.d=grainScale;
 transform.e=originX%(sandWidth*grainScale);transform.f=originY%(sandHeight*grainScale);
 pattern.setTransform(transform);return pattern;
}
