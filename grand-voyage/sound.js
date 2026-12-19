// An original 6/8 score. Everything, including the surf and percussion, is
// synthesized locally. All layers share a clock even when faded out.
export let audible=false
const step=.198
const harmony=[
  [50,53,57,62],[46,50,53,57],[48,52,55,60],[43,46,50,55],
  [46,50,53,58],[53,57,60,65],[48,52,55,60],[45,49,52,57],
  [50,53,57,62],[48,52,55,60],[46,50,53,58],[53,57,60,65],
  [43,46,50,55],[50,53,57,62],[45,49,52,57],[50,54,57,62]
]
const calls=[
  [69,0,72,74,0,77],[74,0,0,70,69,65],[67,0,64,67,72,0],[70,0,67,62,0,0],
  [65,69,70,74,0,77],[76,0,72,69,0,65],[67,72,76,79,0,76],[73,0,0,69,0,0],
  [74,0,77,81,0,79],[76,0,72,67,0,64],[65,0,70,74,0,70],[69,72,77,81,0,0],
  [79,0,74,70,0,67],[69,0,65,62,0,65],[64,69,73,76,73,69],[74,0,0,0,0,0]
]
const mixes={
  // strings, horn, drums, harp, ocean, upper brass
  harbour:[.29,.09,.12,.68,.94,0],
  passage:[.96,.87,.9,.48,.84,.22],
  island:[.55,.4,.35,.69,.61,.05],
  journal:[.26,.07,.06,.54,.38,0],
  memory:[.22,0,0,.94,.58,0],
  treasure:[.93,.92,.84,.55,.74,.9]
}
const buses=['strings','horn','drums','harp','sea','brass']
let ctx,master,room,noise,origin,clock,tail,scheduled=0,lastCue=-Infinity
let chapter='harbour',reading=false,revision=0
const bus={},waves={}
const frequency=n=>440*Math.pow(2,(n-69)/12)
function setup(){
  ctx=new AudioContext()
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-14;limiter.ratio.value=5;limiter.attack.value=.005;limiter.release.value=.18
  master=ctx.createGain();master.gain.value=0
  master.connect(limiter).connect(ctx.destination)
  room=ctx.createConvolver()
  const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.55),ctx.sampleRate)
  for(let ch=0;ch<2;ch++){
    const v=impulse.getChannelData(ch)
    for(let i=0;i<v.length;i++)v[i]=(Math.random()*2-1)*Math.pow(1-i/v.length,3.1)
  }
  room.buffer=impulse
  const wet=ctx.createGain();wet.gain.value=.24
  room.connect(wet).connect(master)
  for(const name of buses){
    const g=bus[name]=ctx.createGain()
    g.gain.value=0;g.connect(master)
    if(name!=='sea')g.connect(room)
  }
  for(const [name,partials] of Object.entries({
    horn:[0,1,.76,.45,.23,.12,.065,.023],
    brass:[0,1,.58,.67,.4,.28,.2,.1,.07,.024],
    strings:[0,1,.48,.25,.26,.22,.12,.11,.08,.07,.04,.032,.025],
    harp:[0,1,.27,.34,.06,.05,.08]
  }))waves[name]=ctx.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials))
  noise=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  // Independent, overlapping swells across the stereo field.
  for(const side of [-1,1]){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    const pan=ctx.createStereoPanner(),swell=ctx.createOscillator(),depth=ctx.createGain()
    source.buffer=noise;source.loop=true;source.playbackRate.value=side===1? .91:1
    filter.type='lowpass';filter.frequency.value=side===1?1050:630
    gain.gain.value=.143;pan.pan.value=.68*side
    swell.frequency.value=side===1? .156:.217;depth.gain.value=.093
    swell.connect(depth).connect(gain.gain)
    source.connect(filter).connect(gain).connect(pan).connect(bus.sea)
    swell.start();source.start(0,side===1?3:0)
  }
  origin=ctx.currentTime+.12
  applyMix()
}
function applyMix(){
  if(!ctx)return
  const levels=mixes[reading?'journal':chapter]
  buses.forEach((name,i)=>{
    const gain=bus[name].gain
    gain.cancelScheduledValues(ctx.currentTime)
    gain.setTargetAtTime(levels[i],ctx.currentTime,reading? .18:.44)
  })
}
export function score(section){
  if(section===chapter)return
  chapter=section
  applyMix()
}
export function journal(open){
  reading=open;applyMix()
}
function voice(kind,pitch,t,duration,volume,attack=.025,pan=0,cents=0){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),panner=ctx.createStereoPanner()
  if(waves[kind])osc.setPeriodicWave(waves[kind])
  osc.frequency.value=frequency(pitch);osc.detune.value=cents
  const g=gain.gain
  g.setValueAtTime(.0001,t);g.linearRampToValueAtTime(volume,t+attack)
  g.exponentialRampToValueAtTime(volume*.63,t+duration*.52)
  g.exponentialRampToValueAtTime(.0001,t+duration)
  panner.pan.value=pan
  osc.connect(gain).connect(panner).connect(bus[kind]||master)
  osc.start(t);osc.stop(t+duration+.01)
}
function rush(t,cutoff,length,volume,dest){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=ctx.createGain()
  source.buffer=noise;filter.type='lowpass'
  filter.frequency.setValueAtTime(cutoff,t)
  filter.frequency.exponentialRampToValueAtTime(cutoff*.24,t+length)
  out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(volume,t+.008)
  out.gain.exponentialRampToValueAtTime(.0001,t+length)
  source.connect(filter).connect(out).connect(dest)
  source.start(t,Math.random()*3,length)
}
function drum(t,power,cannon=false){
  const dest=cannon?master:bus.drums
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  const length=cannon?1.28:.59
  osc.frequency.setValueAtTime(cannon?122:149,t)
  osc.frequency.exponentialRampToValueAtTime(cannon?39:65,t+.13)
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(power,t+.007)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(gain).connect(dest);osc.start(t);osc.stop(t+length)
  rush(t,cannon?1650:740,cannon?1.78:.21,power*(cannon?1.6:.65),dest)
}
function gull(t){
  for(let j=0;j<2;j++){
    const start=t+j*.31
    const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
    osc.frequency.setValueAtTime(840,start)
    osc.frequency.linearRampToValueAtTime(1260-85*j,start+.08)
    osc.frequency.exponentialRampToValueAtTime(705,start+.255)
    gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(.016,start+.073)
    gain.gain.exponentialRampToValueAtTime(.0001,start+.26)
    pan.pan.value=-.47
    osc.connect(gain).connect(pan).connect(bus.sea)
    osc.start(start);osc.stop(start+.27)
  }
}
function arrange(t,n){
  const bar=Math.floor(n/12)%harmony.length,k=n%12,c=harmony[bar],down=k%6===0
  if(k===0){
    voice('strings',c[0]-12,t,step*13,.105,.12,-.1)
    for(const j of [1,2,3]){
      voice('strings',c[j],t,step*13,.039,.21,-.37,4)
      voice('strings',c[j],t,step*13,.039,.24,.4,-5)
    }
    if(bar===0&&chapter==='harbour')gull(t+.45)
  }
  if(k%2===0){
    const pitch=calls[bar][k/2]
    if(pitch){
      const sustain=calls[bar][k/2+1]===0
      voice('horn',pitch-12,t,sustain? .95:.42,.13,.058,.18)
      voice('brass',pitch,t,sustain? .91:.41,.069,.048,-.12)
      if(down)voice('harp',pitch,t,1.5,.067,.009,.22)
    }
  }
  const arpeggio=[0,2,3,1,2,3,0,2,1,3,2,1]
  if(k%2===0||k===3||k===9){
    voice('harp',c[arpeggio[k]]+12,t,1.08,down? .097:.061,.009,k<6?-.34:.31)
  }
  if([0,2,3,5,6,7,9,11].includes(k))voice('strings',c[arpeggio[k]],t,.21,down? .112:.061,.012,-.26)
  if(down||k===9||k===5)drum(t,down? .24:.104)
  if(k===3||k===9)rush(t,3300,.19,.097,bus.drums)
  if(bar%4===3&&k>=10)for(let j=0;j<2;j++)rush(t+j*step*.5,2800,.13,.06+j*.03,bus.drums)
}
// Schedule ahead on the audio clock so GPU frame time cannot change tempo.
function schedule(){
  const now=ctx.currentTime
  scheduled=Math.max(scheduled,Math.ceil((now-origin)/step))
  while(origin+scheduled*step<now+.4){
    arrange(origin+scheduled*step,scheduled)
    scheduled++
  }
}
export function pulse(){
  if(!audible||reading||ctx.state!=='running'||chapter==='memory')return 0
  const elapsed=ctx.currentTime-origin
  if(elapsed<0)return 0
  const beat=Math.floor(elapsed/(step*3))
  return Math.exp(-8*(elapsed%(step*3)))*(beat%2===0?1:.42)*(chapter==='harbour'? .36:1)
}
export function chime(arrival=false){
  if(!audible||ctx.state!=='running')return
  const now=ctx.currentTime
  if(!arrival){voice('bell',81,now,.15,.047,.009);return}
  if(now-lastCue<.95)return
  lastCue=now
  const next=Math.ceil((now-origin)/step)
  const t=origin+next*step
  const c=harmony[Math.floor(next/12)%harmony.length]
  drum(t,.21,true)
  c.forEach((n,j)=>voice('bell',n+24,t+j*.083,1.15,.062,.012))
}
export async function enable(value){
  if(!value&&!ctx)return
  if(!ctx)setup()
  audible=value
  try{await visibility()}catch(error){audible=false;throw error}
}
export async function visibility(){
  if(!ctx)return
  const ticket=++revision
  clearInterval(clock);clearTimeout(tail)
  const gain=master.gain
  gain.cancelScheduledValues(ctx.currentTime)
  if(!audible||document.hidden){
    gain.setTargetAtTime(0,ctx.currentTime,.019)
    if(document.hidden)await ctx.suspend()
    else tail=setTimeout(()=>{if(ticket===revision)ctx.suspend()},130)
    return
  }
  await ctx.resume()
  if(ticket!==revision)return
  gain.setTargetAtTime(.57,ctx.currentTime,.07)
  schedule();clock=setInterval(schedule,85)
}
export function uncork(){
  if(!audible||ctx.state!=='running')return
  const t=ctx.currentTime
  const pop=ctx.createOscillator(),gain=ctx.createGain()
  pop.frequency.setValueAtTime(320,t)
  pop.frequency.exponentialRampToValueAtTime(930,t+.065)
  gain.gain.setValueAtTime(.095,t)
  gain.gain.exponentialRampToValueAtTime(.001,t+.11)
  pop.connect(gain).connect(master)
  pop.start(t);pop.stop(t+.12)
  rush(t+.1,3100,.35,.038,master)
}
