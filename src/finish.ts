let checks:CanvasPattern|null=null;
function finishChecks(ctx:CanvasRenderingContext2D){
 if(checks)return checks;
 const tile=document.createElement('canvas');tile.width=112;tile.height=56;
 const c=tile.getContext('2d')!;
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  c.fillStyle=(row+col)%2===0?'#f0fff7':'#174858';c.globalAlpha=[.29,.24,.17,.1][col];c.fillRect(col*28,row*28,28,28);
 }
 return checks=ctx.createPattern(tile,'repeat-y');
}
/** A fixed world-space gate: the leading edge is the actual finish position. */
export function finishZone(ctx:CanvasRenderingContext2D,x:number,top:number,bottom:number,farBottom:number,s:number){
 const width=112*s;
 ctx.save();
 ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x+width,top);ctx.lineTo(x+width,farBottom);ctx.lineTo(x,bottom);ctx.closePath();ctx.clip();
 const glow=ctx.createLinearGradient(x,0,x+width,0);glow.addColorStop(0,'#b8fff337');glow.addColorStop(.5,'#e9fff51b');glow.addColorStop(1,'#b8fff300');ctx.fillStyle=glow;ctx.fillRect(x,top,width,Math.max(bottom,farBottom)-top);
 const checks=finishChecks(ctx);
 if(checks){ctx.translate(x,top);ctx.scale(s,s);ctx.fillStyle=checks;ctx.fillRect(0,0,112,(Math.max(bottom,farBottom)-top)/s)}
 ctx.globalAlpha=1;ctx.restore();
 ctx.save();ctx.lineCap='round';ctx.strokeStyle='#d4fff38a';ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='#103f55c9';ctx.strokeStyle='#e4fff18c';ctx.lineWidth=1.3*s;ctx.beginPath();ctx.roundRect(x-9*s,top-30*s,width+18*s,28*s,10*s);ctx.fill();ctx.stroke();
 ctx.font=`800 ${14*s}px 'Trebuchet MS',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f4fff3';ctx.fillText('FINISH',x+width/2,top-16*s);ctx.restore();
}
