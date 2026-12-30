import {assetIcon} from './assets';
let starSequence=0;
/** Shared illustrated currency gem and softly bevelled gold progression star. */
export function gemIcon(size=20){return assetIcon('blue-gem',size)}
export function starIcon(size=20,empty=false){
 const id='resource-star-'+(++starSequence),shape='M16 3.2 Q16.8 3.2 17.4 4.5 L20.6 10.7 L27.7 11.8 Q29.5 12.1 28.2 13.6 L23.1 18.6 L24.3 25.7 Q24.6 27.5 23 26.7 L16 23.1 L9 26.7 Q7.4 27.5 7.7 25.7 L8.9 18.6 L3.8 13.6 Q2.5 12.1 4.3 11.8 L11.4 10.7 L14.6 4.5 Q15.2 3.2 16 3.2 Z';
 return `<svg class="resource-icon resource-star${empty?' empty':''}" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="10" y1="4" x2="21" y2="29" gradientUnits="userSpaceOnUse"><stop stop-color="#fff4bd"/><stop offset=".3" stop-color="#ffe18b"/><stop offset=".57" stop-color="#f5bd4d"/><stop offset="1" stop-color="#dc8b2d"/></linearGradient></defs><path d="${shape}" transform="translate(0 1.5)" fill="#875325" opacity=".22"/><path d="${shape}" fill="url(#${id})" stroke="#bf7c2d" stroke-width="1.15" stroke-linejoin="round"/><path d="M16 5.8 L16 18.2 L6.1 13.2 L12.8 12.2 Z" fill="#fffce3" opacity=".38"/><path d="M16 18.2 L21.9 24.4 L21 18 L26.6 13.2 Z" fill="#ca7d24" opacity=".18"/><path d="M10.1 11.9 L12.4 11.5 L15.7 5.3" stroke="#fff9dc" stroke-width="1.45" stroke-linecap="round" opacity=".9"/><ellipse cx="12.2" cy="13.1" rx="1.7" ry=".8" transform="rotate(-28 12.2 13.1)" fill="#ffffee" opacity=".78"/></svg>`;
}
