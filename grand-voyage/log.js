const milestones=[
  ['2020 – 2024','PDEU','Gandhinagar · B.Tech',
    'I studied Information and Communication Technology at Pandit Deendayal Energy University and graduated with a <b>9.21 / 10 GPA</b>.',0,'My background'],
  ['Jun – Aug 2023','Minfy','Software Engineer Intern',
    'While at university, I built a TypeScript authentication service on AWS EKS and a WebSocket API using Lambda and DynamoDB. I improved MongoDB storage efficiency by <b>20%</b>.',8,'Cloud services'],
  ['Jan 2024 – Apr 2025','InfoAnalytica','Software Engineer',
    'I orchestrated <b>44 modules</b> with Celery and Redis and built a Next.js dashboard for live monitoring. Reworking a WooCommerce extractor cut EC2 costs by <b>57%</b> and memory use by <b>83%</b>.',7,'Python at scale'],
  ['Apr 2025 – Present','LayerFive','Software AI Engineer',
    'I built a marketing agent with <b>8 skills and 39+ tools</b>. My notification platform has handled <b>5,000+ deliveries</b> for 93 accounts. I also built ingestion pipelines, custom reporting and dashboard services.',1,'Marketing agent']
]
const landmarks=[
  '<path fill="#ffe49a" d="M23 72V35h74v37z"/><path fill="#f44b2d" d="M14 36 60 9l46 27z"/><path fill="#663729" d="M55 12V2h18l-6 5 6 5z"/><path fill="#fffcdf" d="M25 39h9v31h-9zm20 0h9v31h-9zm21 0h9v31h-9zm20 0h9v31h-9z"/><circle cx="60" cy="25" r="5" fill="#ffcb35"/>',
  '<path fill="#fff4ce" d="M17 72V36h22v9h10V23h22v22h10v-9h22v36z"/><path fill="#00b8b4" d="M12 36 28 9l16 27zm29-13L60 1l19 22zm35 13L92 9l16 27z"/><path d="M56 57h8v15h-8zm-32-9h7v10h-7zm65 0h7v10h-7z"/>',
  '<path fill="#46506a" d="m10 73 36-54h27l35 54z"/><path fill="#ff652b" d="m46 19-24 43 24-26 1 19 14-24 9 14 1-13 21 22-19-35z"/><path fill="#ffc933" d="m53 18-8-12 12 5 4-10 4 11 12-7-9 13z"/>',
  '<path fill="#fff1c6" d="M39 74 50 26h20l11 48z"/><path fill="#ff462f" d="m43 54 33 2 3 12-39-1zm5-21h24l3 12H45zM42 15 60 3l18 12z"/><path fill="#ffdb37" d="M48 15h24v12H48z"/><path d="M39 27h42M61 16v10"/>'
]
const icon=i=>`<svg class="islet" aria-hidden="true" viewBox="0 0 120 100" stroke="#11142d" stroke-width="3" stroke-linejoin="round"><ellipse fill="#08cfc6" cx="60" cy="81" rx="58" ry="14"/><ellipse fill="#ffc959" cx="60" cy="74" rx="50" ry="13"/><g>${landmarks[i]}</g><path d="M8 87q10 8 20 0t20 0m22 1q10 8 20 0t20 0" stroke="#fff" fill="none"/></svg>`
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
    ${milestones.map(([date,org,role,copy,link,label],i)=>`<div class="checkpoint">
      ${icon(i)}<article><span>${date}</span><h3>${org}</h3><h4>${role}</h4><p>${copy}</p><button data-open="${link}">${label} ↗</button></article>
    </div>`).join('')}</div>
    <div class="logend">Next landfall &nbsp; ✦ &nbsp; Treasure Island</div>`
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
