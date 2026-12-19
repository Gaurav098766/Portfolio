import * as T from 'three'

const {sin,cos,PI}=Math, tau=PI*2
const gold=0xffb537,bronze=0x98421d,brick=0xb93822,ink=0x1a3446,cream=0xffe7b7,blue=0x007c8b,
  leaf=0x3a9141,lagoon=0x35edd8, amber=0xffce59, pink=0xed6081, slate=0x48566e

// Coordinates are local to the island. All static geometry shares one draw call.
export function buildPort(i,group,batch,random){
  const {box,cone,rock,pipe,finish}=batch(group)
  const motions=[]
  function part(x,y,z,fn,animate){
    const pivot=new T.Group()
    pivot.position.set(x,y,z)
    group.add(pivot)
    const shapes=batch(pivot)
    fn(shapes)
    shapes.finish()
    motions.push((t,p)=>animate(pivot,t,p))
    return pivot
  }
  function wheel(x,y,z,r,speed,clock=false){
    part(x,y,z,({box,cone})=>{
      cone(bronze,0,0,0,r,r,.72,40,PI/2)
      cone(gold,0,0,.37,r*.96,r*.96,.14,40,PI/2)
      cone(clock?cream:ink,0,0,.5,r*.84,r*.84,.16,40,PI/2)
      for(let j=0;j<24;j++){
        const a=tau*j/24
        if(!clock)box(gold,1.03*r*sin(a),1.03*r*cos(a),0,.144*r,.19*r,.72,0,0,-a)
        if(j%2===0)box(clock?ink:gold,r*.69*sin(a),r*.69*cos(a),.64,r*.055,r*.19,.2,0,0,-a)
        if(!clock&&j%4===0)box(bronze,.34*r*sin(a),.34*r*cos(a),.66,.13*r,.67*r,.25,0,0,-a)
      }
      cone(gold,0,0,.77,.2*r,.2*r,.46,12,PI/2)
    },(m,t)=>m.rotation.z=t*speed)
    if(clock)for(const k of [1,2]){
      part(x,y,z+1,({box})=>box(ink,0,.14*r*k,0,.29,.35*r*k,.26),(m,t)=>m.rotation.z=2*k-t*.2/(k===1?12:1))
    }
  }
  function palm(x,y,z,h){
    pipe(bronze,.26,[x,y,z],[x+.55,y+h*.54,z],[x+1.6,y+h,z])
    for(let j=0;j<10;j++){
      const a=tau*j/10
      const point=(d,v)=>[x+1.6+sin(a)*d,y+h+v,z+cos(a)*d]
      box(j%2?leaf:0x84bb34,...point(1.27,.27),1.12,.23,2.73,-.28,a)
      box(leaf,...point(3.27,-.08),.81,.16,2.14,.68,a)
    }
    rock(bronze,x+1.7,y+h-.57,z,.58,.58,.56)
  }
  function turret(x,y,z,h,r,color=cream,top=blue){
    cone(color,x,y+h*.5,z,r*.93,r,h,14)
    for(const dy of [.06,.74,.98])cone(gold,x,y+h*dy,z,r*1.12,r*1.12,.35,14)
    cone(top,x,y+h+r*.83,z,.05,r*1.2,r*1.85,16)
    cone(gold,x,y+h+r*1.94,z,.04,.15,1.98)
    for(let j=0;j<9;j++){
      const a=tau*j/9
      box(ink,x+.92*r*sin(a),y+.58*h,z+.92*r*cos(a),.4*r,.2*h,.25,0,a)
    }
    box(brick,x+.8,y+h+2*r,z,1.59,.77,.08)
  }
  function plume(x,y,z,fire){
    part(x,y,z,({rock})=>{
      for(let j=0;j<12;j++)rock(fire?0x534456:0xbcbfc0,j*.8,y*.02+j*.82,sin(j),.65+j*.19,.73+j*.12,1.1,1)
    },(m,t)=>{m.rotation.z=.09*sin(t);m.scale.y=.92+.07*sin(t*1.8)})
  }
  function falls(x,y,z,baseY=0){
    for(let j=0;j<6;j++)box(j%2?lagoon:0x2dbde6,x+j*.51,y/2,z,.61,y,.84)
    part(x,baseY,z+.36,({rock})=>{
      for(let j=0;j<18;j++)rock(0xdfffff,random()*4-.84,.21,random()*1.7,1,.72+random(),1)
    },(m,t)=>m.scale.y=1+sin(t*5)*.22)
    part(x,y*.44,z+.47,({box})=>{
      for(let j=0;j<12;j++)box(0xefffff,random()*2.7,random()*y*.58-y*.23,0,.09,1+random(),.08)
    },(m,t)=>m.position.y=y*(.64-(t*.6%1)*.32))
  }
  const base=[0,leaf,0x426b40,slate,leaf,blue,0x59c3af,0x423749,cream,0xf6b957][i]
  if(i!==5&&i!==8){
    rock(i===7?ink:0xffd083,0,-.6,-6,34,3.23,15,2,0)
    rock(base,0,.14,-7,31,3.12,13,2,0)
    for(let j=0;j<58;j++){
      const a=tau*j/58,x=cos(a)*29,z=sin(a)*12-6
      if(Math.abs(x)<6&&z>0)continue
      const h=.7+random()*2.5
      rock(i===7?ink:0x995a45,x,0,z,1.4+random(),h,2.3,1)
      if(j%3)rock(base,x,h*.87,z,1.6,.83,1.58)
    }
  }
  // Extend the skyline and the near shore separately, keeping the landing channel clear.
  for(const s of [-1,1]){
    const x=24*s
    if(i===1 || i===9){
      const h=i===1?12:9
      rock(0x985034,x,1,-8,9,h,7,1,0)
      rock(leaf,x,h,-8,8,2,7,1,0)
      // A lip over the cliff and runoff through the sand below.
      box(lagoon,x,h,-1.92,3.15,.54,2.37)
      box(0x25bfe7,x,2.22,1.23,3.45,.3,4.6,.21)
      falls(x-1.26,h,-.64,2.47)
      if(i===1){
        // A pair of vermilion gates on the ridge.
        for(const d of [-1,1]){
          cone(brick,x+2.4*d,h+3,-9,.36,.49,6)
          cone(ink,x+2.4*d,h+1.8,-9,.53,.56,1.4)
          box(ink,x+4*d,h+6.7,-9,2.45,.52,1,0,0,d*.29)
        }
        for(const y of [4.8,6])box(brick,x,h+y,-9,8.8,.51,.89)
        box(ink,x,h+6.39,-9,6.19,.45,1)
        box(gold,x,h+5.4,-8.44,1,.95,.29)
      }else{
        palm(x-2*s,h,-11,7)
        palm(x+3*s,h,-9,5)
        palm(x+3*s,1,-1,8)
        for(let j=0;j<9;j++)rock(j%2?gold:amber,x+random()*5-2.5,2.23,1+random()*2,.81,.43,.89)
      }
    }
    if(i===2 || i===4){
      // A seawall with watchtowers and banners.
      box(cream,s*20,4,-7,13,5,3)
      box(gold,s*20,6.5,-7,13,.48,3.4)
      for(let j=0;j<8;j++){
        box(cream,s*(14+j*1.64),7.18,-7,1.05,1.14,3)
        if(j%2)box(ink,s*(14+j*1.64),4.78,-5.41,.53,1.74,.16)
      }
      turret(x,1.55,-7,i===4?9:7,2.91,cream,i===4?blue:brick)
      if(i===2)palm(27*s,1,-1,7)
      else wheel(20*s,4,-.67,2.97,-s*.46)
    }
    if(i===3 || i===7){
      for(let j=0;j<8;j++){
        const u=s*(18+j*1.71),h=5+random()*7
        if(i===7){
          cone(j%2?slate:ink,u,h*.45,-7,1.73,2.3,h,6)
          cone(j%2?gold:0xff4710,u,h*.95,-7,1.64,1.73,.37,6)
        }else{
          box(slate,u,2,-4,1.78,3.3,7)
          box(j%2?ink:gold,u,3.72,-.53,1.73,.65,.34)
        }
      }
      for(const d of [-1,1]){
        const u=x+d*2.6,h=12+d*2*s
        cone(ink,u,h*.5,-7,1,1.66,h,12)
        for(let j=0;j<3;j++)cone(i===7?0xff5412:brick,u,h-j*2,-7,1.24,1.31,.87)
        if(d===s)plume(u,h,-7,i===7)
      }
    }
    if(i===5 || i===6){
      // Faceted crystals rise on either side of the whirlpool and coral reef.
      rock(slate,x,0,-6,9,4,7,1)
      for(let j=0;j<7;j++){
        const u=s*(18+j*2.15),h=5+10*sin(j*PI/6)+random()*2,z=-8+3*cos(j*2)
        const c=(i===5?[0x3c6fcf,lagoon,0x9151e3]:[pink,0xff825d,0xb54bce])[j%3]
        cone(c,u,h/2,z,1.55,2.36,h,5)
        cone(j%2?cream:c,u,h+1.51,z,0,1.55,3.03,5)
      }
      part(x,9,1,({rock})=>{
        for(let j=0;j<9;j++)rock(j%3?lagoon:cream,3*sin(j*3),j*.96-4,cos(j*3),.34,.41,.34,1)
      },(m,t)=>{m.rotation.y=t*s;m.position.y=8+1.3*sin(t+s)})
    }
    if(i===8){
      // Detached garden spires tethered to the cloud city.
      const h=10+2*s
      cone(slate,x,h-3,-4,5.7,.6,7,9)
      cone(leaf,x,h+.56,-4,5.82,5.82,.79,9)
      turret(x,h+.84,-4,6,2.14,cream,brick)
      for(let j=0;j<8;j++)rock(0xe1f7ff,x+5*cos(j*.79),h-1.3,-4+4*sin(j*.79),2.45,1.68,2.54,1)
      for(const z of [-3,-1])pipe(bronze,.16,[s*15,8,z],[s*19,6,z],[x,h+1,z])
    }
  }
  if(i===1){
    // A water-driven engine and a stepped pagoda
    rock(0x89542a,-6,2,-6,11,5.2,9,1)
    rock(leaf,-6,6,-6,11,1.86,9,1)
    falls(-9,7,2)
    wheel(-6,10,2.7,6,-.28)
    wheel(-13,6,3,2.2,.77)
    for(let j=0;j<3;j++){
      const r=6.5-1.1*j,y=4+j*5
      box(brick,8,y+1,-4,r*1.4,4,r*1.4)
      for(let k=-1;k<=1;k++){
        box(gold,8+k*r*.54,y+1,-4+r*.71,r*.14,2.7,.18)
        box(ink,8+k*r*.54,y+1,-4+r*.74,r*.091,2.2,.15)
      }
      cone(gold,8,y+2.76,-4,r*1.45,r*1.48,.46,4,0,PI/4)
      cone(ink,8,y+4.2,-4,j===2?0:r*.47,r*1.5,2.72,4,0,PI/4)
    }
    cone(gold,8,20,-4,0,.43,4)
    for(const x of [-16,-11,16]){
      cone(bronze,x,5,-5,.39,.8,7)
      for(let j=0;j<11;j++)rock(j%2?pink:0xffb59e,x+random()*6-3,8+random()*3,-6+random()*3,2.2,1.52,2,1)
    }
  }
  if(i===2){
    for(const x of [-15,14]){
      rock(slate,x,2,-5,6,6,7,1)
      turret(x,6,-5,4,2.34,cream,brick)
      palm(x+3,2,-2,5)
    }
    for(let j=0;j<6;j++)cone(j%2?brick:cream,0,3.55+2.46*j,-5,4.18-.29*j,4.47-.29*j,2.5,28)
    for(const y of [17,21])cone(ink,0,y,-5,3.9,3.7,.58,24)
    cone(amber,0,19,-5,2.88,2.88,4,24)
    for(let j=0;j<12;j++)box(ink,2.92*sin(tau*j/12),19,-5+2.92*cos(tau*j/12),.19,4,.19)
    cone(brick,0,22.5,-5,0,4.38,3,24)
    cone(gold,0,24,-5,.05,.29,3)
    const beacon=new T.Mesh(new T.ConeGeometry(5.6,35,32,1,true).rotateZ(PI/2).translate(17.5,0,0),
      new T.MeshBasicMaterial({color:0xffe788,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
    beacon.position.set(0,19,-5);group.add(beacon)
    motions.push(t=>beacon.rotation.y=t*1.32)
    for(let j=0;j<4;j++)part(0,16,0,({box})=>{
      box(cream,0,0,0,2.5,1.54,.18)
      box(brick,0,0,.18,.55,.55,.12,0,0,.78)
    },(m,t)=>{const u=(t*.33+j/4)%1;m.position.set((j%2?-1:1)*u*19,19-u*12+sin(u*PI)*5,-3+6*u);m.rotation.z=.27*cos(7*u)})
  }
  if(i===3){
    for(let j=0;j<6;j++){
      const x=j*6-15
      box(j%2?brick:blue,x,5,-9,5.9,6,5)
      cone(ink,x,8.5,-9,.1,4.65,2.58,4,0,PI/4)
      for(let k=-1;k<=1;k++)box(amber,x+k*1.53,6,-6.4,.82,1.45,.16)
      for(let k=0;k<j%3+1;k++){
        box([brick,blue,gold][(k+j)%3],x,3.5+2.16*k,3,5.3,2.06,3.6)
        for(let l=-3;l<=3;l++)box(ink,x+l*.68,3.5+2.16*k,4.83,.064,1.89,.07)
      }
    }
    for(const x of [-12,7]){
      for(const s of [-1,1])box(brick,x+s*1.57,9,-3,.68,14,.86,0,0,s*.14)
      box(ink,x,15,-3,4.4,3.15,3)
      box(lagoon,x,15.5,-1.4,3.91,1.44,.19)
      box(gold,x+4,17,-3,17,.86,1.61)
      pipe(ink,.12,[x-4,17,-3],[x,22,-3],[x+12,17,-3])
      box(brick,x,19.6,-3,.38,5,.49)
      part(x,17,-3,({box})=>{
        box(ink,0,-4,0,.11,8,.13);box(gold,0,-8,0,3.23,2.2,2)
      },(m,t)=>{m.position.x=x+6+4.58*sin(t*.71+x);m.position.y=18.4+1.79*cos(t*1.42+x)})
    }
    cone(ink,0,10,-12,1.23,1.9,16);plume(0,18,-12,false)
  }
  if(i===4){
    for(const x of [-15,-9,9,15])turret(x,2,-6,Math.abs(x)===9?13:8,3.2)
    box(cream,0,11,-5,10,19,8)
    for(const y of [4,10,20])box(gold,0,y,-5,11,.68,9)
    cone(bronze,0,24,-5,.12,7.75,8,4,0,PI/4)
    cone(gold,0,28,-5,.04,.31,4)
    wheel(0,15,-.76,4.3,0,true)
    for(const s of [-1,1]){
      wheel(10*s,6,.65,4.58,.31*s)
      wheel(4*s,4,1,1.82,-.78*s)
    }
  }
  if(i===5||i===6){
    // An open ring of ruins around the tide pool
    for(let j=0;j<13;j++){
      const a=(j-6)*.34,x=18*sin(a),z=-5-11*cos(a),h=9+3*cos(j)
      rock(slate,x,0,z,4,3.5,4,1)
      cone(cream,x,h/2,z,1.02,1.34,h,9)
      for(const y of [3,h-.2,h+.42])box(gold,x,y,z,2.88,.55,2.81,0,-a)
      if(j%3!==0)box(cream,x-2.6*cos(a),h+1,z-1.68*sin(a),6.45,1.14,2.3,0,-a*.73)
      if(i===5){
        for(let k=0;k<3;k++){
          const y=3.3+k*1.85
          box(bronze,x,y,z,6,.35,1.63,0,-a)
          for(let n=0;n<9;n++){
            const u=n*.55-2.2
            box([brick,gold,blue,cream][(n+k)%4],x+cos(a)*u,y+.91,z+sin(a)*u,.45,1+random()*.51,1,0,-a)
          }
        }
      }
    }
    if(i===5){
      for(let j=0;j<4;j++)part(0,.83,-5,({rock})=>{
        for(let k=0;k<58;k++){
          const a=tau*k/58,r=2+.22*k
          rock(k%4===0?cream:lagoon,r*cos(a),sin(a)*.28,r*sin(a),.12+k*.014,.22,.1+k*.014)
        }
      },(m,t)=>m.rotation.y=t+PI*j*.5)
      part(0,9,-4,({box})=>{
        for(const s of [-1,1]){
          box(bronze,s*2.5,0,0,5.4,7,.6,0,s*.37)
          box(cream,s*2.5,0,.6,5.1,6.51,.64,0,s*.37)
          for(let k=-3;k<=3;k++)box(ink,s*2.5,k*.65,.96,3.52,.11,.14,0,s*.37)
        }
      },(m,t)=>{m.position.y=9+sin(t);m.rotation.y=sin(.8*t)*.53;m.rotation.x=-.4})
    }else{
      for(let j=0;j<25;j++){
        const x=(random()-.5)*32,y=2,z=random()*11-8,h=3+random()*8,c=[brick,pink,0xff8a35,0xb252aa][j%4]
        if(Math.abs(x)<5)continue
        pipe(c,.46,[x,y,z],[x-.42,y+h*.5,z],[x+.41,y+h,z])
        for(const s of [-1,1]){
          pipe(c,.31,[x,y+h*.25,z],[x+s*1.83,y+h*.54,z],[x+s*1.6,y+h*.87,z])
          rock(c,x+s*1.6,y+h*.87,z,.45,.63,.45)
        }
      }
      for(const s of [-1,1])rock(0xff92a0,0,4+s*1.25,-3,5,1.26,3,1)
      part(0,9,-2,({rock})=>rock(0xffedfa,0,0,0,2.6,2.6,2.6,2),(m,t)=>m.position.y=9+.8*sin(t*1.5))
    }
  }
  if(i===7){
    cone(0x38283d,-4,11,-7,4.6,16,21,17)
    cone(0xff4812,-4,21.6,-7,4.56,4.96,1,17)
    for(let j=0;j<16;j++){
      const a=j*tau/16,pts=[]
      for(let k=0;k<6;k++){
        const r=4.91+2.27*k,b=a+.075*sin(j+k*2)
        pts.push([-4+r*sin(b),21.9-k*4,-7+r*cos(b)])
      }
      pipe(j%2?0xff4c00:gold,.24+random()*.35,...pts)
    }
    plume(-4,22,-7,true)
    for(let k=0;k<4;k++)part(-4,22,-7,({rock})=>{
      for(let j=0;j<13;j++)rock(j%2?gold:0xff5c11,random()*6-3,random()*4,random()*6-3,.18,.38,.19)
    },(m,t)=>{
      const u=(t*.52+k*.25)%1
      m.position.y=21+6*sin(u*PI)
      m.position.x=-4+u*3
      m.scale.set(1+2*u,1-u,1+2*u)
    })
    box(ink,10,6,-1,11,8,8)
    box(0xff6614,10,5,3.17,6.3,6,.47)
    for(let j=0;j<6;j++)box(bronze,7.4+j,5,3.52,.24,6,.32)
    cone(slate,10,11.81,-1,1,8,4,4,0,PI/4)
    wheel(16,4,4,3,.43)
  }
  if(i===8){
    for(let j=0;j<19;j++){
      const a=tau*j/19
      rock(0xdfeeff,sin(a)*18,5,cos(a)*8-5,5,2+random()*2,4,1)
    }
    cone(slate,0,3,-5,19,2,8,16);cone(leaf,0,7,-5,19,19,.8,16)
    for(const x of [-15,-9,0,9,15])turret(x,7,-6,15-Math.abs(x)*.49,x===0?4:2.51)
    for(const x of [-11,7])falls(x,7.71,10)
    for(let j=0;j<3;j++)part(0,8,-3,({rock,box,pipe})=>{
      rock(j%2?brick:gold,0,0,0,1.83,2.51,1.83,1)
      box(bronze,0,-3.41,0,1.62,1,1.57)
      for(const s of [-1,1])pipe(bronze,.09,[s*1.4,-1,0],[s*.68,-3,0])
    },(m,t)=>{const a=t*.22+tau*j/3;m.position.set(23*cos(a),15+4*sin(t+j),-4+12*sin(a))})
  }
  if(i===9){
    for(const x of [-16,-12,-8,8,13,17])palm(x,2,-7+random()*5,6+random()*6)
    box(bronze,0,5,-4,13,6,8)
    for(const x of [-6,-4,4,6])box(gold,x,5,-4,.57,6.31,8.35)
    for(const y of [3,7.78])box(gold,0,y,-4,13.51,.55,8.54)
    box(gold,0,6,0,2.38,2.6,.84);rock(ink,0,6,.47,.38,.6,.3)
    part(0,8,-8,({box})=>{
      box(bronze,0,1,4,13.4,2,8)
      for(const x of [-6,-4,4,6])box(gold,x,1,4,.58,2.28,8.1)
    },(m,t,p)=>m.rotation.x=-1.38*T.MathUtils.smoothstep(p,.73,.98))
    for(let j=0;j<92;j++)rock(j%4?gold:amber,random()*12-6,7.87+random()*.78,random()*6-7,.65,.18,.64)
    part(0,13,-3,({box,cone})=>{
      cone(cream,0,0,0,3,3,.49,32,PI/2)
      for(let j=0;j<8;j++){
        const a=j*PI/4
        box(j%2?gold:brick,1.25*sin(a),1.25*cos(a),.28,.52,2.24,.12,0,0,-a)
      }
    },(m,t,p)=>{m.scale.setScalar(T.MathUtils.smoothstep(p,.8,1));m.position.y=13+.75*sin(t);m.rotation.y=sin(t*.92)*.88})
  }
  finish()
  return (t,p)=>motions.forEach(fn=>fn(t,p))
}
