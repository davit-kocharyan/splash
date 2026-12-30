import {chapterForLevel,localLevel,worldFamilies} from './campaign';
/** Each chapter step changes pace, encounter frequency, combinations, and cave routes. */
const pace=[1,1.08,1.18,1.30,1.43,1.57,1.72,1.88,2.05,2.23];
const labels=['Gentle','Easy','Steady','Brisk','Choppy','Rough','Hard','Expert','Extreme','Master'];
export function adventureDifficulty(level:number,progress=0){
 const world=chapterForLevel(level),step=localLevel(level),l=world?Math.min(10,4+world+step):Math.max(1,Math.min(10,level)),p=Math.max(0,Math.min(1,progress));
 const families=[['jelly','coral'],['jelly','coral','mine'],['jelly','mine','puffer','hook'],['jelly','puffer','hook','rock'],['jelly','mine','hook','rock','shark'],['jelly','mine','shark','anchor','rock','submarine'],['jelly','puffer','shark','net','hook','submarine'],['jelly','mine','shark','net','anchor','bird','submarine'],['jelly','mine','puffer','shark','net','anchor','boat','submarine'],['jelly','mine','puffer','shark','hook','net','anchor','boat','bird','submarine']];
 return {name:labels[l-1],speed:pace[l-1]*(1+(l===1?0:p*.08)),spacing:790-(l-1)*30-p*35,
  hazards:l<3?1:l<7?2:3,columns:l<7?1:2,reaction:l===1?1800:Math.max(780,1320-l*46),
  pairedChance:Math.min(1,.18+l*.095+p*.14),families:world?worldFamilies[world]:families[l-1],caves:l>=3,tier:Math.min(7,Math.max(0,l-3)),deepBonuses:l>=2,
  firstCave:Math.max(1550,2900-l*120),caveInterval:Math.max(800,1750-l*80)};
}
