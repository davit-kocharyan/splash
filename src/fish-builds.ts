/** Upgrades improve control and passives; they never force a higher cruising speed. */
const profiles:Record<string,{control:number;jump:number;gravity:number;magnet:number;radius:number;cruise:number;ability:string;cooldown:number}>={
 clown:{control:1,jump:1,gravity:1,magnet:44,radius:15,cruise:1,ability:'steady',cooldown:0},
 flying:{control:1.10,jump:1.28,gravity:.70,magnet:44,radius:14,cruise:1,ability:'glide',cooldown:0},
 puffer:{control:1.04,jump:.98,gravity:.96,magnet:50,radius:14,cruise:.94,ability:'guard',cooldown:28},
 sword:{control:1.35,jump:1.08,gravity:1,magnet:56,radius:13,cruise:1.04,ability:'cutter',cooldown:16},
 angler:{control:1.15,jump:1.03,gravity:.96,magnet:108,radius:14,cruise:.96,ability:'lantern',cooldown:0},
 eel:{control:1.22,jump:1.08,gravity:.94,magnet:76,radius:14,cruise:1,ability:'pulse',cooldown:20},
 dolphin:{control:1.32,jump:1.20,gravity:.82,magnet:68,radius:12,cruise:1.02,ability:'grace',cooldown:36}
};
export function fishBuild(id:string,upgrade=0){
 const base=profiles[id]||profiles.clown,rank=Math.max(0,Math.min(5,Math.floor(upgrade)));
 return {...base,rank,control:base.control+rank*.065,jump:base.jump*(1+rank*.025),gravity:base.gravity*(1-rank*.012),magnet:base.magnet+rank*7,cooldown:base.cooldown*(1-rank*.07)};
}
export function fishPerk(id:string,upgrade=0){const b=fishBuild(id,upgrade);switch(b.ability){
 case'glide':return 'High jumps · 30% gentler gravity';case'guard':return `Bubble regenerates in ${Math.round(b.cooldown)}s`;case'cutter':return `Reef Cutter · ${Math.round(b.cooldown)}s recharge`;
 case'lantern':return 'Lantern reveals rare gems · wide magnet';case'pulse':return `Shockwave clears groups · ${Math.round(b.cooldown)}s recharge`;case'grace':return `Ocean Grace rescues a collision · ${Math.round(b.cooldown)}s recharge`;default:return 'Balanced handling · upgrades improve precision';
}}

export function fishAbilityName(ability:string){return ({guard:'Bubble',cutter:'Reef Cutter',pulse:'Shockwave',grace:'Ocean Grace'} as Record<string,string>)[ability]||'Ability'}
