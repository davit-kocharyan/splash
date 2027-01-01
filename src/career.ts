import {playtestConfig} from './playtest-config';
import {campaignSize,chapters,chapterForLevel,localLevel} from './campaign';
/** Progression rules are shared by the save migration, shop, map, and results. */
export const levelStarGoals=[0,1,3,5,7,9,12,15,18,21,...chapters.slice(1).flatMap(c=>Array.from({length:5},(_,i)=>c.unlock+i*2))];
export const fishStarGoals:Record<string,number>={clown:0,flying:5,puffer:12,sword:24,angler:38,eel:52,dolphin:66};
export const fishPrices:Record<string,number>={clown:0,flying:220,puffer:480,sword:900,angler:1450,eel:2100,dolphin:2650};
export const worldRevivePrices=[50,70,95,125,160,200];
export const upgradePrices=[90,180,320,520,800];
export function totalStars(stars:number[]){return stars.reduce((sum,n)=>sum+n,0)}
export function canPlayLevel(stars:number[],level:number){return Number.isInteger(level)&&level>=1&&level<=campaignSize&&(playtestConfig.allLevelsOpen||level===1||(stars[level-1]||0)>0||((stars[level-2]||0)>0&&totalStars(stars)>=levelStarGoals[level-1]))}
export function nextLevelRequirement(stars:number[],level:number){return Math.max(0,levelStarGoals[level-1]-totalStars(stars))}
export function campaignBounty(stars:number[],claimed:number[],masteryClaimed=false){
 const ledger=Array.from({length:campaignSize},(_,i)=>Math.max(0,Math.min(3,claimed[i]||0)));let firstClear=0,starBonus=0;
 for(let i=0;i<campaignSize;i++){const earned=Math.max(0,Math.min(3,stars[i]||0));if(earned>ledger[i]){if(ledger[i]===0){const world=chapterForLevel(i+1),local=localLevel(i+1);firstClear+=30+local*5+world*12;if(local===chapters[world].count)firstClear+=80+world*25;}starBonus+=(earned-ledger[i])*15;ledger[i]=earned}}
 const mastery=!masteryClaimed&&totalStars(stars.slice(0,10))>=30?300:0;
 return {ledger,firstClear,starBonus,mastery,total:firstClear+starBonus+mastery,masteryClaimed:masteryClaimed||mastery>0};
}
export function affordableFish(stars:number[],gems:number,unlocked:string[]){return Object.keys(fishPrices).filter(id=>!unlocked.includes(id)&&totalStars(stars)>=fishStarGoals[id]&&gems>=fishPrices[id])}
export const levelRecommendations=[
 {id:'clown',reason:'Balanced handling for learning the ocean'},
 {id:'clown',reason:'An early steering upgrade helps build momentum'},
 {id:'flying',reason:'Longer glide makes airborne gems easier'},
 {id:'sword',reason:'Quick steering and Reef Cutter help with hazards'},
 {id:'puffer',reason:'A regenerating bubble gives room for mistakes'},
 {id:'angler',reason:'A wide magnet and lantern reward deep routes'},
 {id:'eel',reason:'Shockwaves clear clustered underwater hazards'},
 {id:'flying',reason:'High jumps and long glides help complete air trails'},
 {id:'sword',reason:'Fast steering helps through tight cave turns'},
 {id:'dolphin',reason:'Ocean Grace can rescue a late cave collision'}
];
export function recommendedFish(level:number){return level>10?[{id:'sword',reason:'Reef Cutter breaks wreck hazards'},{id:'eel',reason:'Shockwave opens a crowded forest route'},{id:'puffer',reason:'A bubble protects you while learning ice currents'},{id:'dolphin',reason:'Ocean Grace helps through vent sequences'},{id:'angler',reason:'The lantern reveals the Heart Vault relics'}][chapterForLevel(level)-1]:levelRecommendations[Math.max(0,Math.min(9,level-1))]}
