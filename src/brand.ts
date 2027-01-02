import {trackImage} from './loading';

// Mount the same image the loader decoded whenever Home becomes visible.
export const homeLogo=new Image(1200,600);
homeLogo.className='game-wordmark';
homeLogo.alt='Splash!';
homeLogo.draggable=false;
homeLogo.decoding='sync';
trackImage(homeLogo,'Splash logo');
homeLogo.src='/splash-crest-v3.webp';
