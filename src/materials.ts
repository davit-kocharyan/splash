import {trackImage} from './loading';
export const cliffFace=new Image();
trackImage(cliffFace,'Cave cliffs');
cliffFace.src='/cavern-slate.webp';
export function caveMaterialReady(){return cliffFace.complete && cliffFace.naturalWidth>0}
