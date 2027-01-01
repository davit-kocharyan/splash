// Bake the game's painted atlas into swim cycles. Run with Node and ImageMagick.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const publicDir=fileURLToPath(new URL('../public/',import.meta.url));
const width=372,height=302,frames=32,columns=8;
const atlas=execFileSync('magick',[path.join(publicDir,'fish-atlas-v2.webp'),'-depth','8','rgba:-'],{maxBuffer:10_000_000});
// (center X, center Y, X radius, Y radius, X travel, Y travel) for fins and lure.
// Distances are fractions of the painted frame; positive Y points down.
const rigs=[
 ['clown',.50,.048,[[.49,.67,.14,.17,-.024,.046],[.44,.19,.25,.12,.009,.018]]],
 ['flying',.46,.045,[[.30,.22,.34,.20,.038,.090],[.37,.79,.32,.18,-.024,-.065]]],
 ['puffer',.34,.035,[[.42,.57,.12,.13,-.028,.043]]],
 ['sword',.48,.055,[[.39,.78,.22,.13,.028,.035],[.42,.23,.19,.18,.021,.029]]],
 ['angler',.42,.047,[[.39,.7,.16,.16,-.03,.052],[.84,.23,.17,.22,.027,-.022]]],
 ['eel',.79,.087,[[.25,.37,.27,.17,.006,.02]]],
 ['dolphin',.59,.075,[[.54,.70,.18,.18,-.023,.042],[.40,.23,.14,.12,.01,.022]]],
];
for(const [i,[id,hinge,amplitude,fins]] of rigs.entries()){
 const ox=i%4*384+6,oy=Math.floor(i/4)*512+112;
 const sheetWidth=width*columns,sheet=Buffer.alloc(sheetWidth*height*(frames/columns)*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/width,v=y/height,tail=Math.max(0,1-u/hinge);
  let finX=0,finY=0;
  for(const [cx,cy,rx,ry,dx,dy] of fins){
   const r=Math.max(0,1-((u-cx)/rx)**2-((v-cy)/ry)**2);
   const weight=r*r*(3-2*r);finX+=dx*weight;finY+=dy*weight;
  }
  for(let frame=0;frame<frames;frame++){
   const phase=frame*Math.PI*2/frames;
   const stroke=Math.sin(phase-tail*(id==='eel'?3.6:1.65));
   const fan=Math.sin(phase+.85);
   const dx=(tail*tail*.042*(1-stroke*stroke)+finX*fan)*width;
   const dy=(amplitude*tail**1.3*stroke+finY*fan)*height;
   const sx=x-dx,sy=y-dy;
   if(sx<0||sy<0||sx>=width-1||sy>=height-1)continue;
   const a=Math.floor(sx),b=Math.floor(sy),fx=sx-a,fy=sy-b;
   const sample=((oy+b)*1536+ox+a)*4;
   const out=((Math.floor(frame/columns)*height+y)*sheetWidth+frame%columns*width+x)*4;
   let alpha=0,red=0,green=0,blue=0;
   for(let k=0;k<4;k++){
    const right=k&1,down=k>>1,at=sample+(down*1536+right)*4;
    const w=(right?fx:1-fx)*(down?fy:1-fy)*atlas[at+3];
    alpha+=w;red+=atlas[at]*w;green+=atlas[at+1]*w;blue+=atlas[at+2]*w;
   }
   if(alpha<1)continue;
   sheet[out]=Math.round(red/alpha);sheet[out+1]=Math.round(green/alpha);
   sheet[out+2]=Math.round(blue/alpha);sheet[out+3]=Math.round(alpha);
  }
 }
 execFileSync('magick',['-size',sheetWidth+'x'+height*(frames/columns),'-depth','8','rgba:-','-quality','83','-define','webp:alpha-quality=85',path.join(publicDir,'swim-'+id+'.webp')],{input:sheet,maxBuffer:20_000_000});
 console.log('Baked '+id);
}
