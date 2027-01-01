import {variation} from './terrain';
export type ThemeBlend={from:number;to:number;mix:number};
const water=[['#24bed2','#0785a8','#083d68'],['#1aaac3','#086f98','#103554'],['#32bda9','#128b91','#10496c'],['#79bfc9','#387b9e','#173c69'],['#8c8f8b','#4c676e','#322e47'],['#6ca2a8','#395f82','#302c55']];
/** A 120 m smooth transition straddles each 500 m boundary, including the loop. */
export function endlessTheme(distance:number):ThemeBlend{
 const d=Math.max(0,distance),boundary=Math.floor((d+60)/500)*500,current=Math.floor(d/500)%6;
 if(boundary>0&&Math.abs(d-boundary)<60){const u=(d-boundary+60)/120;return{from:(boundary/500-1)%6,to:(boundary/500)%6,mix:u*u*(3-2*u)}}
 return{from:current,to:current,mix:0};
}
// The palette follows the swimmer. Scenery belongs to a fixed spot along the course.
export const metersPerWorldUnit=.08;
export function endlessSceneryWorld(worldX:number,seed:number){
 const blend=endlessTheme(worldX*metersPerWorldUnit);
 if(blend.from===blend.to)return blend.from;
 return variation(Math.floor(worldX),seed,227)<blend.mix?blend.to:blend.from;
}
export function mixRGB(a:number[],b:number[],u:number){return a.map((v,i)=>v+(b[i]-v)*u)}
function rgb(hex:string){return[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
export function waterPalette(world:number){return [...water[world],'#03152d'].map(rgb)}
export function waterColors(blend:ThemeBlend){return water[blend.from].map((hex,i)=>`rgb(${mixRGB(rgb(hex),rgb(water[blend.to][i]),blend.mix).join(',')})`)}
export function seabedColor(theme:number,coral:number[]){return[coral,[165,156,120],[132,164,109],[183,218,226],[70,88,104],[139,163,146]][theme]}

// Daylight, moonlit wrecks, green daylight, polar night, volcanic dusk, Atlantis night.
const skies=[['#dfeddf','#bce6d9'],['#152740','#42617a'],['#c9dfca','#acd9cf'],['#10233f','#385c7a'],['#28243b','#81564e'],['#131e3d','#414f79']];
const nights=[0,.9,0,1,.65,1];
export function skyColors(blend:ThemeBlend){return skies[blend.from].map((hex,i)=>`rgb(${mixRGB(rgb(hex),rgb(skies[blend.to][i]),blend.mix).join(',')})`)}
export function nightAmount(blend:ThemeBlend){return nights[blend.from]+(nights[blend.to]-nights[blend.from])*blend.mix}
export function worldAmount(blend:ThemeBlend,world:number){return(blend.from===world?1-blend.mix:0)+(blend.to===world?blend.mix:0)}
