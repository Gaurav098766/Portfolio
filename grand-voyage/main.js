import {makeMessage} from './message.js'
import {wind} from './effects.js'
import {makeHistory} from './log.js'
import {story} from './stories.js'
import {makeScene,intercept} from './sea.js'
import flagArt from './art/straw-hat.png'
import {ports,email,github,linkedin} from './ports.js'
import * as audio from './sound.js'

const $=s=>document.querySelector(s)
const dialog=$('dialog'),paper=$('#paper'),canvas=$('#ocean'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const number=i=>String(i+1).padStart(2,'0')
const link=(label,href)=>'<a target="_blank" rel="noopener" href="'+href+'">'+label+' ↗</a>'
const compass='<svg aria-hidden="true"><use href="#star"/></svg>'
let current=-1,scene,failed=false,paused=false,progress=0,time=0,raf,tick,turn=0,tilt=0,drag
let slow=0,toastTimer
const flags=[true,true,true,false],visited=new Set()
try{for(const n of JSON.parse(localStorage.getItem('visited-ports')||'[]'))visited.add(n)}catch{}
function notify(msg){
  clearTimeout(toastTimer);$('#notice').textContent=msg
  toastTimer=setTimeout(()=>$('#notice').textContent='',3000)
}
function saveVisit(){
  visited.add(current)
  try{localStorage.setItem('visited-ports',JSON.stringify([...visited]))}catch{}
}
const feature=$('#feature'),log=$('#history'),cover=$('#cover'),incoming=$('#incoming')
const career=makeHistory(log),air=wind($('#wind'))
const clamp=n=>Math.max(0,Math.min(1,n))
function fade(x,a,b){
  const k=clamp((x-a)/(b-a))
  return k*k*(3-2*k)
}
let observedHash=location.hash
let stages=[],total=0,logTop=0,logBottom=0,shown=-1,position=0,speed=0,windTime=0,rendered=false
const reduced=()=>motion.matches||paused
function seek(y){
  position=y
  scrollTo(0,Math.round(y))
  sync()
}
const message=makeMessage($('#message'),seek,reduced,audio.uncork)
const rail=$('#stops')
rail.innerHTML=ports.map((p,i)=>`<a href="#${p.slug}" aria-label="${p.name}" title="${p.name}"><span>${number(i)}</span></a>`).join('')
const markers=[...rail.children]
const cards=ports.map((p,i)=>{
  const el=document.createElement('div')
  el.className='slide'
  el.innerHTML=story(i,p,email,github)
  feature.append(el)
  return el
})
function measure(){
  const h=innerHeight
  log.hidden=false
  career.measure()
  feature.hidden=false
  let start=0
  stages=ports.map((p,i)=>{
    if(i===9){
      logTop=start
      logBottom=logTop+log.offsetHeight+h*.86
      start=message.measure(logBottom)
    }
    const card=cards[i]
    card.hidden=false
    const spill=Math.max(0,card.offsetHeight-h*(innerWidth<=h ? .68 : .74))
    card.hidden=true
    const dock=start+h*(i===0?1.48:1.17),end=dock+h*(i===9 ? .87 : 1.04)+spill
    const stage={start,dock,end,spill}
    start=end
    return stage
  })
  total=start
  $('#distance').style.height=Math.ceil(total+h)+'px'
  air.resize()
  if(!failed)scene.resize()
}
function show(el,alpha,x=0,y=0,s=1,r=0){
  el.hidden=alpha<=.001
  if(el.hidden)return
  el.style.opacity=alpha
  el.style.transform=`translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${s})`
}
function hashAt(y){
  if(y<stages[0].dock*.48)return 'home'
  if(y>=logTop&&y<logBottom)return 'experience'
  if(y>=logBottom&&y<stages[9].start)return y<message.sighting+innerHeight*.49?'bottle':'resume'
  return ports[stages.findIndex(a=>a.end>y)]?.slug||'treasure'
}
function fallback(){
  failed=true
  canvas.hidden=true
  $('#fallback').hidden=false
  notify('Illustrated voyage · WebGL unavailable')
}
function paint(y,dt){
  const h=innerHeight,w=innerWidth,tall=w<=h,muteMotion=reduced()
  const letter=message.update(y,failed)
  const timeline=y>=logTop&&y<logBottom
  document.body.classList.toggle('inLog',timeline)
  let i=stages.findIndex(a=>y<a.end)
  if(i===-1)i=9
  if(timeline)i=8
  const {start,dock,end,spill}=stages[i]
  const f=clamp((y-start)/(dock-start)),hold=clamp((y-dock)/(end-dock))
  const hero=i===0?1-fade(f,.02,.42):0
  const entry=fade(f,.69,1)
  const leave=i===9?0:fade(hold,.80,1)
  const read=entry*(1-leave)
  const side=i%2?-1:1
  audio.score(timeline||letter?'memory':i===9?'treasure':hero>.7?'harbour':read>.45?'island':'passage')
  const beat=muteMotion?0:audio.pulse()
  const kickoff=muteMotion?0:hero*Math.sin(Math.PI*clamp((time-launch)/3.2))
  if(video&&radioSide!==side){
    radioSide=side
    radio.classList.toggle('left',!tall&&side<0)
  }
  const shipShift=letter?(tall?0:-.016*letter.enter):tall?0:hero*.196+side*read*.20
  const lift=letter&&tall?.19*letter.enter:tall?hero*.174+read*.193:0
  progress=muteMotion?(f<.52?0:1):f
  if(i!==current){
    current=i
    if(!failed)scene.select(i)
    turn=tilt=0
    incoming.innerHTML='<small>Land ho! &nbsp; / &nbsp; '+number(i)+'</small><strong>'+ports[i].name+'</strong>'
    $('#world').style.setProperty('--side',side)
  }
  if(read>.5&&shown!==i&&!timeline){
    markers[i].classList.add("visited")
    shown=i;saveVisit()
    if(rendered)audio.chime(true)
  }
  const mark=timeline?'experience':hashAt(y)
  if(rendered&&location.hash===observedHash&&Math.abs(scrollY-y)<2&&location.hash!=='#'+mark&&(location.hash||mark!=='home')){
    history.replaceState(null,'','#'+mark);observedHash=location.hash
  }
  const title=letter?'Résumé':timeline?'My journey':hero>.1?'Backend & AI Engineer':ports[i].name
  const caption=mark==='bottle'?'Open sea':letter?'My résumé':timeline?'Captain’s log':hero>.1?'Open sea':number(i)+' / '+ports[i].name
  if($('#reading').textContent!==caption){
    $('#reading').textContent=caption
    document.title='Gaurav Sharma · '+title
    markers.forEach((el,n)=>{
      el.classList.toggle('visited',visited.has(n))
      if(n===i&&hero<.1&&!timeline&&!letter)el.setAttribute('aria-current','step')
      else el.removeAttribute('aria-current')
    })
  }
  $('#bearing').textContent=Math.round(y/total*100)+'%'
  rail.style.setProperty('--pct',y/total*100+'%')
  show(cover,hero,muteMotion?0:(hero-1)*w*.22,0,1,muteMotion?0:(hero-1)*5)
  const flash=fade(f,.31,.52)*(1-fade(f,.59,.78))
  show(incoming,flash,0,muteMotion?0:(.55-f)*h*.48,muteMotion?1:.58+flash*(.42+.035*beat),-5)
  feature.hidden=read<.005
  feature.classList.toggle('east',side===-1)
  for(let j=0;j<cards.length;j++)cards[j].hidden=i!==j||feature.hidden
  if(!feature.hidden){
    const card=cards[i],scale=muteMotion?1:.78+.22*read
    const v=spill*(.5-fade(hold,.08,.74))
    show(card,read,muteMotion?0:-side*(1-read)*w*.22,v+(muteMotion?0:(1-entry-leave)*85),scale,muteMotion?0:side*(read-1)*6)
    card.style.setProperty('--path',clamp((hold+.1)*1.55))
    card.querySelectorAll('.career-strip button').forEach((item,n)=>item.classList.toggle('lit',hold>=.09*n||muteMotion))
    card.querySelectorAll('.strip>div').forEach((item,n)=>item.classList.toggle('lit',hold>.18*n||muteMotion))
  }
  const top=logTop+h*.92-y
  const veil=timeline?fade(y,logTop,logTop+h*.55)*(1-fade(y,logBottom-h*.48,logBottom)):0
  show(log,timeline?1:0,0,top)
  if(timeline)career.update(top,muteMotion)
  $('#world').style.setProperty('--veil',veil)
  $('#world').style.setProperty('--intro',hero)
  const surge=muteMotion?0:Math.min(1,.13+speed*.5+.38*flash+.28*beat+.43*kickoff)
  const arc=muteMotion||timeline?0:Math.sin(hold*Math.PI)*.235*side
  // Split the final crossing at the bottle. The ship resumes at the same point.
  const passage=i===9?(letter?intercept*letter.sail:intercept+(1-intercept)*progress):progress
  if(!failed)scene.draw(passage,time,turn+arc-.56*kickoff,tilt+.85*kickoff+.09*beat,shipShift,lift,surge,letter)
  else{
    const path=timeline||y>=stages[0].dock*.55?art[1]:$('#fallback img').dataset.cover
    if($('#fallback img').getAttribute('src')!==path)$('#fallback img').setAttribute('src',path)
    $('#fallback img').style.objectPosition=ports[i].x+'% '+ports[i].y+'%'
  }
  air.paint(windTime,letter?0:surge,.5+shipShift,muteMotion,i,letter?0:read,lift)
  rendered=true
}
function frame(now){
  raf=0
  if(document.hidden||dialog.open)return
  const dt=Math.min(.15,Math.max(0,(now-tick)/1000))
  tick=now
  if(dt>.05)slow++
  else slow=Math.max(0,slow-1)
  if(slow>18&&!failed){scene.lowerResolution();slow=0}
  const target=Math.max(0,Math.min(scrollY,total)),gap=target-position
  const move=reduced()||Math.abs(gap)>innerHeight*2.5||Math.abs(gap)<.5?gap:gap*(1-Math.exp(-dt*10))
  position+=move
  speed+=(Math.min(2,Math.abs(move)/Math.max(1,dt*innerHeight)) - speed)*(1-Math.exp(-dt*9))
  if(!reduced()){time+=dt;windTime+=dt*(.68+speed*2.7)}
  paint(position,dt)
  if(!reduced()||Math.abs(target-position)>.5)raf=requestAnimationFrame(frame)
}
function sync(){
  if(raf||document.hidden||dialog.open)return
  tick=performance.now()
  raf=requestAnimationFrame(frame)
}
function route(hash){
  if(dialog.open)dialog.close()
  const i=ports.findIndex(p=>p.slug===hash)
  const y=hash==='bottle'?message.sighting:hash==='resume'?message.rest:hash==='experience'?logTop+innerHeight*.83:i>=0?stages[i].dock+innerHeight*.09:0
  position=Math.round(y)
  scrollTo(0,position)
  paint(position,0)
  sync()
}
function navigate(){observedHash=location.hash;route(location.hash.slice(1).replace(/^to-/,''))}
function resize(){
  const restore=message.bookmark(position)
  const prev=total?position/total:0
  measure()
  position=restore?restore():prev*total
  scrollTo(0,position)
  paint(position,0)
  sync()
}
function motionState(){
  const button=$('#pause')
  button.hidden=motion.matches
  button.textContent=paused?'▶':'Ⅱ'
  button.title=paused?'Resume motion':'Pause motion'
  button.setAttribute('aria-label',button.title)
  document.body.classList.toggle('frozen',reduced())
  sync()
}
$('#pause').onclick=()=>{paused=!paused;motionState()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,turn,tilt]}
canvas.onpointermove=e=>{
  if(!drag)return
  turn=Math.max(-1,Math.min(1,drag[2]-(e.clientX-drag[0])*.005))
  tilt=Math.max(-3,Math.min(8,drag[3]+(e.clientY-drag[1])*.032))
  sync()
}
canvas.onpointerup=e=>{
  if(!drag||progress<1||!log.hidden||!$('#message').hidden||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5)return
  if(scene.intersects(e.clientX,e.clientY)){audio.chime();openPage(current)}
}
canvas.onlostpointercapture=()=>drag=null
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();sync()})
addEventListener('hashchange',navigate)
addEventListener('resize',resize)
addEventListener('scroll',sync,{passive:true})
motion.onchange=motionState
document.addEventListener('visibilitychange',()=>{sync();audio.visibility()})
const radio=$('#radio'),track=$('#overtaken'),speaker=$('#audio'),resume=$('#resumeAudio')
let video=false,chosen=false,launch=-10,radioSide,preferred='video'
let player,monitor,waiting,loadApi,ready=false,videoSound=false,blocked=false
function controls(){
  const on=video?videoSound:audio.audible
  const label=video?(on?'Pause Overtaken':'Play Overtaken with sound'):
    on?'Mute original score':preferred==='video'?'Play Overtaken on YouTube':'Play original score'
  speaker.setAttribute('aria-pressed',String(on))
  speaker.title=label
  speaker.setAttribute('aria-label',label)
  $('#boarding').hidden=chosen
  $('#quiet').hidden=chosen
  $('#departed').hidden=!chosen
  track.hidden=video
  $('#soundChoices').hidden=video
  $('#score').hidden=audio.audible
}
function status(text,action='',on=false){
  if($('#playing').textContent!==text)$('#playing').textContent=text
  resume.hidden=!action
  if(resume.textContent!==action)resume.textContent=action
  if(videoSound!==on){videoSound=on;controls()}
}
function stopVideo(){
  video=false;videoSound=false;ready=false;blocked=false
  clearInterval(monitor);clearTimeout(waiting)
  player?.destroy()
  player=null
  $('#player').replaceChildren()
  radio.hidden=true
  controls()
}
async function enter(on){
  if(video)stopVideo()
  if(on)preferred='score'
  chosen=true
  try{
    await audio.enable(on)
    if(on){
      launch=time
      notify('Original score · Sound on')
    }
  }catch{notify('Sound unavailable · sailing silently')}
  controls()
  sync()
}
function canEmbed(){
  return /^https?:$/.test(location.protocol)&&innerWidth>=265&&innerHeight>=500
}
function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(!loadApi)loadApi=new Promise((resolve,reject)=>{
    window.onYouTubeIframeAPIReady=()=>resolve(window.YT)
    const api=document.createElement('script')
    api.src='https://www.youtube.com/iframe_api'
    api.onerror=()=>{loadApi=null;api.remove();reject(new Error('Player unavailable'))}
    document.head.append(api)
  })
  return loadApi
}
function inspectPlayback(){
  if(!video||!ready)return
  const state=player.getPlayerState()
  const volume=player.getVolume()
  if(state===1&&!player.isMuted()&&volume>0){
    blocked=false
    status('Playing · '+volume+'%', '', true)
  }else if(state===1)status('Muted','Turn sound on')
  else if(state===2||state===0||blocked)status(state===2?'Paused':'Ready','Play with sound')
  else if(state===3)status('Buffering…')
}
function playWithSound(){
  if(!ready)return
  blocked=false
  if(player.getVolume()===0)player.setVolume(55)
  player.unMute()
  player.playVideo()
  status('Starting…','Play with sound')
}
function startVideo(){
  if(!canEmbed()){window.open(track.href,'_blank','noopener');return}
  if(video)return
  chosen=true;preferred='video'
  audio.enable(false)
  const iframe=document.createElement('iframe')
  iframe.title='Overtaken · YouTube'
  iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  iframe.referrerPolicy='strict-origin-when-cross-origin'
  iframe.src='https://www.youtube-nocookie.com/embed/bfW6dzCFy2A?autoplay=1&playsinline=1&loop=1&playlist=bfW6dzCFy2A&enablejsapi=1&origin='+encodeURIComponent(location.origin)
  radio.hidden=false;video=true;radioSide=null
  $('#player').replaceChildren(iframe)
  controls()
  sync()
  status('Connecting to YouTube…')
  const live=()=>video&&iframe.isConnected
  const unavailable=()=>{
    if(!live())return
    clearInterval(monitor);clearTimeout(waiting)
    ready=false
    status('Use the video controls or open YouTube ↗')
  }
  waiting=setTimeout(unavailable,14000)
  youtube().then(YT=>{
    if(!live())return
    player=new YT.Player(iframe,{events:{
      onReady(){
        if(!live())return
        clearTimeout(waiting)
        ready=true
        monitor=setInterval(inspectPlayback,450)
        if(player.getPlayerState()===1&&player.getVolume()>0&&!player.isMuted())inspectPlayback()
        else playWithSound()
      },
      onStateChange(){if(live())inspectPlayback()},
      onAutoplayBlocked(){if(live()){blocked=true;status('Playback blocked','Play with sound')}},
      onError:unavailable
    }})
  }).catch(unavailable)
}
$('#score').onclick=()=>enter(true)
$('#quiet').onclick=()=>enter(false)
speaker.onclick=()=>{
  if(!video)return preferred==='video'?startVideo():enter(!audio.audible)
  if(!ready){stopVideo();return}
  if(videoSound)player.pauseVideo()
  else playWithSound()
}
resume.onclick=playWithSound
$('#stop').onclick=stopVideo
$('#move').onclick=()=>radio.classList.toggle('left')
track.onclick=e=>{
  if(!canEmbed()||e.ctrlKey||e.metaKey||e.shiftKey){audio.enable(false);return}
  e.preventDefault()
  startVideo()
}
addEventListener('resize',()=>{if(video&&!canEmbed())stopVideo()})
controls()
addEventListener('keydown',e=>{
  if(dialog.open&&e.key==='Escape'&&!$('#scrim').hidden){dialog.close();return}
  if(dialog.open||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape')route('home')
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const targets=[0,...stages.map(s=>s.dock+innerHeight*.09),logTop+innerHeight*.83,message.sighting,message.rest,message.opened,message.reading].sort((a,b)=>a-b)
    const next=e.key==='ArrowRight'?targets.find(y=>y>scrollY+8):targets.reverse().find(y=>y<scrollY-8)
    if(next!==undefined)scrollTo(0,next)
  }
  if(e.key.toLowerCase()==='m')openPage('map')
})
// Art references are resolved by the static build, including the single-file edition.
const art=[null,'ART1','ART2',null,'ART4','ART5','ART6','ART7']
const chartImage=new Image()
chartImage.fetchPriority='low'
chartImage.src=art[1]
const topics=['Career timeline','Try a sample question','Delivery preferences','Follow a connection','Return on ad spend · example','Choose a research task','Compare sample phrases','Relative costs and memory','WebSocket lifecycle']
function index(){
  return `<div class="index"><div class="eyebrow">Captain’s journal</div><h2 id="heading">Selected work</h2>
    <div class="rows">${ports.map((p,i)=>`<button data-open="${i}"><b>${number(i)}</b><span>${p.title}<small>${p.company} · ${p.name}</small></span>↗</button>`).join('')}</div>
    <footer><button data-open="map">World map</button>${link('All repositories',github+'?tab=repositories')}</footer></div>`
}
function map(){
  return `<div class="chart"><h2 id="heading" class="sr">Map of the Grand Voyage</h2><div class="sheet"><img width="1672" height="941" decoding="sync" src="${art[1]}" alt="Chart of ten islands">
    ${ports.map((p,i)=>`<button data-visit="${i}" aria-label="${p.name}" style="left:${p.x}%;top:${p.y}%" class="${visited.has(i)?'visited':''} ${current===i?'here':''}"><span>${p.title}</span></button>`).join('')}
    </div><footer><span>${visited.size} / 10 discovered</span><button data-open="work">Project index ↗</button></footer>
    <div class="maplist">${ports.map((p,i)=>`<button data-visit="${i}">${number(i)} · ${p.name} →</button>`).join('')}</div></div>`
}
// Illustrate the selected path without making requests to production services.
function diagram(i,n){
  const sequences={
    1:[['Ad spend','Ads tools','$500'],['Orders','Compare','+20%'],['Sessions','60 orders','3%']],
    2:[['Event','Preferences','Channels']],
    3:[['OAuth','Provision','Airbyte'],['Schedule','Poll job','Queue'],['Window','Upsert','6 levels']],
    4:[['$300','$100','3×'],['$400','$200','2×'],['$700','$300','2.33×']],
    5:[['Question','Hybrid search','Papers'],['Question','SQL','Count'],['Drug','Target','Cell type'],['Router','API','Cache']],
    6:[['Text','Extract','3 phrases'],['Reviewer A','2 shared','2/3'],['Reviewer B','1 shared','1/4']],
    8:[['Connect','Lambda','Save ID'],['Message','Find ID','Reply'],['Disconnect','Lambda','Remove ID']]
  }
  return (sequences[i]?.[n]||[]).map(label=>'<span>'+label+'</span>').join('')
}
function experiment(i){
  if(i===9)return `<div class="contact"><a href="mailto:${email}">${email} ↗</a><button id="copy">Copy email</button>${link('GitHub',github)}${link('LinkedIn',linkedin)}<a href="#resume">Résumé ↗</a></div>`
  const p=ports[i]
  const controls=i===2?`<div class="options">${['In-app','Email','Slack','Slack DM'].map((name,j)=>`<button data-channel="${j}" aria-pressed="${flags[j]}">${name}</button>`).join('')}</div>
    <button class="send" id="send">Send test event ↗</button><div class="mail" aria-hidden="true"></div>`:
    `<div class="options">${p.steps.map((step,j)=>`<button data-step="${j}" aria-pressed="${j===0}">${step}</button>`).join('')}</div>`
  return `<section class="example"><h3>${topics[i]}</h3>${controls}
    <div class="flow" aria-hidden="true" ${i===0||i===7?'hidden':''}>${diagram(i,0)}</div>
    <div class="meter" ${i===7?'':'hidden'}><i></i></div>
    <p class="result" aria-live="polite">${i===2?'Choose channels and run a local simulation. No messages leave your browser.':p.notes[0]}</p></section>`
}
function chapter(i){
  const p=ports[i],illustration=[2,4,5,null,null,6,null,null,null,7][i]
  return `<div class="book">
    <section class="leaf">
      <div class="eyebrow">${number(i)} / 10 · ${p.company}</div><h2 id="heading">${p.title}</h2>
      ${p.problem?`<div class="build-story">
        <h3>The problem</h3><p>${p.problem}</p>
        <h3>What I built</h3><p>${p.built}</p>
        <details><summary>Engineering notes</summary><p>${p.more}</p></details>
      </div>`:`<p>${p.summary}</p>${p.detail?'<p>'+p.detail+'</p>':''}`}
      ${i===0?'<details><summary>Education</summary><p>Pandit Deendayal Energy University, Gandhinagar<br>B.Tech, Information and Communication Technology<br>2020–2024 · GPA 9.21/10</p></details>':''}
      <div class="tags">${p.tags.join(' · ')}</div>
      ${p.repo?link('View source code',github+'/'+p.repo):''}
      ${i===9?experiment(i):''}
    </section>
    <section class="leaf">
      <div class="plate pic${i}">${illustration!==null?`<img src="${art[illustration]}" alt="">`:compass}
        <div><strong>${p.stat}</strong><span>${p.unit}</span></div></div>
      ${i!==9?experiment(i):'<button class="send" data-visit="-1">Return to the beginning ↻</button>'}
    </section>
    <footer><button data-open="work">All entries</button><button data-visit="${i}">${current===i&&progress===1?'Back to':'Visit'} ${p.name}</button>
    <button data-open="${(i+1)%10}">${i===9?'First':'Next'} entry →</button></footer></div>`
}
let page
function openPage(id){
  // Reserve visible space for the player while reading.
  audio.journal(true)
  page=id==='work'||id==='map'?id:Number(id)
  dialog.className=page==='map'?'map':page==='work'?'work':'journal'
  paper.innerHTML=page==='map'?map():page==='work'?index():chapter(page)
  if(!dialog.open){
    if(video){
      $('#scrim').hidden=false
      $('main').inert=$('header').inert=true
      dialog.show()
    }else dialog.showModal()
  }
  $('#close').focus({preventScroll:true})
  dialog.scrollTop=paper.scrollTop=0
  sync()
}
function selectStep(btn,step){
  for(const b of document.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',b===btn)
  const output=$('.result')
  output.textContent=ports[page].notes[step]
  $('.flow').innerHTML=diagram(page,step)
  if(!motion.matches)output.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320})
  if(page===7)$('.meter i').style.width=[43,17,50,70][step]+'%'
}
function send(){
  const selected=[...document.querySelectorAll('[data-channel][aria-pressed=true]')]
  $('.flow').innerHTML=diagram(2,0)
  const box=$('.mail')
  box.replaceChildren()
  selected.forEach((btn,j)=>{
    const icon=document.createElement('b')
    icon.textContent='✉'
    icon.style.animationDelay=j*.14+'s'
    box.append(icon)
  })
  $('.result').textContent=selected.length?'Simulated delivery via '+selected.map(s=>s.textContent).join(', ')+'. Each delivery gets an audit record.':'No channels selected. The event stays undelivered.'
}
document.addEventListener('click',async e=>{
  const btn=e.target.closest('button,a')
  if(!btn)return
  if(btn.hash&&btn.getAttribute('href')?.startsWith('#')){e.preventDefault();route(btn.hash.slice(1))}
  if(!['audio','score','quiet','overtaken'].includes(btn.id))audio.chime()
  const {open,visit,step,channel}=btn.dataset
  if(open!==undefined){
    openPage(open)
    if(btn.dataset.moment!==undefined){
      const chosen=dialog.querySelectorAll('[data-step]')[btn.dataset.moment]
      selectStep(chosen,btn.dataset.moment)
      chosen.focus({preventScroll:true})
      chosen.closest('.example').scrollIntoView({block:'nearest'})
    }
  }
  if(visit!==undefined){
    dialog.close()
    route(+visit<0?'home':ports[visit].slug)
  }
  if(step!==undefined)selectStep(btn,step)
  if(channel!==undefined){flags[channel]=!flags[channel];btn.setAttribute('aria-pressed',flags[channel])}
  if(btn.id==='send')send()
  if(btn.id==='copy'){
    try{await navigator.clipboard.writeText(email);btn.textContent='Copied'}
    catch{btn.textContent='Select the email above to copy'}
  }
})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#scrim').onclick=()=>dialog.close()
dialog.onclose=()=>{
  if(!dialog.open){
    $('#scrim').hidden=true
    $('main').inert=$('header').inert=false
    paper.replaceChildren()
    audio.journal(false)
  }
  sync()
}
history.scrollRestoration='manual'
$('#fallback img').dataset.cover=$('#fallback img').getAttribute('src')
try{scene=makeScene(canvas,flagArt,sync)}catch(error){console.error(error)}
if(!scene)fallback()
measure()
navigate()
motionState()
document.fonts.ready.then(resize)
