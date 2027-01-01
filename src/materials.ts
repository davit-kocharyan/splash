import {trackImage} from './loading';
export const cliffFace=new Image();
trackImage(cliffFace,'Cave cliffs');
cliffFace.src='/reef-limestone.webp';
export const grotto=new Image();
trackImage(grotto,'Grotto interior');
grotto.src='/reef-grotto.webp';
export function caveMaterialReady(){return grotto.complete && grotto.naturalWidth>0 && cliffFace.complete && cliffFace.naturalWidth>0}
