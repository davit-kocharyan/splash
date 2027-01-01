import type {DistanceUnit} from './distance-units';
import {adventureDuration,adventureGemGoal} from './progression';
import {chapters,campaignSize,newLevelNames,chapterForLevel,localLevel,isFinale} from './campaign';
import {campaignBounty,fishPrices} from './career';
import {levelGoalMask,goalStarCount} from './level-goals';
export type Character = { id:string; name:string; subtitle:string; color:string; accent:string; cost:number; stats:number[]; ability:string };
export const characters:Character[] = [
{id:'clown',name:'Cleo',subtitle:'The Clownfish',color:'#ff9849',accent:'#fff4d5',cost:fishPrices.clown,stats:[3,3,3,3,3],ability:'A little courage goes a long way. Balanced, buoyant, and ready for anything.'},
{id:'flying',name:'Skye',subtitle:'The Flying Fish',color:'#8edce8',accent:'#d7ffff',cost:fishPrices.flying,stats:[3,4,5,5,2],ability:'Spread your fins. Higher leaps and longer, gentler glides.'},
{id:'puffer',name:'Pip',subtitle:'The Pufferfish',color:'#e5c469',accent:'#fff4b1',cost:fishPrices.puffer,stats:[2,2,3,4,3],ability:'Starts with a bubble shield that regenerates after a hit. A calmer pace helps with precise cave routes.'},
{id:'sword',name:'Finn',subtitle:'The Swordfish',color:'#6bafd7',accent:'#c1e9fa',cost:fishPrices.sword,stats:[5,4,4,2,2],ability:'Quick steering for winding caves. Reef Cutter automatically breaks a nearby mine, net, hook, or anchor when charged.'},
{id:'angler',name:'Lumi',subtitle:'The Anglerfish',color:'#ae88d7',accent:'#e3c6ff',cost:fishPrices.angler,stats:[2,3,3,4,5],ability:'A bright lantern reveals rare cave gems. A much wider magnet makes deep bonus routes easier to collect.'},
{id:'eel',name:'Ziggy',subtitle:'The Electric Eel',color:'#a2dc7d',accent:'#eeffc2',cost:fishPrices.eel,stats:[4,4,3,3,5],ability:'Shockwave automatically clears nearby underwater hazards when charged. Strong steering and a wide magnet help in crowded water.'},
{id:'dolphin',name:'Luna',subtitle:'The Dolphin',color:'#85b7cb',accent:'#d2e8ec',cost:fishPrices.dolphin,stats:[4,5,5,4,3],ability:'Exceptional steering and double aerial trick points. Ocean Grace rescues a collision, then recharges during the run.'}
];
export const worlds=chapters;
const coralNames=['First light','Find your flow','A leap of faith','Jelly dance','Under the arch','The deep blue','Current affairs','Above & beyond','Reef runner','Paradise found'];
import {adventureGoal} from './adventure-goals';
export const levels=Array.from({length:campaignSize},(_,i)=>{const id=i+1,world=chapterForLevel(id),local=localLevel(id),j=world?local-1:i,goal=adventureGoal(world,local);return {id,world,local,finale:isFinale(id),name:world?newLevelNames[world-1][j]:coralNames[j],duration:adventureDuration(id),gemGoal:adventureGemGoal(id),...goal,seed:9173+i*391}});
export const physics={speed:175,dive:440,rise:370,gravity:430,jump:440};
export const powerups=[{id:'magnet',name:'Attract Gems',short:'M',color:'#edb0e4',duration:8},{id:'shield',name:'1-Hit Shield',short:'S',color:'#a0e8ff',duration:60},{id:'gold',name:'2x Gems',short:'2×',color:'#ffda75',duration:10},{id:'leap',name:'Higher Jumps',short:'↑',color:'#b6efb4',duration:8},{id:'slow',name:'Slower Speed',short:'◷',color:'#a5beff',duration:6},{id:'ghost',name:'Invincibility',short:'G',color:'#e2dcff',duration:5},{id:'turbo',name:'Fast + Invincible',short:'»',color:'#ffbb86',duration:5}];
export type Save={distanceUnit:DistanceUnit;volume:{music:number;sfx:number};namePromptSeen?:boolean;playerName:string;gems:number;unlocked:string[];upgrades:Record<string,number>;selected:string;stars:number[];levelGoals:number[];bestScore:number;bestDistance:number;tutorial:boolean;settings:{music:boolean;sfx:boolean;vibration:boolean;adaptive:boolean};rewardedStars:number[];masteryClaimed:boolean;progressionVersion:number};
const fresh=():Save=>({distanceUnit:'m',volume:{music:100,sfx:100},playerName:'',gems:0,unlocked:['clown'],upgrades:{},selected:'clown',stars:Array(campaignSize).fill(0),levelGoals:Array(campaignSize).fill(0),bestScore:0,bestDistance:0,tutorial:false,settings:{music:true,sfx:true,vibration:true,adaptive:true},rewardedStars:Array(campaignSize).fill(0),masteryClaimed:false,progressionVersion:3});
export function load():Save{try{
 const raw=JSON.parse(localStorage.getItem('deep-leap-v1')||'null');
 if(raw&&Array.isArray(raw.stars)&&Array.isArray(raw.unlocked)){
  const result:Save={...fresh(),...raw,settings:{...fresh().settings,...raw.settings}};
  result.distanceUnit=raw.distanceUnit==='ft'?'ft':'m';
  result.volume={music:100,sfx:100};for(const key of ['music','sfx'] as const){const value=raw.volume?.[key];if(Number.isFinite(value))result.volume[key]=Math.min(100,Math.max(0,value))}
  result.playerName=typeof result.playerName==='string'?Array.from(result.playerName.replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ')).slice(0,18).join(''):'';
  result.stars=Array.from({length:campaignSize},(_,i)=>Math.max(0,Math.min(3,Math.floor(Number(raw.stars[i])||0))));
  result.levelGoals=Array.from({length:campaignSize},(_,i)=>levelGoalMask(result.stars[i],Array.isArray(raw.levelGoals)?raw.levelGoals[i]:undefined));
  result.stars=result.levelGoals.map(goalStarCount);
  result.unlocked=Array.from(new Set(['clown',...raw.unlocked.filter((id:string)=>Object.hasOwn(fishPrices,id))]));
  if(!result.unlocked.includes(result.selected))result.selected='clown';
  result.gems=Math.max(0,Number(result.gems)||0);
  result.upgrades=Object.fromEntries(Object.entries(result.upgrades||{}).map(([id,n])=>[id,Math.max(0,Math.min(5,Math.floor(Number(n)||0)))]));
  const bounty=campaignBounty(result.stars,result.rewardedStars||[],result.masteryClaimed);
  result.gems+=bounty.total;result.rewardedStars=bounty.ledger;result.masteryClaimed=bounty.masteryClaimed;result.progressionVersion=3;
  try{localStorage.setItem('deep-leap-v1',JSON.stringify(result))}catch{}return result;
 }
}catch{}return fresh()}

export let save=load(); export function persist(){try{localStorage.setItem('deep-leap-v1',JSON.stringify(save))}catch{}} export function reset(){save=fresh();persist()}
export function rng(seed:number){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
