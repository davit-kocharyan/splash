type EffectState={lastGem:number;lastSplash:number;lastGemCollected:number;gemStep:number;water?:AudioBuffer};
const states=new WeakMap<BaseAudioContext,EffectState>();
/** Soft attacks, restrained pitch and bounded overlap keep dense pickups comfortable. */
export function playCalmEffect(ctx:BaseAudioContext,kind:'gem'|'splash',strength=1,at=ctx.currentTime,destination:AudioNode=ctx.destination,entry=false){
 let state=states.get(ctx);if(!state){state={lastGem:-Infinity,lastSplash:-Infinity,lastGemCollected:-Infinity,gemStep:0};states.set(ctx,state)}
 if(kind==='gem'){
  const consecutive=at-state.lastGemCollected<=.75;state.lastGemCollected=at;
  if(at-state.lastGem<.085)return false;state.lastGem=at;state.gemStep=consecutive?state.gemStep+1:0;
  const steps=[0,2,4,7,9,7,4,2],pitch=680*Math.pow(2,steps[state.gemStep%steps.length]/12);
  const tone=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  tone.type='sine';tone.frequency.setValueAtTime(pitch,at);tone.frequency.exponentialRampToValueAtTime(pitch*.99,at+.13);
  filter.type='lowpass';filter.frequency.value=1500;filter.Q.value=.35;
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(.015,at+.014);gain.gain.exponentialRampToValueAtTime(.0001,at+.16);
  tone.connect(filter);filter.connect(gain);gain.connect(destination);tone.onended=()=>{tone.disconnect();filter.disconnect();gain.disconnect()};tone.start(at);tone.stop(at+.18);return true;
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
