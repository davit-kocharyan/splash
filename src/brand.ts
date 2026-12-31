import {trackImage} from './loading';
const logo=new Image();logo.decoding='async';trackImage(logo,'Splash logo');logo.src='/splash-logo-v2.webp';
/** Original illustrated lettering; shared by the loading screen and home. */
export function gameWordmark(){return '<img class="game-wordmark" src="/splash-logo-v2.webp" width="1140" height="495" alt="Splash!" decoding="async" draggable="false">'}
