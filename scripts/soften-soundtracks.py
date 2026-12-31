"""Remaster the game's existing original loops; requires numpy/scipy and macOS afconvert.

Usage: python soften-soundtracks.py --sources /path/to/work/world-music
Original inputs remain untouched. The opening source is public/music.wav.
"""
from pathlib import Path
import argparse,json,subprocess,wave
import numpy as np
from scipy import signal,ndimage

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--sources',type=Path,required=True)
args=parser.parse_args()
public=Path(__file__).resolve().parents[1]/'public'
output=args.sources/'calm';output.mkdir(exist_ok=True)
tracks=[('coral',public/'music.wav','music.m4a'),*[(world,args.sources/f'{world}-loop.wav',f'music-{world}.m4a')for world in ['ships','kelp','frozen','volcanic','atlantis']]]
report=[]
for world,source,filename in tracks:
 with wave.open(str(source),'rb')as f:
  rate,channels,width=f.getframerate(),f.getnchannels(),f.getsampwidth()
  if width!=2:raise ValueError('Expected original PCM16 loops')
  data=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').reshape(-1,channels).astype(np.float64)/32768
 # Circular padding preserves the already prepared seam while estimating time/frequency medians.
 pad=8192;padded=np.pad(data,((pad,pad),(0,0)),mode='wrap')
 spectra=[]
 for channel in range(channels):
  freq,_,z=signal.stft(padded[:,channel],rate,nperseg=2048,noverlap=1536,boundary='zeros');spectra.append(z)
 z=np.stack(spectra);magnitude=np.sqrt(np.mean(np.abs(z)**2,axis=0))
 harmonic=ndimage.median_filter(magnitude,size=(1,31),mode='reflect')
 percussive=ndimage.median_filter(magnitude,size=(21,1),mode='reflect')
 hmask=harmonic**2/(harmonic**2+percussive**2+1e-16)
 hmask=ndimage.gaussian_filter(hmask,sigma=(.8,.65))
 # Preserve low musical body and sustained notes; soften broadband upper-mid/high transients.
 amount=np.interp(freq,[0,350,1000,2500,5000,rate/2],[.96,.94,.72,.43,.30,.30])
 if world=='atlantis':amount=np.interp(freq,[0,350,1000,2500,5000,rate/2],[.95,.92,.62,.28,.20,.20])
 shelf_db=np.interp(freq,[0,800,2200,6500,10000,rate/2],[0,0,-1.0,-2.8,-6,-12])
 mask=(amount[:,None]+(1-amount[:,None])*hmask)*10**(shelf_db[:,None]/20)
 restored=[]
 for channel in range(channels):
  _,audio=signal.istft(z[channel]*mask,rate,nperseg=2048,noverlap=1536,boundary=True)
  restored.append(audio[pad:pad+len(data)])
 calm=np.column_stack(restored)
 # Restrain peaks and loudness without lifting a quiet passage back up after attenuation.
 rms=float(np.sqrt(np.mean(calm**2)));peak=float(np.max(np.abs(calm)))
 calm*=min(1,.105/max(rms,1e-9),.78/max(peak,1e-9))
 edge=min(round(rate*.003),len(calm)//2);fade=np.sin(np.linspace(0,np.pi/2,edge))**2;calm[:edge]*=fade[:,None];calm[-edge:]*=fade[::-1,None]
 wav=output/f'{world}-calm.wav'
 with wave.open(str(wav),'wb')as f:
  f.setnchannels(channels);f.setsampwidth(2);f.setframerate(rate);f.writeframes(np.round(np.clip(calm,-1,1)*32767).astype('<i2').tobytes())
 encoded=output/filename
 subprocess.run(['/usr/bin/afconvert',str(wav),str(encoded),'-f','m4af','-d','aac ','-b','128000','-q','127'],check=True,capture_output=True)
 encoded.replace(public/filename);(public/filename).chmod(0o644)
 band=signal.butter(3,[2000,min(10000,rate*.45)],fs=rate,btype='bandpass',output='sos')
 def metrics(audio):
  high=signal.sosfilt(band,audio,axis=0);size=round(rate*.01);trim=high[:len(high)//size*size].reshape(-1,size,channels);energy=np.sqrt(np.mean(trim**2,axis=(1,2)));return{'rms':float(np.sqrt(np.mean(audio**2))),'peak':float(np.max(np.abs(audio))),'highRms':float(np.sqrt(np.mean(high**2))),'highAttack99':float(np.quantile(np.maximum(0,np.diff(energy)),.99))}
 before,after=metrics(data),metrics(calm)
 entry={'world':world,'seconds':len(data)/rate,'sampleRate':rate,'before':before,'after':after,'highBandDb':float(20*np.log10(after['highRms']/max(before['highRms'],1e-9)))}
 report.append(entry);print(json.dumps(entry),flush=True)
(output/'report.json').write_text(json.dumps(report,indent=2))
