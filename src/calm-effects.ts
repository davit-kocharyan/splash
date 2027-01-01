type EffectState={lastGem:number;lastSplash:number;lastGemCollected:number;phrase:number;note:number;remaining:number[];voices:PeriodicWave[];water?:AudioBuffer};
const states=new WeakMap<BaseAudioContext,EffectState>();
// Small pitch contours share a scale, so successive phrases can answer one another.
const gemPhrases=[
 {notes:[2,4,2,0],voice:0}, {notes:[-3,0,4,2,-3],voice:1},
 {notes:[4,2,-3,0],voice:2}, {notes:[-5,-3,2],voice:0},
 {notes:[2,0,-5,-3],voice:2}, {notes:[-3,2,4,0,2],voice:1}
];
function nextGemPhrase(state:EffectState){
 if(!state.remaining.length)state.remaining=gemPhrases.map((_,i)=>i);
 const available=state.remaining.filter(i=>i!==state.phrase);
 const choice=available[Math.floor(Math.random()*available.length)];
 state.remaining.splice(state.remaining.indexOf(choice),1);
 state.phrase=choice;state.note=0;
}
/** Soft attacks, restrained pitch and bounded overlap keep dense pickups comfortable. */
export function playCalmEffect(ctx:BaseAudioContext,kind:'gem'|'splash',strength=1,at=ctx.currentTime,destination:AudioNode=ctx.destination,entry=false){
 let state=states.get(ctx);if(!state){state={lastGem:-Infinity,lastSplash:-Infinity,lastGemCollected:-Infinity,phrase:-1,note:0,remaining:[],voices:[]};states.set(ctx,state)}
 if(kind==='gem'){
  const consecutive=at-state.lastGemCollected<=.75;state.lastGemCollected=at;
  const interval=at-state.lastGem;
  if(interval<.085)return false;
  state.lastGem=at;
  let pitch=680,peak=.015,attack=.014,release=.16,cutoff=1500;
  const tone=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  if(consecutive){
   if(state.phrase<0||state.note>=gemPhrases[state.phrase].notes.length)nextGemPhrase(state);
   const {notes,voice}=gemPhrases[state.phrase];
   const step=notes[state.note++],ending=state.note===notes.length;
   pitch*=2**(step/12);attack=.012+voice*.003;
   release=Math.min(.19,.085+interval*.22+(ending?.024:0));
   peak=ending?.011:.013;cutoff=[1450,1250,1700][voice];
   // Gentle changes of overtone give each phrase its own rounded pluck.
   if(!state.voices[voice])state.voices[voice]=ctx.createPeriodicWave(
    new Float32Array(4),new Float32Array([0,1,[.12,.045,.19][voice],[.025,.055,.012][voice]]));
   tone.setPeriodicWave(state.voices[voice]);
  }else if(state.phrase>=0){
   state.note=gemPhrases[state.phrase].notes.length;
  }
  tone.frequency.setValueAtTime(pitch,at);tone.frequency.exponentialRampToValueAtTime(pitch*.99,at+release*.8);
  filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,at);filter.Q.value=.35;
  if(consecutive)filter.frequency.exponentialRampToValueAtTime(cutoff*.7,at+release);
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(peak,at+attack);gain.gain.exponentialRampToValueAtTime(.0001,at+release);
  tone.connect(filter);filter.connect(gain);gain.connect(destination);
  tone.onended=()=>{tone.disconnect();filter.disconnect();gain.disconnect()};
  tone.start(at);tone.stop(at+release+.02);return true;
 }
 if(at-state.lastSplash<.22)return false;state.lastSplash=at;
 if(!state.water){
  const water=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.48),ctx.sampleRate),data=water.getChannelData(0);let smooth=0;
  for(let i=0;i<data.length;i++){smooth=smooth*.55+(Math.random()*2-1)*.45;data[i]=smooth}state.water=water;
 }
 const amount=Math.max(.35,Math.min(1.6,Number.isFinite(strength)?strength:1)),duration=.26+amount*.06;
 const source=ctx.createBufferSource(),low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=state.water;
 high.type='highpass';high.frequency.value=110;high.Q.value=.35;
 low.type='lowpass';low.Q.value=.45;low.frequency.setValueAtTime((entry?620:900)+amount*200,at);low.frequency.exponentialRampToValueAtTime(550,at+duration);
 gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(.04+amount*.012,at+.025);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 source.connect(high);high.connect(low);low.connect(gain);gain.connect(destination);source.onended=()=>{source.disconnect();high.disconnect();low.disconnect();gain.disconnect()};source.start(at,Math.random()*.04);source.stop(at+duration+.02);return true;
}
