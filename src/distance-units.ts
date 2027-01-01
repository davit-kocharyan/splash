export type DistanceUnit='m'|'ft';

const whole=new Intl.NumberFormat(undefined,{maximumFractionDigits:0});
const tenths=new Intl.NumberFormat(undefined,{minimumFractionDigits:1,maximumFractionDigits:1});

/** Game distances and records use meters. Convert only when drawing a label. */
export function formatDistance(meters:number,unit:DistanceUnit,showTenths=false){
 const value=unit==='ft'?meters/.3048:meters;
 return (showTenths?tenths:whole).format(value)+' '+unit;
}
