import * as T from 'three'
const {sin,cos,PI}=Math
const mix=T.MathUtils.lerp
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)

// Foreground in CSS pixels. Reuse the sea renderer and leave its depth pass intact.
export function makeBottle(renderer,sea,z){
  const stage=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,1,5000)
  eye.position.z=2200
  const light=new T.DirectionalLight(0xffedb8,2.1)
  light.position.set(-6,9,6)
  stage.add(light,new T.HemisphereLight(0xfffbdd,0xf69267,1.9))
  function group(root){
    const g=new T.Group();root.add(g);return g
  }
  function mesh(root,geo,mat,x=0,y=0,z=0){
    const obj=new T.Mesh(geo,mat.isMaterial?mat:new T.MeshStandardMaterial({color:mat,roughness:.63}))
    root.add(obj);obj.position.set(x,y,z)
    return obj
  }
  const plain=color=>new T.MeshBasicMaterial({color})
  const gold=0xe79a26,ink=0x23182b
  const tube=(root,r,h,c,y)=>mesh(root,new T.CylinderGeometry(r,r,h,48),c,0,y)
  const hoop=(root,r,b,c,y)=>{const m=mesh(root,new T.TorusGeometry(r,b,9,56),c,0,y);m.rotation.x=PI/2;return m}
  const shade=mesh(stage,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x100c34,transparent:true,depthWrite:false}),0,0,-550)
  shade.renderOrder=-8
  const hull=group(stage),bottle=group(hull),stopper=group(bottle)
  const profile=[[0,-2.1],[.76,-2.1],[.87,-2.03],[.91,-1.89],[.91,.43],[.86,.61],[.71,.79],[.42,1.03],[.348,1.2],[.348,2.04],[.42,2.07],[.42,2.31],[.375,2.38],[.29,2.38],[.28,2.07]]
  const bottleGeo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),64)
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;varying vec3 q;
      void main(){n=normalize(normalMatrix*normal);q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;varying vec3 q;
    void main(){
      vec3 N=normalize(n);
      float edge=pow(1.-abs(N.z),1.65);
      float glow=pow(max(0.,dot(N,normalize(vec3(-.62,.43,.7)))),14.);
      float strip=(1.-smoothstep(.016,.07,abs(N.x+.69)))*smoothstep(-1.95,-.6,q.y);
      float glint=(1.-smoothstep(.0,.025,abs(N.x-.8)))*.75;
      vec3 jade=mix(vec3(.012,.17,.21),vec3(.04,.68,.49),.5+.32*N.y+.22*N.x);
      vec3 col=mix(jade,vec3(.22,1.,.86),edge)+vec3(.85,1.,.88)*(glow+strip+glint);
      col=mix(col,vec3(.012,.08,.12),smoothstep(.62,.85,edge));
      gl_FragColor=vec4(col,clamp(.24+edge*1.8+glow+strip+glint,.0,1.));
    }`
  })
  const surface=mesh(bottle,bottleGeo,glass)
  surface.renderOrder=2
  const back=mesh(bottle,bottleGeo,new T.MeshBasicMaterial({side:T.BackSide,color:0x008779,transparent:true,opacity:.72,depthWrite:false}))
  back.renderOrder=0
  for(const [y,r] of [[-2,.845],[-1.82,.91],[2.08,.417],[2.33,.408]]){
    hoop(bottle,r,.034,0x003534,y)
    hoop(bottle,r,.018,plain(0x83ffdc),y+.045)
  }
  for(let j=0;j<6;j++)hoop(bottle,.368,.045,j%2?0xf4bb62:0xbc6528,1.53+j*.081)
  mesh(stopper,new T.CylinderGeometry(.32,.264,.67,32),0xb55d2d)
  for(let i=0;i<48;i++){
    const a=i*2.4
    mesh(stopper,new T.SphereGeometry(.022,6,4),0x673329,.307*sin(a),.3*sin(i*3.7),.307*cos(a))
  }
  hoop(stopper,.31,.024,ink,.312)
  for(let i=0;i<19;i++){
    const a=i*2.39,r=.032+.024*(i%3)
    mesh(bottle,new T.SphereGeometry(r,9,6),new T.MeshPhongMaterial({color:0x61f6df,shininess:100}),.913*sin(a),.28-(i*1.259%2.05),.913*cos(a))
  }

  // The sealed letter slides out of the neck before rotating into reading position.
  const letter=group(hull),tie=group(letter),wax=group(tie)
  tube(letter,.237,3.39,0xffda87,0)
  for(const s of [-1,1]){
    hoop(letter,.235,.017,ink,s*1.68)
    for(const d of [1.42,1.48])hoop(letter,.238,.009,0xa05527,s*d)
  }
  for(let i=-5;i<=5;i++)tube(letter,.243,.018,0x8d5228,i*.192)
  const cords=[]
  for(const s of [-1,1]){
    const cord=mesh(tie,new T.TorusGeometry(.26,.046,10,48),0xce2820,0,.05*s)
    cord.rotation.x=PI/2;cords.push(cord)
    const loop=mesh(tie,new T.TorusGeometry(.25,.034,8,36),0xd92320,s*.31,.1,.19)
    loop.scale.y=.49;loop.rotation.z=s*.57
  }
  const stamp=document.createElement('canvas')
  stamp.width=stamp.height=256
  const ctx=stamp.getContext('2d')
  ctx.fillStyle='#ac1320';ctx.fillRect(0,0,256,256)
  ctx.strokeStyle=ctx.fillStyle='#ffda79';ctx.lineWidth=7
  ctx.beginPath();ctx.arc(128,128,110,0,2*PI);ctx.stroke()
  ctx.textAlign='center';ctx.font='bold 105px Georgia';ctx.fillText('GS',128,164)
  const label=new T.CanvasTexture(stamp);label.colorSpace=T.SRGBColorSpace
  mesh(wax,new T.CylinderGeometry(.37,.4,.108,17),0xe31a1b,0,0,.33).rotation.x=PI/2
  mesh(wax,new T.CircleGeometry(.33,48),new T.MeshBasicMaterial({map:label}),0,0,.398)

  // Curl the sheet around a shrinking radius at each free edge.
  function curl(s){
    const Geo=new T.PlaneGeometry(1,1,12,54)
    const m=mesh(stage,Geo,new T.MeshStandardMaterial({color:0xffde94,roughness:.89,side:T.DoubleSide}))
    m.frustumCulled=false
    return (width,y,r,open)=>{
      m.visible=open>0
      if(!m.visible)return
      const pos=Geo.attributes.position,uv=Geo.attributes.uv
      for(let j=0;j<pos.count;j++){
        const u=uv.getX(j)-.5,v=uv.getY(j),a=v*(PI*2.65-open*.82)
        const radius=r*(1-.47*v)
        pos.setXYZ(j,width*u*(1+.032*v),y+s*(radius*sin(a)+r*.18*sin(5*u)*v),r-radius*cos(a))
      }
      pos.needsUpdate=true;Geo.computeVertexNormals()
    }
  }
  const upper=curl(1),lower=curl(-1)
  const ripples=Array.from({length:3},()=>mesh(stage,new T.RingGeometry(.974,1,64),
    new T.MeshBasicMaterial({color:0xffe697,transparent:true,depthWrite:false})))
  const sparks=Array.from({length:36},()=>mesh(stage,new T.OctahedronGeometry(1),plain(0xffdd69)))
  // The floating version shares the glass, seal and paper geometry with the close-up.
  stopper.position.y=2.52
  letter.position.y=-.06
  const drift=group(sea),flask=hull.clone(),point=new T.Vector3()
  drift.add(flask)
  const wakes=ripples.map(r=>{
    const m=mesh(drift,r.geometry,r.material.clone())
    m.rotation.x=-PI/2
    return m
  })
  let startX,startY,startScale
  function float(message,t,camera){
    drift.visible=!!message&&!message.done&&message.enter<.18
    if(!message||message.done||message.enter>=1)return
    const {sail,enter}=message
    const x=6.8+.28*sin(t*.82)
    const wave=.24*sin(.46*x+.27*z+t*1.41)+.19*sin(.5*z-.11*x+t*1.76)+.066*sin(1.8*x+.84*z+t*2.6)
    drift.position.set(x,wave,z)
    flask.position.y=.4+.075*sin(1.9*t)+ease(enter,0,.36)*1.6
    flask.rotation.z=-1.18+.11*sin(t*1.76)
    flask.scale.setScalar(.96*ease(sail,.12,.32))
    wakes.forEach((ring,j)=>{
      const v=(t*.54+j/3)%1
      ring.position.y=.16
      ring.scale.set(1.55+v*2.1,.9+v*1.68,1)
      ring.material.opacity=ease(sail,.2,.45)*(1-v)*.96
    })
    // Project the moving pickup point before switching cameras, in either scroll direction.
    camera.updateMatrixWorld()
    point.copy(drift.position).add(flask.position).applyMatrix4(camera.matrixWorldInverse)
    startScale=flask.scale.x*innerHeight*camera.projectionMatrix.elements[5]/(-2*point.z)
    point.applyMatrix4(camera.projectionMatrix)
    startX=point.x*innerWidth/2
    startY=point.y*innerHeight/2
  }
  function overlay({pull,enter,open,width,bottom,top,portrait,done},t){
    if(enter<.18&&!done)return
    const w=innerWidth,h=innerHeight
    Object.assign(eye,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});eye.updateProjectionMatrix()
    shade.scale.set(w,h,1);shade.material.opacity=ease(enter,.18,1)*(.22+.43*open)
    const approach=ease(pull,0,.19),rise=ease(pull,.09,.33),flip=ease(pull,.3,.43)
    const scale=Math.min(h*(portrait?.083:.127),w*.167)
    const anchorX=(portrait?0:w*.208)*(1-approach)
    const anchorY=(portrait?-.107*h:0)*(1-approach)
    const lift=ease(enter,.18,1)
    const targetY=anchorY+sin(t*1.75)*scale*.08*(1-rise)
    const rotation=(-.58+.065*sin(t*1.3))*(1-approach)
    if(done||enter===1){
      hull.position.set(anchorX,targetY-h*(1-enter)*.86,0)
      hull.scale.setScalar(scale*(.5+.5*enter))
      hull.rotation.z=rotation
    }else{
      hull.position.set(mix(startX,anchorX,lift),mix(startY,targetY,lift),0)
      hull.scale.setScalar(mix(startScale,scale,lift))
      hull.rotation.z=mix(flask.rotation.z,rotation,lift)
    }
    bottle.position.y=-5.8*rise
    bottle.visible=rise<1
    const pop=ease(pull,.01,.115)
    stopper.position.set(pop*1.9,2.52+pop*1.23+sin(PI*pop)*.85,0)
    stopper.rotation.z=-pop*2.4;stopper.scale.setScalar(1-ease(pop,.68,1))
    const untie=ease(pull,.105,.18)
    for(const [j,m] of cords.entries())m.position.x=(j?1:-1)*untie*.77
    wax.position.y=-untie*1.55;wax.rotation.z=untie*2
    tie.scale.setScalar(1-untie)
    letter.position.y=mix(-.06+rise*.83,(h/2-bottom)/scale,flip)
    letter.rotation.z=flip*PI/2
    letter.scale.y=mix(1,width/(scale*3.39),flip*flip)
    letter.visible=pull<.43
    const r=Math.min(25,h*.034)*(1-open*.24)
    upper(width,h/2-top,r,open);lower(width,h/2-bottom,r,open)
    ripples.forEach((ring,j)=>{
      const u=(t*.54+j/3)%1
      ring.position.set(anchorX-scale*.68,anchorY-scale*1.89,-160)
      ring.scale.set(scale*(1.09+u*1.6),scale*(.12+u*.28),1)
      ring.material.opacity=lift*(1-rise)*(1-u)*.75
    })
    sparks.forEach((m,i)=>{
      const a=i*2.399+t*.105,d=scale*(1.43+i%9*.234+pop*.9)
      m.position.set(anchorX+d*cos(a),anchorY+d*sin(a),220)
      const k=(1+sin(2*t+i*31))*.97*lift
      m.scale.set(k,k*2.48,k)
    })
    renderer.autoClear=false;renderer.clearDepth()
    renderer.render(stage,eye)
    renderer.autoClear=true
  }
  return {float,overlay}
}
