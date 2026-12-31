/** Woven rope, a solid rim and small floats make the net distinct from collectibles. */
export function drawNet(c:CanvasRenderingContext2D,r:number,time:number){
 c.save();c.scale(r/25,r/25);c.transform(1,0,Math.sin(time*.8)*.025,1,0,0);c.lineJoin='round';c.lineCap='round';
 const outline=()=>{c.beginPath();c.moveTo(-23,-48);c.quadraticCurveTo(0,-53,23,-48);c.quadraticCurveTo(27,0,23,48);c.quadraticCurveTo(0,53,-23,48);c.quadraticCurveTo(-27,0,-23,-48);c.closePath()};
 outline();c.fillStyle='#143c4820';c.fill();c.save();c.clip();
 c.beginPath();for(let k=-120;k<=120;k+=13){c.moveTo(-38,k-38);c.lineTo(38,k+38);c.moveTo(-38,k+38);c.lineTo(38,k-38)}
 c.strokeStyle='#315b607a';c.lineWidth=2.4;c.stroke();c.strokeStyle='#b7ad8d9c';c.lineWidth=1;c.stroke();c.restore();
 outline();c.strokeStyle='#314e54';c.lineWidth=5;c.stroke();c.strokeStyle='#b29b6d';c.lineWidth=2.7;c.stroke();
 for(const x of [-21,21]){c.fillStyle='#b09566';c.strokeStyle='#35515b';c.lineWidth=1.4;c.beginPath();c.ellipse(x,-48,5,7,x<0?-.3:.3,0,Math.PI*2);c.fill();c.stroke();c.beginPath();c.moveTo(x-3,-49);c.lineTo(x+3,-47);c.strokeStyle='#dfc595';c.stroke()}
 for(const y of [-32,0,32])for(const x of [-24,24]){c.fillStyle='#d0b67b';c.beginPath();c.arc(x,y,1.7,0,Math.PI*2);c.fill()}
 c.restore();return true;
}
