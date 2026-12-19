import {milestones} from './career.js'
import {landmark} from './log.js'
import {linkedin} from './ports.js'
// Each plate uses an original set of inked symbols. The courier travels along
// the connectors as the reader scrolls through the island.
const icons={
  paper:'<path fill="#fff3c2" d="M12 4h29l11 11v43H12z"/><path fill="#f88832" d="M41 4v12h11z"/><path d="M20 23h23M20 31h23M20 39h15M20 47h18"/>',
  letter:'<path fill="#ffce41" d="M3 13h58v38H3z"/><path fill="#fff3c2" d="m3 13 29 24 29-24z"/><circle fill="#ff5335" cx="32" cy="36" r="7"/>',
  bolt:'<path fill="#ffce41" d="M34 2 8 38h19l-5 24 34-41H37L47 2Z"/>',
  cloud:'<path fill="#f6fff8" d="M14 48C-2 48-1 23 16 25 18 2 49 6 47 26 65 22 67 48 50 48Z"/><path fill="#15d9cc" d="M26 56V39h-8l14-13 14 13h-8v17Z"/>',
  box:'<path fill="#ffca4b" d="M4 17 32 5 60 17V47L32 59 4 47Z"/><path fill="#e16124" d="M4 17 32 30V59L4 47Z"/><path d="m32 30 28-13M18 11l28 13v12"/>',
  data:'<path fill="#39dbd4" d="M9 13v38a23 8 0 0 0 46 0V13z"/><ellipse fill="#fff4c9" cx="32" cy="13" rx="23" ry="9"/><path fill="none" d="M9 25a23 8 0 0 0 46 0M9 38a23 8 0 0 0 46 0"/>',
  plot:'<path fill="#fff6d1" d="M4 7h56v48H4z"/><path fill="#18ded6" d="M12 45V32h8v13zm16 0V23h8v22zm16 0V14h8v31z"/>',
  search:'<path stroke-width="11" d="m38 38 19 19"/><circle fill="#1ce1eb" cx="26" cy="25" r="20"/><path d="m14 26 10-11m-4 19 13-14" stroke="white"/>',
  gear:'<g class="cog"><path fill="#fbba26" d="m26 3 12 0 2 9 9-5 8 8-5 9 9 2v12l-9 2 5 9-8 8-9-5-2 9H26l-2-9-9 5-8-8 5-9-9-2V26l9-2-5-9 8-8 9 5z"/><circle cx="32" cy="32" r="11" fill="#117e9e"/></g>',
  bot:'<path fill="#f7edc2" d="M7 18h50v35H7z"/><path d="M32 18V7M4 29v13m56-13v13"/><circle cx="32" cy="7" r="5" fill="#ff4328"/><rect x="13" y="24" width="38" height="23" rx="5" fill="#142043"/><path stroke="#64fff9" d="M23 31v5m18-5v5m-13 4h8"/>'
}
const stories=[
  ['I’m Gaurav, a backend and AI engineer at LayerFive. My work connects the data a business collects to the decisions people make with it.', '',''],
  ['A marketer asks one question across several platforms. I built an agent that picks the right tools and streams back charts, tables and actions.','letter,bot,plot','Question,Skills,Answer'],
  ['Seven modules call one API. It finds recipients inside the right account, checks their preferences and logs every delivery.','bolt,gear,letter','Event,Routing,Delivery'],
  ['I replaced custom ad pullers with Airbyte. A retryable queue catches late conversions and rebuilds six reporting levels.','box,gear,data','Connect,Sync,Rebuild'],
  ['I built a formula compiler for reports across nine sources. Ratios are recalculated from the totals so combined returns stay accurate.','data,gear,plot','Metrics,SQL,Report'],
  ['I built a research assistant for cancer immunotherapy papers. It routes questions to hybrid search, SQL, a knowledge graph or live data.','paper,search,bot','Papers,Retrieve,Answer'],
  ['Who should review a new manuscript? My service compares keyphrases in the submission with a reviewer’s previous publications.','paper,search,plot','Submit,Compare,Rank'],
  ['I rebuilt Shopify and WooCommerce data extraction. Concurrent requests cut EC2 costs on both platforms and reduced WooCommerce memory use by 83%.','box,bolt,plot','Jobs,Parallel,Results'],
  ['I built a TypeScript authentication service on AWS EKS and a WebSocket API with Lambda and DynamoDB during my internship at Minfy.','cloud,bolt,data','Connect,Lambda,Store'],
  ['You’ve reached the end of my chart. Have a project in mind or a role to discuss? I’d love to hear what you’re building.','','']
]
export function storyArt(i){
  if(i===0)return `<div class="career-strip" role="group" aria-label="Career milestones">
    ${milestones.map(([date,org,role],n)=>`<button data-open="0" data-moment="${n}" aria-label="${org} · ${role} · ${date}">
      ${landmark(org)}<b>${org}</b></button>`).join('')}
  </div>`
  const [,keys,steps]=stories[i]
  return keys?`<div class="strip" aria-label="How it works">${keys.split(',').map((key,n)=>`<div><svg aria-hidden="true" viewBox="0 0 64 64" stroke="#11142b" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</svg><b>${steps.split(',')[n]}</b></div>`).join('')}</div>`:''
}
export function story(i,p,email,github){
  const accent=['#ffda46','#ffba51','#60f2ee','#50e5ff','#ffc04c','#4befdd','#ff818c','#ff8247','#99e6ff','#ffda46'][i]
  return `<article class="folio" style="--accent:${accent}"><div class="issue">${String(i+1).padStart(2,'0')} / ${p.name} &nbsp; ✦ &nbsp; ${p.company}</div>
    <h2>${p.title}</h2>
    ${storyArt(i)}
    <p>${stories[i][0]}</p>
    ${i===9?`<a class="reply" href="mailto:${email}">${email} ↗</a><div class="byline"><a href="${github}" target="_blank" rel="noopener">GitHub ↗</a><a href="${linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="#resume">Résumé ↗</a><a href="#home">Back to sea ↑</a></div>`:
    `<div class="byline"><span><b>${p.stat}</b> ${p.unit}</span><button data-open="${i}">${i===0?'My story':'Inside the build'} ↗</button></div>`}
  </article>`
}
