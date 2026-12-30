/** Coral keeps its original ten levels; each new chapter has four runs and a finale. */
export const chapters=[
 {name:'Coral Paradise',sub:'Reefs, open water, and the Reef Guardian',color:'#76ccb7',unlock:0,start:1,count:10,mechanic:'Read the current and choose your route',finale:'Reef Guardian'},
 {name:'Sunken Ships',sub:'Falling anchors, wreck alleys, and salvage routes',color:'#d6a46a',unlock:18,start:11,count:5,mechanic:'Watch the chains before anchors drop',finale:'Anchor Escape'},
 {name:'Kelp Forest',sub:'Swaying thorns and weaving forest channels',color:'#81b87d',unlock:28,start:16,count:5,mechanic:'Kelp tips sway; weave through the clear water',finale:'Forest Surge'},
 {name:'Frozen Ocean',sub:'Drifting ice shelves and slippery currents',color:'#a0d8ec',unlock:40,start:21,count:5,mechanic:'Ice hides below the surface; momentum lasts longer',finale:'Icebreak'},
 {name:'Volcanic Depths',sub:'Warning bubbles, vent pulses, and rising heat',color:'#d48872',unlock:52,start:26,count:5,mechanic:'Vents glow before erupting; warm currents lift you',finale:'Eruption Run'},
 {name:'Lost Atlantis',sub:'Ancient pulse gates and the Heart Vault',color:'#a598d5',unlock:64,start:31,count:5,mechanic:'Rune gates dim before a safe crossing',finale:'Heart Vault'}
];
export const campaignSize=35;
export function chapterForLevel(level:number){return level<=10?0:Math.min(5,1+Math.floor((level-11)/5))}
export function localLevel(level:number){return level<=10?level:1+(level-11)%5}
export function isFinale(level:number){const c=chapters[chapterForLevel(level)];return level===c.start+c.count-1}
export const newLevelNames=[['Timber and tide','Chain reaction','Salvage lane','The broken fleet','Anchor Escape'],['Green canopy','Sway with it','Thorn corridor','The woven deep','Forest Surge'],['Cold welcome','Below the ice','Blue momentum','Cracking shelves','Icebreak'],['Warm currents','Sleeping vents','Basalt steps','The burning trench','Eruption Run'],['Forgotten arches','A rhythm of stone','The lantern halls','Guardian approach','Heart Vault']];
export const worldFamilies=[['jelly','mine','puffer','hook','rock','shark','net','submarine'],['anchor','net','hook','mine','shark','submarine'],['kelp','jelly','puffer','shark','mine','submarine'],['ice','mine','shark','jelly','submarine'],['vent','rock','mine','shark','submarine'],['gate','shark','net','mine','jelly','submarine']];
