import assert from 'node:assert/strict'
import {test} from 'node:test'
import fs from 'node:fs'
import {Box3,Group} from 'three'
import {ports,email,github} from './ports.js'
import {story} from './stories.js'
import {dolphins,spray} from './effects.js'
import {batch,island,placePorts} from './sea.js'
import {buildPort} from './islands.js'

test('Every map marker and journal entry resolves to one stop',()=>{
  assert.equal(ports.length,10)
  assert.equal(new Set(ports.map(p=>p.slug)).size,10)
  for(const port of ports){
    assert.ok(port.name && port.title)
    if(port.slug==='origin'||port.slug==='treasure'){
      assert.ok(port.summary && !port.problem && !port.built)
    }else{
      assert.ok(port.problem?.trim(),port.name+' is missing the problem')
      assert.ok(port.built?.trim(),port.name+' is missing the implementation')
    }
    assert.equal(port.steps.length,port.notes.length)
    for(const value of [port.x,port.y])assert.ok(value>0&&value<100)
  }
})
for(const [index,port] of ports.entries()){
  test(port.name+' geometry and animation transforms',()=>{
    const root=new Group()
    const animate=index?buildPort(index,root,batch,()=>.37):island(root)
    assert.ok(root.children.length)
    const bounds=new Box3().setFromObject(root)
    assert.ok(bounds.min.x<=-29 && bounds.max.x>=29,'Scenery spans both sides of the landing')
    for(const p of [0,.25,.7,.86,1]){
      animate?.(p*8,p)
      root.updateMatrixWorld(true)
      root.traverse(obj=>{
        assert.ok(obj.matrixWorld.elements.every(Number.isFinite))
        if(obj.isMesh&&p===1){
          assert.ok(obj.geometry.attributes.position.array.every(Number.isFinite))
        }
      })
    }
  })
}
test('A departing port returns to the origin when scrolling back, including after the log',()=>{
  const cache=ports.map(()=>({group:new Group()}))
  const route=cache.map((_,id)=>id)
  for(const id of [...route,...route.slice().reverse(),...route,0,9,8]){
    const active=cache[id],outgoing=cache[id-1]
    for(const p of [0,.35,.7,1]){
      const x=outgoing?92*(1-p):0
      placePorts(active,outgoing,x,p,3)
      assert.deepEqual(active.group.position.toArray(),[x,0,0])
      assert.equal(active.group.visible,true)
      if(outgoing){
        assert.deepEqual(outgoing.group.position.toArray(),[x-92,0,137])
        assert.equal(outgoing.group.visible,p<.55)
      }
    }
  }
})
test('Scroll panels match every destination and link to its story or email',()=>{
  ports.forEach((port,i)=>{
    const html=story(i,port,email,github)
    assert.ok(html.includes(port.name))
    assert.ok(html.includes(port.title))
    assert.ok(html.includes(i===9?'mailto:'+email:'data-open="'+i+'"'))
    assert.doesNotMatch(html,/undefined/)
  })
})
test('The pod and bow spray remain finite when moving, stopping or reversing',()=>{
  const root=new Group()
  const jump=dolphins(root),foam=spray(root)
  for(const t of [0,1,5,8,4,0]){
    jump(-1,24,t,t/8)
    foam(t,t/8)
    root.updateMatrixWorld(true)
    root.traverse(obj=>{
      assert.ok(obj.matrixWorld.elements.every(Number.isFinite))
      if(obj.isInstancedMesh)assert.ok(obj.instanceMatrix.array.every(Number.isFinite))
    })
  }
})
test('Audio is opt-in and both builds expose the track link',async()=>{
  const audio=await import('./sound.js')
  assert.equal(audio.audible,false)
  assert.equal(audio.pulse(),0)
  for(const scene of ['harbour','passage','island','memory','treasure'])audio.score(scene)
  await audio.enable(false)
  assert.equal(audio.audible,false)
  for(const file of ['dist/publish/index.html','dist/Grand-Voyage.html']){
    const html=fs.readFileSync(file,'utf8')
    assert.match(html,/id="quiet"/)
    assert.match(html,/id="score"/)
    assert.match(html,/id="overtaken" href="https:\/\/www.youtube.com\/watch\?v=bfW6dzCFy2A"/)
    assert.doesNotMatch(html,/<iframe\b/i)
  }
})
test('Static and single-file editions have resolved assets',()=>{
  const page=fs.readFileSync('dist/publish/index.html','utf8')
  const offline=fs.readFileSync('dist/Grand-Voyage.html','utf8')
  const flag=fs.readFileSync('art/straw-hat.png').toString('base64')
  for(const html of [page,offline])assert.ok(html.includes('data:image/png;base64,'+flag))
  const paths=page.match(/\.\/art\/[\w-]+\.webp/g)
  assert.equal(new Set(paths).size,7)
  for(const file of paths)assert.ok(fs.existsSync('dist/publish/'+file))
  assert.doesNotMatch(offline,/\.\/art\//)
  assert.equal(offline.match(/data:image\/webp;base64,/g).length,7)
})
