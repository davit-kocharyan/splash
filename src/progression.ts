import {campaignSize,chapterForLevel,chapters,worldFamilies} from './campaign';
const openingPace=[.94,1,1.06,1.12,1.17,1.22,1.27,1.32,1.37,1.42];
const openingDurations=[22,38,44,50,54,58,62,66,70,74];
const worldFinaleSeconds=[openingDurations[9],105,145,190,240,300];
const labels=['Gentle','Easy','Steady','Brisk','Choppy','Rough','Hard','Expert','Extreme','Master'];
const boundedLevel=(level:number)=>Math.max(1,Math.min(campaignSize,Math.floor(level)||1));
/** Fixed track budgets grow through world boundaries; practice time is additional. */
export function adventureDuration(level:number){
 const id=boundedLevel(level);
 if(id<=openingDurations.length)return openingDurations[id-1];
 const world=chapterForLevel(id),chapter=chapters[world];
 const previous=worldFinaleSeconds[world-1],target=worldFinaleSeconds[world];
 const fraction=(id-chapter.start+1)/chapter.count;
 return Math.round(previous+(target-previous)*fraction);
}
export function adventureGemGoal(level:number){const id=boundedLevel(level);return id===1?12:id<=10?20+(id-2)*5:60+(id-10)*5}
/** Global progression avoids a pace reset at each world and a shared late-game cap. */
export function adventureDifficulty(level:number,progress=0){
 const id=boundedLevel(level),world=chapterForLevel(id),p=Math.max(0,Math.min(1,progress)),base=id<=10?openingPace[id-1]:1.42+(id-10)*.032+(id-10)**2*.00058;
 const families=[['jelly','coral'],['jelly','coral','mine'],['jelly','mine','puffer','hook'],['jelly','puffer','hook','rock'],['jelly','mine','hook','rock','shark'],['jelly','mine','shark','anchor','rock','submarine'],['jelly','puffer','shark','net','hook','submarine'],['jelly','mine','shark','net','anchor','bird','submarine'],['jelly','mine','puffer','shark','net','anchor','boat','submarine'],['jelly','mine','puffer','shark','hook','net','anchor','boat','bird','submarine']];
 return {name:labels[Math.min(9,Math.floor((id-1)/3.5))],speed:base*(1+(id===1?0:p*.02)),spacing:980-(id-1)*6-p*15,
  hazards:id<=2?1:id<=6?2:3,columns:id<12?1:2,reaction:Math.round(175*base*(id<=2?6.5:id<=5?5.5:4.5)),
  pairedChance:Math.min(.78,.14+(id-1)*.018+p*.04),airChance:id<5?0:Math.min(.55,.12+(id-5)*.014),families:world?worldFamilies[world]:families[Math.min(9,id-1)],caves:id>=3,tier:Math.min(7,Math.max(0,Math.floor((id-3)/4))),deepBonuses:id>=2,
  encounterSlots:id<11?3:id<21?4:id<31?5:6,
  caveLength:1+Math.max(0,id-4)*.024,caveCurves:id<7?1:id<16?2:id<26?3:4,
  firstCave:Math.max(1800,2800-(id-3)*26),caveInterval:Math.max(1500,2700-id*28)};
}
