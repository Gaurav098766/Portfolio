import {milestones} from './career.js'
const landmarks=[
  '<path fill="#ffe49a" d="M23 72V35h74v37z"/><path fill="#f44b2d" d="M14 36 60 9l46 27z"/><path fill="#663729" d="M55 12V2h18l-6 5 6 5z"/><path fill="#fffcdf" d="M25 39h9v31h-9zm20 0h9v31h-9zm21 0h9v31h-9zm20 0h9v31h-9z"/><circle cx="60" cy="25" r="5" fill="#ffcb35"/>',
  '<path fill="#fff4ce" d="M17 72V36h22v9h10V23h22v22h10v-9h22v36z"/><path fill="#00b8b4" d="M12 36 28 9l16 27zm29-13L60 1l19 22zm35 13L92 9l16 27z"/><path d="M56 57h8v15h-8zm-32-9h7v10h-7zm65 0h7v10h-7z"/>',
]
const mill='<path fill="#ffb451" d="M15 73V37l26 13V33l23 14 8-37h15l5 43h13v20Z"/><path fill="#f64a26" d="M68 28h22v10H68z"/><g fill="#81f5fc"><path d="M25 54h11v11H25zm22 0h11v11H47z"/></g><g class="spark" fill="#ffeed8"><circle cx="84" cy="4" r="6"/><circle cx="98" cy="-4" r="8"/></g>'
const icons={
  PDEU:landmarks[0],
  AVIPL:'<path fill="#ffb041" d="M13 53h94L91 73H32Z"/><path fill="#fff2bb" d="M57 53V6L22 49h35m6-35 33 35H63Z"/><path fill="#e33b20" d="M57 6V-3l20 5Z"/>',
  Minfy:'<path fill="#f6f7ff" d="M22 60a15 15 0 0 1 3-30 24 24 0 0 1 43-11 18 18 0 0 1 28 12 15 15 0 1 1 0 29Z"/><path fill="#159ebc" d="M32 36h56v17H32zm0 20h56v17H32z"/><path stroke="gold" stroke-width="5" d="M39 44h10m-10 21h10"/>',
  infoAnalytica:mill+'<g class="turning"><circle cx="83" cy="51" r="23" fill="#ffa82d"/><path d="M83 28v46M60 51h46M67 35l32 32m0-32L67 67"/><circle cx="83" cy="51" r="7" fill="#40e8bf"/></g>',
  LayerFive:landmarks[1]+'<path class="spark" d="m25 51 17-11 15 6 19-19 13 6 16-21" stroke="#fe5627" stroke-width="5" fill="none"/>'
}
export const landmark=org=>`<svg class="islet" aria-hidden="true" viewBox="0 -14 120 114" stroke="#11142d" stroke-width="3" stroke-linejoin="round"><ellipse fill="#08cfc6" cx="60" cy="81" rx="58" ry="14"/><ellipse fill="#ffc959" cx="60" cy="74" rx="50" ry="13"/><g>${icons[org]}</g><path d="M8 87q10 8 20 0t20 0m22 1q10 8 20 0t20 0" stroke="#fff" fill="none"/></svg>`
export function makeHistory(root){
  root.innerHTML=`<div class="loghead"><span>Captain’s log  /  2020 – today</span><h2>The waters I’ve crossed</h2></div>
    <div class="tracks"><svg class="seaRoute" aria-hidden="true"><path id="dots"/><path id="sailed"/></svg>
    <svg aria-hidden="true" class="vessel" viewBox="0 0 80 90" stroke="#101027" stroke-width="4" stroke-linejoin="round">
      <path d="M38 64V5" /><path d="M39 7 9 17l30 4z" fill="#ffca31"/>
      <path d="M34 24 10 57l24-3z" fill="ivory"/><path fill="#ff462e" d="M42 13Q69 30 70 55L42 51Z"/>
      <path fill="#fff8bd" stroke="none" d="m51 29 2 7 7 3-7 1-2 7-2-7-5-3 5-1z"/>
      <path d="M5 58q30 10 70-2L62 76H21Z" fill="#b34d20"/><path d="M15 67h53" stroke="gold"/>
      <path d="M3 77q9 9 18 0 9 9 18 0 9 9 18 0 9 9 18 0" fill="none" stroke="#5bfaff"/>
    </svg>
    ${milestones.map(([date,org,role,copy,link,label])=>`<div class="checkpoint">
      ${landmark(org)}<article><span>${date}</span><h3>${org}</h3><h4>${role}</h4><p>${copy}</p>${link==null?'':`<button data-open="${link}">${label} ↗</button>`}</article>
    </div>`).join('')}</div>
    <div class="logend"><a href="#bottle">Something in the water &nbsp; ✦ &nbsp; Look closer ↓</a></div>`
  const track=root.querySelector('.tracks'),boat=root.querySelector('.vessel')
  const records=[...track.querySelectorAll('.checkpoint')]
  const route=track.querySelector('#sailed')
  let distance=1,points=[]
  function measure(){
    const w=track.clientWidth,h=track.clientHeight
    const mid=w<625?32:w/2,amp=w<625?11:w*.057
    points=records.map((row,i)=>[mid+(i%2?1:-1)*amp,row.offsetTop+row.offsetHeight/2])
    let d='M '+mid+' 0',last=[mid,0]
    for(const [x,y] of [...points,[mid,h]]){
      const half=(y+last[1])/2
      d+=' C '+last[0]+' '+half+' '+x+' '+half+' '+x+' '+y
      last=[x,y]
    }
    track.querySelector('#dots').setAttribute('d',d)
    route.setAttribute('d',d)
    distance=route.getTotalLength()
    route.style.strokeDasharray=distance
  }
  function update(top,reduce){
    const pos=Math.min(1,Math.max(0,(innerHeight*.5-top-track.offsetTop)/track.clientHeight))
    const pt=route.getPointAtLength(distance*pos)
    route.style.strokeDashoffset=distance*(1-pos)
    boat.style.transform='translate('+pt.x+'px,'+pt.y+'px) translate(-50%,-64%)'
    records.forEach((row,i)=>{
      const offset=points[i][1]-pt.y
      row.classList.toggle('reached',offset<125||reduce)
    })
  }
  return {measure,update}
}
