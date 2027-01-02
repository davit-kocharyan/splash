/** Keep decoded pixels available at every draw scale, including after an idle period. */
export function rasterImage(image:HTMLImageElement){
 const canvas=document.createElement('canvas');
 canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
 const context=canvas.getContext('2d',{willReadFrequently:true})!;
 context.drawImage(image,0,0);
 // Flush deferred drawing during preparation without copying the whole sheet.
 context.getImageData(0,0,1,1);
 return canvas;
}
