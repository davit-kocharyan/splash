import {onAndroid,requestDeviceAudio} from './device';
import {playCalmEffect} from './calm-effects';
import {save} from './data';
// One gesture-unlocked Web Audio context for music and effects, including iOS.
const tracks=['/music.m4a?mix=calm1','/music-ships.m4a?mix=calm1','/music-kelp.m4a?mix=calm1','/music-frozen.m4a?mix=calm1','/music-volcanic.m4a?mix=calm1','/music-atlantis.m4a?mix=calm1'];
type Voice={world:number;source:AudioBufferSourceNode;gain:GainNode;filter:BiquadFilterNode;started:number;offset:number;rate:number};
let ctx:AudioContext|undefined,musicGain:GainNode|undefined,voice:Voice|undefined;
const buffers=new Map<number,AudioBuffer>(),downloads=new Map<number,Promise<ArrayBuffer>>(),loading=new Set<number>(),failed=new Set<number>(),retiring=new Set<Voice>(),offsets=new Map<number,number>();
let ambient:AudioBufferSourceNode|undefined,ambientGain:GainNode|undefined,ambientFilter:BiquadFilterNode|undefined,lastWarning=-10;
let rewardBuffer:AudioBuffer|undefined,rewardDownload:Promise<ArrayBuffer>|undefined,rewardDecoding=false,lastReward=-Infinity;
export function preloadReward(){if(!rewardDownload)rewardDownload=fetch('/reward-water-v1.m4a').then(r=>{if(!r.ok)throw new Error('Reward sound could not load');return r.arrayBuffer()}).catch(error=>{rewardDownload=undefined;throw error});return rewardDownload}
function loadReward(){if(!ctx||rewardBuffer||rewardDecoding)return;rewardDecoding=true;const context=ctx;void preloadReward().then(bytes=>context.decodeAudioData(bytes.slice(0))).then(buffer=>{rewardBuffer=buffer;rewardDecoding=false}).catch(()=>{rewardDecoding=false})}
let effectsGain:GainNode|undefined,lastImpact=-Infinity;
let desiredWorld=0,musicError='',musicVolume=.16,musicRate=.98,musicCutoff=10000;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function preloadMusic(world=0){
 world=clamp(Math.floor(world),0,tracks.length-1);
 let download=downloads.get(world);
 if(!download){download=fetch(tracks[world]).then(response=>{if(!response.ok)throw new Error('Soundtrack download failed');return response.arrayBuffer()}).catch(error=>{downloads.delete(world);throw error});downloads.set(world,download)}
 return download;
}
function release(v:Voice){v.source.disconnect();v.gain.disconnect();v.filter.disconnect();retiring.delete(v);trimBuffers()}
function trimBuffers(){for(const world of buffers.keys()){if(buffers.size<=3)break;if(world!==desiredWorld&&world!==voice?.world&&![...retiring].some(v=>v.world===world))buffers.delete(world)}}
function remember(v:Voice){if(ctx)offsets.set(v.world,(v.offset+(ctx.currentTime-v.started)*v.rate)%(v.source.buffer?.duration||1))}
function stopMusic(){
 if(voice){remember(voice);voice.source.stop();voice=undefined}
 for(const v of retiring)v.source.stop();
 retiring.clear();
}
function loadMusic(world:number){
 if(!ctx||buffers.has(world)||loading.has(world)||failed.has(world))return;
 const context=ctx;loading.add(world);musicError='';
 void preloadMusic(world).then(bytes=>context.decodeAudioData(bytes.slice(0))).then(buffer=>{buffers.set(world,buffer);loading.delete(world);trimBuffers();syncAudio()})
 .catch(()=>{loading.delete(world);failed.add(world);musicError='Soundtrack could not load. Tap a control to retry.'});
}
function startMusic(world:number){
 if(!ctx||!musicGain)return;
 const buffer=buffers.get(world);if(!buffer)return;
 const now=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),previous=voice;
 source.buffer=buffer;source.loop=true;source.playbackRate.value=musicRate;
 filter.type='lowpass';filter.Q.value=.35;filter.frequency.value=musicCutoff;
 gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(musicGain);
 const incoming:Voice={world,source,gain,filter,started:now,offset:offsets.get(world)||0,rate:musicRate};voice=incoming;
 source.onended=()=>release(incoming);source.start(0,incoming.offset%buffer.duration);
 gain.gain.linearRampToValueAtTime(1,now+(previous?2.4:.7));
 if(previous){remember(previous);retiring.add(previous);previous.gain.gain.cancelScheduledValues(now);previous.gain.gain.setValueAtTime(previous.gain.gain.value,now);previous.gain.gain.linearRampToValueAtTime(0,now+2.4);previous.source.stop(now+2.45)}
 trimBuffers();
}
let deviceAudible = !onAndroid;
function wantsAudio() {
 return (save.settings.music && save.volume.music > 0) || (save.settings.sfx && save.volume.sfx > 0);
}
function canPlayAudio() {
 return deviceAudible && !document.hidden && wantsAudio();
}
function updatePlayback() {
 if (!ctx || ctx.state === 'closed') return;
 // Queue the latest desired state even if the preceding async transition is still pending.
 if (canPlayAudio()) void ctx.resume().catch(() => {});
 else void ctx.suspend().catch(() => {});
}
if (onAndroid) addEventListener('splash-audio', event => {
 const state = event as Event & {audible: boolean; interrupt: boolean};
 deviceAudible = state.audible;
 updatePlayback();
 if (state.interrupt) window.dispatchEvent(new Event('splash-interrupt'));
});
document.addEventListener('visibilitychange', updatePlayback);
export function initAudio(){
 failed.clear();
 if(!ctx)try{
  ctx=new AudioContext();effectsGain=ctx.createGain();effectsGain.gain.value=save.volume.sfx/100;effectsGain.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=musicVolume;musicGain.connect(ctx.destination);
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0);let previous=0;for(let i=0;i<samples.length;i++){previous=(previous+(Math.random()*2-1)*.025)/1.025;samples[i]=previous}ambient=ctx.createBufferSource();ambient.buffer=noise;ambient.loop=true;ambientFilter=ctx.createBiquadFilter();ambientFilter.type='lowpass';ambientFilter.frequency.value=450;ambientGain=ctx.createGain();ambientGain.gain.value=0;ambient.connect(ambientFilter);ambientFilter.connect(ambientGain);ambientGain.connect(effectsGain);ambient.start();
  ctx.addEventListener('statechange',()=>{if(ctx?.state==='running')syncAudio()});
 }catch{return}
 requestDeviceAudio(wantsAudio(), onAndroid && !deviceAudible);
 loadReward();syncAudio();
}
export function syncAudio(){
 if(!ctx)return;requestDeviceAudio(wantsAudio());updatePlayback();effectsGain?.gain.setTargetAtTime(save.settings.sfx?save.volume.sfx/100:0,ctx.currentTime,.025);musicGain?.gain.setTargetAtTime(musicVolume*save.volume.music/100,ctx.currentTime,.1);if(ambientGain&&!save.settings.sfx)ambientGain.gain.value=0;
 if(!save.settings.music){stopMusic();return}
 // Keep the old tune playing until the new world's audio has decoded.
 loadMusic(desiredWorld);
 if(canPlayAudio()&&ctx.state==='running'&&buffers.has(desiredWorld)&&voice?.world!==desiredWorld)startMusic(desiredWorld);
}
export function soundscape(depth:number,frenzy:boolean,paused=false,world=0,progress=0){
 desiredWorld=clamp(Math.floor(world),0,tracks.length-1);const advance=clamp(progress,0,1);
 if(ctx&&ambientGain&&ambientFilter){ambientGain.gain.setTargetAtTime(save.settings.sfx&&!paused?(depth>=0?.018:.008):0,ctx.currentTime,.3);ambientFilter.frequency.setTargetAtTime(depth<0?1600:world===4?200:450,ctx.currentTime,.4)}
 // Keep the soundtrack behind the action, with only a slight pace lift.
 const rate=.98+advance*.008+(frenzy?.004:0);musicVolume=paused?.07:depth>=0?.15:.18;
 musicCutoff=clamp([11000,9000,9800,10500,8400,8600][desiredWorld]+advance*500-Math.max(0,depth-100)*2,3800,16500);
 if(ctx&&musicGain)musicGain.gain.setTargetAtTime(musicVolume*save.volume.music/100,ctx.currentTime,.25);
 if(ctx&&voice){
  if(Math.abs(voice.rate-rate)>.001){remember(voice);voice.offset=offsets.get(voice.world)||0;voice.started=ctx.currentTime;voice.rate=rate;voice.source.playbackRate.setTargetAtTime(rate,ctx.currentTime,.8)}
  voice.filter.frequency.setTargetAtTime(musicCutoff,ctx.currentTime,.7);
 }
 musicRate=rate;
 if(save.settings.music&&save.volume.music>0&&ctx&&canPlayAudio()){if(!loading.has(desiredWorld)&&!buffers.has(desiredWorld))loadMusic(desiredWorld);if(buffers.has(desiredWorld)&&voice?.world!==desiredWorld)syncAudio();
  // Warm the next tune near the boundary without decoding every world at boot.
  if(advance>.7)loadMusic((desiredWorld+1)%tracks.length);
 }
}
export function audioStatus(){return {rewardReady:!!rewardBuffer,contextState:ctx?.state||'uninitialized',musicEnabled:save.settings.music,musicReady:buffers.has(desiredWorld),musicPlaying:!!voice&&ctx?.state==='running',world:desiredWorld,playingWorld:voice?.world,duration:voice?.source.buffer?.duration||0,volume:musicVolume,rate:musicRate,decodedTracks:buffers.size,error:musicError}}
export function effect(kind:string,strength=1){if(!save.settings.sfx||!ctx||!effectsGain||!canPlayAudio()||ctx.state!=='running')return;const t=ctx.currentTime;
 if(kind==='splash'||kind==='entry'||kind.startsWith('warning:'))lastImpact=t;
 if(kind==='combo'&&t-lastImpact<.3)return;
 if(kind==='gem'||kind==='splash'||kind==='entry'){playCalmEffect(ctx,kind==='entry'?'splash':kind,strength,t,effectsGain,kind==='entry');return}
 if(kind==='combo'||kind==='win'||kind==='power'){if(!rewardBuffer){loadReward();return}if(t-lastReward<.24)return;lastReward=t;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=rewardBuffer;source.playbackRate.value=kind==='win'?.92:kind==='power'?1.05:1;gain.gain.value=kind==='combo'?.1:.14;source.connect(gain);gain.connect(effectsGain);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(t);return}
 if(kind.startsWith('warning:')||kind.startsWith('ability:')){
  if(kind.startsWith('warning:')){if(t-lastWarning<.15)return;lastWarning=t}
  const duration=kind.includes('pulse')?.32:kind.includes('boss')?.4:.19,buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(i/data.length*Math.PI)*Math.pow(1-i/data.length,1.5);
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;
  if(kind==='ability:cutter'){
   filter.type='lowpass';filter.Q.value=.55;
   filter.frequency.setValueAtTime(1400,t);filter.frequency.exponentialRampToValueAtTime(650,t+duration);
   gain.gain.value=.045;
  }else{
   filter.type='bandpass';filter.frequency.value=kind.includes('boss')?150:kind.includes('shark')?260:kind.includes('gate')?1450:kind.includes('anchor')?1800:kind.includes('vent')?320:kind.includes('pulse')?330:kind.includes('guard')?1200:950;
   filter.Q.value=kind.includes('pulse')?4:1.3;gain.gain.value=.1;
  }
  source.connect(filter);filter.connect(gain);gain.connect(effectsGain);source.start(t);return;
 }
 if(kind==='hit'){const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.25),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=550;gain.gain.value=.12;noise.connect(filter);filter.connect(gain);gain.connect(effectsGain);noise.start(t);return}
}
