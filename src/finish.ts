/** A fixed world-space gate: the leading edge is the actual finish position. */
export function finishZone(ctx:CanvasRenderingContext2D,x:number,top:number,bottom:number,farBottom:number,s:number){
 const width=112*s,cell=28*s;
 ctx.save();
 ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x+width,top);ctx.lineTo(x+width,farBottom);ctx.lineTo(x,bottom);ctx.closePath();ctx.clip();
 const glow=ctx.createLinearGradient(x,0,x+width,0);glow.addColorStop(0,'#b8fff337');glow.addColorStop(.5,'#e9fff51b');glow.addColorStop(1,'#b8fff300');ctx.fillStyle=glow;ctx.fillRect(x,top,width,Math.max(bottom,farBottom)-top);
 for(let row=0;row<Math.ceil((Math.max(bottom,farBottom)-top)/cell);row++)for(let col=0;col<4;col++){
  ctx.fillStyle=(row+col)%2===0?'#f0fff7':'#174858';ctx.globalAlpha=[.29,.24,.17,.1][col];ctx.fillRect(x+col*cell,top+row*cell,cell,cell);
 }
 ctx.globalAlpha=1;ctx.restore();
 ctx.save();ctx.lineCap='round';ctx.shadowColor='#abfff0';ctx.shadowBlur=9*s;ctx.strokeStyle='#d4fff38a';ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='#103f55c9';ctx.strokeStyle='#e4fff18c';ctx.lineWidth=1.3*s;ctx.beginPath();ctx.roundRect(x-9*s,top-30*s,width+18*s,28*s,10*s);ctx.fill();ctx.stroke();
 ctx.font=`800 ${14*s}px 'Trebuchet MS',sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f4fff3';ctx.fillText('FINISH',x+width/2,top-16*s);ctx.restore();
}
