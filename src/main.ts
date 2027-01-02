import {preloadFishSwim,prepareFishFace} from './sprites';
import {measureMoonHud,prepareMoon} from './sky';
import {inNativeApp,onAndroid} from './device';
import {formatDistance} from './distance-units';
import './style.css';
import './mobile.css';
import './journey.css';
import './endless-ui.css';
import './fish-collection.css';
import './resource-icons.css';
import './brand.css';
import './popups.css';
import './home-leaderboard.css';
import './mobile-layout.css';
import {leaderboardRows,leaderboardPodium,rankMedal} from './modal-ui';
import {queueLevelUnlocks,pendingLevelUnlocks,finishLevelUnlock,clearLevelUnlocks,animateLevelUnlocks} from './journey-unlock';
import {loadJourneyArtwork,getJourneyArtwork} from './journey-art';
import {preloadWater,waterReady} from './water-gradient';
import {nightAmount} from './themes';
import {homeLogo} from './brand';
import {levelGoalMask,goalStarCount} from './level-goals';
import {gemIcon,starIcon,nodeStarIcon} from './resource-icons';
import {fishPresentation} from './fish-presentation';
import {leaderboardEntries,cleanPlayerName,leaderboardScopes,leaderboardMetrics,type LeaderboardMetric,playerLeaderboardRank,clearLeaderboardRecords,type LeaderboardScope} from './leaderboard';
import {journeyLayout,journeyCurve,journeyDashPattern} from './journey-layout';
import {paintJourneyScenery,parkJourneyScenery} from './journey-scenery';
import {trackTask,waitForAssets,loadingStatus} from './loading';
import {homeView,gameView} from './view';
import {suspendPassageArt,resumePassageArt} from './passages';
import {caveNoticeDistance} from './cave-marker';
import {save,persist,reset,characters,worlds,levels,physics,powerups,type Character} from './data';
import {ctx,W,H,canvas,resize,hideActorLayers,prepareDiveLayers,background,fish,gem,seaweed,ellipse} from './art';
import {birdAnimationReady} from './birds';
import {caveMaterialReady} from './materials';
import {bubble} from './effects';
import {assetIcon,assetStatus,drawAsset} from './assets';
import {fishFrame,renderFish,paintFishPortrait} from './sprites';
import {Game,type Result} from './game';
import {adventureDifficulty} from './progression';
import {canPlayLevel,nextLevelRequirement,fishStarGoals,upgradePrices,recommendedFish,levelStarGoals,affordableFish} from './career';
import {fishBuild,fishAbilityName} from './fish-builds';
import {playtestReport,clearPlaytest} from './playtest';
import {chapters} from './campaign';
import {physicsSteps,observeRender,resetRenderTiming,renderStatus,renderTier} from './render-quality';
import {initAudio,syncAudio,effect,soundscape,audioStatus,preloadMusic,preloadReward} from './audio';
const app=document.querySelector<HTMLDivElement>('#app')!;
const game=new Game();let screen='loading',preview=0,selectedLevel=1,settingsBack='menu',charactersBack='menu',lastResult:Result|undefined,notice='',mapScroll=0,selectedWorld=worlds.reduce((last,w,i)=>canPlayLevel(save.stars,w.start)?i:last,0);
const svg=(body:string,size=20,extra='')=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;
const icons:Record<string,string>={wave:'<path d="M2 10c3-6 5 6 9 0s6 6 11 0M2 16c3-6 5 6 9 0s6 6 11 0"/>',gem:'<path d="m12 2 8 7-3 9-5 4-5-4-3-9Z"/><path d="m4 9 8 13 8-13M4 9h16M8 4 8 9l4-7 4 7V4"/>',star:'<path d="m12 2 3 6.2 6.8 1-4.9 4.7 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8L2.2 9.2l6.8-1Z" fill="currentColor" stroke="none"/>',arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',back:'<path d="M19 12H5m5-5-5 5 5 5"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',gear:'<path d="m10 3 1-1h2l1 1 .5 2 2 .8 2-.6 1.5 1.5-.6 2 .8 2 2 .5 1 1v2l-1 1-2 .5-.8 2 .6 2-1.5 1.5-2-.6-2 .8-.5 2h-4l-.5-2-2-.8-2 .6L3 19l.6-2-.8-2-2-.5v-4l2-.5.8-2L3 6l2-2 2 .6 2-.8Z" transform="translate(1 1) scale(.9)"/><circle cx="12" cy="12" r="3"/>',lock:'<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/>',pause:'<path d="M9 6v12M15 6v12" stroke-width="3"/>',play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',drop:'<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 14c0 3 1 4 3 4"/>',flag:'<path d="M5 21V3m0 0c6-5 8 5 15 0v10c-7 5-9-5-15 0"/>',check:'<path d="m5 12 4 4L19 6"/>',shell:'<path d="M3 12a9 9 0 0 1 18 0l-6 7H9Z"/><path d="m12 19-5-12m5 12V4m0 15 5-12M3 12l9 7 9-7"/>',kelp:'<path d="M12 22V2m0 7c-7 0-8-5-8-5 7 0 8 5 8 5Zm0 6c7 0 8-5 8-5-7 0-8 5-8 5Zm0 5c-7 0-8-5-8-5 7 0 8 5 8 5Z"/>',ice:'<path d="m12 2 8 10-4 8H6L3 12Z"/><path d="m12 2-2 10 6 8m-6-8-7 0m7 0h10"/>',volcano:'<path d="m2 21 6-13 3 2 4-2 7 13ZM9 5l-2-3m7 3 2-3m-5 19 1-6 3 6"/>',ruin:'<path d="M3 7h18L12 2ZM4 21h16M6 10v8m6-8v8m6-8v8"/>',anchor:'<circle cx="12" cy="5" r="3"/><path d="M12 8v13M7 10h10M3 13c0 6 9 8 9 8s9-2 9-8M3 13l-1 5m1-5 5 1m13-1 1 5m-1-5-5 1"/>',sound:'<path d="m3 9 5 0 6-5v16l-6-5H3ZM18 8c3 3 3 5 0 8m3-11c5 5 5 9 0 14"/>'};
const icon=(name:string,size=20)=>name==='gem'?gemIcon(size):name==='star'?starIcon(size):svg(icons[name]||icons.wave,size);
const distanceText=(meters:number)=>formatDistance(meters,save.distanceUnit);
const fmt=(n:number)=>Math.floor(n).toLocaleString();const compactFormat=new Intl.NumberFormat(undefined,{notation:'compact',maximumFractionDigits:1});const compact=(n:number)=>compactFormat.format(n);const statNumber=(n:number)=>n>=(gameView(W,H).compact?10000:1000000)?compact(n):fmt(n);const starsTotal=()=>save.stars.reduce((a,b)=>a+b,0);
function portrait(c:Character,size:number){
 const frame=fishFrame(c.id),height=Math.round(size*frame.h/frame.w),density=Math.min(3,window.devicePixelRatio||1);
 return `<canvas data-portrait="${c.id}" width="${Math.round(size*density)}" height="${Math.round(height*density)}" style="width:${size}px;height:${height}px;display:block" aria-hidden="true"></canvas>`;
}
function paintPortraits(container:HTMLElement){
 container.querySelectorAll<HTMLCanvasElement>('canvas[data-portrait]').forEach(canvas=>paintFishPortrait(canvas,canvas.dataset.portrait!));
}
const homeHeader=document.createElement('header');
homeHeader.className='topbar home-header';
homeHeader.innerHTML=`<button class="brand" data-action="menu" aria-label="Splash! home"><span class="brand-type"><span class="wordmark"></span></span></button><div class="home-tools"><div class="wallet" aria-label="Your collection"><button class="currency" data-action="gem-info"><span class="gem-icon">${icon('gem',18)}</span><span class="count"></span></button><button class="currency" data-action="star-info"><span class="star-icon">${icon('star',17)}</span><span class="count"></span></button></div><button class="icon-btn home-settings" data-action="settings" aria-label="Settings">${icon('gear',22)}</button></div>`;
homeHeader.querySelector('.wordmark')!.append(homeLogo);
function refreshHomeBalance(action:string,amount:number,unit:string){
 const button=homeHeader.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!;
 button.querySelector('.count')!.textContent=compact(amount);
 button.setAttribute('aria-label',`${amount} ${unit}. Learn about ${unit}.`);
}
const visitedScreens=new Set<string>();
function entranceClass(page:string){
 if(visitedScreens.has(page))return '';
 visitedScreens.add(page);
 return 'screen-in';
}
function homeButtonArrow(){
 return '<span class="arrow-circle" aria-hidden="true"><svg viewBox="0 0 36 36" width="100%" height="100%"><circle cx="18" cy="18" r="17" fill="#fff6d1" fill-opacity=".28" stroke="#fff5bd" stroke-opacity=".6"/><path d="M11 18h13m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
}
const homeMain=document.createElement('main');
homeMain.innerHTML=`<button class="home-fish-hotspot" data-action="characters" aria-label="Change fish"></button><button class="change-fish" data-action="characters" aria-label="Change Fish"><span>CHANGE</span></button><nav class="menu-cards" aria-label="Play Splash!"><button class="mode-card adventure" data-action="map">${icon('shell',28)}<div class="mode-copy"><h2>Adventure</h2><small class="adventure-tally"></small></div>${homeButtonArrow()}</button><button class="mode-card endless" data-action="endless">${icon('wave',28)}<div class="mode-copy"><h2>Endless</h2><small class="mode-rank" hidden></small></div>${homeButtonArrow()}</button></nav>`;
let homeRank:number|undefined;
function menu(){
 const cleared=levels.filter(l=>save.stars[l.id-1]>0).length;
 const rank=playerLeaderboardRank(save.playerName,save.bestScore,'week');
 soundscape(0,false,false,0,0);disposeJourney();screen='menu';game.running=false;game.hold=false;
 homeMain.className=('home-screen '+entranceClass('menu')).trim();
 homeMain.querySelector('.home-fish-hotspot')!.setAttribute('aria-label',`Change ${game.char.name}, your fish`);
 homeMain.querySelector('.adventure-tally')!.textContent=`${cleared}/${levels.length} complete`;
 if(rank!==homeRank){
  const badge=homeMain.querySelector<HTMLElement>('.mode-rank')!;
  badge.hidden=!rank;
  badge.innerHTML=rank?`${rank<=3?rankMedal(rank):''}<span>#${rank} this week</span>`:'';
  homeRank=rank;
 }
 refreshHomeBalance('gem-info',save.gems,'gems');refreshHomeBalance('star-info',starsTotal(),'stars');
 app.replaceChildren(homeHeader,homeMain);positionHomeFish();
}
// Keep the originating screen mounted behind its dialogs. Only the top layer accepts input.
const popupScene=document.createElement('div');
popupScene.className='popup-scene';
popupScene.inert=true;
popupScene.setAttribute('aria-hidden','true');
app.before(popupScene);
function retainPopupScene(){
 if(popupScene.childElementCount)return;
 if(!app.querySelector('.home-screen,.journey-panel,.hud,.endless-page')&&!(screen==='leaderboard-name'&&app.querySelector('.leaderboard-page')))return;
 const path=app.querySelector<HTMLElement>('.journey-panel'),scroll=path?.scrollTop||0;
 closeJourneyPopover();
 if(path){journeyDispose();journeyDispose=()=>{}}
 popupScene.replaceChildren(...Array.from(app.children));
 if(path)path.scrollTop=scroll;
 wakeScene();
}
function modal(content:string,small=false){if(screen==='map')disposeJourney();else retainPopupScene();app.innerHTML=`<div class="overlay" data-page="${screen}"><section class="panel ${small?'small-panel':''} ${screen==='map'?'journey-panel':screen==='characters'?'':'ocean-dialog'} ${screen==='map'?'':entranceClass(screen)}" role="dialog" aria-modal="true" tabindex="-1">${content}</section></div>`;const panel=app.querySelector<HTMLElement>('.panel'),title=panel?.querySelector<HTMLElement>('h2,h3');if(panel&&title){title.id='dialog-title';panel.setAttribute('aria-labelledby','dialog-title')}}
function panelHead(title:string,sub='',action='menu'){return `<div class="panel-head"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div><button class="icon-btn" data-action="${action}" aria-label="Close">${icon('close',18)}</button></div>`}
function starRow(mask:number){return `<span class="stars">${[1,2,3].map(i=>nodeStarIcon((mask&(1<<(i-1)))!==0,i===2)).join('')}</span>`}
function nextFishCard(){const c=characters.find(c=>!save.unlocked.includes(c.id));if(!c)return `<div class="career-goal"><strong>Collection complete</strong><small>Upgrade your builds and explore all six worlds.</small></div>`;const stars=Math.max(0,fishStarGoals[c.id]-starsTotal()),gems=Math.max(0,c.cost-save.gems);return `<button class="career-goal" data-action="next-fish"><span>${portrait(c,66)}</span><span><strong>Next friend · ${c.name}</strong><small>${stars||gems?[stars?stars+' stars':'',gems?fmt(gems)+' gems':''].filter(Boolean).join(' + ')+' to unlock':'Ready to unlock'}</small></span>${icon('arrow',20)}</button>`}
let journeyDispose:()=>void=()=>{};
function wakeScene(){if(frameParked){frameParked=false;last=performance.now();nextPaint=last;requestAnimationFrame(frame)}}
function disposeJourney(){wakeScene();observePortrait(undefined);closeJourneyPopover();journeyDispose();parkJourneyScenery(app);parkJourneyScenery(popupScene);popupScene.replaceChildren();journeyDispose=()=>{}}
function currentJourneyLevel(){return levels.find(l=>canPlayLevel(save.stars,l.id)&&!save.stars[l.id-1])?.id||[...levels].reverse().find(l=>canPlayLevel(save.stars,l.id))!.id}
function journeyHeaderHeight(panel:HTMLElement){
 const chapters=panel.querySelector<HTMLElement>('.journey-chapters');
 return chapters?Math.ceil(chapters.offsetTop+chapters.offsetHeight+12):90;
}
function locateJourneyLevel(id:number,smooth=false){const panel=app.querySelector<HTMLElement>('.journey-panel'),node=panel?.querySelector<HTMLElement>(`[data-level="${id}"]`);if(!panel||!node)return;
 if(id===1){panel.scrollTo({top:0,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});return}
 const head=journeyHeaderHeight(panel);panel.scrollTo({top:Math.max(0,panel.scrollTop+node.getBoundingClientRect().top-panel.getBoundingClientRect().top-head-(panel.clientHeight-head)*.35),behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})}

function endlessPathInvite(){
 if(save.stars.filter(stars=>stars>0).length<3)return '';
 const rank=playerLeaderboardRank(save.playerName,save.bestScore,'week');
 const rankLine=rank?`<small>#${rank} this week</small>`:'';
 return `<button class="journey-endless-invite" data-action="path-endless"><span class="journey-endless-icon" aria-hidden="true">${icon('wave',23)}</span><span><strong>Try Endless</strong>${rankLine}</span>${icon('arrow',16)}</button>`;
}
// One viewport's dash patterns can serve subsequent visits to the same path.
const pathDashes=new Map<string,string>();
let dashWidth=0,dashRadius=0;
function map(focusCurrent=false,focusLevel?:number){
 hideActorLayers();
 screen='map';game.running=false;game.hold=false;const unlocking=pendingLevelUnlocks().filter(id=>canPlayLevel(save.stars,id)&&!save.stars[id-1]);for(const id of pendingLevelUnlocks())if(!unlocking.includes(id))finishLevelUnlock(id);const current=currentJourneyLevel(),total=starsTotal(),worldIcons=['shell','anchor','kelp','ice','volcano','ruin'],colors=['#19b5c4','#126a84','#15796d','#65a9bf','#2b435a','#21385f'];
 const upcomingWorld=worlds.length,worldNumber=String(upcomingWorld+1).padStart(2,'0');
 const complete=levels.every(level=>save.stars[level.id-1]>0);
 const invite=endlessPathInvite(),journey=journeyLayout(invite&&!complete?current:undefined);
 const teaserHeight=224,mapHeight=journey.height+teaserHeight;
 // Give each connection its own small raster bounds, anchored to its two nodes.
 const connection=(a:{x:number;globalY:number},b:{x:number;globalY:number},lineClass:string,id?:number)=>{
  const height=b.globalY-a.globalY,curve=journeyCurve({x:a.x,globalY:0},{x:b.x,globalY:height});
  return `<svg class="journey-path" data-from-x="${a.x}" data-to-x="${b.x}" style="top:${a.globalY}px;height:${height}px" viewBox="0 0 720 ${height}" preserveAspectRatio="none" aria-hidden="true">${id?`<g class="journey-line-shadow"><path d="${curve}"/></g>`:''}<path ${id?`data-to-level="${id}"`:''} class="journey-line ${lineClass}" d="${curve}"/></svg>`;
 };
 const teaserPath=connection(journey.nodes[journey.nodes.length-1],{x:50,globalY:journey.height+27},'journey-teaser-line');
 const stops=journey.worlds.flatMap(section=>[`${colors[section.world]} ${Math.max(0,section.top+160)}px`,`${colors[section.world]} ${section.top+section.height-160}px`]).join(',');
 const lines=journey.nodes.slice(1).map((node,i)=>connection(journey.nodes[i],node,canPlayLevel(save.stars,node.id)&&!unlocking.includes(node.id)?'charted':'',node.id)).join('');
 const worldHeading=(worldIndex:number)=>{
  const world=worlds[worldIndex],earned=save.stars.slice(world.start-1,world.start-1+world.count).reduce((a,b)=>a+b,0),available=canPlayLevel(save.stars,world.start);
  return `<header class="journey-world-heading"><span class="journey-world-emblem">${icon(worldIcons[worldIndex],25)}</span><div><small>WORLD ${String(worldIndex+1).padStart(2,'0')}</small><h3 id="journey-world-${worldIndex}">${world.name}</h3><p>${available?`${earned} / ${world.count*3} stars`:`${world.unlock} stars to explore`}</p></div>${!available?`<span class="journey-world-lock" aria-label="Locked">${icon('lock',17)}</span>`:''}</header>`;
 };
 const content=`<div class="journey-chrome"><header class="journey-top"><button class="icon-btn" data-action="menu" aria-label="Back to home">${icon('back',22)}</button><h2 class="journey-screenreader-title">Adventure</h2><div class="journey-wallet" aria-label="${total} of 105 stars">${icon('star',19)}<strong>${total}</strong><span>/ 105</span></div></header>
 <nav class="journey-chapters" aria-label="Ocean world progress">${worlds.map((world,i)=>{const earned=save.stars.slice(world.start-1,world.start-1+world.count).reduce((a,b)=>a+b,0);return `<button data-world="${i}" aria-label="${world.name}, ${earned} of ${world.count*3} stars" title="${world.name}">${icon(worldIcons[i],20)}<span>${world.name}</span><small class="journey-chapter-score">${earned}/${world.count*3}</small></button>`}).join('')}</nav></div>
 <div class="journey-intro">${worldHeading(0)}</div>
 <div class="journey-route" style="height:${mapHeight}px;background:linear-gradient(to bottom,${stops},#1e395c ${journey.height-55}px,#1a3b59 ${journey.height+75}px,#173d57 ${mapHeight-18}px)">${lines}${teaserPath}
 ${journey.worlds.map(section=>{const world=worlds[section.world];return `<section class="journey-world journey-world-${section.world}" data-journey-world="${section.world}" style="top:${section.top}px;height:${section.height}px;--journey-accent:${world.color}" aria-labelledby="journey-world-${section.world}"><div class="journey-scenery" data-scenery-world="${section.world}" aria-hidden="true"></div><div class="journey-water-glow" aria-hidden="true"></div>${section.world===0?'':worldHeading(section.world)}<div class="journey-world-route">${section.nodes.map(node=>{const l=levels[node.id-1],goals=levelGoalMask(save.stars[node.id-1]||0,save.levelGoals[node.id-1]),n=goalStarCount(goals),unlocked=canPlayLevel(save.stars,node.id),isCurrent=node.id===current;return `<div class="journey-stop ${isCurrent?'current':''} ${n?'completed':''} ${unlocked?'available':'locked'} ${l.finale?'finale':''} ${unlocking.includes(node.id)?'awaiting-unlock':''}" style="left:${node.x}%;top:${node.y}px">${isCurrent?`<div class="journey-next">${n?'DIVE AGAIN':'NEXT DIVE'}</div>`:''}<button class="journey-node level-node ${unlocked?'unlocked':''} ${n?'done':''}" data-level="${node.id}" aria-haspopup="dialog" ${isCurrent?'aria-current="step"':''} aria-label="${world.name}, level ${node.local}: ${l.name}, ${n} of 3 stars${unlocked?'':', locked'}. Tap for details."><svg class="journey-coin" viewBox="-12 -12 104 104" aria-hidden="true"><defs><linearGradient id="coin-gold-${node.id}" x2="0" y2="1"><stop stop-color="#f5c266"/><stop offset="1" stop-color="#dda03c"/></linearGradient></defs>${isCurrent?'<circle cx="40" cy="40" r="46" fill="none" stroke="#ffe5a062" stroke-width="3"/>':''}<circle class="base" cx="40" cy="45" r="39"/><g class="coin-top"><circle class="rim" cx="40" cy="40" r="39"/><circle class="face" fill="url(#coin-gold-${node.id})" cx="40" cy="40" r="36"/>${l.finale||!unlocked?`<g class="coin-number"><circle cx="71" cy="7" r="11" fill="#123e58" stroke="#ffe3a0" stroke-width="2"/><text x="71" y="11" text-anchor="middle" fill="#fff0c8" font-family="Fredoka,sans-serif" font-size="11" font-weight="600">${node.local}</text></g>`:''}</g></svg><span class="journey-node-face">${!unlocked||unlocking.includes(node.id)?icon('lock',23):l.finale?icon('flag',28):node.local}</span><span class="journey-node-rating">${starRow(goals)}</span></button></div>`}).join('')}${section.inviteY!==null?`<div class="journey-endless-stop" style="top:${section.inviteY}px">${invite}</div>`:''}</div></section>`}).join('')}
 ${journey.worlds.slice(1).map(section=>`<div class="journey-scenery journey-transition" data-transition="true" data-scenery-world="${section.world}" style="top:${section.top-110}px;height:220px" aria-hidden="true"></div>`).join('')}
 <section class="journey-world journey-upcoming-world" data-journey-world="${upcomingWorld}" style="top:${journey.height}px;height:${teaserHeight}px;--journey-accent:#80ded6" aria-labelledby="upcoming-world-title"><header class="journey-world-heading"><span class="journey-world-emblem">${icon('wave',25)}</span><div><small>WORLD ${worldNumber}</small><h3 id="upcoming-world-title">Coming soon</h3><p>New levels are on the way.</p></div></header></section>
 </div><footer class="journey-end">${complete?invite:''}${nextFishCard()}</footer>`;
 modal(content);const panel=app.querySelector<HTMLElement>('.panel')!;const targetLevel=focusLevel??unlocking[0]??(focusCurrent?current:undefined);
 if(targetLevel!==undefined)locateJourneyLevel(targetLevel);
 else panel.scrollTop=mapScroll;
 paintPortraits(panel);
 journeyDispose=paintJourneyScenery(panel,journey);
 // Scrolling WebViews can defer :active until release. Paint the face on contact.
 let pressed:HTMLElement|null=null;
 const clearPress=()=>{pressed?.classList.remove('pressed');pressed=null};
 panel.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  pressed=(event.target as Element).closest<HTMLElement>('.journey-node');
  pressed?.classList.add('pressed');
 });
 panel.addEventListener('click',event=>{
  const node=(event.target as Element).closest<HTMLElement>('.journey-node');
  if(node&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   // A fast tap or accessibility click can arrive between two painted frames.
   for(const layer of Array.from(node.querySelectorAll('.coin-top,.journey-node-face,.journey-node-rating'))){
    layer.animate([{translate:'0 4px',offset:0},{translate:'0 4px',offset:.3},{translate:'0 0'}],{duration:150,easing:'ease-out'});
   }
  }
 });
 panel.addEventListener('pointerup',clearPress);
 panel.addEventListener('pointercancel',clearPress);
 panel.addEventListener('pointerout',event=>{if(pressed&&!pressed.contains(event.relatedTarget as Node|null))clearPress()});
 const lane=panel.querySelector<HTMLElement>('.journey-world-route')!;
 const paths=Array.from(panel.querySelectorAll<SVGSVGElement>('.journey-path'));
 const coin=lane.querySelector<HTMLElement>('.journey-node')!;
 let previousWidth=0,previousRadius=0;
 const fitConnections=()=>{
  const width=lane.clientWidth,radius=coin.offsetWidth/2;
  if(width===previousWidth&&radius===previousRadius)return;
  previousWidth=width;previousRadius=radius;
  if(width!==dashWidth||radius!==dashRadius){pathDashes.clear();dashWidth=width;dashRadius=radius}
  for(const svg of paths){
   const height=svg.viewBox.baseVal.height;
   const curve=journeyCurve({x:Number(svg.dataset.fromX),globalY:0},{x:Number(svg.dataset.toX),globalY:height},width);
   svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
   svg.querySelectorAll('path').forEach(path=>path.setAttribute('d',curve));
  }
  panel.querySelectorAll<SVGPathElement>('path[data-to-level]').forEach(path=>{
   const curve=path.getAttribute('d')!;
   let pattern=pathDashes.get(curve);
   if(!pattern){pattern=journeyDashPattern(path.getTotalLength(),radius);pathDashes.set(curve,pattern)}
   path.style.strokeDasharray=pattern;
  });
 };
 fitConnections();
 const routeObserver=new ResizeObserver(fitConnections);routeObserver.observe(lane);routeObserver.observe(coin);
 const clearScenery=journeyDispose;journeyDispose=()=>{routeObserver.disconnect();clearScenery()};
 const chapters=Array.from(panel.querySelectorAll<HTMLButtonElement>('.journey-chapters button'));
 const route=panel.querySelector<HTMLElement>('.journey-route')!;
 let highlighted=-1;
 function syncChapters(){
  mapScroll=panel.scrollTop;
  if(nodePopover&&Math.abs(mapScroll-popoverScrollTop)>1)closeJourneyPopover();
  const position=mapScroll+panel.clientHeight*.35-route.offsetTop;
  let world=0;
  for(const section of journey.worlds){if(section.top>position)break;world=section.world}
  if(world===highlighted)return;
  if(highlighted>=0){chapters[highlighted].classList.remove('selected');chapters[highlighted].removeAttribute('aria-current')}
  chapters[world].classList.add('selected');chapters[world].setAttribute('aria-current','location');
  highlighted=world;
 }
 syncChapters();
 panel.addEventListener('scroll',syncChapters,{passive:true});
 const clearMap=journeyDispose;
 const clearUnlock=unlocking.length?animateLevelUnlocks(panel,unlocking,id=>levels[id-1].finale?icon('flag',28):String(levels[id-1].local),id=>locateJourneyLevel(id,true)):undefined;
 journeyDispose=()=>{
  mapScroll=panel.scrollTop;
  panel.removeEventListener('scroll',syncChapters);
  clearUnlock?.();clearMap();
 };
}
let nodePopover:HTMLDivElement|undefined,popoverScrollTop=0;
function closeJourneyPopover(restoreFocus=false){clearDivePrep();const id=nodePopover?.dataset.popupLevel;nodePopover?.remove();nodePopover=undefined;if(restoreFocus&&id)app.querySelector<HTMLElement>(`button[data-level="${id}"]`)?.focus({preventScroll:true})}
function diveFishPicker(level:number){
 const suggestion=recommendedFish(level),owned=save.unlocked.includes(suggestion.id);
 const available=owned||affordableFish(save.stars,save.gems,save.unlocked).includes(suggestion.id);
 const suggested=available&&suggestion.id!==save.selected;
 const fish=suggested?characters.find(c=>c.id===suggestion.id)!:game.char;
 const label=suggested?(owned?'Try ':'Unlock ')+fish.name:fish.name;
 return `<button class="dive-fish" data-dive-fish="${fish.id}" aria-label="${suggested?label+' for this dive':'Change Fish, currently '+fish.name}"><span aria-hidden="true">${portrait(fish,40)}</span><strong>${label}</strong><span>${suggested?'View Fish':'Change Fish'} ${icon('arrow',13)}</span></button>`;
}
function openJourneyPopover(id:number,restoring=false){
 if(nodePopover?.dataset.popupLevel===String(id)){closeJourneyPopover(true);return}closeJourneyPopover();const node=app.querySelector<HTMLElement>(`button[data-level="${id}"]`);if(!node)return;
 selectedLevel=id;selectedWorld=levels[id-1].world;const l=levels[id-1],ready=canPlayLevel(save.stars,id),needed=nextLevelRequirement(save.stars,id),goals=levelGoalMask(save.stars[id-1]||0,save.levelGoals[id-1]);
 nodePopover=document.createElement('div');nodePopover.className='journey-popover '+(ready?'':'journey-popover-locked');if(restoring)nodePopover.classList.add('restored');nodePopover.dataset.popupLevel=String(id);nodePopover.setAttribute('role','dialog');nodePopover.setAttribute('aria-labelledby','journey-popover-title');
 void Promise.all([loadJourneyArtwork(l.world),preloadWater(l.world)]).catch(()=>{});
 nodePopover.innerHTML=`<div class="journey-popover-content"><div class="journey-popover-heading"><small>${!ready?'LOCKED · ':''}LEVEL ${l.local}</small><button class="journey-popover-close" data-action="close-node" aria-label="Close level details">${icon('close',15)}</button></div><h3 id="journey-popover-title">${l.name}</h3>${ready?`<ul class="node-goal-list">${['Finish the dive',`Collect ${l.gemGoal} gems`,l.objective].map((goal,i)=>({goal,complete:(goals&(1<<i))!==0})).sort((a,b)=>Number(a.complete)-Number(b.complete)).map(({goal,complete})=>{return `<li class="${complete?'complete':''}" aria-label="${complete?'Completed':'Not completed'}: ${goal}">${starIcon(21,!complete)}<span>${goal}</span></li>`}).join('')}</ul>${diveFishPicker(id)}<button class="button gold full" data-action="play-level">Start Dive ${icon('play',17)}</button>`:`<p>${needed?`Finish earlier dives and earn ${needed} more ${needed===1?'star':'stars'}.`:'Finish the previous dive to unlock.'}</p><button class="journey-jumpup" data-action="journey-current"><span>${icon('arrow',20)}</span>Current Level</button>`}</div><svg class="journey-popover-tip" aria-hidden="true" viewBox="0 0 20 20"><path d="M0 12 10 1 20 12Z"/><path class="tip-rim" d="M.5 11.5 10 1 19.5 11.5"/></svg>`;
 const panel=app.querySelector<HTMLElement>('.journey-panel')!;popoverScrollTop=panel.scrollTop;paintPortraits(nodePopover);panel.parentElement!.append(nodePopover);const popupElement=nodePopover;if(ready)stageDive('adventure',id);
 const box=node.getBoundingClientRect(),edge=12,gap=12;
 const toolbar=app.querySelector<HTMLElement>('.journey-top')!.getBoundingClientRect();
 const minX=Math.max(edge,toolbar.left),maxX=Math.min(innerWidth-edge,toolbar.right);
 const leftRoom=box.left-gap-minX,rightRoom=maxX-box.right-gap;
 const side=innerWidth>innerHeight&&innerHeight<=540&&Math.max(leftRoom,rightRoom)>=205;
 if(side)popupElement.style.width=Math.min(282,Math.max(leftRoom,rightRoom))+'px';
 const popup=popupElement.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
 const below=innerHeight-box.bottom>popup.height+20;
 const minY=Math.max(edge,toolbar.top),maxY=innerHeight-popup.height-edge;
 const top=side?cy-popup.height/2:below?box.bottom+gap:box.top-popup.height-gap;
 const left=side?(rightRoom>=leftRoom?box.right+gap:box.left-popup.width-gap):cx-popup.width/2;
 popupElement.style.left=Math.max(minX,Math.min(maxX-popup.width,left))+'px';
 popupElement.style.top=Math.max(minY,Math.min(maxY,top))+'px';
 const bounds=popupElement.getBoundingClientRect();
 const offset=side?cy-bounds.top:cx-bounds.left;
 const length=side?bounds.height:bounds.width;
 popupElement.style.setProperty('--tip-offset',Math.max(28,Math.min(length-28,offset))+'px');
 popupElement.dataset.placement=side?(rightRoom>=leftRoom?'right':'left'):below?'below':'above';
 popupElement.querySelector<HTMLButtonElement>(ready?'[data-action=play-level]':'[data-action=journey-current]')?.focus({preventScroll:true});
}
addEventListener('resize',()=>closeJourneyPopover());
addEventListener('pointerdown',event=>{if(nodePopover&&!nodePopover.contains(event.target as Node)&&!(event.target as Element).closest('[data-level]'))closeJourneyPopover()});

const escapeHTML=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
let endlessOrigin:'map'|'menu'='menu';
let leaderboardBack='endless-start',nameBack='endless-start',leaderboardScope:LeaderboardScope='week',leaderboardMetric:LeaderboardMetric='points';
function currencyInfo(kind:'gems'|'stars'){
 screen='currency-info';const gems=kind==='gems';modal(`${panelHead(gems?'Gems':'Stars')}<div class="currency-explainer"><div class="currency-explainer-icon ${gems?'':'stars-explainer'}">${gems?gemIcon(52):starIcon(48)}</div><strong>${fmt(gems?save.gems:starsTotal())}</strong><p>${gems?'Spend gems on fish, upgrades, or an Adventure revive.':'Earn stars to unlock dives, worlds, and fish.'}</p><button class="button gold full" data-action="menu">Got It</button></div>`,true);
}
function endlessStart(){
 screen='endless-start';game.running=false;game.hold=false;void loadJourneyArtwork(0).catch(()=>{});const rows=leaderboardEntries(save.playerName,save.bestScore,'week').slice(0,3);
 const distance=save.bestDistance>0?`<small class="lobby-distance">Best distance · <span>${distanceText(save.bestDistance)}</span></small>`:'';
 disposeJourney();
 app.innerHTML=`<main class="endless-page" aria-labelledby="endless-heading"><div class="endless-lobby"><header class="collection-heading"><button class="icon-btn lobby-close" data-action="${endlessOrigin}" aria-label="Back">${icon('back',21)}</button><h2 id="endless-heading">Endless</h2><span class="fish-balance">${gemIcon(19)} ${compact(save.gems)}</span></header><section class="lobby-hero" aria-label="Personal record">
  <div class="lobby-record"><span>Personal best</span><strong>${fmt(save.bestScore)} <small>pts</small></strong>${distance}</div>
  <div class="lobby-fish" aria-hidden="true"><canvas></canvas></div>
 </section>
 <section class="lobby-week" aria-labelledby="weekly-top"><header><h3 id="weekly-top">This Week's Top</h3><button class="section-leader-link" data-action="view-leaderboard">Leaderboard ${icon('arrow',14)}</button></header>${leaderboardPodium(rows)}</section>
 <button class="button gold full lobby-start" data-action="start-endless">${icon('play',17)} Start Swimming</button></div></main>`;
 observePortrait(app.querySelector<HTMLCanvasElement>('.lobby-fish canvas')!);drawPreviewFish(performance.now()/1000);stageDive('endless',1);
}
function openLeaderboard(){leaderboardScope='week';leaderboardMetric='points';leaderboardBack=screen==='results'?'results':'endless-start';leaderboard()}
function fitNameDialog(){
 const viewport=window.visualViewport;
 if(screen!=='leaderboard-name'||!viewport)return;
 const overlay=app.querySelector<HTMLElement>('.overlay')!;
 overlay.style.setProperty('--visible-height',viewport.height+'px');
 overlay.style.setProperty('--visible-top',viewport.offsetTop+'px');
}
window.visualViewport?.addEventListener('resize',fitNameDialog);
window.visualViewport?.addEventListener('scroll',fitNameDialog);
function askLeaderboardName(){
 nameBack=screen==='leaderboard'?'leaderboard':leaderboardBack;screen='leaderboard-name';modal(`${panelHead('Your name','',nameBack)}<form class="leader-name-form" data-leader-name="true"><label for="player-name">Leaderboard name</label><input id="player-name" name="nickname" type="text" autocomplete="nickname" autocapitalize="words" spellcheck="false" maxlength="18" required placeholder="Ocean Explorer" value="${escapeHTML(save.playerName)}"><small>Shown on this demo leaderboard.</small><button class="button gold full" type="submit">Save Name</button></form>`,true);fitNameDialog();app.querySelector<HTMLInputElement>('#player-name')!.focus();
}
function saveLeaderboardName(){const input=app.querySelector<HTMLInputElement>('#player-name')!;const name=cleanPlayerName(input.value);if(!name){input.setCustomValidity('Enter a name for your diver.');input.reportValidity();return}save.playerName=name;persist();leaderboard()}
function leaderboard(){
 const restoreTab=screen==='leaderboard'&&!!document.activeElement?.closest('.leader-tabs');screen='leaderboard';const rows=leaderboardEntries(save.playerName,leaderboardMetric==='points'?save.bestScore:save.bestDistance,leaderboardScope,new Date(),leaderboardMetric);
 const pos=rows.findIndex(row=>row.isPlayer),gap=pos>0?rows[pos-1].score-rows[pos].score+1:0;
 const list=`${leaderboardRows(rows,save.distanceUnit)}${pos>0?`<p class="rank-gap">${leaderboardMetric==='points'?fmt(gap)+' points':distanceText(gap)} to #${pos}</p>`:''}<p class="leader-demo-note">${rows.some(row=>row.isPlayer)?'Sample rivals. Your scores stay on this device.':'Play an Endless run to join this period. Rivals are samples.'}</p>`;
 const panel=app.querySelector<HTMLElement>('.leaderboard-panel');
 if(panel){
  for(const tab of Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-leader-scope]'))){
   const selected=tab.dataset.leaderScope===leaderboardScope;
   tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
  }
  for(const button of Array.from(panel.querySelectorAll('[data-leader-metric]')))
   button.setAttribute('aria-pressed',String(button.getAttribute('data-leader-metric')===leaderboardMetric));
  panel.querySelector('.leader-columns span:last-child')!.textContent=leaderboardMetric==='points'?'Points':'Distance';
  const results=panel.querySelector<HTMLElement>('#leaderboard-results')!;
  results.setAttribute('aria-labelledby','leader-tab-'+leaderboardScope);
  results.innerHTML=list;results.scrollTop=0;
  return;
 }
 disposeJourney();
 app.innerHTML=`<main class="leaderboard-page" aria-labelledby="leaderboard-heading"><div class="leaderboard-panel">
  <header class="collection-heading"><button class="icon-btn" data-action="${leaderboardBack}" aria-label="Back">${icon('back',21)}</button><h2 id="leaderboard-heading">Leaderboard</h2></header>
  <div class="leader-controls"><div class="leader-name-bar"><span>${escapeHTML(save.playerName)||'Guest'}</span><button class="text-button" data-action="edit-diver-name" aria-label="Change your leaderboard name">${save.playerName?'Edit Name':'Add Name'}</button></div><div class="leader-metrics" role="group" aria-label="Rank by">${leaderboardMetrics.map(([metric,label])=>`<button data-leader-metric="${metric}" aria-pressed="${leaderboardMetric===metric}">${label}</button>`).join('')}</div><div class="leader-tabs" role="tablist" aria-label="Leaderboard period">${leaderboardScopes.map(([scope,label])=>`<button id="leader-tab-${scope}" role="tab" data-leader-scope="${scope}" aria-selected="${leaderboardScope===scope}" aria-controls="leaderboard-results" tabindex="${leaderboardScope===scope?0:-1}">${label}</button>`).join('')}</div></div><div class="leader-columns" aria-hidden="true"><span>Rank</span><span>Player</span><span>${leaderboardMetric==='points'?'Points':'Distance'}</span></div><div id="leaderboard-results" class="leader-scroll" role="tabpanel" aria-labelledby="leader-tab-${leaderboardScope}" tabindex="0">${list}</div>
 </div></main>`;
 if(restoreTab)app.querySelector<HTMLElement>(`[data-leader-scope="${leaderboardScope}"]`)?.focus({preventScroll:true});
}
app.addEventListener('keydown',event=>{const tab=(event.target as HTMLElement).closest<HTMLElement>('[data-leader-scope]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const i=leaderboardScopes.findIndex(([scope])=>scope===leaderboardScope),next=event.key==='Home'?0:event.key==='End'?2:(i+(event.key==='ArrowRight'?1:2))%3;if(next!==i){leaderboardScope=leaderboardScopes[next][0];leaderboard()}app.querySelector<HTMLElement>(`[data-leader-scope="${leaderboardScope}"]`)?.focus({preventScroll:true})});
let homeGreetingAt=-Infinity;
function greetHomeFish(event:Event){
 const now=performance.now()/1000;
 if(now-homeGreetingAt>=.7&&(event.target as Element).matches('.home-fish-hotspot'))homeGreetingAt=now;
}
app.addEventListener('pointerover',greetHomeFish);
app.addEventListener('focusin',greetHomeFish);
function positionHomeFish(){
 const hotspot=app.querySelector<HTMLElement>('.home-fish-hotspot');if(!hotspot)return;
 const home=homeView(W,H);
 hotspot.style.left=home.x+'px';hotspot.style.top=home.y+'px';
 hotspot.style.width=home.size*1.75+'px';hotspot.style.height=home.size*1.25+'px';
 hotspot.parentElement!.style.setProperty('--fish-x',home.x+'px');
 hotspot.parentElement!.style.setProperty('--change-top',home.y+home.size*.48+4+'px');
}
addEventListener('resize',positionHomeFish);
addEventListener('resize',measureMoonHud);

function levelBrief(id:number){selectedLevel=id;selectedWorld=levels[id-1].world;if(screen==='map'){openJourneyPopover(id);return}map(false,id);openJourneyPopover(id,true)}

let portraitCanvas:HTMLCanvasElement|undefined,chooserGreetingAt=-Infinity,repeatGreeting=false;
const greetingDuration=.92;
const reducedChooserMotion=matchMedia('(prefers-reduced-motion: reduce)');
let portraitWidth=0,portraitHeight=0;
const portraitObserver=new ResizeObserver(entries=>{
 for(const entry of entries)if(entry.target===portraitCanvas){
  portraitWidth=entry.contentRect.width;portraitHeight=entry.contentRect.height;
  if(reducedChooserMotion.matches&&(screen==='endless-start'||screen==='characters'))drawPreviewFish(performance.now()/1000);
 }
});
function observePortrait(surface:HTMLCanvasElement|undefined){
 portraitObserver.disconnect();portraitCanvas=surface;
 if(surface){portraitWidth=surface.clientWidth;portraitHeight=surface.clientHeight;portraitObserver.observe(surface)}
}
function drawPreviewFish(time:number){
 const surface=portraitCanvas;if(!surface?.isConnected)return;
 const w=portraitWidth,h=portraitHeight;if(!w||!h)return;
 const density=Math.min(2,devicePixelRatio||1),width=Math.round(w*density),height=Math.round(h*density);
 if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height}
 const c=surface.getContext('2d')!;c.setTransform(density,0,0,density,0,0);c.clearRect(0,0,w,h);
 const chooser=screen==='characters',t=reducedChooserMotion.matches?0:time;
 const size=chooser?Math.min(148,w/1.82,h/1.5):Math.min(w/1.65,(h-10)/1.39);
 if(chooser&&repeatGreeting&&time>=chooserGreetingAt+greetingDuration){chooserGreetingAt=time;repeatGreeting=false}
 const u=!chooser||reducedChooserMotion.matches?1:Math.max(0,Math.min(1,(time-chooserGreetingAt)/greetingDuration));
 const kick=Math.sin(u*Math.PI)**2;
 renderFish(c,w*.55+Math.sin(u*Math.PI*2)*kick*3.5,h*.5+Math.sin(t*1.6)*4-kick*5,size,
  -.12+Math.sin(t*.8)*.035+Math.sin(u*Math.PI*2)*kick*.085,t,chooser?characters[preview].id:game.char.id,1,
  {effort:.25+kick*.5,speed:.8,impact:0,focus:0,air:false,delight:kick*.7,blendPortraitFrames:!reducedChooserMotion.matches});
}
function browseFish(direction:number){preview=(preview+direction+characters.length)%characters.length;notice='';characterScreen(true,direction);app.querySelector<HTMLButtonElement>(direction<0?'[data-action=prev-fish]':'[data-action=next-preview-fish]')?.focus({preventScroll:true})}
function updateFishPicker(panel:HTMLElement,direction=0){
 const c=characters[preview],owned=save.unlocked.includes(c.id),equipped=save.selected===c.id,up=save.upgrades[c.id]||0,starNeed=Math.max(0,fishStarGoals[c.id]-starsTotal()),ready=!owned&&!starNeed&&save.gems>=c.cost,trait=fishPresentation[c.id];
 const canUpgrade=owned&&up<upgradePrices.length;
 const steeringGain=canUpgrade?Math.round((fishBuild(c.id,up+1).control/fishBuild(c.id,up).control-1)*100):0;
 const stats=[{name:'Steering',index:1},{name:'Jump',index:2},{name:'Magnet',index:4}].map(stat=>{
  const rating=Math.min(5,c.stats[stat.index]+Math.floor(up/2));
  const gain=stat.name==='Steering'&&canUpgrade?`<small class="fish-stat-gain">Next upgrade <b>+${steeringGain}%</b></small>`:'';
  return `<div class="fish-stat"><span>${stat.name}</span><div role="img" aria-label="${stat.name}: ${rating} out of 5">${Array.from({length:5},(_,i)=>`<i class="${i<rating?'filled':''}"></i>`).join('')}</div>${gain}</div>`;
 }).join('');
 const upgrade=canUpgrade?`<button class="button fish-upgrade${equipped?' gold':''}" data-action="upgrade" aria-label="Upgrade ${c.name} for ${fmt(upgradePrices[up])} gems" ${save.gems<upgradePrices[up]?'disabled':''}>Upgrade <span class="fish-price">${gemIcon(16)} ${fmt(upgradePrices[up])}</span></button>`:'<span class="fish-maxed">Fully upgraded</span>';
 const actions=owned?`<div class="fish-action-row">${equipped?'':`<button class="button gold" data-action="select-char">Choose ${icon('check',18)}</button>`}${upgrade}</div>`:`<div class="fish-action-row"><button class="button gold" data-action="unlock" ${ready?'':'disabled'}>${icon('lock',17)} Unlock <span class="fish-price">${gemIcon(18)} ${fmt(c.cost)}</span></button></div><p class="fish-unlock-note">${starNeed?`${starIcon(15)} Earn ${starNeed} more ${starNeed===1?'star':'stars'} to unlock`:save.gems<c.cost?`${fmt(c.cost-save.gems)} more gems to unlock`:''}</p>`;
 const set=(selector:string,html:string)=>{panel.querySelector<HTMLElement>(selector)!.innerHTML=html};
 panel.querySelector<HTMLElement>('.fish-picker-body')!.style.setProperty('--fish-glow',c.color);
 panel.querySelector<HTMLElement>('.fish-name h3')!.textContent=c.name;
 const state=panel.querySelector<HTMLElement>('.fish-state')!;state.classList.toggle('selected',equipped);state.hidden=!equipped;state.innerHTML=equipped?`${icon('check',12)} Equipped`:'';
 const lock=panel.querySelector<HTMLElement>('.fish-stage-lock')!;lock.hidden=owned;lock.setAttribute('aria-label',c.name+' is locked');panel.querySelector('.fish-stage')!.classList.toggle('fish-is-locked',!owned);
 for(const celebration of Array.from(panel.querySelectorAll('.fish-celebration')))celebration.remove();
 panel.querySelector<HTMLElement>('.fish-stage-portrait')!.setAttribute('aria-label','Play with '+c.name);
 chooserGreetingAt=performance.now()/1000;repeatGreeting=false;
 panel.querySelector<HTMLElement>('.fish-preview')!.setAttribute('aria-label',c.name);
 panel.querySelector<HTMLElement>('.fish-details')!.setAttribute('aria-label',c.name+' stats');
 panel.querySelector('.fish-balance .count')!.textContent=compact(save.gems);set('.fish-picker-actions',actions);set('.fish-stats',stats);set('.fish-perk',`<span>${icon(trait.icon,23)}</span><div><h4>${trait.title}</h4><p>${trait.description}</p></div>`);
 panel.querySelector<HTMLElement>('.fish-feedback')!.textContent=notice;drawPreviewFish(performance.now()/1000);
 for(const dot of Array.from(panel.querySelectorAll<HTMLElement>('[data-fish-index]'))){const current=Number(dot.dataset.fishIndex)===preview;dot.classList.toggle('current',current);if(current)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current')}
 // Only the changed character data animates; the modal, controls and scroll position persist.
 if(direction!==0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const selector of ['.fish-stage-portrait','.fish-name','.fish-details','.fish-perk']){
  const el=panel.querySelector<HTMLElement>(selector)!;for(const animation of el.getAnimations())animation.cancel();
  el.animate([{opacity:.55,transform:`translateX(${(selector==='.fish-stage-portrait'?24:8)*direction}px)`},{opacity:1,transform:'translateX(0)'}],{duration:160,easing:'cubic-bezier(.2,.7,.3,1)'});
 }
}
function celebrateFish(kind:'unlock'|'upgrade'){
 const stage=app.querySelector<HTMLElement>('.fish-stage'),portrait=stage?.querySelector<HTMLElement>('.fish-stage-portrait');if(!stage||!portrait||reducedChooserMotion.matches)return;
 const burst=document.createElement('span');burst.className='fish-celebration';burst.dataset.kind=kind;burst.setAttribute('aria-hidden','true');
 burst.innerHTML=`<span class="fish-celebration-ring"></span>${Array.from({length:8},()=>'<i></i>').join('')}${kind==='unlock'?`<span class="fish-unlock-pop">${icon('lock',34)}</span>`:''}`;stage.append(burst);
 for(const animation of portrait.getAnimations())animation.cancel();
 portrait.animate([{transform:'scale(.94)'},{transform:'scale(1.08) rotate(-3deg)',offset:.45},{transform:'scale(1) rotate(0)'}],{duration:550,easing:'cubic-bezier(.2,.7,.3,1)'});
 burst.querySelector('.fish-celebration-ring')!.animate([{transform:'scale(.65)',opacity:.85},{transform:'scale(1.45)',opacity:0}],{duration:650,easing:'ease-out',fill:'forwards'});
 burst.querySelectorAll('i').forEach((spark,i)=>{const a=i*Math.PI/4,d=65+(i%2)*17;spark.animate([{transform:'translate(0,0) scale(.6)',opacity:0},{opacity:.9,offset:.15},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.3)`,opacity:0}],{duration:650,easing:'ease-out',fill:'forwards'})});
 burst.querySelector('.fish-unlock-pop')?.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(-22px) scale(1.4) rotate(-18deg)'}],{duration:350,easing:'ease-out',fill:'forwards'});
 if(kind==='upgrade')app.querySelectorAll<HTMLElement>('.fish-stat i.filled').forEach((bar,i)=>bar.animate([{filter:'brightness(1)'},{filter:'brightness(1.65)',offset:.4},{filter:'brightness(1)'}],{duration:420,delay:i*18}));
 window.setTimeout(()=>burst.remove(),750);
}
function characterScreen(preservePage=false,direction=0){
 const existing=preservePage&&screen==='characters'?app.querySelector<HTMLElement>('.fish-picker-panel'):null;
 if(existing){updateFishPicker(existing,direction);return}screen='characters';
 disposeJourney();
 app.innerHTML=`<main class="fish-collection-page" aria-labelledby="choose-fish-title"><div class="fish-picker-panel"><header class="fish-picker-header collection-heading"><button class="icon-btn" data-action="${charactersBack}" aria-label="Back">${icon('back',21)}</button><h2 id="choose-fish-title">Choose fish</h2><span class="fish-balance">${gemIcon(19)} <span class="count"></span></span></header><div class="fish-picker-body"><section class="fish-preview"><div class="fish-name"><h3></h3><span class="fish-state"></span></div><div class="fish-stage"><button type="button" class="fish-stage-portrait"><canvas class="fish-preview-canvas" aria-hidden="true"></canvas></button><span class="fish-stage-lock" role="img" hidden>${icon('lock',34)}</span><button class="fish-arrow fish-prev" data-action="prev-fish" aria-label="Previous fish">${icon('back',23)}</button><button class="fish-arrow fish-next" data-action="next-preview-fish" aria-label="Next fish">${icon('arrow',23)}</button></div><nav class="fish-dots" aria-label="Fish carousel">${characters.map((ch,i)=>`<button data-fish-index="${i}" aria-label="Show ${ch.name}"><i></i></button>`).join('')}</nav></section><div class="fish-build-info"><div class="fish-picker-actions"></div><section class="fish-details"><div class="fish-stats"></div></section><p class="fish-feedback" role="status"></p></div><div class="fish-perk"></div></div><button type="button" class="button full fish-done" data-action="${charactersBack}">Done</button></div></main>`;
 const panel=app.querySelector<HTMLElement>('.fish-picker-panel')!;observePortrait(panel.querySelector<HTMLCanvasElement>('.fish-preview-canvas')!);updateFishPicker(panel);
 const stage=panel.querySelector<HTMLElement>('.fish-stage')!,portrait=stage.querySelector<HTMLButtonElement>('.fish-stage-portrait')!;
 let swipe:{x:number;y:number;pointer:number}|undefined,suppressTap=false;
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||(e.target as Element).closest('.fish-arrow'))return;
  swipe={x:e.clientX,y:e.clientY,pointer:e.pointerId};suppressTap=false;
  ((e.target as Element).closest('.fish-stage-portrait')??stage).setPointerCapture(e.pointerId);
 });
 stage.addEventListener('pointerup',e=>{
  if(swipe?.pointer!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=undefined;suppressTap=Math.max(Math.abs(dx),Math.abs(dy))>12;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2)browseFish(dx<0?1:-1);
 });
 stage.addEventListener('pointercancel',()=>{swipe=undefined;suppressTap=true});
 portrait.addEventListener('click',e=>{
  if((!suppressTap||e.detail===0)&&!reducedChooserMotion.matches){
   const now=performance.now()/1000;
   if(now<chooserGreetingAt+greetingDuration)repeatGreeting=true;
   else chooserGreetingAt=now;
  }
  suppressTap=false;
 });
}

function settings(){
 screen='settings';
 const toggle=(key:'music'|'sfx'|'vibration'|'adaptive',label:string)=>`<div class="settings-row"><div><strong>${label}</strong>${key==='adaptive'?'<small>After repeated misses, slow the course and widen caves.</small>':''}</div><button class="toggle ${save.settings[key]?'on':''}" data-setting="${key}" role="switch" aria-label="${key}" aria-checked="${save.settings[key]}"><i></i></button></div>`;
 const audioControls=(['music','sfx'] as const).map(key=>toggle(key,key==='music'?'Music':'Sound effects')+`<label class="volume-row">${key==='music'?'Music volume':'Effects volume'}<input type="range" min="0" max="100" value="${save.volume[key]}" data-volume="${key}"></label>`).join('');
 modal(`${panelHead('Settings','',settingsBack)}<div class="settings-controls"><div>${audioControls}</div><div>${toggle('vibration','Vibration')}${toggle('adaptive','Gentler retries')}<div class="settings-row units-setting"><strong id="units-label">Distance units</strong><div class="units-options" role="radiogroup" aria-labelledby="units-label">${(['m','ft'] as const).map(unit=>`<label><input type="radio" name="distance-unit" value="${unit}" ${save.distanceUnit===unit?'checked':''}><span>${unit==='m'?'Meters':'Feet'}</span></label>`).join('')}</div></div></div></div><div class="settings-more">${inNativeApp?'':'<button class="text-button" data-action="export-playtest">Export Playtest Report</button>'}<button class="text-button danger-link" data-action="confirm-reset">Reset Progress</button></div>`,true);
}
function pauseGoals(){
 if(game.mode!=='adventure')return '';
 const l=levels[game.level-1],goals=[{label:'Finish the dive',value:Math.floor(game.progress*100),target:100,unit:'%'},{label:'Collect gems',value:game.gems,target:l.gemGoal,unit:''},{label:l.objective,value:game.objectiveValue,target:l.target,unit:''}];
 return `<section class="pause-goals" aria-label="Star goals"><h3>Star goals</h3>${goals.map(g=>{const done=g.value>=g.target,progress=Math.min(100,g.value/g.target*100);return `<div class="pause-goal ${done?'complete':''}">${starIcon(24,!done)}<div><div class="pause-goal-label"><span>${g.label}</span><strong>${g.unit?g.value+g.unit:Math.min(g.value,g.target)+' / '+g.target}</strong></div><div class="pause-goal-meter" role="progressbar" aria-label="${g.label}" aria-valuemin="0" aria-valuemax="${g.target}" aria-valuenow="${Math.min(g.value,g.target)}"><i style="width:${progress}%"></i></div></div></div>`}).join('')}</section>`;
}
function endlessPauseStats(){
 if(game.mode!=='endless')return '';
 return `<section class="endless-pause-stats" aria-label="Endless run stats"><h3>This run</h3><div class="endless-pause-grid"><div><strong>${fmt(game.score)}</strong><span>Points</span></div><div><strong>${distanceText(Math.floor(game.distance))}</strong><span>Distance</span></div></div><h3 class="endless-pause-best">Personal best</h3><div class="endless-pause-grid personal-best"><div><strong>${fmt(save.bestScore)}</strong><span>Points</span></div><div><strong>${distanceText(save.bestDistance)}</strong><span>Distance</span></div></div></section>`;
}
function pause(){if(!game.running||game.dying)return;game.paused=true;game.hold=false;suspendPassageArt();soundscape(game.y,false,true,game.world,game.mode==='adventure'?(levels[game.level-1].local-1)/(worlds[game.world].count-1):(game.distance%500)/500);screen='pause';modal(`${panelHead('Paused','','resume')}${pauseGoals()}${endlessPauseStats()}<div class="pause-actions"><button class="button gold full" data-action="resume">Resume ${icon('play',18)}</button><div class="pause-secondary"><button class="button secondary" data-action="retry">Restart</button><button class="button secondary" data-action="exit-run">Exit</button></div></div>`,true);if(game.mode==='endless')app.querySelector('.panel')!.classList.add('endless-pause-panel');const head=app.querySelector('.panel-head')!,close=head.querySelector('button')!,controls=document.createElement('div');controls.className='pause-header-actions';controls.innerHTML=`<button class="icon-btn" data-action="settings" aria-label="Game settings">${icon('gear',20)}</button>`;head.append(controls);controls.append(close)}
function hud(restore=false){
 resumePassageArt(game.passages);wakeScene();
 const previous=restore?popupScene.querySelector<HTMLElement>('.hud'):null;
 if(previous&&!!previous.querySelector('.debug')===game.debug){
  app.replaceChildren(previous);disposeJourney();screen='game';measureMoonHud();updateHUD();return;
 }
 if(popupScene.childElementCount)disposeJourney();screen='game';app.innerHTML=`<div class="hud ${game.mode==='endless'?'endless-hud':''}"><div class="hud-top"><div><div class="hud-label">${game.mode==='adventure'?levels[game.level-1].name:'ENDLESS'}</div><div class="hud-score"><span id="score">0</span><small>${icon('gem',12)} <span id="run-gems">0</span></small></div></div><div class="hud-middle"><div class="combo"><b id="combo">×1</b><span>COMBO</span></div><button class="icon-btn" data-action="pause" aria-label="Pause game">${icon('pause',17)}</button></div></div>${game.mode==='endless'?'<div class="route-info" id="route-info"></div>':''}<div class="hud-status"><div class="hud-best" id="best"></div><div class="powers" id="powers"></div></div><div class="progress-wrap">${game.mode==='adventure'?`${icon('flag',20)}<div class="meter" aria-label="Level progress"><i id="progress"></i></div><span id="distance">0%</span>`:`<div class="endless-stage" id="endless-stage"></div><span>DISTANCE</span><div class="meter"><i id="progress"></i></div><span id="distance">${distanceText(0)}</span>`}</div>${game.tutorialActive?'<aside class="tutorial-coach" id="tutorial-coach" aria-live="polite"></aside>':''}${game.debug?debugUI():''}</div>`;measureMoonHud();updateHUD()}
function updatePowers(){
 const container=document.getElementById('powers');if(!container)return;
 const active=Object.keys(game.active),build=game.build;
 const layout=[...active,game.shield,game.char.id].join('|');
 if(container.dataset.layout!==layout){
  container.dataset.layout=layout;
  const pills=active.map(key=>{
   const p=powerups.find(p=>p.id===key)!;
   return `<span class="power-pill" data-power="${key}" style="color:${p.color}">${assetIcon(key,22)}<span class="power-name">${p.name}</span><span class="power-time"></span></span>`;
  });
  if(game.shield)pills.push(`<span class="power-pill">${assetIcon('shield',22)}<span class="power-name">1-Hit Shield</span></span>`);
  if(game.char.id!=='clown')pills.push('<span class="power-pill fish-ability"><svg class="ability-charge" width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" opacity=".2" stroke-width="2"/><circle class="charge-arc" cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-90 12 12)"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg><span class="ability-label"></span></span>');
  container.innerHTML=pills.join('');
 }
 for(const key of active){
  const pill=container.querySelector<HTMLElement>(`[data-power="${key}"]`)!,seconds=String(Math.ceil(game.active[key]));
  if(pill.dataset.seconds===seconds)continue;
  pill.dataset.seconds=seconds;pill.querySelector('.power-time')!.textContent=seconds+'s';
  pill.setAttribute('aria-label',pill.querySelector('.power-name')!.textContent+', '+seconds+' seconds left');
 }
 if(game.char.id==='clown')return;
 const remaining=Math.max(0,game.abilityReadyAt-game.time),ready=remaining===0;
 const progress=build.cooldown?Math.max(0,1-remaining/build.cooldown):1;
 const ring=container.querySelector<SVGElement>('.ability-charge')!,step=String(Math.floor(progress*20));
 if(ring.dataset.step!==step){
  ring.dataset.step=step;ring.classList.toggle('ready',progress===1);
  ring.querySelector('.charge-arc')!.setAttribute('stroke-dasharray',progress*56.55+' 56.55');
 }
 const label=build.cooldown?(build.ability==='guard'&&game.shield?'Bubble ready':fishAbilityName(build.ability)+(ready?' ready':'')):build.ability==='glide'?'Long glide':'Lantern active';
 const el=container.querySelector('.ability-label')!;if(el.textContent!==label)el.textContent=label;
}
function debugUI(){return `<div class="debug"><strong>Physics studio</strong> <small>· D to hide</small>${Object.entries(physics).map(([key,value])=>`<label>${key}<input aria-label="${key}" type="range" data-physics="${key}" value="${value}" min="80" max="900"></label>`).join('')}</div>`}
function updateTutorialCoach(){
 const coach=document.getElementById('tutorial-coach');if(!coach)return;const lesson=game.tutorial;
 if(!lesson?.active){coach.remove();return}coach.hidden=game.entering||game.dying;
 const key=[lesson.stage,lesson.gems,lesson.misses,lesson.retry>0].join(':');if(coach.dataset.state===key)return;coach.dataset.state=key;
 const help=lesson.stage===4&&lesson.misses>0
  ?(lesson.mineHitsLeft<=1?'Last chance! Dive early and follow the blue gems.':'Two chances left. Follow the blue gems under the mine.')
  :lesson.cue.detail;
 const title=lesson.retry>0?'Try diving below the mine':lesson.stage===0?(matchMedia('(pointer:coarse)').matches?'Press and hold to dive':'Hold to dive'):lesson.cue.title;
 coach.innerHTML=`<div class="tutorial-coach-top"><span>${lesson.stage+1} / 5</span><button data-action="skip-tutorial">Skip</button></div><strong>${title}</strong><p>${lesson.stage===0?(matchMedia('(pointer:coarse)').matches?'Press and hold. Head toward the blue gems.':'Hold Space or the mouse button. Head toward the blue gems.'):help}${lesson.stage===1?' '+Math.min(3,lesson.gems)+' / 3':''}</p>`;
}
function updateHUD(){if(screen!=='game')return;updateTutorialCoach();const pauseButton=app.querySelector<HTMLButtonElement>('[data-action=pause]');if(pauseButton)pauseButton.disabled=game.dying;soundscape(game.y,game.frenzy>0,false,game.world,game.mode==='adventure'?(levels[game.level-1].local-1)/(worlds[game.world].count-1):(game.distance%500)/500);const set=(id:string,value:string)=>{const el=document.getElementById(id);if(el&&el.textContent!==value)el.textContent=value};if(game.mode==='endless'){const d=game.difficulty,stage=document.getElementById('endless-stage');if(stage&&stage.dataset.stageKey!==d.name+d.speed.toFixed(2)){stage.dataset.stageKey=d.name+d.speed.toFixed(2);stage.style.setProperty('--stage-color',d.color);stage.innerHTML=`<i></i><strong>${d.name}</strong><span>${d.speed.toFixed(2)}× current</span>`}const p=game.upcomingPassage;set('route-info',(!p||p.start-game.x>caveNoticeDistance(game.forwardSpeed))&&game.floorAt(game.x+250)>800?'DEEP POCKET · RARE GEMS BELOW':'')}
set('score',statNumber(game.score));set('run-gems',fmt(game.gems));set('combo','×'+game.combo);set('distance',game.mode==='adventure'?Math.floor(game.progress*100)+'%':distanceText(Math.floor(game.distance)));const progress=document.getElementById('progress');if(progress)progress.style.transform=`scaleX(${game.mode==='adventure'?game.progress:game.distance%500/500})`;updatePowers();const depth=game.y>0?distanceText(game.y*.08)+' deep':'';const best=game.mode==='endless'?(game.distance>=save.bestDistance&&save.bestDistance>0?'PERSONAL BEST':'BEST '+distanceText(save.bestDistance)):'';set('best',[best,depth].filter(Boolean).join(' · '));}
// Prepare only the dive the player has opened. The run clock and controls start on confirmation.
let stagedDive='',cancelDivePrep:(()=>void)|undefined;
function diveKey(mode:string,level:number){
 return [mode,level,W,H,save.selected,save.upgrades[save.selected]||0,save.settings.adaptive,save.tutorial].join(':');
}
function clearDivePrep(){
 cancelDivePrep?.();cancelDivePrep=undefined;stagedDive='';
}
function scheduleDivePrep(task:()=>void){
 if(typeof window.requestIdleCallback==='function'){
  const id=window.requestIdleCallback(task);cancelDivePrep=()=>window.cancelIdleCallback(id);
 }else{
  const id=window.setTimeout(task,100);cancelDivePrep=()=>window.clearTimeout(id);
 }
}
function stageDive(mode:string,level:number){
 clearDivePrep();
 const prepare=()=>{
  cancelDivePrep=undefined;
  if(document.hidden||game.running)return;
  if(mode==='adventure'?screen!=='map'||nodePopover?.dataset.popupLevel!==String(level):screen!=='endless-start')return;
  suspendPassageArt();
  prepareFishFace(game.char.id);
  game.start(mode,level);game.running=false;
  prepareDiveLayers();
  if(nightAmount({from:game.world,to:game.world,mix:0})>0)prepareMoon(W,H,game.terrainSeed);
  stagedDive=diveKey(mode,level);
  // Use a second idle slice for the stretch reached during the opening descent.
  scheduleDivePrep(()=>{
   cancelDivePrep=undefined;
   if(!document.hidden&&!game.running&&stagedDive===diveKey(mode,level))game.generate(game.forwardSpeed*5);
  });
 };
 scheduleDivePrep(prepare);
}
let startRequest=0;
function start(mode:string,level=1){
 if(document.body.classList.contains('booting'))return;if(mode==='adventure')selectedWorld=levels[level-1].world;if(mode==='adventure'&&!canPlayLevel(save.stars,level)){selectedLevel=level;levelBrief(level);return}
 initAudio();const world=mode==='adventure'?levels[level-1].world:0,request=++startRequest;
 const prepared=stagedDive;clearDivePrep();
 const launch=()=>{
  if(request!==startRequest)return;
  suspendPassageArt();
  if(prepared&&prepared===diveKey(mode,level)){game.running=true;game.runStartedAt=Date.now()}
  else{prepareFishFace(game.char.id);game.start(mode,level)}
  resumePassageArt(game.passages);
  game.draw(performance.now()/1000);disposeJourney();soundscape(game.y,false,false,game.world,mode==='adventure'?(levels[level-1].local-1)/(worlds[game.world].count-1):0);hud();last=performance.now();nextPaint=last;
 };
 if(getJourneyArtwork(world)&&waterReady(world)){launch();return}
 game.running=false;game.hold=false;selectedLevel=level;screen='world-loading';modal(`${panelHead(worlds[world].name,'',mode==='adventure'?'map':'endless-start')}<div class="world-loading-spinner" role="status" aria-label="Loading world artwork"></div>`,true);
 return Promise.all([loadJourneyArtwork(world),preloadWater(world)]).then(()=>{if(screen==='world-loading')launch()}).catch(()=>{if(request!==startRequest||screen!=='world-loading')return;screen='world-load-error';modal(`${panelHead('World artwork could not load','',mode==='adventure'?'map':'endless-start')}<button class="button gold full" data-action="${mode==='adventure'?'play-level':'start-endless'}">Try Again</button>`,true)});
}

function results(r:Result){
 suspendPassageArt();const revisiting=lastResult===r;lastResult=r;screen='results';const adv=r.mode==='adventure',level=levels[r.level-1],title=r.win?(r.level===levels.length?'Adventure complete!':level.finale?'World complete!':'Level complete!'):r.newBest?'New best!':'Game over';
 const tips:Record<string,string>={
  cave:'Clipped the rock. Follow the bend before the wall turns.',net:'Caught in a net. Dive below its lower edge.',anchor:'An anchor dropped. Cross after it falls.',hook:'Caught on a hook. Watch the line beneath the boat.',boat:'Hit a hull. Dive early or leap over it.',shark:'The shark charged. Change depth after it lines up.',guardian:'The guardian charged from behind. Swim above or below it.',bird:'Hit a bird. Keep the next jump lower.',airplane:'Hit a plane. Dive beneath its flight path.',vent:'Caught in a vent. Cross after the plume fades.',gate:'Hit the gate. Swim through the center when it goes dark.',ice:'Hit an iceberg. Its base extends underwater.',floe:'Hit an ice floe. Dive below its submerged edge.',kelp:'Brushed the thorns. Clear the tip of the canopy.',mine:'Hit a mine. Give its drifting center more room.',jelly:'Touched a jellyfish. Leave room beneath its bell.',rock:'Hit a rock. Rise above the sand sooner.',coral:'Hit the reef. Rise before the coral.',submarine:'Hit a submarine. Cross above or below its hull.',puffer:'Touched a puffer. Give it room to swell.'
 };
 const reason=r.win?'':tips[game.deathCause]||r.reason;
 const next=adv&&r.win&&r.level<levels.length&&canPlayLevel(save.stars,r.level+1);
 const offerRevive=!r.win&&game.reviveOffered;
 const shortfall=game.revivePrice-save.gems;
 const reviveButton=offerRevive?`<button class="button ${shortfall>0?'secondary':'gold'} full" data-action="revive" ${shortfall>0?'disabled':''} aria-label="Revive for ${game.revivePrice} gems${shortfall>0?', need '+shortfall+' more':''}">Revive ${gemIcon(18)} ${game.revivePrice}</button>${shortfall>0?`<small>Need ${shortfall} more gem${shortfall===1?'':'s'}</small>`:''}`:'';
 const rating=adv&&r.win
  ? `<div class="result-stars" role="img" aria-label="${r.stars} of 3 stars earned this dive">${r.objectives.map(done=>starIcon(52,!done)).join('')}</div>`
  : '';
 const closeAction=adv?'map':endlessOrigin,primary=next?'next':adv&&r.win?'map':'retry',primaryLabel=next?'Next Level':adv&&r.win?'Back to Levels':'Play Again';
 const totals=r.win
  ? `<div class="result-score"><strong>${fmt(r.score)}</strong><span>Score</span></div><div class="result-rewards"><span>${gemIcon(22)}<strong>+${fmt(r.gems)}</strong></span></div>`
  : `<dl class="result-totals">
    <div><dt>Score</dt><dd>${fmt(r.score)}</dd></div>
    <div><dt>Gems</dt><dd>${gemIcon(18)}${fmt(r.gems)}</dd></div>
    ${adv?'':`<div><dt>Distance</dt><dd>${distanceText(r.distance)}</dd></div>`}
   </dl>${adv?'':`<button class="result-leaderboard text-button" data-action="view-leaderboard">Leaderboard ${icon('arrow',14)}</button>`}`;
 modal(`${panelHead(title,'',closeAction)}<div class="result-summary">${adv?`<span class="result-level">Level ${level.local} · ${worlds[level.world].name}</span>`:''}${rating}${reason?`<p class="result-reason">${reason}</p>`:''}${totals}${adv?`<section class="result-task-list" aria-label="Star goals"><ul class="result-goals">${['Finish the dive',`${r.collectedGems} / ${level.gemGoal} gems`,level.objective].map((label,i)=>`<li class="${r.objectives[i]?'complete':''} ${r.win&&r.newGoals&(1<<i)?'new-goal':''}">${starIcon(20,!r.objectives[i])}${label}</li>`).join('')}</ul>${r.bonusGems?`<p>${fmt(r.collectedGems)} collected · ${fmt(r.bonusGems)} bonus gems.</p>`:''}</section>`:''}</div><div class="popup-actions">${reviveButton}<button class="button ${offerRevive&&shortfall<=0?'secondary':'gold'} full" data-action="${primary}">${primaryLabel} ${icon(adv&&r.win?'arrow':'play',18)}</button><button class="text-button" data-action="${adv?(r.win?'retry':'map'):endlessOrigin}">${adv?(r.win?'Replay Level':'Back to Levels'):'Back'}</button></div>`,true);
 if(revisiting)app.querySelector('.panel')!.classList.add('restored-result');
 app.querySelector('.panel')!.classList.add('result-panel',r.win?'result-win':'result-loss');
}
game.onEnd=r=>{queueLevelUnlocks(r.unlockedLevels||[]);results(r);if(r.mode==='endless'&&!save.playerName&&r.score>0&&!save.namePromptSeen){save.namePromptSeen=true;persist();leaderboardBack='results';askLeaderboardName()}};game.onHUD=updateHUD;

function action(a:string){notice='';initAudio();switch(a){case'export-playtest':{if(inNativeApp)break;const url=URL.createObjectURL(new Blob([JSON.stringify(playtestReport(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Splash playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break}case'menu':if(game.running)game.end(false,'A short swim, a fresh start');menu();break;case'map':map(screen==='menu'||screen==='results');break;case'journey-current':closeJourneyPopover();locateJourneyLevel(currentJourneyLevel(),true);break;case'close-node':closeJourneyPopover(true);break;case'brief':levelBrief(selectedLevel);break;case'results':if(lastResult)results(lastResult);break;case'result-fish':{charactersBack='results';const id=affordableFish(save.stars,save.gems,save.unlocked)[0]||save.selected;preview=characters.findIndex(c=>c.id===id);characterScreen();break}case'next-fish':charactersBack=screen;preview=Math.max(0,characters.findIndex(c=>!save.unlocked.includes(c.id)));characterScreen();break;case'recommended-fish':{const id=recommendedFish(selectedLevel).id;if(save.unlocked.includes(id)&&save.selected!==id){save.selected=id;persist();levelBrief(selectedLevel)}else{charactersBack='brief';preview=characters.findIndex(c=>c.id===id);characterScreen()}break}case'characters':charactersBack='menu';preview=Math.max(0,characters.findIndex(c=>c.id===save.selected));characterScreen();break;case'prev-fish':browseFish(-1);break;case'next-preview-fish':browseFish(1);break;case'path-endless':endlessOrigin='map';endlessStart();break;case'endless':endlessOrigin='menu';endlessStart();break;case'endless-start':endlessStart();break;case'start-endless':start('endless');break;case'gem-info':currencyInfo('gems');break;case'star-info':currencyInfo('stars');break;case'view-leaderboard':openLeaderboard();break;case'leaderboard':leaderboard();break;case'edit-diver-name':askLeaderboardName();break;case'play-level':start('adventure',selectedLevel);break;case'pause':pause();break;case'resume':game.paused=false;hud(true);break;case'revive':if(screen==='results'&&game.revive()){lastResult=undefined;effect('power');hud()}break;case'retry':start(game.mode,game.level);break;case'next':map(true);break;case'exit-run':game.end(false,'A short swim, a fresh start');if(game.mode==='adventure'||endlessOrigin==='map')map();else menu();break;case'settings':if(screen!=='settings'&&screen!=='reset-confirm')settingsBack=screen==='pause'?'pause':screen==='characters'?'characters':screen==='map'?'map':'menu';settings();break;case'confirm-reset':screen='reset-confirm';modal(`${panelHead('Reset Progress?','','settings')}<p class="detail-copy">This clears your saved fish, gems and levels.</p><div class="popup-actions"><button class="button full" data-action="settings">Keep Playing</button><button class="button danger full" data-action="reset">Reset Progress</button></div>`,true);break;case'reset':game.running=false;reset();clearPlaytest();clearLevelUnlocks();clearLeaderboardRecords();selectedWorld=0;syncAudio();menu();break;case'select-char':save.selected=characters[preview].id;persist();effect('power');characterScreen(true);break;case'unlock':{const c=characters[preview];let unlocked=false;if(starsTotal()>=fishStarGoals[c.id]&&!save.unlocked.includes(c.id)&&save.gems>=c.cost){save.gems-=c.cost;save.unlocked.push(c.id);unlocked=true;save.selected=c.id;persist();effect('win');notice=c.name+' joined your crew!'}else notice=`${fmt(c.cost-save.gems)} more gems to meet ${c.name}. Keep exploring!`;characterScreen(true);if(unlocked)celebrateFish('unlock');break}case'upgrade':{const c=characters[preview],n=save.upgrades[c.id]||0,cost=upgradePrices[n]||0;let upgraded=false;if(n<5&&save.gems>=cost){save.gems-=cost;save.upgrades[c.id]=n+1;upgraded=true;persist();effect('power');notice=c.name+' upgraded · '+(n+1)+'/5'}else notice=`Collect ${fmt(cost-save.gems)} more gems to upgrade.`;characterScreen(true);if(upgraded)celebrateFish('upgrade');break}case'skip-tutorial':game.skipTutorial();hud();break;}}
app.addEventListener('click',e=>{const target=(e.target as Element).closest<HTMLElement>('button');if(!target||target.hasAttribute('disabled'))return;initAudio();if(target.dataset.diveFish){
 charactersBack='brief';preview=Math.max(0,characters.findIndex(c=>c.id===target.dataset.diveFish));characterScreen();
}else if(target.dataset.leaderMetric){if(target.dataset.leaderMetric===leaderboardMetric)return;leaderboardMetric=target.dataset.leaderMetric as LeaderboardMetric;leaderboard();app.querySelector<HTMLElement>(`[data-leader-metric="${leaderboardMetric}"]`)?.focus({preventScroll:true})}else if(target.dataset.leaderScope){if(target.dataset.leaderScope===leaderboardScope)return;leaderboardScope=target.dataset.leaderScope as LeaderboardScope;leaderboard();app.querySelector<HTMLElement>(`[data-leader-scope="${leaderboardScope}"]`)?.focus({preventScroll:true})}else if(target.dataset.action)action(target.dataset.action);else if(target.dataset.level){mapScroll=app.querySelector<HTMLElement>('.panel')?.scrollTop||0;levelBrief(+target.dataset.level)}else if(target.dataset.fishIndex!==undefined){const direction=Math.sign(+target.dataset.fishIndex-preview);if(!direction)return;preview=+target.dataset.fishIndex;notice='';characterScreen(true,direction)}else if(target.dataset.char){preview=+target.dataset.char;notice='';characterScreen(true)}else if(target.dataset.world!==undefined){closeJourneyPopover();selectedWorld=+target.dataset.world;const panel=app.querySelector<HTMLElement>('.journey-panel'),section=panel?.querySelector<HTMLElement>(`[data-journey-world="${selectedWorld}"]`);if(panel&&section)panel.scrollTo({top:selectedWorld===0?0:Math.max(0,panel.scrollTop+section.getBoundingClientRect().top-panel.getBoundingClientRect().top+(section.querySelector<HTMLElement>('.journey-world-heading')?.offsetTop||0)-journeyHeaderHeight(panel)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}else if(target.dataset.setting){const k=target.dataset.setting as keyof typeof save.settings;save.settings[k]=!save.settings[k];persist();syncAudio();target.classList.toggle('on',save.settings[k]);target.setAttribute('aria-checked',String(save.settings[k]))}});
app.addEventListener('change',event=>{
 const radio=event.target;
 if(radio instanceof HTMLInputElement && radio.name==='distance-unit' && radio.checked){
  save.distanceUnit=radio.value==='ft'?'ft':'m';persist();
 }
});
app.addEventListener('submit',e=>{if((e.target as HTMLElement).matches('[data-leader-name]')){e.preventDefault();saveLeaderboardName()}});
app.addEventListener('input',e=>{const t=e.target as HTMLInputElement;if(t.dataset.volume==='music'||t.dataset.volume==='sfx'){initAudio();save.volume[t.dataset.volume]=Number(t.value);syncAudio();persist()}if(t.id==='player-name')t.setCustomValidity('');if(t.dataset.physics)(physics as unknown as Record<string,number>)[t.dataset.physics]=+t.value});
app.addEventListener('change',e=>{if((e.target as HTMLInputElement).dataset.volume==='sfx')effect('gem')});
if (onAndroid) {
 addEventListener('splash-interrupt', () => { if (screen === 'game') pause(); });
 addEventListener('splash-back', event => {
  if (nodePopover) closeJourneyPopover(true);
  else if (screen === 'game') pause();
  else {
   const back = app.querySelector<HTMLButtonElement>('button[aria-label^="Close"], button[aria-label^="Back"]');
   if (!back) return;
   back.click();
  }
  event.preventDefault();
 });
}
const releaseDive=()=>game.hold=false;
canvas.addEventListener('pointerdown',e=>{if(screen==='menu'&&e.isPrimary&&e.button===0){const home=homeView(W,H);if(Math.pow((e.clientX-home.x)/(home.size*.9),2)+Math.pow((e.clientY-home.y)/(home.size*.65),2)<=1){action('characters');return}}if(e.isPrimary&&e.button===0&&game.running&&!game.paused){game.hold=true;canvas.setPointerCapture(e.pointerId);initAudio();e.preventDefault()}});
canvas.addEventListener('pointerup',releaseDive);canvas.addEventListener('pointercancel',releaseDive);canvas.addEventListener('lostpointercapture',releaseDive);addEventListener('pointerup',releaseDive);
// Safari can begin native long-press handling before a pointer gesture completes.
// Suppress it only on the play canvas; panel scrolling and buttons stay native.
for(const event of ['touchstart','touchmove'] as const)canvas.addEventListener(event,e=>{if(game.running&&!game.paused)e.preventDefault()},{passive:false});
for(const surface of [canvas,app]){surface.addEventListener('contextmenu',e=>{if(!(e.target as HTMLElement).closest('input,textarea'))e.preventDefault()});surface.addEventListener('selectstart',e=>{if(!(e.target as HTMLElement).closest('input,textarea'))e.preventDefault()});surface.addEventListener('dragstart',e=>e.preventDefault())}
addEventListener('keydown',e=>{if(screen==='characters'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault();browseFish(e.code==='ArrowLeft'?-1:1);return}if(e.code==='Space'&&game.running&&!game.paused){e.preventDefault();game.hold=true}if(e.code==='Escape'&&screen==='leaderboard'){e.preventDefault();action(leaderboardBack);return}if(e.code==='Escape'&&nodePopover){closeJourneyPopover(true);return}if(e.code==='Escape'||e.code==='KeyP'){if(screen==='game')pause();else if(screen==='pause')action('resume')}if(e.code==='KeyD'&&game.running){game.debug=!game.debug;if(screen==='game')hud()}});addEventListener('keyup',e=>{if(e.code==='Space')game.hold=false});addEventListener('blur',()=>{if(screen==='game')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='game')pause()});
let last=performance.now(),nextPaint=0,pendingQuality=false;
document.addEventListener('visibilitychange',()=>{last=performance.now();nextPaint=last;resetRenderTiming();if(!document.hidden)wakeScene()});
reducedChooserMotion.addEventListener('change',wakeScene);
addEventListener('resize',()=>{
 if(popupScene.querySelector('.hud')||screen==='results')game.draw(performance.now()/1000);
 else if(popupScene.querySelector('.home-screen'))drawHome(last/1000);
 if(screen==='endless-start'||screen==='characters')drawPreviewFish(last/1000);
 wakeScene();
});
let frameParked=false;
function frame(now:number){
 const previewScreen=screen==='characters'||screen==='endless-start';
 const playing=screen==='game'&&game.running&&!game.paused;
 if(document.hidden||!(screen==='menu'||playing||previewScreen&&!reducedChooserMotion.matches)){
  frameParked=true;resetRenderTiming();return;
 }
 requestAnimationFrame(frame);
 if(now+.4<nextPaint)return;nextPaint=Math.max(nextPaint+1000/60,now-2);
 const rawDt=Math.max(0,(now-last)/1000);last=now;
 if(pendingQuality){resize();document.documentElement.dataset.renderQuality=String(renderTier());pendingQuality=false}
 const began=performance.now(),t=now/1000;
 if(previewScreen){drawPreviewFish(t);return}
 if(playing){
  game.recordFrame(rawDt);
  // Catch up in bounded physics steps rather than slowing the game when a frame is late.
  const dt=Math.min(rawDt,.1),steps=physicsSteps(dt);for(let i=0;i<steps;i++)game.update(dt/steps);
  game.draw(t);
 }else drawHome(t);
 if(observeRender(now,rawDt*1000,performance.now()-began))pendingQuality=true;
}
function drawHome(t:number){
 hideActorLayers();
 const home=homeView(W,H),mobile=home.compact;const surface=H*(mobile?.35:.355);background(t,t*13,surface,1,0,true);const x=home.x,y=home.y;ctx.save();ctx.translate(x,y);ctx.rotate(-.17+Math.sin(t*.8)*.045);ctx.strokeStyle='#d0f3d91c';ctx.lineWidth=1;ctx.setLineDash([3,10]);ctx.beginPath();ctx.ellipse(0,0,mobile?90:175,mobile?58:112,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.restore();const fishTime=reducedChooserMotion.matches?0:t;
 const hello=reducedChooserMotion.matches?0:Math.sin(Math.PI*Math.min(1,(t-homeGreetingAt)/.7))**2;
 fish(x,y+Math.sin(fishTime*1.6)*9-hello*5,home.size,-.17+Math.sin(fishTime)*.04,fishTime,game.char,1,
  {effort:.24+hello*.45,speed:.8,impact:0,focus:0,air:false,delight:hello});for(let i=0;i<5;i++){const bx=x+(i*43-75),by=y-40-((t*14+i*43)%140);bubble(ctx,bx,by,2+i%3,.42)}seaweed(W*.93,H+20,mobile?.6:1.4,'#368b82',t);drawAsset(ctx,'reef-rocks',W*.94,H+28,{width:170,height:125,anchorY:1,alpha:.85})
}

async function boot(){
 const loader=document.getElementById('loading-screen')!,message=document.getElementById('loading-message')!,bar=document.getElementById('loading-progress')!,retry=document.querySelector<HTMLButtonElement>('#loading-retry')!;
 retry.onclick=()=>location.reload();
 const slow=setTimeout(()=>{message.textContent='Still preparing your ocean…';retry.hidden=false},15000);
 trackTask('Ocean water',preloadWater(0));
 trackTask('Fonts',Promise.all(['600 16px "Fredoka"','400 16px "DM Sans"','500 16px "DM Sans"','600 16px "DM Sans"','700 16px "DM Sans"','400 16px "Outfit"','500 16px "Outfit"','600 16px "Outfit"','700 16px "Outfit"','800 16px "Outfit"'].map(font=>document.fonts.load(font))),false);
 trackTask('Soundtrack',preloadMusic(),false);
 trackTask('Reward sound',preloadReward(),false);
 preloadFishSwim(game.char.id);
 trackTask('Coral landmarks',loadJourneyArtwork(0),false);
 const state=await waitForAssets(status=>{bar.style.transform=`scaleX(${status.progress/100})`;bar.parentElement!.setAttribute('aria-valuenow',String(status.progress));document.getElementById('loading-percent')!.textContent=status.progress+'%'});
 clearTimeout(slow);
 if(!state.ready){message.textContent='Some artwork could not load. Please retry.';retry.hidden=false;return}
 menu();last=performance.now();frame(last);app.inert=false;document.body.classList.remove('booting');loader.classList.add('loading-done');loader.setAttribute('aria-hidden','true');setTimeout(()=>loader.remove(),320);
}
void boot();
// Read-only diagnostics are available for automated smoke tests and tuning.
Object.defineProperty(window,'deepLeap',{value:{game,get screen(){return screen},get audio(){return audioStatus()},get save(){return save},get loading(){return loadingStatus()},get artwork(){return assetStatus()},get rendering(){return {...renderStatus(),canvasWidth:canvas.width,canvasHeight:canvas.height}},get caveMaterialReady(){return caveMaterialReady()},get birdAnimationReady(){return birdAnimationReady()},start},writable:false});
