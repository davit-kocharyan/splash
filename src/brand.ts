import {trackImage} from './loading';
const logo=new Image();logo.decoding='async';trackImage(logo,'Splash logo');logo.src='/splash-wave.webp';
/** Original illustrated lettering; shared by the loading screen and home. */
export function gameWordmark(){return '<img class="game-wordmark" src="/splash-wave.webp" width="1200" height="585" alt="Splash!" decoding="async" draggable="false">'}
