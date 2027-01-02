import {renderDetail} from './render-quality';
import {haptic} from './device';
import {caveTrailY} from './endless';
import {signatureDepth,signatureType} from './adventure-goals';
import {courseSection} from './course-director';
import {Onboarding,practiceGemTrail,practiceMineX} from './onboarding';
import {playtestConfig} from './playtest-config';
import {characters,levels,physics,powerups,rng,save,persist} from './data';
import {canvas,ctx,W,H,background,withSpriteLayer,beginActorLayer,beginFeedbackLayer,finishActorLayer,fish,gem,obstacle,ellipse,path,strokeLine} from './art';
import {drawAsset} from './assets';
import {bubble,powerBadge,currentFlow,waterSplash,jumpPopup,collisionPuff,abilityBurst} from './effects';
import {effect} from './audio';
import {endlessDifficulty,createPassage,passageCenter,passageHalfGap,passageWalls,passageCollision,type Passage} from './endless';
import {seabedDepth,seabedSlope,variation,terrainSeat} from './terrain';
import {adventureDifficulty} from './progression';
import {jumpReward,jumpRewardConfig,jumpObstacles,jumpCrossing,type JumpCrossing} from './jump-rewards';
import {floatingMotion,boatPose,birdFlightY} from './motion';
import {airplaneFlightY} from './motion';
import {surfaceWave,surfaceLift} from './surface-waves';
import {SceneryReservations} from './scenery-reservations';
import {caveClearY,entityFootprint} from './clearance';
import {finishZone} from './finish';
import {gameView,worldViewport} from './view';
import {endlessTheme,endlessSceneryWorld,metersPerWorldUnit} from './themes';
import {surfaceStep,meaningfulSplash,splashStrength} from './surface';
import {entranceDepth,entranceCue} from './run-entrance';
import {drawPassage,preparePassage} from './passages';
import {drawCaveMarker,caveNoticeDistance,newCaveCompass} from './cave-marker';
import {fishBuild} from './fish-builds';
import {campaignBounty,canPlayLevel,worldRevivePrices} from './career';
import {prepareWorldScenery} from './scenery';
import {chapters,chapterForLevel,worldFamilies} from './campaign';
import {designedEncounter,encounterLength,hazardCycle,routePlan,finaleName} from './encounters';
import {drawBiomeHazard} from './world-art';
import {logRun,retryPressure} from './playtest';
import {isPickup,isHazard,pickupGeometryClear,hazardSpace,spaceContains,planPickupTrail,pickupLineClear} from './pickup-placement';
import {hazardCue,rewardCue,sharkChargeHint} from './object-cues';
import {sharkBehavior,sharkSteering,sharkLaneOffset,sharkPitch} from './shark-behavior';
import {recordLeaderboardScore} from './leaderboard';
import {recordLevelGoals} from './level-goals';
type Entity={jumpCrossing:JumpCrossing;swimVX:number;swimVY:number;swimAngle:number;swimPhase:number;layoutReady:boolean;groundAngle:number;groundY:number;variant:number;active:boolean;x:number;y:number;baseY:number;baseX:number;motionAge:number;type:string;r:number;value:number;group:number;phase:number;near:boolean;boss:boolean;warning:boolean;firing:boolean;pulse:number;targetY:number;attackCycle:number;motionSpeed:number;cave?:Passage;source?:Entity;mastered?:boolean;vault?:boolean;practice?:boolean};
type Particle={active:boolean;x:number;y:number;vx:number;vy:number;life:number;max:number;color:string;r:number};
export type Result={newGoals:number;unlockedLevels:number[];win:boolean;reason:string;score:number;distance:number;gems:number;combo:number;jumps:number;stars:number;objectives:boolean[];newBest:boolean;level:number;mode:string;collectedGems:number;bonusGems:number;bonusLabel:string};
export class Game{
 revived=false;bankedRunGems=0;reviveProtectedUntil=0;
 runStartedAt=0;skillsPassed=0;vaultPassed=0;surfaceGems=0;caveGems=0;
 tutorial?:Onboarding;tutorialSpawnAt=0;practiceMine?:Entity;
 get tutorialActive(){return !!this.tutorial?.active}
 sceneryReservations=new SceneryReservations();pickupStartX=480;
 entranceActive=false;entranceAge=0;entranceGoTime=-1;entranceHeight=300;finPhase=0;strokeEffort=.25;airJoy=0;lastFishPickup=-Infinity;
 get entering(){return this.entranceActive}
 airplaneIntroduced=false;submarineIntroduced=false;surfaceGlide=true;caveCompass=newCaveCompass();abilityReadyAt=0;pressure=1;faceImpact=0;faceFocus=0;scriptAt=2400;routeAt=3300;finaleGenerated=false;finaleSeen=false;frameCount=0;frameSeconds=0;slowFrames=0;
 setpieces:{start:number;length:number;name:string;seen:boolean;finale:boolean}[]=[];routes:{start:number;length:number;y:number;name:string;role:string;seen:boolean;group:number;entrance?:{x:number;y:number}}[]=[];routeRewards=new Map<number,number>();abilityBursts:{kind:string;x:number;y:number;age:number}[]=[];
 dying=false;deathTime=0;deathReason='';deathCause='';deathPuffs:{x:number;y:number}[]=[];jumpRewarded=false;scorePopups:{active:boolean;x:number;y:number;age:number;points:number;height:number;caption?:string}[]=[];finishX=Infinity;airPeak=0;openSections=0;terrainSeed=0;mode='endless';level=1;running=false;paused=false;hold=false;x=0;y=130;vy=0;rotation=0;time=0;distance=0;score=0;gems=0;combo=1;highestCombo=1;comboTime=0;frenzy=0;jumps=0;near=0;deep=0;airGems=0;airThis=0;rare=0;trails=0;maxHeight=0;maxDepth=0;shield=false;invincible=0;cameraY=100;zoom=1;nextChunk=0;rand=rng(1);entities:Entity[]=[];particles:Particle[]=[];groups=new Map<number,number>();groupId=0;active:Record<string,number>={};banner='';bannerTime=0;milestone=0;lastEel=0;shake=0;settled=false;onEnd:(r:Result)=>void=()=>{};onHUD:()=>void=()=>{};hudTimer=0;debug=false;trailTimer=0;passages:Passage[]=[];nextPassage=1650;passageId=0;difficultyTier=0;passagesCleared=0;ripples:{active:boolean;x:number;age:number;strength:number;angle:number;entry:boolean}[]=[];
 start(mode:string,level=1){Object.assign(this,{mode,level,revived:false,bankedRunGems:0,reviveProtectedUntil:0,runStartedAt:Date.now(),skillsPassed:0,vaultPassed:0,surfaceGems:0,caveGems:0,running:true,paused:false,hold:false,x:0,y:entranceDepth,vy:0,rotation:0,time:0,distance:0,score:0,gems:0,combo:1,highestCombo:1,comboTime:0,frenzy:0,jumps:0,near:0,deep:0,airGems:0,airThis:0,rare:0,trails:0,maxHeight:0,maxDepth:0,invincible:2,cameraY:100,nextChunk:0,groupId:0,banner:'',bannerTime:0,milestone:0,lastEel:0,shake:0,settled:false,hudTimer:0});this.airplaneIntroduced=false;this.submarineIntroduced=false;this.surfaceGlide=true;this.caveCompass=newCaveCompass();this.abilityReadyAt=0;this.pressure=mode==='adventure'?retryPressure(level,save.settings.adaptive):1;this.faceImpact=0;this.faceFocus=0;this.scriptAt=mode==='adventure'?(level<5?Infinity:2500):(level===1?Infinity:2200);this.routeAt=mode==='adventure'?(level<6?Infinity:3500):3000;this.finaleGenerated=false;this.finaleSeen=false;this.setpieces=[];this.routes=[];this.routeRewards.clear();this.abilityBursts=[];this.frameCount=0;this.frameSeconds=0;this.slowFrames=0;this.dying=false;this.deathTime=0;this.deathReason='';this.deathCause='';this.deathPuffs=[];this.jumpRewarded=false;for(const popup of this.scorePopups)popup.active=false;this.airPeak=0;this.finishX=mode==='adventure'?levels[level-1].duration*physics.speed*adventureDifficulty(level,.5).speed:Infinity;this.openSections=0;this.passages=[];this.nextPassage=1650;this.passageId=0;this.difficultyTier=0;this.passagesCleared=0;this.shield=save.selected==='puffer';this.active={};this.groups.clear();for(const e of this.entities)e.active=false;for(const p of this.particles)p.active=false;for(const ripple of this.ripples)ripple.active=false;this.tutorial=mode==='adventure'&&level===1&&(playtestConfig.repeatFirstLevelTutorial||!save.tutorial)?new Onboarding():undefined;this.tutorialSpawnAt=0;this.practiceMine=undefined;this.sceneryReservations.clear();this.pickupStartX=Math.max(480,this.forwardSpeed*1.5);this.terrainSeed=mode==='adventure'?levels[level-1].seed:Math.floor(Math.random()*2147483647);this.rand=rng(this.terrainSeed);this.nextPassage=mode==='adventure'?adventureDifficulty(level).firstCave:1550;prepareWorldScenery(this.world);this.generate();this.entranceActive=true;this.entranceAge=0;this.entranceGoTime=-1;this.finPhase=0;this.strokeEffort=.25;this.airJoy=0;this.lastFishPickup=-Infinity;const zoom=gameView(W,H).zoom;this.entranceHeight=Math.max(180,(H*.48-this.cameraY*zoom+70)/zoom);this.x=-this.forwardSpeed*1.35;this.y=-this.entranceHeight;this.vy=100;this.rotation=.7;this.surfaceGlide=false;if(this.tutorial)this.placePracticeTrail(this.tutorial);this.onHUD()}
 floorAt(x:number){return seabedDepth(x,this.terrainSeed)}
 get diveLimit(){return this.floorAt(this.x)+10}
 get char(){return characters.find(c=>c.id===save.selected)||characters[0]}
 private buildId='';
 private cachedBuild=fishBuild('clown');
 get build(){
  const id=this.char.id,rank=save.upgrades[id]||0;
  if(this.buildId!==id||this.cachedBuild.rank!==rank){this.cachedBuild=fishBuild(id,rank);this.buildId=id}
  return this.cachedBuild;
 }
 get world(){return this.mode==='adventure'?chapterForLevel(this.level):Math.floor(this.distance/500)%6}
 get chapter(){return chapters[this.world]}
 get difficulty(){return endlessDifficulty(this.distance)}
 get forwardSpeed(){return physics.speed*this.build.cruise*this.pressure*(this.mode==='endless'?this.difficulty.speed:adventureDifficulty(this.level,this.progress).speed)*(this.active.turbo?1.55:1)*(this.active.slow?.62:1)}
 get upcomingPassage(){return this.passages.find(p=>!p.cleared&&p.start+p.length>this.x-20)}
 get duration(){return levels[this.level-1].duration}
 get progress(){return this.mode==='adventure'?Math.max(0,Math.min(1,this.x/this.finishX)):0}
 get objectiveValue(){const l=levels[this.level-1];return ({skill:this.skillsPassed,vault:this.vaultPassed,caves:this.passagesCleared,trail:this.trails,jumps:this.jumps,air:this.airGems,combo:this.highestCombo,near:this.near,deep:this.deep,rare:this.rare} as Record<string,number>)[l.kind]||0}
 spawn(type:string,x:number,y:number,r=20,value=0,group=0){if(type==='ice'&&variation(Math.floor(x),this.terrainSeed,223)>.48){type='floe';r=26+variation(Math.floor(x),this.terrainSeed,224)*8;y=-5}if(type==='bird'&&(this.mode==='adventure'?this.level>=5:x*.08>=130)&&(!this.airplaneIntroduced||variation(Math.floor(x),this.terrainSeed,221)>.62)){type='airplane';this.airplaneIntroduced=true;r=22;y=Math.min(y,-106)}if(['rock','coral','vent','kelp'].includes(type)){const existing=this.entities.find(e=>e.active&&['rock','coral','vent','kelp'].includes(e.type)&&Math.abs(e.baseX-x)<Math.max(100,(e.r+r)*2));if(existing)return existing}if(type==='boat'){const existing=this.entities.find(e=>e.active&&e.type==='boat'&&Math.abs(e.baseX-x)<85);if(existing)return existing}const variant=type==='airplane'?Math.floor(variation(Math.floor(x),this.terrainSeed,222)*2):type==='boat'?Math.floor(variation(Math.floor(x),this.terrainSeed,211)*3):type==='shark'?Math.floor(variation(Math.floor(x),this.terrainSeed,212)*Math.min(3,this.mode==='adventure'?(this.level<7?1:this.level<9?2:3):1+Math.floor(x*.08/200))):type==='submarine'?Math.floor(variation(Math.floor(x),this.terrainSeed,213)*2):0;if(type==='boat')r*=([.86,1.1,1.2][variant])*(.9+variation(Math.floor(x),this.terrainSeed,214)*.18);if(type==='shark')r*=([.82,1.02,1.23][variant])*(.93+variation(Math.floor(x),this.terrainSeed,215)*.14);if(type==='submarine')r*=variant?1.1:1;if(type==='rock')r*=.82+variation(Math.floor(x),this.terrainSeed,216)*.42;if(type==='anchor')y=12;
  const groundWidth=type==='rock'?r*2.1:type==='coral'?r*2.35:type==='vent'||type==='kelp'?r*3:type==='treasure'?49:0;
  const seat=groundWidth?terrainSeat(x,groundWidth,wx=>this.floorAt(wx)):undefined;
  if(seat){
   if(type==='rock')y=seat.y-r+3+variation(Math.floor(x),this.terrainSeed,228)*8;
   if(type==='coral')y=seat.y-r*1.5+5+variation(Math.floor(x),this.terrainSeed,227)*8;
   if(type==='vent')y=seat.y-r*.8+3;
   if(type==='kelp')y=seat.y-r*7+3;
   if(type==='treasure')y=this.floorAt(x)-20;
  }
  if(y>=0&&(type==='gem'||type==='hidden'||type==='treasure'||type.startsWith('power:')))y=Math.min(y,this.floorAt(x)-(type==='treasure'?20:28));let e=this.entities.find(e=>!e.active);if(!e){e={} as Entity;this.entities.push(e)}Object.assign(e,{jumpCrossing:'ahead',swimVX:0,swimVY:0,swimAngle:0,swimPhase:0,mastered:false,vault:false,practice:false,layoutReady:false,groundAngle:seat?.angle??0,groundY:seat?.y??0,variant,active:!(this.mode==='adventure'&&x>=this.finishX-55)&&(!isPickup(type)||x>=this.pickupStartX),type,x,y,baseY:y,baseX:x,motionAge:0,r,value,group,phase:this.rand()*6.28,near:false,boss:false,warning:false,firing:false,pulse:0,targetY:y,attackCycle:-1,motionSpeed:1,cave:undefined,source:undefined});if((type==='hook'||type==='anchor')&&e.active){e.source=this.spawn('boat',x-42,-3,26);e.baseX=e.source.baseX+e.source.r*1.7}if(type==='rock'&&seat&&seat.roughness>Math.max(10,r*.4))e.active=false;this.clearEntity(e,true);if(e.active&&['rock','coral','vent','kelp','treasure'].includes(type))this.sceneryReservations.reserve(e.baseX,e.r*1.7);return e}
 clearEntity(e:Entity,settle=false){
  if(!this.passages.length||!e.active||e.y<0||['boat','bird','current'].includes(e.type)||e.boss)return;
  const f=entityFootprint(e.type,e.r);let y=e.y;
  for(const p of this.passages){const safe=caveClearY(p,e.x,y,f,e.cave===p);if(safe===null){e.active=false;return}if(Math.abs(safe-y)>.01&&(e.type==='treasure'&&e.layoutReady||['hook','anchor','vent','gate','ice','kelp','rock','coral'].includes(e.type))){e.active=false;return}y=safe}
  if(Math.abs(y-e.y)>.001){e.y=y;if(settle)e.baseY=y}
 }
 burst(x:number,y:number,color:string,n=12){
  const count=Math.max(1,Math.round(n*renderDetail()));let slot=0;
  for(let i=0;i<count;i++){
   while(this.particles[slot]?.active)slot++;
   let p=this.particles[slot++];
   if(!p){p={} as Particle;this.particles.push(p)}
   const a=Math.random()*Math.PI*2,s=30+Math.random()*130;
   Object.assign(p,{active:true,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.4+Math.random()*.6,max:1,color,r:2+Math.random()*3});
  }
 }
 addSplash(strength=1,entry=false){let ripple=this.ripples.find(r=>!r.active);if(!ripple){ripple={active:true,x:0,age:0,strength:1,angle:0,entry:false};this.ripples.push(ripple)}Object.assign(ripple,{active:true,x:this.x,age:0,strength,angle:Math.atan2(Math.abs(this.vy),this.forwardSpeed),entry})}
 updateEffects(dt:number){
  for(const fx of this.abilityBursts)fx.age+=dt;this.abilityBursts=this.abilityBursts.filter(fx=>fx.age<.85);
  for(const ripple of this.ripples)if(ripple.active){ripple.age+=dt;if(ripple.age>.7+ripple.strength*.12)ripple.active=false}
  for(const p of this.particles){if(!p.active)continue;p.life-=dt;if(p.life<=0){p.active=false;continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*30}
  for(const popup of this.scorePopups)if(popup.active){popup.age+=dt;if(popup.age>jumpRewardConfig.popupDuration)popup.active=false}
 }
 rewardJump(){
  if(this.jumpRewarded)return;this.jumpRewarded=true;const reward=jumpReward(this.airPeak);if(!reward.basePoints)return;
  const before=this.score;this.award('High Jump',reward.basePoints);const points=Math.round(this.score-before);if(this.banner==='High Jump')this.bannerTime=0;
  this.showJumpPoints(points,-this.airPeak,reward.heightMeters);
 }
 showJumpPoints(points:number,y:number,height:number,caption?:string){
  let popup=this.scorePopups.find(p=>!p.active);
  if(!popup){popup={active:false,x:0,y:0,age:0,points:0,height:0};this.scorePopups.push(popup)}
  Object.assign(popup,{active:true,x:this.x,y,age:0,points,height,caption});
  this.burst(this.x,this.y,'#ffe5a4',13);this.onHUD();
 }
 crash(reason:string,opponent?:Entity){
  if(this.dying||this.settled)return;this.dying=true;this.hold=false;this.deathTime=0;this.deathReason=reason;this.deathCause=opponent?(opponent.boss?'guardian':opponent.type):'cave';this.shake=6;this.banner='';this.bannerTime=0;this.deathPuffs=[{x:this.x,y:this.y}];
  if(opponent){opponent.active=false;this.deathPuffs.push({x:opponent.x,y:opponent.y})}
  this.burst(this.x,this.y,'#ffe1af',30);if(this.deathPuffs[1])this.burst(this.deathPuffs[1].x,this.deathPuffs[1].y,'#c6f3f1',23);effect('hit');if(save.settings.vibration)haptic(70);this.onHUD();
 }
 generate(extraLead=0){
  if(this.tutorialActive)return;
  const horizon=this.x+worldViewport(W,H).generateAhead+extraLead;
  if(this.nextChunk>=horizon)return;
  const lastGroup=this.groupId,before=new Map<number,number>();
  for(const e of this.entities)if(e.active&&e.group&&isPickup(e.type))before.set(e.group,(before.get(e.group)||0)+1);
  if(this.mode==='endless')this.generateEndless(horizon);else this.generateAdventure(horizon);
  this.prepareCollectibles();
  for(const e of this.entities)if(e.active&&['rock','coral','vent','kelp','treasure'].includes(e.type))this.sceneryReservations.reserve(e.baseX,e.r*1.7);
  this.sceneryReservations.prune(this.x-worldViewport(W,H).retireBehind-500);
  const remaining=new Map<number,number>();for(const e of this.entities)if(e.active&&e.group&&isPickup(e.type))remaining.set(e.group,(remaining.get(e.group)||0)+1);
  // Omitted blocked slots must not prevent a legitimate Perfect Trail reward.
  for(const [group,count]of this.groups){const n=group>lastGroup?(remaining.get(group)||0):Math.max(0,count-(before.get(group)||0)+(remaining.get(group)||0));if(n)this.groups.set(group,n);else{this.groups.delete(group);this.routeRewards.delete(group)}}
  // Register one immutable entrance after placement has finalized the actual bonus gems.
  for(const route of this.routes)if(!route.entrance&&!route.seen){
   const gems=this.entities.filter(e=>e.active&&e.group===route.group&&(e.type==='gem'||e.type==='hidden')).sort((a,b)=>a.baseX-b.baseX);
   if(gems.length<4||!this.routeRewards.has(route.group)){route.seen=true;this.routeRewards.delete(route.group);continue}
   route.entrance={x:gems[0].baseX,y:gems[0].baseY};route.start=gems[0].baseX;route.length=gems[gems.length-1].baseX-route.start;
  }
 }
 layoutSpeedAt(x:number){return physics.speed*(this.mode==='endless'?endlessDifficulty(x*.08).speed:adventureDifficulty(this.level,Math.min(1,x/this.finishX)).speed)*1.18}
 prepareCollectibles(){
  const lookahead=worldViewport(W,H).updateAhead,floorAt=(x:number)=>this.floorAt(x),locked=this.entities.filter(e=>e.active&&e.layoutReady&&isPickup(e.type));
  // Later chunks cannot drop a new obstacle into an already established reward lane.
  for(const e of this.entities)if(e.active&&!e.layoutReady&&isHazard(e.type)){
   const space=hazardSpace(e,floorAt,lookahead);if(locked.some(p=>spaceContains(space,p.baseX,p.baseY,p.r)))e.active=false;e.layoutReady=true;
  }
  for(const e of this.entities)if(e.active&&(e.type==='hook'||e.type==='anchor')&&!e.source?.active)e.active=false;
  const hazards=this.entities.filter(e=>e.active&&isHazard(e.type)).map(e=>hazardSpace(e,floorAt,lookahead));
  const batches=new Map<number,Entity[]>();let singleton=-1;
  for(const e of this.entities)if(e.active&&!e.layoutReady&&isPickup(e.type)){const key=e.group||singleton--;const batch=batches.get(key)||[];batch.push(e);batches.set(key,batch)}
  for(const items of batches.values()){
   items.sort((a,b)=>a.baseX-b.baseX);
   // Every fish can follow an aerial trail in one ordinary jump, without a power-up.
   if(items.length>2&&items.some(e=>e.baseY<0)){
    const first=items[0].baseX,last=items[items.length-1].baseX,center=(first+last)/2,width=Math.min(last-first,this.layoutSpeedAt(center)/1.18*1.65);
    for(let i=0;i<items.length;i++){const u=i/(items.length-1);items[i].baseX=items[i].x=center+(u-.5)*width;items[i].baseY=items[i].y=25-Math.sin(u*Math.PI)*145}
   }
   const lo=items[0].baseX-180,hi=items[items.length-1].baseX+180,spaces=hazards.filter(h=>h.right>=lo&&h.left<=hi);
   const first=items[0],previous=first.baseX-this.x<400?{x:this.x,y:this.y,regions:new Map<number,string>()}:undefined;
   const points=planPickupTrail(items,spaces,this.passages,floorAt,x=>this.layoutSpeedAt(x),this.finishX,locked,previous);
   for(let i=0;i<items.length;i++){const e=items[i],point=points[i];e.layoutReady=true;if(!point||point.x<this.pickupStartX){e.active=false;continue}e.x=e.baseX=point.x;e.y=e.baseY=point.y;
    if(e.type==='treasure'){
     const seat=terrainSeat(point.x,49,floorAt);e.groundY=seat.y;e.groundAngle=seat.angle;
    }
    locked.push(e)}
  }
 }

 addPassage(x:number,tier:number,exactLength?:number){
  const adventure=this.mode==='adventure'?adventureDifficulty(this.level,this.progress):null;
  const p=createPassage(x,++this.passageId,this.rand,{terrainSeed:this.terrainSeed,tier,exactLength,...(adventure?{lengthScale:adventure.caveLength,curves:adventure.caveCurves,travelSpeed:175*adventure.speed,chamber:Math.max(0,this.level-8)*1.4}:{})});p.gap+=(1-this.pressure)*90;this.passages.push(p);preparePassage(p);
  const group=++this.groupId,count=Math.floor(p.length/48);
  for(let i=0;i<count;i++){const gx=p.start+40+i*(p.length-80)/(count-1);this.spawn('gem',gx,caveTrailY(p,gx),9,i%6===3?10:i%3===0?5:1,group)}this.groups.set(group,count);
  for(let i=0;i<3+Math.floor(tier/2);i++){const gx=p.start+p.length*(.2+i*.6/(2+Math.floor(tier/2)));this.spawn('hidden',gx,passageCenter(p,gx),9,10)}
  if(p.raised)for(let i=0;i<6;i++){const gx=p.start+80+i*(p.length-160)/5,w=passageWalls(p,gx);this.spawn('gem',gx,(w.rockBottom+w.ground)/2,9,i%2?5:1)}
  // Rooted ledges are part of the walls. Small drifting hazards occupy one side,
  // leaving the opposite half of the tunnel available for a deliberate dodge.
  const enemies=tier<2?0:tier<4?1:tier<6?3:tier===6?5:6;let previousEnemy=-Infinity;
  for(let i=0;i<enemies;i++){
   const target=.27+i*.46/Math.max(1,enemies-1);
   let wx=p.start+p.length*target,w=passageWalls(p,wx);
   for(const shift of [-.04,.04,-.07,.07]){const candidate=p.start+p.length*Math.max(.17,Math.min(.83,target+shift)),walls=passageWalls(p,candidate);if(candidate>previousEnemy+180&&walls.floor-walls.ceiling>w.floor-w.ceiling){wx=candidate;w=walls}}
   if(w.floor-w.ceiling<126)continue;
   const r=w.floor-w.ceiling>180?17:12,side=(i+p.id)%2?-1:1,y=side<0?w.ceiling+r+5:w.floor-r-5;
   const enemy=this.spawn(i%2?'jelly':'mine',wx,y,r);enemy.cave=p;enemy.motionSpeed=1+tier*.06;previousEnemy=wx;
  }
  // A few hazards above the formation keep the optional open-water bypass active.
  if(tier>=2)for(let i=0;i<Math.min(3,1+Math.floor(tier/3));i++){
   const wx=p.start+p.length*(.3+i*.4/Math.max(1,Math.floor(tier/3))),w=passageWalls(p,wx);
   if(w.roofTop>210)this.spawn(i%2?'jelly':'mine',wx,Math.max(105,w.roofTop-95),22);
  }
  if(tier>=3)this.spawn(p.id%2?'bird':'boat',p.start+p.length*.43,p.id%2?-90:-3,25);
  if(tier>=6)this.spawn(p.id%2?'boat':'bird',p.start+p.length*.76,p.id%2?-3:-100,25);
  if(p.id===1||p.id%3===0)this.spawn('power:shield',p.start-270,p.entry,19);
  for(const e of this.entities)if(e.active&&e.x+80>=p.start&&e.x-80<=p.start+p.length)this.clearEntity(e,true);
  return p;
 }
 deepBonuses(x:number,length:number,difficulty:number){
  const wx=x+length*.55,depth=this.floorAt(wx);if(depth<790||length<300)return;
  const count=5+Math.min(3,difficulty),group=++this.groupId;
  for(let i=0;i<count;i++){const gx=x+80+i*(length-160)/(count-1),floor=this.floorAt(gx);this.spawn('gem',gx,floor-95-Math.sin(i/(count-1)*Math.PI)*70,10,i%3===0?10:5,group)}this.groups.set(group,count);
  if(this.rand()>.48)this.spawn('treasure',wx,this.floorAt(wx)-43,22,25+difficulty*5);
  if(difficulty>=2&&this.rand()>.5)this.spawn('shark',wx+120,depth-315,30);
 }
 addEncounter(x:number,sequence:number,d:{hazards:number;families:string[];tier:number;pairedChance?:number;airChance?:number;safeLane?:number;surface?:boolean}){
  const floor=this.floorAt(x),bottom=Math.min(floor-100,670),lanes=[115,(115+bottom)/2,bottom];
  const safe=d.safeLane??sequence%3,blocked=[(safe+1)%3,(safe+2)%3],water=d.families.filter(type=>type!=='boat'&&type!=='bird'&&(type!=='submarine'||(this.mode==='adventure'?this.level>=6:x*.08>=230)));
  let hasBoat=false;
  const pairedRoll=this.mode==='adventure'?variation(sequence,this.terrainSeed,233):sequence%5/5,waterCount=d.hazards===1?1:pairedRoll<(d.pairedChance??1)?2:1;
  for(let i=0;i<waterCount;i++){
   const lane=blocked[i],y=d.surface&&lane===0&&this.level>=16?215:lanes[lane];let type=water[Math.floor(this.rand()*water.length)];
   if(d.surface&&['ice','gate','kelp','vent','hook','anchor','shark','net'].includes(type))type=i%2?'jelly':'mine';
   if(i===0&&!this.submarineIntroduced&&(this.mode==='adventure'?this.level===6:x*.08>=230))type='submarine';if(type==='coral'&&lane!==2)type='jelly';if(type==='rock'&&lane!==2)type='mine';
   const ey=type==='ice'?12:type==='vent'?floor-28:type==='kelp'?floor-155:type==='gate'?Math.min(floor-160,330):type==='coral'?floor-65:type==='rock'?floor-34:type==='net'?Math.min(y,floor-140):y;
   const enemy=this.spawn(type,x,ey,type==='shark'?29:type==='submarine'?29:type==='rock'?32:type==='net'?23:type==='ice'?42:type==='vent'?28:type==='gate'?25:22);
   if(type==='submarine'&&enemy.active)this.submarineIntroduced=true;enemy.motionSpeed=1+Math.min(.6,d.tier*.08);if(type==='hook')hasBoat=true;
  }
  if(d.surface){this.spawn('boat',x,-3,28);hasBoat=true;if(this.level>=16){const net=this.spawn('net',x,85,27);net.motionSpeed=.55}}
  if(!hasBoat&&(d.airChance===undefined?(d.hazards>=3||(d.tier>=2&&sequence%3===0)):variation(sequence,this.terrainSeed,234)<d.airChance))this.spawn(sequence%2?'bird':'boat',x,sequence%2?-85:-3,25);
 }
 addSetpiece(x:number,index:number,finale=false){
  const course=this.mode==='adventure'?adventureDifficulty(this.level,this.progress):undefined;
  const slotsPerEncounter=course?.encounterSlots??4,plan=designedEncounter(this.world,index,slotsPerEncounter);
  const d=course??this.difficulty,speed=175*d.speed;
  const length=finale?Math.min(this.finishX-x,speed*9):encounterLength(speed,slotsPerEncounter);
  const slots=plan.slots.map((slot,i)=>this.mode==='adventure'&&this.world>0&&i%2===0?{...slot,type:signatureType[this.world]}:slot);
  for(const slot of slots){const wx=x+slot.at*length,floor=this.floorAt(wx),y=slot.type==='boat'?-3:slot.type==='ice'?12:slot.type==='vent'?floor-28:slot.type==='kelp'?floor-155:slot.type==='gate'?Math.min(370,floor-150):100+slot.depth*Math.min(550,floor-180);const hazard=this.spawn(slot.type,wx,y,slot.type==='ice'?42:slot.type==='vent'?28:25);hazard.phase=slot.phase;hazard.motionSpeed=1+d.tier*.06}
  const group=++this.groupId,count=14;for(let i=0;i<count;i++){const wx=x+80+i*(length-160)/(count-1),floor=this.floorAt(wx),y=this.world===3?Math.min(380,floor-140):this.world===4?140:200+Math.sin(i/(count-1)*Math.PI*2)*95;this.spawn('gem',wx,y,9,i%4===0?5:1,group)}this.groups.set(group,count);
  this.setpieces.push({start:x,length,name:finale?finaleName(this.world):plan.name,seen:false,finale});return length;
 }
 addSpecialistRoute(x:number,index:number){
  const route=routePlan(index),length=1000,group=++this.groupId,count=11;
  for(let i=0;i<count;i++){const wx=x+i*length/(count-1),floor=this.floorAt(wx),u=i/(count-1),y=route.role==='flying'?25-Math.sin(u*Math.PI)*235:route.role==='angler'?floor-85-Math.sin(u*Math.PI)*40:route.depth+Math.sin(u*Math.PI*2)*45;this.spawn(route.role==='angler'&&this.char.id==='angler'?'hidden':'gem',wx,y,9,i===5?10:5,group)}this.groups.set(group,count);this.routeRewards.set(group,8+this.world*2);
  if(route.role==='sword')for(const u of [.3,.7])this.spawn('net',x+u*length,route.depth+90,22);
  if(route.role==='eel')for(let i=0;i<4;i++)this.spawn('mine',x+420+i*45,route.depth+95,18);
  if(route.role==='puffer')this.spawn('mine',x+length*.5,route.depth+10,23);
  // Keep future cave shells out of a bonus route whose entrance is already established.
  this.nextPassage=Math.max(this.nextPassage,x+length+320);
  this.routes.push({start:x,length,y:route.role==='angler'?this.floorAt(x)-90:route.depth,name:route.name,role:route.role,seen:false,group});
 }
 addFinale(x:number){
  this.finaleGenerated=true;
  if(this.level===35&&this.mode==='adventure'){
   const span=this.finishX-x;
   this.spawn('gate',x+span*.07,255,25);
   const passage=this.addPassage(x+span*.17,4,span*.53);
   this.spawn('boat',passage.start+passage.length*.37,-3,27);
   const gate=this.spawn('gate',x+span*.87,255,25);gate.vault=true;
   for(const offset of [-230,-170,-110,110])this.spawn('gem',gate.x+offset,gate.y,9,5);
   this.setpieces.push({start:x,length:span,name:'Heart Vault',seen:false,finale:true});
   return;
  }
  this.addSetpiece(x,this.world,true);
  if(this.world===0||this.world===5){const boss=this.spawn('shark',x+60,220,58);boss.boss=true;boss.variant=2;boss.r=58;boss.motionAge=0;boss.attackCycle=-1}
 }
 updateShark(e:Entity,dt:number){
  const tuning=sharkBehavior,floor=this.floorAt(e.x),lane=(y:number)=>Math.max(90,Math.min(floor-100,y));
  e.swimPhase+=dt*(e.firing?7.2:5.2)*(e.variant===2?.88:e.variant===0?1.08:1);
  if(e.boss){
   e.motionAge+=dt;const turn=Math.floor(e.motionAge/tuning.bossPeriod),age=e.motionAge%tuning.bossPeriod;
   if(turn!==e.attackCycle){e.attackCycle=turn;e.targetY=lane(this.y);effect('warning:boss')}
   e.warning=age<tuning.bossWarning;e.firing=age>=tuning.bossWarning&&age<tuning.bossWarning+tuning.bossCharge;
   const dash=e.firing?Math.sin((age-tuning.bossWarning)/tuning.bossCharge*Math.PI)**2:0;e.x=this.x-200+tuning.bossReach*dash;
   const glide=sharkSteering(e.y,e.swimVY,lane(e.targetY+Math.sin(this.time*.7+e.phase)*8),e.warning?72:e.firing?90:40,dt);e.y=lane(glide.y);e.swimVY=glide.velocity;e.swimAngle=sharkPitch(e.swimAngle,90,e.swimVY,dt);if(e.warning)this.faceFocus=Math.max(this.faceFocus,.8);return;
  }
  const dx=e.x-this.x,notice=Math.max(650,Math.min(1150,this.forwardSpeed*2.1+180));if(Math.abs(dx)>notice+80)return;
  if(e.attackCycle<0&&this.y>40&&dx<notice&&dx>this.forwardSpeed*.8+e.r*2&&!e.near){
   const another=this.entities.some(other=>other!==e&&other.active&&other.type==='shark'&&(other.boss?(other.warning||other.firing):other.attackCycle===0||other.attackCycle===1));
   if(!another){e.attackCycle=0;e.motionAge=0;e.targetY=lane(this.y);effect('warning:shark')}
  }
  if(e.attackCycle>=0)e.motionAge+=dt;
  if(e.attackCycle===0&&e.motionAge>=tuning.warning[e.variant]){e.attackCycle=1;e.motionAge=0}
  if(e.attackCycle===1&&e.motionAge>=tuning.chargeDuration){e.attackCycle=2;e.motionAge=0}
  e.warning=e.attackCycle===0;e.firing=e.attackCycle===1;
  const speed=e.firing?Math.min(tuning.chargeSpeed[e.variant],this.forwardSpeed*.42):e.warning?12:e.attackCycle===2?9:tuning.patrolSpeed[e.variant]+e.phase*.6;
  e.swimVX+=(-speed-e.swimVX)*(1-Math.exp(-dt*6));e.x+=e.swimVX*dt;
  const target=lane((e.warning||e.firing?e.targetY:e.baseY)+sharkLaneOffset(this.time,e.phase,e.attackCycle,e.motionAge)),glide=sharkSteering(e.y,e.swimVY,target,e.warning?72:e.firing?90:30,dt);
  e.y=lane(glide.y);e.swimVY=e.y===glide.y?glide.velocity:0;e.swimAngle=sharkPitch(e.swimAngle,e.swimVX,e.swimVY,dt);
 }
 recordFrame(seconds:number){if(this.running&&!this.paused&&!this.dying&&seconds>0&&seconds<.25){this.frameCount++;this.frameSeconds+=seconds;if(seconds>1/40)this.slowFrames++}}
 abilityVisual(kind:string,x=this.x,y=this.y){this.abilityBursts.push({kind,x,y,age:0});effect('ability:'+kind);if(save.settings.vibration&&['cutter','pulse','grace'].includes(kind))haptic(kind==='pulse'?[12,18,12]:12)}
 generateAdventure(horizon:number){
  const levelLength=this.finishX,finaleSpan=levels[this.level-1].finale?175*adventureDifficulty(this.level,.5).speed*10:0;
  while(this.nextChunk<horizon){
   const x=this.nextChunk,progress=Math.min(1,x/levelLength),d=adventureDifficulty(this.level,progress);if(x>=levelLength-230){this.nextChunk=Infinity;break}
   if(finaleSpan&&x>=levelLength-finaleSpan){this.addFinale(x);this.nextChunk=Infinity;break}
   if(x>=this.scriptAt&&x+Math.max(2600,encounterLength(175*d.speed,d.encounterSlots)+230)<levelLength-finaleSpan){const length=this.addSetpiece(x,this.openSections++);this.nextChunk=x+length;this.nextPassage=Math.max(this.nextPassage,this.nextChunk+350);this.scriptAt=this.nextChunk+3400;continue}
   if(x>=this.routeAt&&x+1100<levelLength-finaleSpan){this.addSpecialistRoute(x,Math.floor(x/3000)+this.world);this.routeAt=x+4300}
   if(d.caves&&x>=this.nextPassage&&x+(850+d.tier*255)*1.16*d.caveLength+400<levelLength-finaleSpan){const p=this.addPassage(x,d.tier);this.nextChunk=p.start+p.length+380;this.nextPassage=this.nextChunk+d.caveInterval;continue}
   const length=Math.min(d.spacing*d.columns,levelLength-x-90,d.caves&&this.nextPassage>x?this.nextPassage-x:d.spacing*d.columns,Math.max(240,levelLength-finaleSpan-x));this.nextChunk+=length;if(length<230)continue;
   const section=++this.openSections,group=++this.groupId,count=Math.max(7,Math.ceil(length/95)),base=100+this.rand()*Math.min(370,this.floorAt(x+length*.5)-240),profile=courseSection(this.level,section),air=(section+([3,8].includes(this.level)?2:0))%4===0,deep=section%5===0;
   for(let i=0;i<count;i++){const gx=x+90+i*(length-180)/(count-1);let gy=base+Math.sin(i/(count-1)*Math.PI*profile.curve)*(65+this.level*2);if(air)gy=22-Math.sin(i/(count-1)*Math.PI)*150;if(deep&&!air)gy=220+i/(count-1)*Math.min(520,this.floorAt(gx)-280);this.spawn('gem',gx,gy,10,deep&&i===count-1?10:(deep&&i>4||group%3===0)&&i%3===0?5:1,group)}this.groups.set(group,count);
   if(x>d.reaction&&!(air&&this.level===8)){
    const columns=Math.max(1,Math.round(length/d.spacing));
    for(let col=0;col<columns;col++){
     const index=section*d.columns+col;
     const crossing=courseSection(this.level,index);
     const recovery=this.level>=12&&index%7===4;
     this.addEncounter(x+(col+.52)*length/columns,index,{...d,...crossing,...(recovery?{hazards:1,surface:false,airChance:0}:{})});
    }
   }
   if(group%4===2){const choices=this.level<4?['shield','magnet','gold']:['shield','magnet','gold','leap','slow','ghost','turbo'];this.spawn('power:'+choices[Math.floor(this.rand()*choices.length)],x+length*.72,base,20)}
   if(this.level!==8&&this.level>=3&&group%5===3&&(!d.caves||x+length<this.nextPassage-600))this.spawn('current',x+length*.6,350,45,-1);
   if(d.deepBonuses&&!(this.level===8&&air))this.deepBonuses(x,length,d.tier);
  }
 }
 generateEndless(horizon:number){
  while(this.nextChunk<horizon){
    const x=this.nextChunk,d=endlessDifficulty(x*.08);
    if(x>=this.scriptAt){const length=this.addSetpiece(x,Math.floor(x/2400));this.nextChunk=x+length;this.nextPassage=Math.max(this.nextPassage,this.nextChunk+300);this.scriptAt=this.nextChunk+3300;continue}
    if(x>=this.routeAt){this.addSpecialistRoute(x,Math.floor(x/3000));this.routeAt=x+4500}
    if(x>=this.nextPassage){
      const p=this.addPassage(x,d.tier);
      this.nextChunk=p.start+p.length+360;
      this.nextPassage=this.nextChunk+d.caveInterval;
      continue;
    }
    const length=Math.min(d.spacing*d.columns,this.nextPassage-x);this.nextChunk+=length;
    if(length<220)continue;
    const group=++this.groupId,base=110+this.rand()*330,air=group%4===0;
    const count=Math.max(4,Math.floor(length/65));
    for(let i=0;i<count;i++){const gx=x+70+i*(length-140)/(count-1),gy=air?25-Math.sin(i/(count-1)*Math.PI)*150:base+Math.sin(i/(count-1)*Math.PI)*70;this.spawn('gem',gx,gy,10,d.tier>=3&&i===count-1?10:(i%3===0?5:1),group)}
    this.groups.set(group,count);
    if(x>420){
      const families=this.world?worldFamilies[this.world]:d.tier<2?['jelly','mine','puffer']:d.tier<4?['jelly','mine','puffer','hook','rock']:worldFamilies[0];
      const columns=Math.max(1,Math.round(length/d.spacing));
      for(let col=0;col<columns;col++)this.addEncounter(x+(col+.48)*length/columns,group+col,{...d,families});
    }
    if(group%4===1){const choices=['magnet','gold','leap','slow','ghost','turbo'];this.spawn('power:'+choices[Math.floor(this.rand()*choices.length)],x+length*.65,base,19)}
    if(group%5===0&&x+length<this.nextPassage-600)this.spawn('current',x+length*.6,350,45,-1);
    this.deepBonuses(x,length,d.tier);
    if(group%6===0)this.spawn('treasure',x+length*.7,this.floorAt(x+length*.7)-45,22,25);
  }
 }
 skipTutorial(){
  if(!this.tutorialActive||this.dying)return;this.tutorial!.skip();this.finishTutorial(false);
 }
 finishTutorial(celebrate=true){
  for(const e of this.entities)if(e.practice)e.practice=false;this.practiceMine=undefined;this.nextChunk=this.x+Math.max(750,worldViewport(W,H).right+240);this.nextPassage=Math.max(this.nextPassage,this.x+1800);
  save.tutorial=true;persist();if(celebrate)this.award('Ready for the reef!',150);this.onHUD();
 }
 placePracticeTrail(lesson:Onboarding){
  const trail=practiceGemTrail(this.x,worldViewport(W,H).right,this.forwardSpeed,this.pickupStartX);
  for(const {x,y} of trail){const gem=this.spawn('gem',x,y,10,1);gem.practice=true;gem.layoutReady=true}
  lesson.trailEnd=trail[trail.length-1].x;
 }
 updateTutorial(dt:number,jumped:boolean){
  const lesson=this.tutorial;if(!lesson?.active)return;
  const before=lesson.stage;lesson.update({dt,hold:this.hold,y:this.y,vy:this.vy,jumped});
  if(!lesson.active){this.finishTutorial();return}
  if(before!==lesson.stage){this.tutorialSpawnAt=0;this.onHUD()}
  if(lesson.stage<=1&&this.x>lesson.trailEnd+32)this.placePracticeTrail(lesson);
  if(lesson.stage===4&&!this.practiceMine?.active&&this.time>=this.tutorialSpawnAt){
   const x=practiceMineX(this.x,worldViewport(W,H).right,this.forwardSpeed,lesson.misses,lesson.trailEnd),mine=this.spawn('mine',x,48,35);mine.practice=true;mine.layoutReady=true;this.practiceMine=mine;
   for(let i=0;i<4;i++){const e=this.spawn('gem',x-150+i*70,185,10,1);e.practice=true;e.layoutReady=true}
  }
 }
 award(text:string,points=100){const aerial=this.char.id==='dolphin'&&/Jump|Landing|Air/.test(text);this.score+=points*this.combo*(this.frenzy>0?2:1)*(aerial?2:1);this.combo=Math.min(5,this.combo+1);this.highestCombo=Math.max(this.combo,this.highestCombo);this.comboTime=6;this.banner=text;this.bannerTime=2;effect('combo');if(this.combo===5&&this.frenzy<=0){this.frenzy=5;this.banner='Frenzy!';this.burst(this.x,this.y,'#f7d29c',24)}}
 update(dt:number){if(!this.running||this.paused)return;dt=Math.min(dt,.0334);if(this.dying){this.deathTime+=dt;this.shake=Math.max(0,this.shake-dt*10);this.updateEffects(dt);if(this.deathTime>=.85)this.end(false,this.deathReason);return}this.time+=dt;const autoEntry=this.entering;if(autoEntry)this.entranceAge+=dt;const targetEffort=this.y<0?.12:this.hold||autoEntry?1:this.surfaceGlide?.18:.48;
 this.strokeEffort+=(targetEffort-this.strokeEffort)*(1-Math.exp(-dt*8));
 this.finPhase+=dt*(3.4+this.strokeEffort*4.6+Math.min(1.4,Math.max(0,this.forwardSpeed/175-1))+(this.y<0?-1.4:0));this.faceImpact=Math.max(0,this.faceImpact-dt*3.8);this.faceFocus=Math.max(0,this.faceFocus-dt*2);if(this.build.ability==='guard'&&!this.shield&&this.time>=this.abilityReadyAt){this.shield=true;this.abilityVisual('guard');this.banner='Bubble restored';this.bannerTime=1.3;effect('power')}const up=save.upgrades[this.char.id]||0,build=this.build;const agility=build.control;const previousX=this.x;const speed=this.forwardSpeed;this.x+=speed*dt;if(this.tutorialActive&&!autoEntry)this.finishX+=speed*dt;this.distance=Math.max(0,this.x*metersPerWorldUnit);if(this.mode==='endless'){prepareWorldScenery(this.world);if(this.distance%500>350)prepareWorldScenery((this.world+1)%6)}if(!autoEntry)this.score+=speed*dt*.04*(this.frenzy>0?2:1);this.invincible=Math.max(0,this.invincible-dt);this.shake=Math.max(0,this.shake-dt*10);for(const k in this.active){this.active[k]-=dt;if(this.active[k]<=0)delete this.active[k]}if(this.frenzy>0){this.frenzy-=dt;if(this.frenzy<=0){this.combo=1;this.comboTime=0}}else if(this.comboTime>0){this.comboTime-=dt;if(this.comboTime<=0)this.combo=1}this.bannerTime=Math.max(0,this.bannerTime-dt);
const diving=this.hold||autoEntry;const wasWater=this.y>=0;const oldY=this.y,previousVy=this.vy;
if(diving||this.y>180||this.y< -40)this.surfaceGlide=false;
else if(!this.surfaceGlide&&wasWater&&this.y<45&&Math.abs(this.vy)<100)this.surfaceGlide=true;
if(this.surfaceGlide){const floating=surfaceStep(this.y,this.vy,this.time-dt,dt);this.y=floating.y;this.vy=floating.vy}
else {if(wasWater){this.vy+=(diving?physics.dive:-physics.rise)*agility*dt;this.vy*=Math.exp(-(this.world===3?.16:this.world===2?.44:.32)*dt);const cap=physics.jump*build.jump*(this.active.leap?1.4:1);this.vy=Math.max(-cap,Math.min(410,this.vy));this.maxDepth=Math.max(this.maxDepth,this.y)}else{this.airPeak=Math.max(this.airPeak,-this.y);this.vy+=(physics.gravity*build.gravity+(diving?480:0))*dt;this.maxHeight=Math.max(this.maxHeight,-this.y);}
if(this.world===4&&this.y>300)this.vy-=Math.max(0,Math.sin(this.x/530))*dt*35;this.y+=this.vy*dt;}if(this.y>this.diveLimit){this.y=this.diveLimit;this.vy=Math.min(this.vy,seabedSlope(this.x,this.terrainSeed)*speed);if(Math.floor(this.time*7)!==Math.floor((this.time-dt)*7))this.burst(this.x,this.y+8,'#e1c28a',3)}
if(this.y<0)this.airPeak=Math.max(this.airPeak,-this.y);if(!this.surfaceGlide&&!wasWater&&previousVy<0&&this.vy>=0)this.rewardJump();
if(!this.surfaceGlide&&wasWater&&this.y<0){this.jumpRewarded=false;this.airPeak=Math.max(0,-this.y);this.airThis=0;if(meaningfulSplash(this.vy)){this.addSplash(splashStrength(this.vy));effect('splash',Math.max(.35,Math.min(1.5,-this.vy/440)))};if(this.vy < -300){this.jumps++;this.award('Perfect Jump',130)}if(this.maxDepth>650){this.deep++;this.maxDepth=0;this.award('Deep Dive',160)}}
if(!this.surfaceGlide&&!wasWater&&this.y>=0){if(!autoEntry)this.rewardJump();if(meaningfulSplash(this.vy,this.airPeak)){const strength=Math.max(.25,Math.min(1.8,Math.sqrt(this.airPeak/210)*.7+this.vy/750*.4));this.faceImpact=Math.min(1,strength);this.addSplash(splashStrength(this.vy,this.airPeak),true);effect('entry',strength)}if(!autoEntry&&this.vy>260&&this.vy<700)this.award('Perfect Landing',100);if(!autoEntry&&this.airThis>=3)this.award('Air Combo',this.airThis*40);if(!diving)this.surfaceGlide=true}
// The automatic opening dive has its own pose. Only a player's jump gets the excited face.
 const joyTarget=!autoEntry&&this.y<0?1:0;
 this.airJoy+=(joyTarget-this.airJoy)*(1-Math.exp(-dt*(joyTarget?11:16)));
 if(autoEntry&&this.y>=entranceDepth){this.entranceActive=false;this.entranceGoTime=this.time;this.airPeak=0;this.maxHeight=0;this.jumpRewarded=false;this.invincible=Math.max(this.invincible,.75);this.onHUD()}
const targetRotation=Math.atan2(this.vy,speed)*.67;this.rotation+=(targetRotation-this.rotation)*(1-Math.exp(-dt*9));const view=gameView(W,H),desired=this.y<0?Math.min(this.y*.45,this.y+H*.23/view.zoom):Math.max(view.cameraLead*.8,this.y-view.cameraLead);this.cameraY+=(desired-this.cameraY)*(1-Math.exp(-dt*view.cameraRate));if(view.compact&&!autoEntry)this.cameraY=Math.max(this.y-H*.27/view.zoom,Math.min(this.cameraY,this.y+H*.18/view.zoom));
if(!autoEntry)this.updateTutorial(dt,wasWater&&this.y<0);
this.generate();
 for(const section of this.setpieces)if(!section.seen&&section.start-this.x<this.forwardSpeed*3){section.seen=true;if(section.finale){this.banner=section.name;this.bannerTime=2.2;this.finaleSeen=true}}
 for(const route of this.routes)if(route.entrance&&this.x>route.entrance.x+20)route.seen=true;
 const viewport=worldViewport(W,H),retireX=this.x-viewport.retireBehind;
 if(this.setpieces.length&&this.setpieces[0].start+this.setpieces[0].length<=retireX)this.setpieces=this.setpieces.filter(s=>s.start+s.length>retireX);
 if(this.routes.length)this.routes=this.routes.filter(s=>s.start+s.length>retireX);
{
  if(this.mode==='endless'&&this.difficulty.tier>this.difficultyTier){this.difficultyTier=this.difficulty.tier;this.banner=this.difficulty.name+' waters · '+this.difficulty.speed.toFixed(1)+'× speed';this.bannerTime=2.4;effect('power')}
  for(const p of this.passages){
    if(this.x>=p.start&&this.x<=p.start+p.length&&Math.abs(this.y-passageCenter(p,this.x))+20<passageHalfGap(p,this.x))p.entered=true;
    if(!p.warned&&p.start-this.x<caveNoticeDistance(this.forwardSpeed))p.warned=true;
    if(passageCollision(p,previousX,oldY,this.x,this.y)&&!this.active.ghost&&!this.active.turbo&&this.invincible<=0){
      p.hit=true;
      if(this.shield||this.active.shield){this.shield=false;delete this.active.shield;if(this.build.ability==='guard')this.abilityReadyAt=this.time+this.build.cooldown;this.invincible=1.3;this.shake=5;const sample=Math.max(p.start,Math.min(p.start+p.length,this.x));const center=passageCenter(p,sample),safe=passageHalfGap(p,sample)-30,walls=passageWalls(p,sample);const inside=Math.max(center-safe,Math.min(center+safe,this.y)),choices=[inside,walls.roofTop-30];if(p.raised)choices.push(Math.min(walls.ground-27,walls.rockBottom+30));this.y=choices.sort((a,b)=>Math.abs(a-this.y)-Math.abs(b-this.y))[0];this.vy*=.2;this.burst(this.x,this.y,'#bbf6ff',24);effect('hit')}
      else if(this.tryGrace()){this.y=passageCenter(p,Math.max(p.start,Math.min(p.start+p.length,this.x)));this.vy*=.2}
      else{this.crash('A close encounter with a cave wall');return}
    }
    if(!p.cleared&&this.x>p.start+p.length+24){p.cleared=true;if(p.entered){this.passagesCleared++;if(!p.hit){const bonus=5+p.tier;this.gems+=bonus;this.award('Cave explored · +'+bonus+' gems',250+p.tier*80)}else this.award('Cave explored',100)}}
  }
  this.passages=this.passages.filter(p=>p.start+p.length>this.x-Math.max(700,viewport.retireBehind));
}
const magnet=build.magnet*(this.active.magnet?3:1)*(this.frenzy>0?2:1);for(const e of this.entities){if(!e.active)continue;if(e.boss&&this.x<e.baseX-60)continue;if(!e.boss&&e.x<this.x-viewport.retireBehind){e.active=false;if(e.group)this.groups.delete(e.group);continue}if(!e.boss&&e.x>this.x+viewport.updateAhead)continue;
const obstacleBeforeX=e.x,obstacleBeforeY=e.y;
if(e.x>this.x&&e.x-this.x<180&&Math.abs(e.y-this.y)<110)this.faceFocus=Math.max(this.faceFocus,1-(e.x-this.x)/180);
if(e.type==='vent'||e.type==='gate'||e.type==='mine'){const cycle=hazardCycle(e.type,this.time,e.phase);const was=e.warning;e.warning=cycle.warning;e.firing=cycle.active;e.pulse=cycle.pulse;if(e.warning&&!was&&e.x-this.x<550&&e.x>this.x)effect('warning:'+e.type)}
if(e.vault){
 const secondsAhead=(e.x-this.x)/this.forwardSpeed;
 e.warning=secondsAhead>1.05&&secondsAhead<2.15;
 e.firing=secondsAhead>1.05;e.pulse=e.firing?1:0;
}
if(e.type==='floe'){e.x=e.baseX+Math.sin(this.time*.4+e.phase)*6;e.y=e.baseY+Math.sin(this.time*.75+e.phase)*2}
if(e.type==='ice'){e.x=e.baseX+Math.sin(this.time*.35+e.phase)*14;e.y=e.baseY+Math.sin(this.time*.6+e.phase)*3}
if(e.type==='kelp'){e.x=e.baseX+Math.sin(this.time*.9+e.phase)*e.r*1.27;e.y=e.baseY}
if(e.type==='bird'){e.x-=dt*(18+e.phase*7);if(e.attackCycle<0&&e.x-this.x<520&&this.y<40){e.attackCycle=0;e.motionAge=0}if(e.attackCycle>=0)e.motionAge+=dt;const cycle=hazardCycle('bird',e.motionAge,0),was=e.warning;e.warning=e.attackCycle>=0&&cycle.warning&&this.y<40;e.firing=e.attackCycle>=0&&cycle.active&&this.y<40;if(e.warning&&!was){e.targetY=Math.max(-200,Math.min(-e.r-16,this.y));effect('warning:bird')}e.y=birdFlightY(e.baseY,e.targetY,e.r,this.time,e.phase,e.firing?cycle.pulse:0)}
if(e.type==='airplane'){e.x-=dt*(28+e.variant*8);e.y=airplaneFlightY(e.baseY,e.r,this.time,e.phase);if(e.attackCycle<0&&e.x-this.x<650&&e.x>this.x){e.attackCycle=0;e.motionAge=0;effect('warning:bird')}if(e.attackCycle>=0)e.motionAge+=dt;e.warning=e.attackCycle>=0&&e.motionAge<.85}
if(['mine','jelly','puffer','hook','net'].includes(e.type)){const motion=floatingMotion(e.type,this.time*e.motionSpeed,e.phase,e.baseY,this.floorAt(e.baseX));e.x=e.baseX+motion.dx;e.y=e.baseY+motion.dy}
if(e.cave){const motion=floatingMotion(e.type,this.time*e.motionSpeed,e.phase,e.baseY,this.floorAt(e.baseX));e.x=e.baseX+motion.dx*.3;e.y=e.baseY+motion.dy*.16}
if(e.type==='hook'){const boat=e.source;if(!boat?.active||boat.type!=='boat'||Math.abs(boat.baseX+boat.r*1.7-e.baseX)>1){e.active=false;continue}const pose=boatPose(boat.baseX,boat.baseY,this.time,boat.phase);e.x+=pose.x-boat.baseX;const u=hazardCycle('hook',this.time,e.phase).progress,deploy=u<.18?0:u<.43?(u-.18)/.25:u<.78?1:1-(u-.78)/.22;e.y=24+(e.baseY-24)*(deploy*deploy*(3-2*deploy));e.warning=u>.1&&u<.25;}
if(e.type==='boat'){const pose=boatPose(e.baseX,e.baseY,this.time,e.phase);e.x=pose.x;e.y=pose.y}
if(e.type==='shark')this.updateShark(e,dt);
if(e.type==='submarine'){
 e.x-=dt*(18+e.variant*12);e.y=Math.max(95,Math.min(this.floorAt(e.x)-85,e.baseY+Math.sin(this.time*(.55+e.phase*.025)+e.phase)*(10+e.variant*4)));
 if(e.attackCycle<0&&e.x-this.x<600&&e.x>this.x){e.attackCycle=0;e.motionAge=0;effect('warning:submarine')}if(e.attackCycle>=0)e.motionAge+=dt;e.warning=e.attackCycle>=0&&e.motionAge<.9;
}
if(e.type==='anchor'&&e.x-this.x<650){if(!e.motionAge&&e.x>this.x)effect('warning:anchor');e.motionAge+=dt;e.y=e.baseY+e.motionAge*(30+e.phase*7)+e.motionAge*e.motionAge*(18+e.phase*3);if(e.y>this.floorAt(e.x)+100)e.active=false}

if(['mine','jelly','puffer','hook','net','shark','submarine','anchor','ice','kelp'].includes(e.type)){this.clearEntity(e);if(!e.active)continue}
const dx=e.x-this.x,dy=e.y-this.y,d=Math.hypot(dx,dy);if(e.type==='current'){if(Math.abs(dx)<65&&Math.abs(dy)<130){this.vy+=e.value*dt*400;this.burst(this.x,this.y,'#9be2e0',1)}continue}
const collect=e.type==='gem'||e.type==='hidden'||e.type==='treasure';if(collect){if(e.type==='hidden'&&this.char.id!=='angler')continue;if(d<magnet+e.r&&pickupLineClear({x:this.x,y:this.y},e,this.passages,x=>this.floorAt(x))){if(d>25&&this.active.magnet&&e.type!=='treasure'){e.x-=dx*dt*8;e.y-=dy*dt*8}else{e.active=false;const v=e.value*(this.active.gold?2:1);this.gems+=v;if(this.time-this.lastFishPickup>.35)this.lastFishPickup=this.time;if(this.y<65)this.surfaceGems+=v;else if(this.passages.some(p=>this.x>=p.start&&this.x<p.start+p.length&&Math.abs(this.y-passageCenter(p,this.x))<passageHalfGap(p,this.x)))this.caveGems+=v;if(e.practice)this.tutorial?.collect();this.score+=e.value*12*this.combo*(this.frenzy>0?2:1);if(e.value>=10)this.rare++;if(e.y<0){this.airGems++;this.airThis++}this.burst(e.x,e.y,e.value>=10?'#d5abff':e.value>=5?'#a7f1b1':'#b8f7ff',7);effect('gem');if(e.group){const left=(this.groups.get(e.group)||0)-1;this.groups.set(e.group,left);if(left===0){this.trails++;this.award('Perfect Trail',200);const routeBonus=this.routeRewards.get(e.group);if(routeBonus){this.gems+=routeBonus;this.banner='Route complete · +'+routeBonus+' gems';this.routeRewards.delete(e.group)}this.groups.delete(e.group)}}}}continue}
if(e.type.startsWith('power:')){if(d<e.r+22&&pickupLineClear({x:this.x,y:this.y},e,this.passages,x=>this.floorAt(x))){const id=e.type.split(':')[1];this.active[id]=powerups.find(p=>p.id===id)!.duration;e.active=false;this.banner=powerups.find(p=>p.id===id)!.name;this.bannerTime=2;this.burst(e.x,e.y,'#f7e7a9',18);effect('power')}continue}
if(e.practice&&e.type==='mine'){
 const collision=d<e.r+build.radius;
 if(collision){
  if(this.time<this.reviveProtectedUntil)continue;
  this.practiceMine=undefined;this.tutorialSpawnAt=this.time+1;
  if(this.tutorial?.miss()){this.crash('Hit the practice mine',e);return}
  e.active=false;this.faceImpact=.5;this.burst(e.x,e.y,'#b6f6ff',15);effect('hit');this.onHUD();
 }
 else if(dx< -e.r-35&&!e.near){e.near=true;this.tutorial?.dodge()}
 continue;
}
if(build.ability==='cutter'&&this.time>=this.abilityReadyAt&&d<115&&dx>-25&&['mine','net','hook','anchor','submarine'].includes(e.type)){e.active=false;this.abilityReadyAt=this.time+build.cooldown;this.abilityVisual('cutter',e.x,e.y);this.banner='Reef Cutter';this.bannerTime=1.3;this.burst(e.x,e.y,'#c5efff',20);continue}
if(!e.boss&&build.ability==='pulse'&&this.time>=this.abilityReadyAt&&d<175&&dx>-40&&['mine','shark','submarine','jelly','puffer','net','hook','anchor'].includes(e.type)){
 let count=0;for(const target of this.entities)if(target.active&&!target.boss&&['mine','shark','submarine','jelly','puffer','net','hook','anchor'].includes(target.type)&&Math.hypot(target.x-this.x,target.y-this.y)<230&&count<3+Math.floor(up/2)){target.active=false;count++;this.burst(target.x,target.y,'#c8f8ac',14)}
 this.abilityReadyAt=this.time+build.cooldown;this.abilityVisual('pulse');this.banner='Shockwave';this.bannerTime=1.4;effect('power');if(!e.active)continue;
}
const hitR=e.r;let collision=d<hitR*.72+build.radius;if(e.type==='shark')collision=(dx/(e.r*1.2+build.radius))**2+(dy/(e.r*.58+build.radius))**2<1;if(e.type==='airplane')collision=(dx/(e.r*1.55+build.radius))**2+(dy/(e.r*.72+build.radius))**2<1;if(e.type==='submarine')collision=(dx/(e.r*1.42+build.radius))**2+((dy+e.r*.12)/(e.r*.58+build.radius))**2<1;if(e.type==='boat')collision=Math.abs(dx)<e.r*1.65+build.radius&&dy> -e.r*.25-build.radius&&dy<e.r*.65+build.radius;if(e.type==='gate')collision=Math.abs(dx)<e.r+build.radius&&Math.abs(Math.abs(dy)-100)<15+build.radius||e.firing&&Math.abs(dx)<12+build.radius&&Math.abs(dy)<85+build.radius;if(e.type==='vent')collision=d<e.r*.65+build.radius||e.firing&&Math.abs(dx)<e.r*.7+build.radius&&dy>-18&&dy<190*e.pulse+build.radius;if(e.type==='floe')collision=Math.abs(dx)<e.r*1.3+build.radius&&Math.abs(dy)<e.r*.55+build.radius;if(e.type==='ice')collision=Math.abs(dx)<e.r*.7+build.radius&&dy<e.r*.7+build.radius&&dy>-(e.r*2.2+build.radius);if(e.type==='net')collision=Math.abs(dx)<e.r+12&&Math.abs(dy)<e.r*2+12;if(e.type==='coral')collision=Math.abs(dx)<e.r*.7+12&&Math.abs(dy)<e.r*1.2;
if(collision&&this.invincible<=0&&!this.active.ghost&&!this.active.turbo){if(this.shield||this.active.shield){this.shield=false;delete this.active.shield;if(build.ability==='guard')this.abilityReadyAt=this.time+build.cooldown;this.invincible=2;if(e.boss){e.motionAge+=1.5;e.x=this.x-220}else e.active=false;this.shake=5;this.burst(e.x,e.y,'#b6f6ff',25);effect('hit')}else if(this.tryGrace()){if(e.boss){e.motionAge+=1.5;e.x=this.x-220}else e.active=false;this.burst(e.x,e.y,'#bceeff',20)}else{this.crash('The reef keeps you on your fins',e);return}}
if(this.mode==='adventure'&&!e.mastered&&dx<=0&&dx>=-this.forwardSpeed*dt-12&&this.invincible<=0&&!collision){
 const type=signatureType[this.world];
 if((e.type===type||type==='ice'&&e.type==='floe')&&signatureDepth(e.type,this.y,e.y)){
  e.mastered=true;this.skillsPassed++;if(e.vault)this.vaultPassed++;
 }
}
const jump=jumpObstacles[e.type];
if(jump&&e.jumpCrossing!=='cleared'&&e.jumpCrossing!=='missed'){
 const halfWidth=e.r*jump.width+build.radius;
 const top=e.r*(e.type==='boat'&&e.variant===0?4.2:jump.top);
 const before=Math.min(0,obstacleBeforeY-top)-oldY-build.radius;
 const after=Math.min(0,e.y-top)-this.y-build.radius;
 e.jumpCrossing=jumpCrossing(e.jumpCrossing,previousX-obstacleBeforeX,-dx,halfWidth,before,after,
  !autoEntry&&!this.surfaceGlide&&!collision&&!this.active.ghost&&!this.active.turbo);
 if(e.active&&e.jumpCrossing==='cleared'){
  const prior=this.score;this.award('Obstacle Jump',jump.points);
  if(this.banner==='Obstacle Jump')this.bannerTime=0;
  this.showJumpPoints(Math.round(this.score-prior),this.y,0,jump.label);
 }
}
if(!e.boss&&dx< -e.r&&!e.near){e.near=true;if(Math.abs(dy)<e.r+58&&!collision){this.near++;if(e.jumpCrossing!=='over'&&e.jumpCrossing!=='cleared')this.award('Near Miss',90)}}}
if(this.mode==='endless'&&Math.floor(this.distance/500)>this.milestone){this.milestone=Math.floor(this.distance/500);this.gems+=15;this.award('Ocean milestone · +15 gems',500)}this.updateEffects(dt);this.trailTimer+=dt;if(this.trailTimer>.07){this.trailTimer=0;this.burst(this.x-24,this.y,'#a7e9dc',1)}
if(this.mode==='adventure'&&this.x>=this.finishX){this.end(true,levels[this.level-1].finale?this.chapter.finale+' cleared':'A little farther, a little braver');return}this.hudTimer+=dt;if(this.hudTimer>.08){this.hudTimer=0;this.onHUD()}if(oldY===this.y)this.vy=0;
}
 tryGrace(){if(this.build.ability!=='grace'||this.time<this.abilityReadyAt)return false;this.abilityReadyAt=this.time+this.build.cooldown;this.invincible=1.4;this.shake=3;this.abilityVisual('grace');this.banner='Ocean Grace';this.bannerTime=1.4;this.burst(this.x,this.y,'#c4f8ff',24);effect('power');return true}
 get revivePrice(){return worldRevivePrices[this.world]}
 get reviveOffered(){return this.mode==='adventure'&&this.settled&&this.dying&&!this.revived}
 revive(){
  if(!this.reviveOffered||save.gems<this.revivePrice)return false;
  const radius=this.build.radius;
  const hazards=this.entities.filter(e=>e.active&&isHazard(e.type)&&Math.abs(e.x-this.x)<e.r*3+radius+90);
  const depths:number[]=[];
  for(let y=36;y<this.floorAt(this.x)-radius-12;y+=16)depths.push(y);
  const preferred=Math.max(56,this.y);
  depths.sort((a,b)=>Math.abs(a-preferred)-Math.abs(b-preferred));
  const open=depths.filter(y=>pickupGeometryClear(this.x,y,radius,this.passages,x=>this.floorAt(x)));
  const depth=open.find(y=>hazards.every(e=>{
   const f=entityFootprint(e.type,e.r),pad=radius+12;
   return this.x<e.x-f.left-pad||this.x>e.x+f.right+pad||y<e.y-f.up-pad||y>e.y+f.down+pad;
  }))??open[0];
  if(depth===undefined)return false;
  save.gems-=this.revivePrice;this.revived=true;persist();
  this.y=depth;this.vy=0;this.rotation=0;this.hold=false;this.surfaceGlide=false;
  this.airThis=0;this.airPeak=0;this.jumpRewarded=true;this.entranceActive=false;
  this.dying=false;this.deathTime=0;this.deathPuffs=[];this.deathReason='';this.deathCause='';
  this.invincible=2;this.reviveProtectedUntil=this.time+2;this.shake=0;
  this.settled=false;this.paused=false;this.running=true;
  this.burst(this.x,this.y,'#b6f6ff',18);return true;
 }
 end(win:boolean,reason:string){
  if(this.settled)return;this.settled=true;this.running=false;this.hold=false;
  const playableBefore=this.mode==='adventure'?levels.map(l=>canPlayLevel(save.stars,l.id)):[];
  const score=Math.floor(this.score),l=levels[this.level-1],collectedGems=this.gems;
  const objectives=[win,this.gems>=l.gemGoal,this.objectiveValue>=l.target],stars=win?objectives.filter(Boolean).length:0;
  const previousMask=save.levelGoals[this.level-1]||0;const newBest=this.mode==='endless'&&(score>save.bestScore||this.distance>save.bestDistance);let bonusGems=0,bonusLabel='';
  if(this.mode==='adventure'){
   const goals=recordLevelGoals(save.stars[this.level-1]||0,save.levelGoals[this.level-1],objectives,win);save.levelGoals[this.level-1]=goals.mask;save.stars[this.level-1]=goals.stars;
   const bounty=campaignBounty(save.stars,save.rewardedStars,save.masteryClaimed);bonusGems=bounty.total;save.rewardedStars=bounty.ledger;save.masteryClaimed=bounty.masteryClaimed;
   bonusLabel=[bounty.firstClear?'First clear +'+bounty.firstClear:'',bounty.starBonus?'New stars +'+bounty.starBonus:'',bounty.mastery?'Mastery chest +'+bounty.mastery:''].filter(Boolean).join(' · ');
  }else{recordLeaderboardScore(score,new Date(),this.distance);save.bestScore=Math.max(save.bestScore,score);save.bestDistance=Math.max(save.bestDistance,Math.floor(this.distance))}
  logRun({startedAt:this.runStartedAt,endedAt:Date.now(),pressure:this.pressure,upgrade:this.build.rank,collectedGems,surfaceGems:this.surfaceGems,caveGems:this.caveGems,level:this.mode==='adventure'?this.level:0,world:this.world,fish:this.char.id,win,cause:win?'finish':this.deathCause||reason,progress:this.mode==='adventure'?this.progress:this.distance,seconds:this.time,frames:this.frameCount,slowFrames:this.slowFrames,meanFrameMs:this.frameCount?this.frameSeconds/this.frameCount*1000:0},this.revived);
  const payout=collectedGems-this.bankedRunGems+bonusGems;save.gems+=payout;this.bankedRunGems=collectedGems;save.tutorial=true;persist();if(win)effect('win');else if(!this.dying)effect('hit');
  const unlockedLevels=this.mode==='adventure'?levels.filter((l,i)=>!playableBefore[i]&&canPlayLevel(save.stars,l.id)).map(l=>l.id):[];
  // In the open beta every node is playable. Celebrate the first clear once,
  // even when it does not change the next node's access permission.
  const nextLevel=this.level+1;
  if(this.mode==='adventure'&&win&&previousMask===0&&nextLevel<=levels.length&&
     !save.stars[nextLevel-1]&&canPlayLevel(save.stars,nextLevel)&&!unlockedLevels.includes(nextLevel))unlockedLevels.push(nextLevel);
  this.onEnd({newGoals:(save.levelGoals[this.level-1]||0)&~previousMask,unlockedLevels,win,reason,score,distance:Math.floor(this.distance),gems:payout,collectedGems,bonusGems,bonusLabel,combo:this.highestCombo,jumps:this.jumps,stars,objectives,newBest,level:this.level,mode:this.mode});
 }

 draw(t:number){this.zoom=gameView(W,H).zoom;const s=this.zoom;const px=W*gameView(W,H).playerX;const py=H*.48;const sy=py-this.cameraY*s;const theme=this.world;const ocean={seed:this.terrainSeed,anchorX:px,floorAt:(x:number)=>this.floorAt(x),level:this.mode==='adventure'?this.level:0,sceneryWorldAt:this.mode==='endless'?endlessSceneryWorld:undefined,cameraSpeed:this.running&&!this.paused&&!this.dying?this.forwardSpeed:0,caves:this.passages,occupied:this.sceneryReservations.near(this.x,worldViewport(W,H).left,worldViewport(W,H).right)};const blend=this.mode==='endless'?endlessTheme(this.distance):{from:theme,to:theme,mix:0};background(t,this.x,sy,s,theme,false,sy+this.floorAt(this.x)*s,ocean,blend);beginActorLayer();ctx.save();if(this.shake>0)ctx.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);const toX=(x:number)=>px+(x-this.x)*s,toY=(y:number)=>py+(y-this.cameraY)*s;
const waveY=(wx:number)=>sy+surfaceWave(wx,t,this.terrainSeed)*s;
const nearSurfaceY=(wx:number,depth:number)=>toY(depth+surfaceLift(wx,depth,t,this.terrainSeed));
// Seabed belongs to world space, so depth stays consistent across screen sizes.
for(const p of this.passages){if(toX(p.start+p.length)<-50||toX(p.start)>W+50)continue;drawPassage(p,toX,toY,s,t)}
const upcoming=this.upcomingPassage;if(upcoming){const entryX=upcoming.start+28;drawCaveMarker(ctx,toX(entryX),toY(passageCenter(upcoming,entryX)),W,H,upcoming.start-this.x,this.forwardSpeed,this.caveCompass,px,toY(this.y),t,upcoming.id)}else this.caveCompass.id=-1;
for(const route of this.routes){
 const entry=route.entrance,bonus=this.routeRewards.get(route.group);if(route.seen||!entry||!bonus||!this.groups.has(route.group))continue;
 const x=toX(entry.x),gemY=toY(entry.y),y=gemY-44*s;
 if(x< -90||x>W+90||gemY<35||y>H+30)continue;
 ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,(entry.x-this.x+20)/70));strokeLine(x,y+14*s,x,gemY-15*s,'#f6dd9ebb',1.3*s);strokeLine(x-4*s,gemY-20*s,x,gemY-15*s,'#f6dd9ebb',1.3*s);strokeLine(x+4*s,gemY-20*s,x,gemY-15*s,'#f6dd9ebb',1.3*s);
 ctx.font=`800 ${Math.max(9,10*s)}px 'DM Sans',sans-serif`;const label='BONUS TRAIL +'+bonus,width=ctx.measureText(label).width+20*s;
 ctx.fillStyle='#103c4ce8';ctx.strokeStyle='#f6dd9e99';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-width/2,y-13*s,width,26*s,12*s);ctx.fill();ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e8b45a';ctx.fillText(label,x,y);ctx.restore();
}
if(this.tutorialActive&&this.tutorial!.misses>=2&&this.practiceMine?.active){
 const mine=this.practiceMine,left=toX(mine.x-245),center=toX(mine.x);
 ctx.save();ctx.strokeStyle='#b3f4ecba';ctx.lineWidth=3*s;ctx.setLineDash([5*s,9*s]);ctx.beginPath();
 ctx.moveTo(left,toY(50));ctx.bezierCurveTo(left+70*s,toY(50),center-120*s,toY(185),center,toY(185));ctx.lineTo(center+100*s,toY(185));ctx.stroke();ctx.restore();
}
for(const ripple of this.ripples)if(ripple.active){
 const x=toX(ripple.x),waterline=waveY(ripple.x);
 waterSplash(ctx,x,waterline,s,ripple.age,ripple.strength,ripple.angle,ripple.entry,ripple.x);
}
for(const e of this.entities){
 if(!e.active||e.boss&&this.x<e.baseX-60)continue;const x=toX(e.x);const margin=Math.max(120,e.r*s*5);if(x< -margin||x>W+margin)continue;const y=nearSurfaceY(e.x,e.y);
 // Lines on hooks and anchors can still cross the viewport when the hazard is offscreen.
 const verticalReach=Math.max(140,e.r*5,e.type==='kelp'?e.r*9:0,e.type==='vent'?220:0)*s;
 if((y+verticalReach<0||y-verticalReach>H)&&e.type!=='hook'&&e.type!=='anchor')continue;
 if(e.type==='gem'||e.type==='hidden'){
  if(e.type==='hidden'&&this.char.id!=='angler')continue;
  gem(x,y,e.r*s,e.value>=10?2:e.value>=5?1:0,t,e.phase);
 }else if(e.type==='treasure'){
  drawAsset(ctx,'green-gem',x,y-(23+Math.sin(t*2)*3)*s,{width:12*s,alpha:.8});rewardCue(ctx,x,y,25*s,s,t,e.value,'treasure');drawAsset(ctx,'chest',x,toY(e.groundY+2),{width:49*s,height:44*s,anchorY:1,rotation:e.groundAngle});
 }else if(e.type==='current')currentFlow(ctx,x,y,s,e.value,t);
 else if(e.type.startsWith('power:')){
  const p=powerups.find(p=>p.id===e.type.split(':')[1])!;powerBadge(ctx,p.id,p.color,x,y,21*s,t);rewardCue(ctx,x,y,21*s,s,t,0,'power');
 }else{
  if(e.type==='anchor'&&e.x-this.x<500&&e.x>this.x){const ay=Math.max(104,y-82*s);ctx.save();const pulse=.7+Math.sin(t*5)*.15;ctx.globalAlpha=pulse;ctx.beginPath();ctx.arc(x,ay,14*s,0,Math.PI*2);ctx.fillStyle='#f78670ee';ctx.fill();drawAsset(ctx,'anchor',x,ay,{width:17*s,height:20*s});ctx.restore()}
  if(e.type==='hook'&&e.source?.active){
   const boat=e.source,pose=boatPose(boat.baseX,boat.baseY,this.time,boat.phase),bx=toX(pose.x),by=waveY(pose.x)-boat.r*.25*s;
   // A fishing rod is seated in the hull; its line follows the suspended hook.
   ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx+boat.r*.4*s,by-boat.r*.32*s);ctx.quadraticCurveTo(bx+boat.r*1.1*s,by-boat.r*1.7*s,bx+boat.r*1.7*s,by-boat.r*1.8*s);ctx.strokeStyle='#183f48';ctx.lineWidth=4*s;ctx.stroke();ctx.strokeStyle='#d9b773';ctx.lineWidth=1.7*s;ctx.stroke();
   ctx.beginPath();ctx.moveTo(bx+boat.r*1.7*s,by-boat.r*1.8*s);ctx.quadraticCurveTo(x+8*s,(by-boat.r*1.8*s+y-e.r*s)/2,x,y-e.r*s);ctx.strokeStyle='#e2f1ddaa';ctx.lineWidth=1.1*s;ctx.stroke();ctx.restore();
  }
  if(e.type==='vent'&&e.warning)for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;bubble(ctx,x+(i-1)*(1-u)*26*s,y-(40-u*25)*s,2*s,.65)}
  if(e.warning&&e.type!=='shark'){ctx.save();ctx.strokeStyle=e.boss?'#ffb1a4cc':'#ff9985bb';ctx.lineWidth=2*s;ctx.setLineDash([4*s,5*s]);ctx.beginPath();ctx.arc(x,y,(e.r+12)*s,0,Math.PI*2);ctx.stroke();ctx.restore()}
  const drawObstacle=()=>{if(!drawBiomeHazard(ctx,e.type,x,y,e.r*s,this.time,e.phase,e.firing,e.pulse,e.groundAngle))obstacle(e.type,x,y,e.r*s*(e.type==='puffer'?1+Math.sin(t*2+e.phase)*.025:1),t,(e.type==='boat'||e.type==='anchor'?waveY(e.x):sy),e.phase,e.variant,e.groundAngle,e.swimAngle,e.swimPhase+e.phase,e.boss);};
  if(e.type==='rock'){withSpriteLayer(x-e.r*2*s,y-e.r*3*s,e.r*4*s,e.r*5*s,()=>{ctx.save();const left=x-e.r*1.3*s,right=x+e.r*1.3*s;ctx.beginPath();ctx.moveTo(left,y-e.r*3*s);ctx.lineTo(right,y-e.r*3*s);for(let gx=right;gx>=left-6*s;gx-=6*s){const wx=this.x+(gx-px)/s;ctx.lineTo(gx,toY(this.floorAt(wx))+12*s)}ctx.closePath();ctx.clip();drawObstacle();ctx.restore()})}else drawObstacle();
  if(e.type!=='shark'||!e.warning)hazardCue(ctx,e.type,x,y,e.r*s,s,e.warning||e.firing);
 }
}
for(const p of this.particles){if(!p.active)continue;ctx.globalAlpha=Math.min(1,p.life*1.5);const x=toX(p.x),y=nearSurfaceY(p.x,p.y);if(['#a7e9dc','#d8fff3','#6fccc5'].includes(p.color))bubble(ctx,x,y,p.r*s,.65);else{ellipse(x,y,p.r*s,p.r*s,p.color);if(p.life>.55)strokeLine(x-p.r*s,y,x+p.r*s,y,'#fff8e090',.8*s)}}ctx.globalAlpha=1;
if(this.mode==='adventure'&&toX(this.finishX)-10*s<W){
 finishZone(ctx,toX(this.finishX),toY(-155),toY(this.floorAt(this.finishX)),toY(this.floorAt(this.finishX+112)),s);
}

const fx=px+(this.entering?-80*Math.exp(-this.entranceAge*4)*s:0),fy=nearSurfaceY(this.x+(fx-px)/s,this.y);if(this.char.id==='angler'){const glow=ctx.createRadialGradient(fx,fy,10*s,fx,fy,165*s);glow.addColorStop(0,'#e9ffe928');glow.addColorStop(1,'#e9ffe900');ctx.fillStyle=glow;ctx.fillRect(fx-165*s,fy-165*s,330*s,330*s)}if(this.time<this.reviveProtectedUntil||this.active.shield||this.shield||this.active.ghost||this.active.turbo){bubble(ctx,fx,fy,42*s,.55);ctx.beginPath();ctx.arc(fx,fy,42*s,0,Math.PI*2);ctx.strokeStyle=this.active.ghost?'#e1bdff':'#b6edff';ctx.lineWidth=2;ctx.fillStyle='#b6edff12';ctx.fill();ctx.stroke()}if(this.frenzy>0){const r=55*s,glow=ctx.createRadialGradient(fx,fy,0,fx,fy,r);glow.addColorStop(.33,'#ffd48865');glow.addColorStop(1,'#ffd48800');ctx.fillStyle=glow;ctx.fillRect(fx-r,fy-r,r*2,r*2)}if(!this.dying||this.deathTime<.16){const fade=this.dying?Math.max(0,1-this.deathTime/.16):1;fish(fx,fy,56*s*(this.dying?1+this.deathTime*1.5:1),this.rotation,this.time,this.char,fade,{effort:this.strokeEffort,delight:Math.sin(Math.PI*Math.min(1,(this.time-this.lastFishPickup)/.35))**2,speed:this.forwardSpeed/175,impact:this.faceImpact,focus:this.faceFocus,air:this.y<0,airJoy:this.airJoy,tailPhase:this.finPhase})}ctx.shadowBlur=0;ctx.restore();
const playing=this.running&&!this.dying;
const shark=playing?this.entities.find(e=>e.active&&e.type==='shark'&&(e.warning||e.firing)&&(e.boss?this.x>=e.baseX-60:e.x>=this.x-e.r)):undefined;
const cue=playing?entranceCue(this.entranceAge,this.entranceGoTime<0?-1:this.time-this.entranceGoTime):undefined;
const hasScorePopup=this.scorePopups.some(p=>p.active);
const drawScores=()=>{
 for(const popup of this.scorePopups)if(popup.active){
  const x=Math.max(80,Math.min(W-80,px+65+(popup.x-this.x)*s*.15));
  const y=Math.max(145,Math.min(H-120,toY(popup.y)+(popup.caption?48:-44)));
  withSpriteLayer(x-130,y-80,260,150,()=>jumpPopup(ctx,x,y,popup.points,popup.height,popup.age,save.distanceUnit,popup.caption));
 }
};
if(!shark&&!cue&&!this.dying&&!this.abilityBursts.length&&(this.bannerTime<=0||hasScorePopup)){
 if(hasScorePopup)drawScores();
 finishActorLayer();return;
}
// The entrance cue is drawn last and needs no second full-screen layer.
if(shark||this.dying||this.abilityBursts.length||this.bannerTime>0)beginFeedbackLayer();
if(shark){
  const duration=shark.boss?sharkBehavior.bossWarning:sharkBehavior.warning[shark.variant];
  const age=shark.boss?shark.motionAge%sharkBehavior.bossPeriod:shark.motionAge;
  const windup=shark.warning?Math.min(1,age/duration):1;
  const release=shark.warning?0:shark.boss?age-duration:age;
  sharkChargeHint(ctx,W,H,toX(shark.x),toY(shark.y),shark.r*s,s,shark.boss,windup,release);
}
for(const fx of this.abilityBursts)abilityBurst(ctx,toX(fx.x),toY(fx.y),s,fx.kind,fx.age);
if(hasScorePopup)drawScores();
if(this.dying)for(let i=0;i<this.deathPuffs.length;i++){const p=this.deathPuffs[i];collisionPuff(ctx,toX(p.x),nearSurfaceY(p.x,p.y),s,this.deathTime,i*.7)}
if(this.bannerTime>0&&!hasScorePopup&&!this.entities.some(e=>e.active&&e.warning&&e.x>this.x&&e.x-this.x<this.forwardSpeed)){ctx.save();ctx.textAlign='center';ctx.font=`700 ${Math.max(18,25*s)}px 'Outfit',sans-serif`;ctx.strokeStyle='#10364e';ctx.lineWidth=4;ctx.lineJoin='round';ctx.fillStyle=this.frenzy>0?'#eca83a':'#e9b452';ctx.globalAlpha=Math.min(1,this.bannerTime*2);ctx.strokeText(this.banner,W*.5,H*.25);ctx.fillText(this.banner,W*.5,H*.25);ctx.restore()}

if(cue){
 ctx.save();ctx.globalAlpha=cue.opacity;ctx.translate(W*.5,H*.5);ctx.scale(cue.scale,cue.scale);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(29,Math.min(48,W*.09))}px 'Fredoka',sans-serif`;ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#073951';ctx.fillStyle=cue.go?'#eab04b':'#e3fff8';ctx.strokeText(cue.label,0,0);ctx.fillText(cue.label,0,0);ctx.restore();
}

finishActorLayer();
 }
}
