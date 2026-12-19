import * as T from 'three'

// Render a second pass over the linear scene. Depth discontinuities produce ink
// silhouettes, while pigment coverage follows a screen-space print pattern.
export function printPass(renderer){
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
  const stage=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={
    page:{value:target.texture},depth:{value:target.depthTexture},
    pixel:{value:new T.Vector2()},size:{value:new T.Vector2()}
  }
  stage.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 pos;
    void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D page,depth;
    uniform vec2 pixel,size;
    varying vec2 pos;
    float z(vec2 uv){return .24/(1.0004212-texture2D(depth,uv).x);}
    void main(){
      vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
      float d=z(pos);
      float edge=abs(z(pos+dx)+z(pos-dx)-2.*d)+abs(z(pos+dy)+z(pos-dy)-2.*d);
      float ink=smoothstep(.048,.15,edge/d)*(1.-smoothstep(90.,210.,d)*.85);
      vec3 col=pow(max(texture2D(page,pos).rgb,vec3(0.)),vec3(.455));
      float lum=dot(col,vec3(.24,.66,.1));
      vec3 pigment=mix(vec3(lum),col,1.25);
      pigment=clamp((pigment-.45)*1.12+.45,0.,1.);
      pigment*=.86+.14*(floor(lum*6.+.5)/max(.4,lum*6.));
      vec2 grid=mat2(.866,-.5,.5,.866)*(pos*size)/5.8;
      float dots=1.-smoothstep(.29,.43,length(fract(grid)-.5));
      pigment=mix(pigment,vec3(.025,.043,.14),dots*(.19-.16*lum));
      gl_FragColor=vec4(mix(pigment,vec3(.025,.031,.095),ink*.93),1.);
    }`
  })))
  return {
    resize(){
      const buffer=renderer.getDrawingBufferSize(new T.Vector2())
      target.setSize(buffer.x,buffer.y)
      uniforms.size.value.set(innerWidth,innerHeight)
      uniforms.pixel.value.set(Math.max(.91/buffer.x,.84/innerWidth),Math.max(.91/buffer.y,.84/innerHeight))
    },
    draw(scene,camera){
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      renderer.render(stage,ortho)
    }
  }
}

// Pairs of breaking bow waves. Each droplet follows its own ballistic arc.
export function spray(parent){
  const n=132,point=new T.Object3D()
  const drops=new T.InstancedMesh(new T.OctahedronGeometry(.12),new T.MeshBasicMaterial({color:0xf3ffff}),n)
  drops.frustumCulled=false
  parent.add(drops)
  return (time,speed)=>{
    drops.visible=speed>.015
    if(!drops.visible)return
    for(let i=0;i<n;i++){
      const u=(time*(.87+.042*(i%9))+i*.618)%1
      const side=i%2?1:-1,scatter=.5+.5*Math.sin(i*13.32)
      point.position.set(side*(.61+u*(2+scatter*2)),.04+u*(1-u)*(2.2+scatter*4.2)*speed,-4.65+u*(7+8*(i%7)/7))
      point.scale.setScalar((.45+scatter)*(1-u*.71)*speed)
      point.scale.z*=1.9
      point.rotation.x=u*2
      point.updateMatrix()
      drops.setMatrixAt(i,point.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  }
}

// Different travel rates make the nearby spray race past the distant glints.
export function wind(canvas){
  const g=canvas.getContext('2d')
  const lines=Array.from({length:194},(_,i)=>({
    a:Math.random()*Math.PI*2,phase:Math.random(),size:.3+Math.random(),rate:.09+Math.random()*.22,
    tone:['#ffefad','#fff','#a3feff','#fff'][i%4]
  }))
  function resize(){canvas.width=innerWidth;canvas.height=innerHeight}
  function paint(t,thrust,focus,reduce,port,strength,lift){
    const w=canvas.width,h=canvas.height
    g.clearRect(0,0,w,h)
    if(reduce)return
    // The island signature sits behind the reading panel.
    if(strength>.01&&[2,5,7,8,9].includes(port)){
      g.save()
      const fireworks=port===9,embers=port===7
      g.globalCompositeOperation='lighter'
      for(let j=0;j<100;j++){
        const l=lines[j],u=(t*.32+l.phase)%1
        let x=w*(.5+.53*Math.cos(l.a)),y=h*(1-u)
        g.globalAlpha=.67*strength*Math.sin(u*Math.PI)
        g.fillStyle=embers?(j%3?'#ff5b1b':'#ffbe34'):l.tone
        if(fireworks){
          const a=j%4,b=(t*.54+a*.27)%1,r=(1-(1-b)**3)*Math.min(w,h)*.23*l.size
          x=w*(focus+(a-1.5)*.125)+r*Math.cos(l.a)
          y=h*(.32-lift*.65+.04*Math.sin(a*7)+b*b*.18)+r*Math.sin(l.a)
          g.globalAlpha=strength*(1-b)**1.6
          g.fillStyle=['#ff8532','#ffffb6','#2affff','#ffb847'][a]
          g.beginPath();g.arc(x,y,1.9*l.size,0,6.29);g.fill()
          g.strokeStyle=g.fillStyle
          g.beginPath();g.moveTo(x,y);g.lineTo(x-r*.19*Math.cos(l.a),y-r*.19*Math.sin(l.a));g.stroke()
        }else if(embers){
          x=w*focus+w*.19*Math.sin(l.a)+Math.sin(8*u+j)*h*.03
          y=h*(.68-lift-u*.77)
          g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+7*l.size);g.lineTo(x-1,y+10);g.fill()
        }else{
          y=h*(.04+.52*l.phase)
          g.globalAlpha*=.5+.5*Math.sin(t*4+j)
          g.fillRect(x-3,y,7,1.6);g.fillRect(x,y-3,1.6,7)
        }
      }
      g.restore()
    }
    // Slender comets cross the upper sky even when the camera is still.
    for(let i=0;i<7;i++){
      const u=(t*(.104+.012*i)+.147*i)%1
      const x=w*(1.24-1.52*u),y=h*(.01+(i*.23% .28)+u*.34)
      const length=(.054+.011*i+thrust*.07)*w
      const trail=g.createLinearGradient(x,y,x+length,y-length*.23)
      trail.addColorStop(0,i%2?'#fff6c0':'#cbffff')
      trail.addColorStop(1,'#fdf8d800')
      g.globalAlpha=.7*Math.sin(u*Math.PI)
      g.strokeStyle=trail;g.lineWidth=1.7
      g.beginPath();g.moveTo(x,y);g.lineTo(x+length,y-length*.23);g.stroke()
      g.fillStyle='#fff6bd'
      g.beginPath();g.moveTo(x-6,y);g.lineTo(x,y-2);g.lineTo(x+3,y);g.lineTo(x,y+2);g.fill()
    }
    for(const l of lines){
      const u=(l.phase+t*l.rate)%1,v=u*u
      const dx=Math.cos(l.a)*w*.94,dy=Math.sin(l.a)*h*.92
      const x=w*focus+dx*(.09+v),y=h*.47+dy*(.09+v)
      const len=(.037+.115*thrust)*l.size*u
      g.globalAlpha=Math.min(.86,Math.sin(u*3.14)*(.42+.51*thrust)*l.size)
      g.fillStyle=l.tone
      const a=l.size*(.63+thrust*1.8)
      g.beginPath()
      const endX=x+dx*len,endY=y+dy*len
      g.moveTo(x,y);g.lineTo(endX-a*Math.sin(l.a),endY+a*Math.cos(l.a));g.lineTo(endX+a*Math.sin(l.a),endY-a*Math.cos(l.a))
      g.fill()
      if(l.size>1.12){
        g.globalAlpha*=.96
        g.fillRect(x-3*a,y,6*a,1);g.fillRect(x,y-3*a,1,6*a)
      }
    }
  }
  return {resize,paint}
}

// Local -Z points towards the bow. The pitch follows the derivative of
// the jump, and the flukes move around the tail joint independently.
export function dolphins(scene){
  const school=new T.Group()
  const back=new T.MeshLambertMaterial({color:0x147490}),belly=new T.MeshLambertMaterial({color:0xd4fbff})
  const eye=new T.MeshBasicMaterial({color:0x050f28})
  const ball=new T.SphereGeometry(1,14,10),fin=new T.ConeGeometry(1,1,5)
  function part(parent,shape,mat,x,y,z,sx,sy,sz){
    const m=new T.Mesh(shape,mat)
    m.scale.set(sx,sy,sz);m.position.set(x,y,z);parent.add(m)
    return m
  }
  const pod=Array.from({length:4},(_,j)=>{
    const body=new T.Group(),tail=new T.Group()
    body.scale.setScalar(1-j*.07)
    body.add(tail);tail.position.z=.67
    part(body,ball,back,0,0,-.21,.32,.34,.97)
    part(body,ball,belly,0,-.105,-.24,.304,.27,.91)
    part(body,ball,back,0,-.073,-1.13,.14,.085,.35)
    part(body,ball,belly,0,-.13,-1.12,.123,.056,.35)
    part(body,fin,back,0,.44,.08,.071,.56,.24).rotation.x=.53
    part(tail,fin,back,0,0,.08,.255,1.18,.255).rotation.x=Math.PI/2
    for(const side of [-1,1]){
      part(body,ball,eye,.211*side,.05,-.901,.047,.047,.054)
      const flipper=part(body,ball,back,.38*side,-.18,-.08,.36,.073,.146)
      flipper.rotation.y=-side*.63;flipper.rotation.z=-side*.43
      part(tail,ball,back,.211*side,0,.68,.329,.058,.137).rotation.y=-side*.38
    }
    school.add(body)
    return {body,tail}
  })
  scene.add(school)
  return (x,z,t,cruise)=>{
    school.position.set(x,0,z)
    school.visible=cruise>.1
    if(!school.visible)return
    pod.forEach(({body,tail},j)=>{
      const u=((t*.202+1.19-j*.076)%1)*2.25
      const height=4.15*cruise*(1-(u-.5)**2*4)
      body.visible=u<=1
      body.position.set(4.15+j*.83+Math.sin(t*.91+j)*.43,height*.59-1.08,4.2+j*.83-u*11.9)
      body.rotation.set(Math.atan(.77*cruise*(1-u*2)),.12*Math.sin(j+t),.17*Math.sin(u*4))
      tail.rotation.x=.19*Math.sin(u*12-j)
    })
  }
}
