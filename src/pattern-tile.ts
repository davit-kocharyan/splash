// Materialize a decoded image once. The repeated canvas pattern can then reuse the
// same bitmap as the camera pans, without replaying the source image draw.
export function patternTile(image:HTMLImageElement,opaque:boolean){
 const source=document.createElement('canvas');
 source.width=image.naturalWidth;source.height=image.naturalHeight;
 const read=source.getContext('2d',{alpha:!opaque,willReadFrequently:true})!;
 read.drawImage(image,0,0);
 const tile=document.createElement('canvas');tile.width=source.width;tile.height=source.height;
 tile.getContext('2d',{alpha:!opaque})!.putImageData(read.getImageData(0,0,tile.width,tile.height),0,0);
 return tile;
}
