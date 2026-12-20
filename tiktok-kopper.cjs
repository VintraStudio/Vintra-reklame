// One take on a small theatre stage. Slider coordinates refer to positions,
// not cup identities. No cuts, teleports or changes to the winning cup.
const {GlobalFonts}=require('@napi-rs/canvas')
const {render,robot,grain}=require('./tiktok.cjs')
const {c,W,H,at,layer,grad,glow,rect,oval,path,type,shadow,snapshot,rand}=require('./render.cjs')
const {PI,sin,cos,abs,min,max,exp,sqrt}=Math
const tau=2*PI, cream='#fff1ca', brass='#ffc965'
const score=require('./tiktok-kopper-lyd.cjs')
GlobalFonts.registerFromPath('C:/Windows/Fonts/georgiab.ttf','stage')
const middle=511, distance=304, row=1110
const website='vintranordic.com', handle='Vintra Nordic', duration=14.5
const swaps=[
  [1.56,2.31,1,1],[2.34,3.01,0,1],[3.04,3.64,1,-1],
  [3.67,4.23,0,-1],[4.26,4.75,0,-1],[4.78,5.23,1,1],
  [5.26,5.69,0,1],[5.72,6.14,1,-1],[6.17,6.59,0,-1]
]
function positions(t){
  const slots=[0,1,2]
  let depth=0,dx=0,active=-1
  for(const [start,end,a,dir] of swaps){
    if(t<=start)break
    if(t<end){
      active=a
      const u=at(t,start,end)*PI
      dx=distance*(1-cos(u))*.5
      depth=dir*sin(u)*154
      break
    }
    ;[slots[a],slots[a+1]]=[slots[a+1],slots[a]]
  }
  return slots.map((id,j)=>{
    const sign=active<0?0:j===active?1:j===active+1?-1:0
    const z=sign*depth
    return {id,x:middle+(j-1)*distance+sign*dx,z,y:row+z*1.02,k:1+z*.00038}
  }).sort((a,b)=>a.z-b.z)
}
const winner=positions(7).find(v=>v.id===1).x
function burst(x,y,size,angle,color){
  layer(1,x,y,size/50,()=>path('M0 -61Q4 -5 46 0Q4 5 0 61Q-4 5 -46 0Q-4 -5 0 -61',color),angle)
}
function bulb(x,y,r){
  glow(x,y,r*4,r*4,'#ffb34191')
  oval(x,y,r,r,'#fff2ad','#f4a34d',1.5)
  oval(x-2,y-2,r*.63,r*.61,'#fffce3')
}
function theatre(){
  rect(0,0,W,H,0,'#051b26')
  for(let i=-4;i<13;i++){
    const x=i*114
    rect(x,0,115,806,0,grad(x,0,x+115,0,'#031720','#072532','#0e4248','#0c3c45','#082332','#031720'))
  }
  glow(514,240,650,620,'#14828b70')
  rect(0,410,W,400,0,grad(0,410,0,800,'#01182400','#031620e2'))
  // Twin rows of practical lights built into the proscenium.
  for(const side of [-1,1])layer(1,540,0,1,()=>{
    c.scale(side,1)
    const rail='M507 813V429Q507 133 0 101'
    path(rail,null,'#06141b',81)
    path(rail,null,'#c08036',71)
    path(rail,null,'#4f2819',63)
    path(rail,null,'#24181a',48)
    for(let i=0;i<13;i++){
      const u=i/13
      bulb(507*(2*u-u*u),101+64*u+264*u*u,10)
    }
    for(let y=429;y<765;y+=54)bulb(507,y,10)
  })
  for(const side of [-1,1])layer(1,540+side*420,45,1,()=>{
    path('M-29 -120H29L369 1060H-369Z',grad(0,0,0,1060,'#ffecae32','#fffede12','#f8fff900'))
  },side*.49)
  for(let j=0;j<70;j++){
    const x=rand()*W,y=rand()*730
    oval(x,y,rand()*2.3,2,'#ffe6985c')
  }
  // Green billiard cloth with a walnut and brass edge.
  oval(540,1260,1330,568,grad(0,700,0,1700,'#884524','#451d19','#140f17','#40241d','#211218'),'#e3ad65',5)
  for(let j=0;j<3;j++)oval(540,1196+j*72,1300,536,null,j===0?'#ffc372':'#79412b',j===0?9:4)
  oval(540,1200,1330,510,grad(0,685,0,1700,'#15372b','#096950','#064935','#05352c'),'#c4803e',12)
  glow(500,1140,812,511,'#26b78a91')
  for(let r of [470,480])oval(540,1192,1225,r,null,'#f4d18a6e',3)
  for(let i=0;i<35000;i++){
    const x=rand()*W,y=746+rand()*880
    rect(x,y,1+rand()*4,1,0,rand()>.5?'#ddffca14':'#01261f30')
  }
  rect(0,1650,W,270,0,grad(0,1650,0,H,'#090d1400','#080c14d9'))
  return snapshot()
}
function markings(){
  for(let j=0;j<3;j++){
    const x=middle+distance*(j-1)
    oval(x,row,137,52,null,'#ffe6af73',3)
    oval(x,1353,72,72,'#031f20a1','#ffd98f9a',4)
    type(String(j+1),x,1384,91,800,cream)
  }
  type(website,middle,1515,60,800,cream)
  for(const x of [218,804])burst(x,1496,19,0,brass)
}
const stage=theatre()
function header(text,y,size){
  c.save()
  c.font=size+'px stage';c.textAlign='center';c.letterSpacing=(-size*.055)+'px'
  c.translate(middle,y)
  const scale=min(1,824/c.measureText(text).width)
  c.scale(scale,scale)
  c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#0e1e21';c.strokeText(text,0,5)
  c.fillStyle='#ab612c';c.fillText(text,0,5)
  c.fillStyle=grad(0,-size*.72,0,5,'#ffffe8','#fff2c7','#ffc267')
  c.fillText(text,0,0)
  c.restore()
}
function cup(x,y,k,logo){
  layer(1,x,y,k,()=>{
    // A tapered enamel tumbler. Both stripes follow the projected rim.
    const red=grad(-135,0,132,0,'#521120','#a50f22','#ed332a','#ff5a39','#ce1c1f','#951421','#5e0e20','#bf2824')
    const gold=grad(-135,0,135,0,'#945021','#ffdc77','#fff9d3','#ffd280','#b37432','#793d16','#efad55')
    path('M-94 -224L-129 -5C-137 52 135 52 129 -5L94 -224Z',red,'#5d1822',3)
    path('M-88 -221L-121 -10Q-124 8 -91 14L-67 -206Z','#fff3c119')
    path('M-55 -201L-76 -22L-64 -17L-41 -202Z','#fff8c619')
    path('M90 -219L124 -10Q124 -2 116 6L85 -209Z','#ffcc795a')
    path('M-126 -30C-119 17 119 17 126 -30L125 -39C115 5 -115 5 -125 -39Z',gold)
    path('M-123 -47C-113 -7 113 -7 123 -47',null,gold,3)
    path('M-132 -7C-133 40 133 40 132 -7L132 3C132 54 -132 54 -132 3Z',gold,'#793621',1.8)
    path('M-97 -202C-89 -165 89 -165 97 -202',null,gold,5)
    oval(0,-222,95,29,grad(0,-252,0,-193,'#fd7450','#a3191d','#6d1421'),gold,7)
    oval(0,-222,73,18,'#9b1b21','#ec5842',2)
    oval(-3,-219,65,14,grad(-68,-224,65,-214,'#af161b','#ec4132','#aa121c'))
    oval(0,-99,55,56,cream,gold,5)
    c.drawImage(logo,-45,-132,87,70)
    for(const a of [-1,1])burst(a*78,-109,14,.08,gold)
  })
}
const particles=Array.from({length:68},(_,i)=>({
  side:i%2?1:-1,x:45+rand()*115,vx:40+rand()*630,vy:590+rand()*1100,
  delay:rand()*.27,r:4+rand()*7,angle:rand()*tau,color:[brass,'#f46b53',cream,'#7ee5b5'][i%4]
}))
function finale(t){
  for(const p of particles){
    const u=t-8.71-p.delay
    if(u<0)continue
    const x=(p.side>0?1080-p.x:p.x)-p.side*p.vx*u
    const y=1260-p.vy*u+790*u*u
    layer(1-at(t,9.47,9.96),x,y,p.r,()=>{
      rect(-.53,-1.03,1.06,max(.1,2.06*abs(cos(12*u+p.angle))),.1,p.color)
    },p.angle+u*7)
  }
}
function draw(t,logo){
  c.drawImage(stage,0,0)
  const closing=at(t,9.76,10.34),exit=at(t,9.71,10.08)
  layer(1-exit,0,0,1,markings)
  const opening=1-at(t,.98,1.41), reveal=at(t,8.57,8.94)
  const spots=positions(t)
  const home=spots.find(p=>p.id===1)
  const h=opening+reveal
  layer(1-at(t,1.27,1.58),0,0,1,()=>{
    header('Finner du',329,107)
    header('Vinny?',464,146)
  })
  layer(at(t,1.39,1.7)-at(t,6.37,6.61),0,0,1,()=>{
    header('Følg med!',430,136)
    for(let a of [-1,1])burst(middle+a*383,379,28+5*cos(12*t),a*.09,brass)
  })
  layer(at(t,6.5,6.71)-at(t,8.45,8.68),0,0,1,()=>{
    header('Hvilken kopp?',387,114)
    for(let i=0;i<3;i++){
      const lit=t>=6.68+.61*i
      const x=middle+82*(i-1)
      if(lit)bulb(x,491,19)
      else oval(x,491,18,18,'#0c2026','#b48849',4)
    }
  })
  layer(at(t,8.69,8.9)-exit,0,0,1,()=>header('Fikk du rett?',358,120))
  layer(at(t,1.43,1.7)-at(t,6.28,6.5),middle,549,1,()=>type(handle,0,0,56,700,cream))

  for(const v of spots){
    const raised=(v.id===1?opening:0)+reveal
    layer(1-exit,0,0,1,()=>{
      glow(v.x+19,v.y+16,196+37*raised,87+32*raised,'#031211ae')
      oval(v.x,v.y+4,136*v.k,46*v.k,'#03161a'+(raised>.3?'24':'99'))
    })
  }
  if(h>.001){
    const jump=reveal*max(0,sin((t-8.81)*PI*2.4))*47*(1-closing)
    const x=home.x+(middle-home.x)*closing, y=row-98-289*closing-jump-72*sin(PI*closing)
    glow(x,row-4-127*closing,95+160*closing,30+28*closing,'#001718de')
    layer(1,x,y,1+1.16*closing+.04*sin(tau*t),()=>{
      for(const side of [-1,1])layer(1,0,0,1,()=>{
        c.scale(side,1)
        const high=t>8?16:32
        path('M31 32Q61 48 69 '+high,null,'#284e86',19)
        path('M31 29Q61 45 69 '+high,null,'#87b8ee',13)
        oval(70,high,13,15,grad(62,high-8,72,high+8,'#fff','#93b8e6'),'#213a77',2)
      })
      c.scale(.228,.228)
      c.translate(-507,-1034)
      robot(t,{gazeX:0,gazeY:-1,tilt:-.1+.067*sin(tau*t),lift:0,smile:1,
        shut:1-at(min(abs(t-.38),abs(t-10.45),abs(t-12.9)),.01,.085),happy:t>8&&(t<10.45||t>12.9)})
    })
    if(opening>.94)for(const a of [-1,1])burst(home.x+111*a,row-142+a*19,16+4*cos(10*t),.11,cream)
  }
  for(const v of spots){
    const lift=(v.id===1?opening:0)+reveal
    const bounce=t>1.41&&t<1.55&&v.id===1?sin((t-1.41)*PI/.14)*7:0
    layer(1-exit,0,-278*exit,1,()=>cup(v.x,v.y-307*lift-bounce,v.k,logo))
  }
  if(t>=8.61){
    const u=at(t,8.61,8.95)
    layer(u-exit,winner,1353,1+.11*sin(PI*u),()=>{
      glow(0,0,132,119,'#ffe7899e')
      oval(0,0,73,73,brass,cream,5)
      type(String(2+(winner-middle)/distance),0,31,91,900,'#381f1a')
    })
    finale(t)
  }
  layer(at(t,10,10.31),0,0,1,()=>{
    header('Kundene dine',323,98)
    header('slipper å lete.',437,103)
    for(const side of [-1,1]){
      burst(middle+side*303,686+25*sin(t*3+side),32,.15,brass)
      burst(middle+side*241,835+21*cos(t*3+side),14,.12,cream)
    }
  })
  layer(at(t,10.08,10.36),middle,1032+28*(1-closing),1,()=>{
    type('VintraChat',0,0,98,900,cream)
    type('svarer på spørsmål',0,78,68,600,cream)
    type('på nettsiden din.',0,151,68,600,cream)
  })
  const link=at(t,10.35,10.66)
  layer(link,middle,1342+22*(1-link),1,()=>{
    rect(-394,-96,788,197,36,grad(0,-96,0,99,'#ffedac','#ffd274'),'#fff5cf',4)
    type('Test gratis på',0,-23,50,700,'#304133')
    type(website,0,57,82,900,'#092f29')
    type(handle,0,181,53,700,cream)
  })
  layer(.45,0,0,1,()=>c.drawImage(grain,0,0))
}
render({name:'Vintra-Kopper',previewName:'kopper',poster:.21,seconds:duration,score:()=>score(swaps,duration),scene:draw,
  shots:[.21,1.24,1.92,3.31,5.96,6.95,8.15,9.23,9.88,10.31,11.1,13.81]})
  .catch(e=>{console.error(e);process.exitCode=1})
