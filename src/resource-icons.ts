import {assetIcon} from './assets';
let starSequence=0;
const starShape='M16 3.2 Q16.8 3.2 17.4 4.5 L20.6 10.7 L27.7 11.8 Q29.5 12.1 28.2 13.6 L23.1 18.6 L24.3 25.7 Q24.6 27.5 23 26.7 L16 23.1 L9 26.7 Q7.4 27.5 7.7 25.7 L8.9 18.6 L3.8 13.6 Q2.5 12.1 4.3 11.8 L11.4 10.7 L14.6 4.5 Q15.2 3.2 16 3.2 Z';
/** Shared illustrated currency gem and softly bevelled gold progression star. */
export function gemIcon(size=20){return assetIcon('blue-gem',size)}
export function starIcon(size=20,empty=false){
 const id='resource-star-'+(++starSequence),shape=starShape;
 const palette=empty?['#c0cbd1','#a4b3bd','#8195a2','#627b8b']:['#fff4bd','#ffe18b','#f5bd4d','#dc8b2d'];
 return `<svg class="resource-icon resource-star${empty?' empty':''}" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="10" y1="4" x2="21" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="${palette[0]}"/><stop offset=".3" stop-color="${palette[1]}"/><stop offset=".57" stop-color="${palette[2]}"/><stop offset="1" stop-color="${palette[3]}"/></linearGradient></defs><path d="${shape}" transform="translate(0 1.5)" fill="${empty?'#294b61':'#875325'}" opacity=".22"/><path d="${shape}" fill="url(#${id})" stroke="${empty?'#3c596c':'#bf7c2d'}" stroke-width="1.15" stroke-linejoin="round"/><path d="M16 5.8 L16 18.2 L6.1 13.2 L12.8 12.2 Z" fill="${empty?'#e3eaf0':'#fffce3'}" opacity=".38"/><path d="M16 18.2 L21.9 24.4 L21 18 L26.6 13.2 Z" fill="${empty?'#4e6778':'#ca7d24'}" opacity=".18"/><path d="M10.1 11.9 L12.4 11.5 L15.7 5.3" stroke="${empty?'#d4dfe5':'#fff9dc'}" stroke-width="1.45" stroke-linecap="round" opacity=".9"/><ellipse cx="12.2" cy="13.1" rx="1.7" ry=".8" transform="rotate(-28 12.2 13.1)" fill="${empty?'#e6edf1':'#ffffee'}" opacity=".78"/></svg>`;
}

/** Matching gold and gray stars retain soft inset edges as they overlap the node rim. */
export function nodeStarIcon(earned:boolean,middle=false){
 const id='node-star-'+(++starSequence),size=middle?26:20;
 return `<svg class="node-star ${earned?'earned':'unearned'} ${middle?'node-star-middle':''}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="${id}-clip"><path d="${starShape}"/></clipPath><linearGradient id="${id}-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--node-star-fill-top,#ffedb4)"/><stop offset="1" stop-color="var(--node-star-fill-bottom,#f2c563)"/></linearGradient></defs><path class="node-star-lip" d="${starShape}" transform="translate(0 1.35)" fill="none" stroke="var(--node-star-lip,#ffe4a0)" stroke-width="2"/><path class="node-star-well" d="${starShape}" fill="url(#${id}-fill)" stroke="var(--node-star-rim,#96612a)" stroke-width="${earned?2.8:2.4}" stroke-linejoin="round"/><g clip-path="url(#${id}-clip)"><path d="${starShape}" transform="translate(0 1.6)" fill="none" stroke="var(--node-star-shadow,#835423)" stroke-width="${earned?2.4:3.2}" opacity=".75"/><path d="${starShape}" transform="translate(0 -.9)" fill="none" stroke="var(--node-star-lip,#ffe4a0)" stroke-width="1.3" opacity="${earned?.5:.28}"/></g></svg>`;
}
