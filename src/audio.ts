import {save} from './data';
// Music and effects share the context unlocked by the player's first gesture.
// This avoids a second HTMLMediaElement autoplay gate on iOS Safari.
let ctx:AudioContext|undefined;
let musicBuffer:AudioBuffer|undefined,musicGain:GainNode|undefined,musicSource:AudioBufferSourceNode|undefined;
let ambient:AudioBufferSourceNode|undefined,ambientGain:GainNode|undefined,ambientFilter:BiquadFilterNode|undefined,lastWarning=-10;
let musicLoading=false,musicError='',musicOffset=0,musicStarted=0,musicVolume=.24,musicRate=1;

function stopMusic(){
 if(!ctx||!musicSource)return;
 musicOffset=(musicOffset+(ctx.currentTime-musicStarted)*musicRate)%(musicBuffer?.duration||1);
 musicSource.stop();musicSource.disconnect();musicSource=undefined;
}
let soundtrackDownload:Promise<ArrayBuffer>|undefined;
export function preloadMusic(){
 if(!soundtrackDownload)soundtrackDownload=fetch('/music.m4a').then(response=>{if(!response.ok)throw new Error('Soundtrack download failed');return response.arrayBuffer()}).catch(error=>{soundtrackDownload=undefined;throw error});
 return soundtrackDownload;
}
function loadMusic(){
 if(!ctx||musicBuffer||musicLoading)return;
 const context=ctx;musicLoading=true;musicError='';
 void preloadMusic().then(bytes=>context.decodeAudioData(bytes.slice(0))).then(buffer=>{musicBuffer=buffer;musicLoading=false;syncAudio()})
 .catch(()=>{musicLoading=false;musicError='Soundtrack could not load. Tap a control to retry.'});
}
export function initAudio(){
 if(!ctx)try{
  ctx=new AudioContext();musicGain=ctx.createGain();musicGain.gain.value=musicVolume;musicGain.connect(ctx.destination);
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0);let previous=0;for(let i=0;i<samples.length;i++){previous=(previous+(Math.random()*2-1)*.025)/1.025;samples[i]=previous}ambient=ctx.createBufferSource();ambient.buffer=noise;ambient.loop=true;ambientFilter=ctx.createBiquadFilter();ambientFilter.type='lowpass';ambientFilter.frequency.value=450;ambientGain=ctx.createGain();ambientGain.gain.value=0;ambient.connect(ambientFilter);ambientFilter.connect(ambientGain);ambientGain.connect(ctx.destination);ambient.start();
  ctx.addEventListener('statechange',()=>{if(ctx?.state==='running')syncAudio()});
 }catch{return}
 // iOS may report an interrupted context after a phone call or app switch.
 if(ctx.state!=='running'&&ctx.state!=='closed')void ctx.resume().then(syncAudio).catch(()=>{});
 syncAudio();
}
export function syncAudio(){
 if(!ctx)return;if(ambientGain&&!save.settings.sfx)ambientGain.gain.value=0;
 if(!save.settings.music){stopMusic();return}
 loadMusic();
 if(!musicBuffer||!musicGain||musicSource||ctx.state!=='running')return;
 musicSource=ctx.createBufferSource();musicSource.buffer=musicBuffer;musicSource.loop=true;musicSource.playbackRate.value=musicRate;musicSource.connect(musicGain);
 musicStarted=ctx.currentTime;musicSource.start(0,musicOffset%musicBuffer.duration);
}
export function soundscape(depth:number,frenzy:boolean,paused=false,world=0){
 if(ctx&&ambientGain&&ambientFilter){ambientGain.gain.setTargetAtTime(save.settings.sfx&&!paused?(depth>=0?.018:.008):0,ctx.currentTime,.3);ambientFilter.frequency.setTargetAtTime(depth<0?1600:world===4?200:450,ctx.currentTime,.4)}
 const rate=frenzy?1.08:1;musicVolume=paused?.1:depth>=0?.21:.29;
 if(ctx&&musicGain)musicGain.gain.setTargetAtTime(musicVolume,ctx.currentTime,.12);
 if(ctx&&musicSource&&musicRate!==rate){
  musicOffset=(musicOffset+(ctx.currentTime-musicStarted)*musicRate)%(musicBuffer?.duration||1);musicStarted=ctx.currentTime;
  musicSource.playbackRate.setValueAtTime(rate,ctx.currentTime);
 }
 musicRate=rate;
}
export function audioStatus(){return {contextState:ctx?.state||'uninitialized',musicEnabled:save.settings.music,musicReady:!!musicBuffer,musicPlaying:!!musicSource&&ctx?.state==='running',duration:musicBuffer?.duration||0,volume:musicVolume,error:musicError}}
export function effect(kind:string){if(!save.settings.sfx||!ctx)return;const t=ctx.currentTime;
 if(kind.startsWith('warning:')||kind.startsWith('ability:')){
  if(kind.startsWith('warning:')){if(t-lastWarning<.15)return;lastWarning=t}
  const duration=kind.includes('pulse')?.32:kind.includes('boss')?.4:.19,buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(i/data.length*Math.PI)*Math.pow(1-i/data.length,1.5);
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type=kind.includes('cutter')?'highpass':'bandpass';filter.frequency.value=kind.includes('boss')?150:kind.includes('shark')?260:kind.includes('gate')?1450:kind.includes('vent')?720:kind.includes('pulse')?330:kind.includes('guard')?1200:950;filter.Q.value=kind.includes('pulse')?4:1.3;gain.gain.value=.1;source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();return;
 }
 if(kind==='splash'||kind==='hit'){const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.25),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();noise.buffer=buffer;filter.type='lowpass';filter.frequency.value=kind==='splash'?1800:550;gain.gain.value=.12;noise.connect(filter);filter.connect(gain);gain.connect(ctx.destination);noise.start(t);return}const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);const f=kind==='gem'?900:kind==='power'?640:1100;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+.12);g.gain.setValueAtTime(kind==='gem'?.045:.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.start(t);o.stop(t+.23)}
