import pdf from './astra_resume_1.pdf'
import firstPage from './art/resume-page-1.png'
import secondPage from './art/resume-page-2.png'

const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=(x,a,b)=>clamp((x-a)/(b-a))
const pdfUrl=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}))

export function makeMessage(root,seek,reduce,uncork){
  root.innerHTML=`
    <button class="sighting"><strong>Message ahoy!</strong><span>Scroll to retrieve ↓</span></button>
    <div class="bottle-intro"><span class="issue">Captain’s log &nbsp; / &nbsp; Special delivery</span>
      <h2>A message<br><em>in a bottle</em></h2>
      <p>My résumé is inside. Pull the letter up or scroll to unroll it.</p>
    </div>
    <svg class="bottle-fallback" aria-hidden="true" viewBox="0 0 130 260" stroke="#11152e" stroke-width="4" stroke-linejoin="round">
      <path fill="#ba662d" d="M50 4h30l-3 30H53Z"/>
      <path fill="#078979" d="M47 22H83V34H79V74Q81 87 102 98T118 136V235Q118 252 94 252H36Q12 252 12 235V136Q12 110 28 98T51 74V34H47Z"/>
      <path fill="#ffda86" d="M48 92H82V232H48Z"/><path fill="#b6261a" d="M41 152H89V166H41Z"/>
      <circle cx="65" cy="159" r="21" fill="#ac2133"/><text x="65" y="166" stroke="none" text-anchor="middle" fill="gold" font-size="18" font-weight="bold">GS</text>
      <path d="M27 203V117L61 75V40" stroke="#a2ffe8" stroke-width="7" fill="none"/>
    </svg>
    <div class="landfall">Next stop &nbsp; ✦ &nbsp; Treasure Island</div>
    <div class="vellum">
      <article class="vita" aria-label="Gaurav Sharma’s original résumé">
        <img width="1750" height="2265" src="${firstPage}" alt="Résumé, page 1 of 2. Open the PDF below to read the original text." draggable="false">
        <img width="1750" height="2265" src="${secondPage}" alt="Résumé, page 2 of 2" draggable="false">
      </article>
    </div>
    <div class="letter-progress" aria-hidden="true"><span></span>Scroll to read ↓</div>
    <button class="pull" aria-label="Pull up to open résumé"><span>↑ Pull the letter</span></button>
    <div class="letter-actions">
      <a href="${pdfUrl}" target="_blank" rel="noopener">View PDF ↗</a>
      <a href="${pdfUrl}" download="astra_resume_1.pdf">Download résumé ↓</a>
      <button class="sail-on">Sail on →</button>
    </div>`
  const get=s=>root.querySelector(s)
  const handle=get('.pull'),sheet=get('.vellum'),vita=get('.vita'),intro=get('.bottle-intro')
  const actions=get('.letter-actions'),meter=get('.letter-progress'),landfall=get('.landfall')
  const cue=get('.sighting'),fallback=get('.bottle-fallback')
  let start,sighting,rest,opened,finish,end,travel,bottom,height,width,portrait,pull=0,drag=null
  function measure(y){
    const visible=!root.hidden,folded=sheet.hidden
    root.hidden=sheet.hidden=false
    const h=innerHeight,w=innerWidth
    portrait=w<=h
    width=Math.min(1050,w*(portrait?.96:.88))
    bottom=h-Math.max(60,h*.103)-actions.offsetHeight-32
    height=Math.max(72,bottom-Math.max(74,h*.143))
    sheet.style.width=width+'px'
    // The final line on page two is at 551 of 2265 pixels. Stop before the blank tail.
    const pageHeight=vita.firstElementChild.offsetHeight
    travel=Math.max(0,Math.min(vita.offsetHeight-height,pageHeight*1.29-height*.85))
    start=y;sighting=y+h*1.65;rest=y+h*2.72;opened=rest+h*1.66
    finish=opened+travel+h*.65;end=finish+h*1.3
    sheet.hidden=folded
    root.hidden=!visible
    return end
  }
  // Scroll, drag and keys use one reversible position, including the reading interval.
  function update(y,failed){
    if(y<start||y>=end){
      if(!root.hidden)root.hidden=true
      pull=0
      return null
    }
    root.hidden=false
    const h=innerHeight
    const sail=ramp(y,start,sighting)
    const enter=ramp(y,sighting+h*.29,rest-h*.2)*(1-ramp(y,finish+h*.87,end))
    const progress=ramp(y,rest,opened)*(1-ramp(y,finish,finish+h*.87))
    if(pull<.09&&progress>=.09&&y<finish)uncork()
    pull=progress
    const open=ramp(pull,.43,1)
    const top=bottom-height*open
    const done=y>=finish
    const read=ramp(y,opened+h*.22,opened+h*.22+Math.max(travel,1))
    root.classList.toggle('flat',failed)
    root.classList.toggle('opened',open>.998)
    meter.hidden=open<.999||read>=1||!travel
    meter.style.setProperty('--read',read)
    const discover=!done&&sail>.66&&enter<.5
    cue.hidden=!discover
    cue.style.opacity=ramp(sail,.66,.89)*(1-ramp(enter,0,.5))
    fallback.classList.toggle('adrift',enter<.5)
    fallback.style.opacity=done?enter:ramp(sail,.28,.54)
    landfall.style.opacity=done?enter*ramp(1-pull,.66,.88):0
    intro.inert=done||enter<.48||pull>.16
    intro.style.opacity=done?0:ramp(enter,.33,1)*(1-ramp(pull,0,.16))
    root.style.setProperty('--top',top+'px')
    root.style.setProperty('--bottom',bottom+'px')
    root.style.setProperty('--width',width+'px')
    sheet.hidden=open===0
    sheet.inert=open<.998
    sheet.style.height=(bottom-top)+'px'
    vita.style.transform='translateY('+(-travel*read)+'px)'
    const atRest=pull<.01
    handle.classList.toggle('neck',atRest)
    handle.classList.toggle('rolling',!atRest&&open===0)
    const prompt=atRest?'↑ Pull the letter':open>.998?'↓ Roll up':'↑ Pull to open'
    if(handle.firstChild.textContent!==prompt)handle.firstChild.textContent=prompt
    handle.setAttribute('aria-label',open>.998?'Roll up résumé':'Pull up to open résumé')
    actions.style.opacity=ramp(enter,.55,1)*((done?0:1-ramp(pull,.03,.26))+ramp(pull,.78,1))
    actions.inert=enter<.85||((done||pull>.1)&&pull<.9)
    root.inert=!discover&&enter<.15
    if(done||enter<.85)handle.style.visibility='hidden'
    else handle.style.visibility=''
    return {sail,done,enter,pull,open,top,bottom,width,portrait}
  }
  function jump(y){
    if(reduce())seek(y)
    else window.scrollTo({top:y,behavior:'smooth'})
  }
  handle.onpointerdown=e=>{
    if(e.button!==0||drag)return
    handle.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,y:e.clientY,start:pull,moved:false}
  }
  handle.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    const dy=drag.y-e.clientY
    if(!drag.moved&&Math.abs(dy)<4)return
    drag.moved=true
    const len=Math.min(innerHeight*.43,Math.max(88,drag.start>.92?innerHeight-drag.y:drag.y-50))
    const k=clamp(drag.start+dy/len)
    seek(rest+k*(opened-rest))
  }
  let suppress=false
  handle.onlostpointercapture=()=>{suppress=!!drag?.moved;drag=null}
  handle.onclick=e=>{
    if(!e.detail||!suppress)jump(pull>.998?rest:opened)
    suppress=false
  }
  // Mouse users can keep pulling the paper to read. Touch uses native scrolling.
  let reading=null
  sheet.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button||pull<.998)return
    sheet.setPointerCapture(e.pointerId)
    reading={y:e.clientY,position:scrollY}
  }
  sheet.onpointermove=e=>{
    if(reading)seek(Math.min(finish-1,Math.max(opened,reading.position+reading.y-e.clientY)))
  }
  sheet.onlostpointercapture=()=>reading=null
  cue.onclick=()=>jump(rest)
  get('.sail-on').onclick=()=>jump(end+innerHeight*1.26)
  function bookmark(y){
    if(y<start||y>=end)return null
    const stops=()=>[start,sighting,rest,opened,finish,end]
    const a=stops(),i=a.findIndex(v=>v>y)
    const k=ramp(y,a[i-1],a[i])
    return ()=>{const b=stops();return b[i-1]+k*(b[i]-b[i-1])}
  }
  return {measure,update,bookmark,get sighting(){return sighting},get rest(){return rest},get opened(){return opened},get reading(){return finish-innerHeight*.27}}
}
