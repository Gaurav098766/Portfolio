import {makeBottle} from './bottle.js'
import {printPass,spray,dolphins} from './effects.js'
import {buildPort} from './islands.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math
const mix=T.MathUtils.lerp
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const V=(...a)=>new T.Vector3(...a)
export const intercept=.56
const crossingZ=p=>24+137*(1-ease(p,.10,1))
let seed=11
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296

// Static scenery is batched by baking each part into a vertex-coloured mesh.
export function batch(parent){
  const list=[]
  function add(g,c,x,y,z,rx=0,ry=0,rz=0){
    const color=new T.Color(c)
    g=g.index?g.toNonIndexed():g
    g.deleteAttribute('uv')
    const array=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<array.length;i+=3)color.toArray(array,i)
    g.setAttribute('color',new T.BufferAttribute(array,3))
    g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
    list.push(g)
  }
  const box=(c,x,y,z,a,b,d,...rot)=>add(new T.BoxGeometry(a,b,d),c,x,y,z,...rot)
  const cone=(c,x,y,z,a,b,h,n=12,...rot)=>add(new T.CylinderGeometry(a,b,h,n),c,x,y,z,...rot)
  const rock=(c,x,y,z,a,b,d,sub=0,angle=rand()*2)=>add(new T.DodecahedronGeometry(1,sub).scale(a,b,d),c,x,y,z,0,angle)
  function pipe(c,r,...pts){
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*3,r,5,false),c,0,0,0)
  }
  function finish(){
    const obj=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.86}))
    parent.add(obj)
    for(const g of list)g.dispose()
    return obj
  }
  return {box,cone,rock,pipe,finish}
}
const gold=0xf7ae3f, wood=0x824325, dark=0x442323, red=0xbc2523,teal=0x075465,white=0xffedbf
function compass(){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  g.fillStyle='#bb2020';g.fillRect(0,0,512,512)
  g.translate(256,256)
  g.strokeStyle=g.fillStyle='#ffe1a0';g.lineWidth=5
  for(const r of [60,138,150,163]){g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
  for(let j=0;j<8;j++){
    g.beginPath();g.moveTo(-30,-59);g.lineTo(0,j%2?-155:-211);g.lineTo(30,-59);g.lineTo(0,-90);g.fill()
    g.rotate(PI/4)
  }
  for(let i=0;i<14;i++){g.fillRect(-5,-48,10,18);g.rotate(PI/7)}
  g.lineWidth=18;g.beginPath();g.arc(0,0,28,0,PI*2);g.stroke()
  g.lineWidth=7;g.strokeRect(-243,-243,486,486)
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m
}
function ship(scene,flagArt,redraw){
  const colours=new T.TextureLoader().load(flagArt,redraw)
  colours.colorSpace=T.SRGBColorSpace
  const boat=new T.Group()
  scene.add(boat)
  const {box,rock,cone,pipe,finish}=batch(boat)
  const ends=[[-5.5,.05,1.08],[-4.4,1.08,.5],[-2.5,1.64,.12],[0,1.84,0],[2.4,1.74,.26],[4.6,1.49,.85]]
  const hull=[]
  function quad(a,b,c,d){hull.push(...a,...b,...c,...a,...c,...d)}
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const [z,w,u]=ends[j],[zz,ww,uu]=ends[j+1]
      const pt=(width,h,s,l)=>[width*side*(.69+.31*l),-1.04+l*(2.74+h),s]
      quad(pt(w,u,z,0),pt(w,u,z,1),pt(ww,uu,zz,1),pt(ww,uu,zz,0))
      quad([0,1.7+u,z],pt(w,u,z,1),pt(ww,uu,zz,1),[0,1.7+uu,zz])
    }
    for(const [h,r,c] of [[.38,.072,gold],[.61,.065,wood],[.87,.046,gold],[1,.14,wood],[1.046,.058,gold],[1.18,.06,gold]]){
      pipe(c,r,...ends.map(([z,w,y])=>[w*side*(.69+.31*Math.min(1,h)),-1.04+h*(2.74+y),z]))
    }
    for(let i=0;i<11;i++){
      const z=-4+i*.81,w=(1.8-.038*z*z)*side
      box(wood,w,2.01+.037*z*z,z,.09,.59,.088)
      if(i>0&&i<10){
        box(dark,w,1.01+.029*z*z,z,.22,.37,.4)
        box(gold,w+side*.11,1.01+.029*z*z,z,.05,.19,.28)
      }
    }
    // Shrouds and ratlines.
    for(const z of [-1.18,2.5]){
      for(let i=-1;i<=1;i++)pipe(dark,.023,[side*1.75,1.94,z+i*.8],[side*.11,z<0?8.92:6.9,z+i*.1])
      for(let j=0;j<11;j++){
        const a=j/11
        box(wood,side*mix(1.75,.11,a),mix(1.94,z<0?8.92:6.9,a),z,.045,.042,mix(1.62,.2,a))
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(hull,3));geo.computeVertexNormals()
  boat.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:teal,side:T.DoubleSide,flatShading:true})))
  box(teal,0,.9,4.57,2.97,3.12,.15)
  box(wood,0,2.85,3.58,2.96,1.54,2.14)
  box(teal,0,3.7,3.56,3.36,.27,2.52)
  for(const h of [.45,1.86,2.33,3.44,3.83])box(gold,0,h,4.7,3.11,.1,.14)
  for(let i=-2;i<=2;i++){
    box(dark,i*.54,2.93,4.67,.47,.8,.13)
    box(0xffbc42,i*.54,2.93,4.76,.36,.65,.08)
    box(wood,i*.54,2.93,4.82,.045,.72,.08)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(0xffbc42,s*1.49,2.93,3.03+i*.56,.09,.62,.38)
    cone(gold,s*1.37,4.15,4.34,.14,.11,.73)
    rock(0xffe6a0,s*1.37,4.6,4.34,.2,.3,.2)
    cone(teal,s*1.37,4.96,4.34,.01,.28,.27)
  }
  pipe(wood,.11,[0,1.95,-4.3],[0,3.66,-7.9])
  pipe(dark,.025,[0,3.66,-7.9],[0,9.75,-1.18],[0,7.38,2.5],[0,3.7,4.6])
  rock(gold,0,2.76,-5.4,.39,.59,.84)
  rock(teal,0,3.16,-5.91,.36,.37,.53,1)
  for(const s of [-1,1]){
    rock(dark,s*.33,3.2,-6,.047,.055,.055)
    for(let j=0;j<5;j++)rock(j%2?gold:teal,s*(.27+j*.06),2.61+.16*j,-5.18+j*.26,.16,.21,.81)
  }
  cone(gold,0,3.14,-6.77,.02,.22,1.24,8,-PI/2)
  const fabric=[]
  function sail(x,y,z,w,h,c,yaw,tri=false,flag=false){
    const g=new T.PlaneGeometry(w,h,24,16)
    const mat=c===colours
      ?new T.MeshBasicMaterial({map:colours,side:T.DoubleSide})
      :new T.MeshStandardMaterial({color:typeof c==='number'?c:0xffffff,map:typeof c==='number'?null:c,side:T.DoubleSide,roughness:1})
    const m=new T.Mesh(g,mat)
    m.position.set(x,y,z);m.rotation.y=yaw;boat.add(m)
    fabric.push({g,w,h,tri,flag,rect:c===colours})
  }
  for(const [z,h,w] of [[-1.18,10.45,6.56],[2.5,8.14,4.66]]){
    cone(wood,0,h*.5,z,.102,.21,h)
    for(const y of [h-.9,h-1.21,h-3.35])cone(gold,0,y,z,.155,.16,.096)
    const yaw=.15
    for(const [y,wd] of [[h-1.17,w*.71],[h-3.29,w],[3.38,w*.87]]){
      box(wood,0,y,z,wd,.14,.14,0,yaw)
      for(const s of [-1,1])pipe(dark,.021,[0,h-.57,z],[s*wd*.47,y,z+s*wd*.16])
    }
    sail(0,h-2.23,z, w*.69,1.95,white,yaw)
    sail(0,(h+.09)*.5,z,w*.97,h-6.76,z<0?compass():white,yaw)
    if(z>0){
      // The aft flag flies diagonally so it's readable broadside and from the helm.
      const angle=-2.41,width=3.26,height=width*148/208,top=h+1.46
      cone(wood,0,h+.7,z,.075,.11,1.56)
      sail(cos(angle)*width/2,top-height/2,z-sin(angle)*width/2,width,height,colours,angle,false,true)
      rock(gold,0,top+.06,z,.17,.17,.17)
    }else{
      sail(0,h-.36,z+1.46,2.93,.72,red,-PI/2,false,true)
      rock(gold,0,h,z,.17,.17,.17)
    }
  }
  sail(.04,6.46,-4.72,5.32,5.32,white,-PI/2,true)
  // Captain at the bow.
  cone(red,0,2.77,-3.96,.21,.33,.93)
  rock(0xaf633a,0,3.4,-3.96,.2,.25,.19,1);rock(dark,0,3.53,-3.93,.24,.19,.24,1)
  for(const s of [-1,1])pipe(white,.088,[.21*s,3.08,-3.93],[.36*s,2.87,-4.02],[.26*s,2.8,-4.2])
  finish()
  return {boat,wind(t){
    for(const {g,w,h,tri,flag,rect} of fabric){
      const pos=g.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
        const ripple=sin(u*8+v*3-t*3)
        if(rect){
          const wave=sin(8*u-t*4+.6*v)
          pos.setXYZ(i,(u-.5)*w,(v-.5)*h+u*(.11*wave-.17),u*(.27*wave+.08*ripple))
        }else if(flag)pos.setXYZ(i,(u-.5)*w,(v-.5)*h*(1-u*.55)+ripple*.17*u,.41*u*ripple)
        else pos.setXYZ(i,tri?((u-1)*(1-v)+.5)*w:(u-.5)*w*(.88+.12*v),(v-.5)*h+.12*sin(u*PI)*(1-v),-sin(v*PI)*(.48+.27*sin(u*PI))-.04*ripple)
      }
      pos.needsUpdate=true;g.computeVertexNormals()
    }
  }}
}
export function island(scene){
  const land=new T.Group();scene.add(land)
  const {box,rock,cone,pipe,finish}=batch(land)
  const green=[0x196939,0x52a638,0x86b733,0x337c37]
  rock(0xffd889,0,-.72,-6,35,3.6,17,2,0)
  rock(0x91b33b,0,-.34,-8,31,4.16,12,2,0)
  for(let i=0;i<24;i++){
    const x=(rand()-.5)*47,z=-11-rand()*12,h=3+rand()*8
    rock(0xad633d,x,h*.34,z,5,h*.68,5,1)
    rock(green[i%4],x,h*.95,z,4.83,h*.21,4.92,1)
  }
  function palm(x,y,z,k){
    const bend=rand()*2-1
    pipe(0x794629,.164*k,[x,y,z],[x+.2*bend,y+2.1*k,z],[x+bend,y+4.72*k,z])
    for(let i=0;i<9;i++){
      const a=i*PI*2/9,r=1.2*k
      const col=green[i%4]
      const h=4.8*k+rand()*.5
      box(col,x+bend+sin(a)*r*.55,y+h,z+cos(a)*r*.55,.67*k,.092,1.42*r,-.33,a)
      box(col,x+bend+sin(a)*r*1.61,y+h-.1,z+cos(a)*r*1.61,.55*k,.087,1.09*r,.58,a)
    }
    for(let j=0;j<3;j++)rock(wood,x+bend+.2*j,y+4.45*k,z,.24,.3,.21)
  }
  for(let i=0;i<32;i++){
    const x=-21+rand()*42,z=-9-rand()*6
    palm(x,2.1,z,.53+rand()*.89)
  }
  for(let j=0;j<62;j++){
    const a=rand()*PI
    const x=cos(a)*25,z=sin(a)*14-7
    rock(0xaf6747,x,.18,z,1+rand()*2,.4+rand(),1.63)
    rock(green[j%4],x,1.24,z-1.39,1.58,.83,1.29,1)
  }
  function home(x,y,z,c,k){
    box(c,x,y+1.51*k,z,4.8*k,3.12*k,3.71*k)
    for(let i=-1;i<=1;i++){
      box(white,x+i*k*1.5,y+k*1.46,z+k*1.91,1.09*k,(i?1.43:2.88)*k,.2*k)
      box(i?teal:wood,x+i*k*1.5,y+k*1.45,z+k*2,.86*k,(i?1.19:2.75)*k,.11*k)
    }
    for(const s of [-1,1]){
      box(red,x,y+3.61*k,z+s*1.13*k,5.42*k,.27*k,2.74*k,s*.5)
      for(let j=-9;j<=9;j++)box(0xd55025,x+j*.29*k,y+3.76*k,z+s*1.13*k,.091*k,.1*k,2.78*k,s*.5)
    }
    for(let j=0;j<8;j++)rock(j%2?0xc12367:0xee5480,x+(2.1+rand()*.7)*k,y+(rand()*2.85)*k,z+2*k,.48,.61,.47)
  }
  home(-9,2.18,1,0xe78e32,1.3); home(.25,2.62,-2.1,0xfbdfae,1.43)
  home(6,2.51,.24,0x31a89b,.97);home(-15,2,-3,white,.8)
  for(const x of [-18,-13,-5,4,10,16])palm(x,1,1+rand()*2,1.03+rand()*.45)
  rock(0xb76747,12,1.7,-4,5.2,4.39,5.43,1)
  rock(0x669c35,12,5,-4,4.8,1.48,4.8,1)
  for(let j=0;j<6;j++)cone(j%2?red:white,12,6.4+j*1.49,-4,2.02-.145*j,2.165-.145*j,1.5,24)
  cone(dark,12,14.9,-4,1.86,1.82,.36,24)
  cone(0xffca47,12,15.8,-4,1.16,1.16,1.63,16)
  for(let i=0;i<8;i++)box(dark,12+1.17*cos(i*PI/4),15.8,-4+1.17*sin(i*PI/4),.11,1.67,.11)
  cone(red,12,17.32,-4,0,1.76,1.57,16)
  cone(gold,12,18.19,-4,.05,.09,1.4)
  // Twin fishing villages under the rock arches.
  for(const s of [-1,1]){
    home(s*22,1.95,-3,s<0?0x17adb4:0xffb62d,1.18)
    home(s*26,1.5,-8,white,1.06)
    palm(s*29,1,-5,1.64)
    palm(s*20,2,-1,1.35)
    for(let j=0;j<7;j++){
      const x=s*(21+j*1.85),z=4-j*1.42
      rock(0xab6039,x,.29,z,1.7,1.29,1.85)
      rock(green[j%4],x,1.3,z,1.88,.96,1.83)
    }
    const line=[[s*8,6,4],[s*12,4.93,4],[s*16,6,4]]
    for(const [x,,z] of [line[0],line[2]])cone(wood,x,4,z,.089,.12,4.47)
    pipe(dark,.057,...line)
    for(let j=1;j<8;j++){
      const y=4.94+.066*(j-4)**2
      cone([red,white,gold][j%3],s*(8+j),y-.49,4,.54,0,1,3)
    }
  }
  for(let j=0;j<34;j++)box(j%2?wood:0xab6137,-2.25,1.11,4+j*.49,4,.25,.463)
  for(let i=0;i<6;i++)for(const s of [-1,1]){
    cone(wood,-2.25+s*1.94,.44,5+i*3,.19,.21,3.7)
    cone(gold,-2.25+s*1.94,2,5+i*3,.21,.22,.2)
  }
  for(const s of [-1,1]){
    for(let j=0;j<12;j++){
      const a=j*PI/11
      rock(0xb76946,s*41+14*cos(a),sin(a)*14,-22,4.9,4.2,6,1)
      if(j>=3&&j<9)rock(green[j%4],s*41+14*cos(a),sin(a)*14+3,-22,4,1.75,5,1)
    }
  }
  finish()
}
const waves=`float heightAt(vec2 p,float t){
  return .24*sin(.46*p.x+.27*p.y+t*1.41)+.19*sin(.5*p.y-.11*p.x+t*1.76)+.066*sin(1.8*p.x+.84*p.y+t*2.6);
}`
function ocean(scene){
  const uni={vortex:{value:0},tint:{value:new T.Color()},center:{value:new T.Vector2()},previous:{value:new T.Vector2()},whirlpool:{value:new T.Vector2()},dusk:{value:0},clock:{value:0},ship:{value:new T.Vector2()},speed:{value:0}}
  const sea=new T.Mesh(new T.PlaneGeometry(540,540,200,200).rotateX(-PI/2),new T.ShaderMaterial({
    uniforms:uni,
    vertexShader:`uniform float clock,vortex;uniform vec2 whirlpool;varying vec3 p;
    ${waves}
    void main(){p=position;p.y=heightAt(p.xz,clock)-vortex*4.*(1.-smoothstep(1.,14.,length(p.xz-whirlpool)));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 p;uniform vec2 ship,center,previous,whirlpool;uniform vec3 tint;uniform float dusk;uniform float speed,clock,vortex;
    ${waves}
    void main(){
      vec2 q=p.xz;float t=clock;
      vec3 v=normalize(cameraPosition-p);
      float h=heightAt(q,t);
      vec3 n=normalize(vec3(h-heightAt(q+vec2(.13,0),t),.13,h-heightAt(q+vec2(0,.13),t)));
      float a=sin(q.x*6.+q.y*1.1+t*3.)*sin(q.y*9.-t+sin(4.*q.x));
      n.xz+=vec2(a,sin(q.x*5.+q.y*3.+t*2.))*.068;
      vec2 coastScale=vec2(.46,1.);
      float edge=min(length((q-center)*coastScale),length((q-previous)*coastScale));
      float fresnel=pow(clamp(1.-dot(v,n),0.,1.),3.);
      vec3 col=mix(vec3(.003,.105,.35),vec3(.001,.57,.51),1.-smoothstep(12.,32.,edge));
      col=mix(col,vec3(.045,.52,.77),.62*fresnel)+h*.09;
      float ripple=sin(q.y*3.2+t*1.2+sin(q.x*.93+t)*1.7)+h*1.6+.36*a;
      col+=vec3(.01,.16,.19)*smoothstep(.81,.94,ripple);
      col+=vec3(.23,.57,.71)*smoothstep(1.59,1.74,ripple);
      float sun=max(0.,dot(normalize(vec3(.54,.67,-.49)),reflect(-v,n)));
      col+=vec3(1.,.91,.71)*(pow(sun,56.)+.18*pow(sun,15.));
      vec2 d=q-ship;
      float bow=abs(abs(d.x)-(.62+.255*(d.y+4.5))-.33*a);
      float wake=(1.-smoothstep(.12,1.31,bow))*smoothstep(-5.8,-2.,d.y)*(1.-smoothstep(3.,23.,d.y));
      float shore=1.-smoothstep(.1,1.2,abs(edge-16.+h+a*.63));
      col=mix(col,vec3(.93,1.,1.),clamp(wake*(.14+speed)*(.95+a)+shore*.76+smoothstep(.39,.5,h+a*.053)*.5,0.,1.));
      col=mix(col,vec3(.49,.84,1.),smoothstep(35.,150.,distance(p,cameraPosition))*.8);
      col*=mix(tint,vec3(1.),.18)*(1.-.25*dusk);
      col+=vec3(1.,.43,.16)*dusk*.76*pow(max(0.,1.-abs(v.x+.32)),13.)*(.56+a)*smoothstep(8.,52.,length(p-cameraPosition));
      col*=1.-.48*(1.-smoothstep(1.,2.6,length(d*vec2(1.,.46))));
      if(vortex>.001){
        vec2 pool=q-whirlpool;
        float radius=length(pool);
        float spiral=sin(atan(pool.y,pool.x)*5.+radius*1.8+clock*5.8+sin(radius-clock)*.52);
        vec3 whirl=mix(vec3(.003,.009,.075),vec3(.0,.57,.74),smoothstep(1.,14.,radius));
        whirl+=vec3(.39,.86,1.)*smoothstep(.74,.98,spiral+a*.12);
        col=mix(col,whirl,vortex*(1.-smoothstep(11.,17.,radius)));
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
  scene.add(sea)
  return uni
}
function sky(scene){
  const clouds=batch(scene)
  for(let i=0;i<19;i++){
    const a=i*PI*2/19,r=143+24*rand(),x=cos(a)*r,z=sin(a)*r
    const h=9+rand()*18
    for(let j=0;j<10;j++){
      const f=rand()*2-1
      clouds.rock(0xfff4dc,x+f*17,h+(1-f*f)*rand()*9,z+rand()*9,6+6*rand(),3+rand()*8,9,1)
    }
  }
  const m=clouds.finish()
  m.material=new T.MeshLambertMaterial({color:0xfff5ea,emissive:0x8192a4,fog:false})
  const g=new T.SphereGeometry(380,32,24)
  const skyUniforms={sunset:{value:0},horizon:{value:new T.Color()},zenith:{value:new T.Color()}}
  const s=new T.Mesh(g,new T.ShaderMaterial({uniforms:skyUniforms,
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;uniform vec3 horizon,zenith;uniform float sunset;
    void main(){
      vec3 d=normalize(dir);
      float r=distance(d,normalize(mix(vec3(.42,.172,-1.),vec3(1.,.073,-.15),sunset)));
      vec3 c=mix(horizon,zenith,smoothstep(-.17,.29,d.y));
      float theta=atan(d.y-.085,d.x+.54);
      float rays=step(.6,sin(theta*39.));
      c+=vec3(.05,.065,.075)*rays*smoothstep(-.1,.23,d.y);
      c+=vec3(1.,.8,.42)*(.27*exp(-6.*r)+1.-smoothstep(.052,.055,r));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  scene.add(s)
  return {clouds:m,skyUniforms}
}
// Horizon, zenith, ocean tint, ambient intensity, sun colour, nautical dusk.
const weather=[
  [0x81edff,0x1648be,0xffffff,1.88,0xffefcd,0],
  [0xffdeab,0x588dd4,0xffeacd,1.73,0xffdfaf,0],
  [0xf2a091,0x2a285c,0x9678b5,1.17,0xffbf72,.64],
  [0xd6e8e6,0x39749e,0xb6d4d9,1.55,0xffe0ae,.12],
  [0xffcc88,0xa45771,0xfca389,1.5,0xffc674,.38],
  [0x43c8c5,0x08132f,0x4795b7,1.28,0x8beaff,.79],
  [0xffd5cc,0x368dcb,0x93ffe1,1.74,0xffe1d3,.09],
  [0xff753c,0x301b44,0xad5963,1.05,0xff954f,.76],
  [0xd9f8ff,0x3983eb,0xd4ffff,1.94,0xffede1,0],
  [0xffcb70,0xac426c,0xf79f7e,1.52,0xffbf75,.42]
]
function birds(scene){
  const flock=new T.Group()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.42,.24,-.24,1,.22,.18,0,0,0,.33,.13,.18,.42,.24,-.24],3))
  const mat=new T.MeshBasicMaterial({color:0xfff9cf,side:T.DoubleSide})
  for(let j=0;j<9;j++){
    const bird=new T.Group()
    for(const s of [-1,1]){
      const wing=new T.Mesh(geo,mat)
      wing.scale.x=s;bird.add(wing)
    }
    flock.add(bird)
  }
  scene.add(flock)
  return (t,z)=>{
    flock.position.z=z
    flock.children.forEach((m,j)=>{
      const a=.22*t+j*.16
      m.position.set(25*sin(a),12+1.24*(j%4)+sin(t+j),-25-9*cos(a)-j)
      m.rotation.y=-a-PI*.5
      m.children.forEach((w,n)=>w.rotation.z=(n?1:-1)*.53*sin(t*5+j))
    })
  }
}
// A cached island may have been the departing island on the previous frame.
export function placePorts(active,outgoing,shift,p,t){
  active.group.position.set(shift,0,0)
  active.group.visible=true
  active.animate?.(t,p)
  if(outgoing){
    outgoing.group.position.set(shift-92,0,137)
    outgoing.group.visible=p<.55
    if(p<.55)outgoing.animate?.(t,1)
  }
}
export function makeScene(canvas,flagArt,redraw){
  const ctx=canvas.getContext('webgl2',{antialias:false})
  if(!ctx)return null
  const renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.24,570)
  const hemi=new T.HemisphereLight(0xfff9de,0x8bbadd,1.94)
  const sun=new T.DirectionalLight(0xffefcd,2.52)
  sun.position.set(18,32,14)
  scene.fog=new T.FogExp2(0x96ddf7,.0052)
  scene.add(hemi,sun)
  const skyRoot=new T.Group()
  scene.add(skyRoot)
  const {clouds,skyUniforms}=sky(skyRoot),water=ocean(scene),vessel=ship(scene,flagArt,redraw),flock=birds(scene)
  const press=printPass(renderer),foam=spray(vessel.boat),leap=dolphins(scene)
  let active,outgoing,bottle,from=0
  const color=new T.Color(),pool=new Map()
  function getPort(id){
    let item=pool.get(id)
    if(!item){
      seed=77+id*223
      const group=new T.Group()
      scene.add(group)
      const animate=id===0?island(group):buildPort(id,group,batch,rand)
      item={id,group,animate}
      pool.set(id,item)
    }
    return item
  }
  // Select the same pair on descent, reverse scrolling, and direct jumps.
  function select(id){
    if(active?.id===id)return
    from=Math.max(0,id-1)
    active=getPort(id)
    outgoing=id>0?getPort(from):null
    for(const item of pool.values()){
      item.group.visible=item===active||item===outgoing
      if(Math.abs(item.id-id)>1){
        scene.remove(item.group)
        item.group.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
        pool.delete(item.id)
      }
    }
  }
  let pixelLimit=2100000
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?61:46
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(pixelLimit/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false);press.resize()
  }
  function lowerResolution(){
    if(pixelLimit>570000){pixelLimit*=.55;resize()}
  }
  function draw(p,t,turn,tilt,offset=0,lift=0,thrust=0,message=null){
    const mobile=camera.aspect<=1
    const k=ease(p,.08,.93),dock=ease(p,.59,1)
    const departing=!!outgoing,away=departing?1-ease(p,0,.29):0
    const z=departing?crossingZ(p):24+81*(1-ease(p,0,1))
    const x=-2.35+sin(PI*p)*2.4
    const shift=departing?92*(1-ease(p,0,.53)):0
    placePorts(active,outgoing,shift,p,t)
    const a=weather[from],b=weather[active.id]
    function blend(target,n){target.setHex(a[n]).lerp(color.setHex(b[n]),k)}
    blend(skyUniforms.horizon.value,0);blend(skyUniforms.zenith.value,1)
    blend(scene.fog.color,0);blend(water.tint.value,2);blend(sun.color,4)
    const sunset=message?.enter||0
    skyUniforms.sunset.value=sunset
    if(sunset){
      skyUniforms.horizon.value.lerp(color.setHex(0xffac59),sunset)
      skyUniforms.zenith.value.lerp(color.setHex(0x532260),sunset)
      water.tint.value.lerp(color.setHex(0xe47d94),sunset)
      scene.fog.color.lerp(color.setHex(0xffab60),sunset)
      sun.color.lerp(color.setHex(0xff9f4b),sunset)
    }
    const night=mix(a[5],b[5],k)+sunset*.6
    hemi.intensity=mix(a[3],b[3],k)
    sun.intensity=2.46-night*.88
    clouds.material.emissive.setHex(0x617588).multiplyScalar(1-night)
    clouds.material.color.copy(sun.color).multiplyScalar(1-.6*night)
    const {boat}=vessel
    boat.position.set(x,.23*sin(.46*x+.27*z+t*1.41)+.19*sin(.5*z-.11*x+t*1.76),z)
    boat.rotation.set(.072*cos(.5*z+t*1.76),-.036*cos(PI*p)-(departing ? .72*sin(PI*Math.min(1,p/.53)) : 0),.094*sin(.46*x+.27*z+t*1.41))
    vessel.wind(t);flock(t,z)
    skyRoot.position.z=z
    clouds.rotation.y=t*.009
    water.clock.value=t;water.ship.value.set(x,z);water.speed.value=(1-dock)*(1-away)+thrust*.5
    // Keep foam attached to both coasts during the crossing in either direction.
    const previous=outgoing?.group.visible?outgoing.group.position:active.group.position
    water.center.value.set(shift,-6)
    water.previous.value.set(previous.x,previous.z-6)
    water.vortex.value=active.id===5?ease(p,.48,.93):from===5?away:0
    water.whirlpool.value.copy(from===5?water.previous.value:water.center.value)
    water.whirlpool.value.y+=1
    water.dusk.value=night
    const bend=sin(p*PI)
    const side=active.id%2===1?-1:1
    const bob=sin(t*.53)
    const angle=((.93+.083*bob)*(1-ease(p,.04,.52))-.53*sin(p*PI*1.1))*(1-away)*(1-dock)*side+turn-1.54*sunset
    const wide=dock+away
    const dockRange=mobile?Math.max(56,31/camera.aspect):T.MathUtils.clamp(117/camera.aspect-24,41,56)
    const range=mix(mobile?Math.max(23,12/camera.aspect):18.5,dockRange,wide)
    const height=5.1+sin(p*PI)*6.25+wide*14.5+tilt-sunset*12+.35*bob+water.vortex.value*5.8
    // Frame the ship to port and the drifting bottle to starboard.
    const lookout=message&&!message.done?ease(message.sail,.09,.56)*(1-ease(sunset,.18,1)):0
    const distance=mobile?Math.max(22,13.5/camera.aspect):18
    const lookoutX=message?mix(6.3,-.7,ease(message.sail,.68,1)):0
    camera.position.set(mix(x+range*sin(angle),lookoutX,lookout),mix(height,7.5+.25*bob,lookout),z+mix(range*cos(angle),distance,lookout))
    camera.lookAt(mix(mix(x,0,wide),3.2,lookout),mix(mix(4.7,7.7,wide)-sunset*1.3,3.4,lookout),z-wide*26*(1-sunset))
    camera.rotateZ(.049*bob*(1-wide)+.07*side*sin(2*PI*p))
    const drift=mobile ? .025:0
    camera.setViewOffset(innerWidth,innerHeight,-offset*innerWidth,(lift+drift)*innerHeight,innerWidth,innerHeight)
    camera.fov=(mobile?61:46)-3.6*thrust+2.4*bend
    camera.updateProjectionMatrix()
    foam(t,.92*(1-wide)+.55*thrust);leap(x,z,t,message?0:1-wide)
    if(message)bottle??=makeBottle(renderer,scene,crossingZ(intercept)+4)
    bottle?.float(message,t,camera)
    press.draw(scene,camera)
    if(message)bottle.overlay(message,t)
  }
  const ray=new T.Raycaster()
  function intersects(x,y){
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
    return ray.intersectObject(active.group,true).length>0
  }
  return {draw,resize,select,lowerResolution,intersects}
}
