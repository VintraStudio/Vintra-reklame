const fs = require('fs')
const { createCanvas, GlobalFonts, Path2D, loadImage } = require('@napi-rs/canvas')
const { spawn } = require('child_process')
const { once } = require('events')

const W=1080,H=1920,fps=30,seconds=16
const canvas=createCanvas(W,H), c=canvas.getContext('2d')
let scenery, cookie, grain
const mint='#58f6d3', ink='#0f2342', white='#ffffff'
let logo
for(const w of [400,500,600,700,800,900]){
  if(!GlobalFonts.registerFromPath('node_modules/@fontsource/dm-sans/files/dm-sans-latin-'+w+'-normal.woff2','dm'+w)) throw new Error('DM Sans '+w)
}
const {sin,cos,PI,exp}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>(1-cos(PI*clamp(x)))/2
const at=(t,a,b)=>ease((t-a)/(b-a))
const mix=(a,b,p)=>a+(b-a)*p
function layer(opacity,x,y,scale,fn,angle=0){
  if(opacity<=0 || scale<.001)return
  c.save();c.globalAlpha*=clamp(opacity);c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()
}
function grad(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
function glow(x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function rect(x,y,w,h,r,col,line,sw=1){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
  if(line){c.strokeStyle=line;c.lineWidth=sw;c.stroke()}
}
function oval(x,y,w,h,col,edge,sw=1){
  c.beginPath(); c.ellipse(x,y,w,h,0,0,7)
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.lineWidth=sw;c.strokeStyle=edge;c.stroke()}
}
function path(d,col,edge,sw=1){
  const p=new Path2D(d)
  if(col){c.fillStyle=col;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=sw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}
}
function type(str,x,y,size,w=800,col=white,align='center',space=-.04){
  c.fillStyle=col;c.font=size+'px dm'+w;c.letterSpacing=(size*space)+'px'; c.textAlign=align
  c.fillText(str,x,y)
}
function christmasHat(t){
  // Keep the trim seated on the shell while the soft point and pompom sway.
  const fur=grad(100,26,104,62,'#ffffff','#edf8ff','#a6c5e0')
  layer(1,125,47,1,()=>{
    c.translate(-125,-47)
    path('M65 44C71 18 89 -15 123 -23Q180 -38 209 30L175 11L181 39Z',
      grad(80,4,174,51,'#ff6857','#eb1736','#970d32'),'#ff8e82',1.25)
    path('M148 27Q150 -11 172 -8Q158 1 167 31Z','#ad1136')
    path('M88 16Q99 -15 139 -18Q107 -11 88 16','#ff9187')
    layer(1,170,1,1,()=>{
      path('M-14 8C-18 -23 17 -15 30 -1Q46 14 43 47L29 48Q24 21 -14 8Z',
        grad(0,-8,7,42,'#ff4950','#dc1533','#b2072e'))
      oval(38,50,15,15,grad(31,39,40,62,'#fff','#dceefa','#9dbdda'),'#fff',1.3)
      oval(34,46,6,5,white)
    },.128*sin(t*4.8))
  },.03*sin(t*3))
  path('M60 56C54 39 93 22 128 23S198 37 190 57Q188 67 177 61C149 46 100 47 73 62Q61 68 60 56Z','#47638277')
  path('M59 54C52 36 93 20 128 21S197 35 191 54Q188 64 177 58C148 43 101 44 73 59Q62 65 59 54Z',fur,'#fff',1.6)
  path('M68 42Q97 17 148 27Q103 25 68 42',white)
}

const cream='#fff1ce', cranberry='#aa232b', sage='#204e41', tau=2*PI
let seed=9719
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function shadow(fn,blur=20,dy=16,shade='#300c0b69'){
  c.save();c.shadowBlur=blur;c.shadowColor=shade;c.shadowOffsetY=dy;c.shadowOffsetX=dy*.45
  fn();c.restore()
}
function print(s,x,y,size,face='roman',col=cream,spacing=-.042){
  c.fillStyle=col;c.font=size+'px '+face;c.letterSpacing=(spacing*size)+'px'
  c.textAlign='center';c.fillText(s,x,y)
}
function snapshot(x=0,y=0,w=W,h=H){
  const cache=createCanvas(w,h)
  cache.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h)
  return cache
}
function makeGrain(){
  const im=c.createImageData(W,H)
  for(let i=0;i<im.data.length;i+=4){
    const v=(rand()+rand()-1)
    im.data[i]=im.data[i+1]=im.data[i+2]=v>0?255:15
    im.data[i+3]=Math.abs(v)*37
  }
  c.putImageData(im,0,0)
  return snapshot()
}
function spruce(x,y,angle,k){
  layer(1,x,y,k,()=>{
    shadow(()=>path('M-5 -3Q178 1 360 -11',null,'#673924',13),10,8)
    for(let b=0;b<8;b++){
      const xx=b<7?b*42:255
      layer(1,xx,-xx*.02,1,()=>{
        const len=177-7*b
        path('M0 0Q54 -8 '+len+' -5',null,'#183d2d',7)
        for(let j=0;j<62;j++){
          const h=36+rand()*42
          const base=j/62
          const angle=(j%2?1:-1)*(1.15-.84*base+rand()*.35)
          layer(1,len*base,-5*base,1,()=>{
            path('M0 -3Q'+h*.6+' -6 '+h+' -1Q'+h*.8+' 2 0 3Z',
              ['#113d2e','#19563d','#347050','#093b30','#36684a','#648252'][Math.floor(rand()*6)])
          },angle)
        }
      },b===7?0:(b%2?-1:1)*(.86-.045*b))
    }
    for(let [u,v] of [[184,-41],[221,-26],[188,-4],[297,56],[337,67]]){
      shadow(()=>oval(u,v,21,21,'#9b1720'),8,6)
      oval(u-1,v-4,18,16,'#d74631')
      oval(u-7,v-11,5,3,'#ffc38c')
      oval(u+6,v+4,4,3,'#581d1f')
    }
  },angle)
}
function citrus(x,y,k){
  layer(1,x,y,k,()=>{
    shadow(()=>oval(0,0,147,145,'#9e4114'),23,22)
    oval(-2,-6,145,143,'#eb8525','#ffac3c',4)
    oval(-2,-6,131,129,'#ffce78')
    for(let j=0;j<10;j++){
      layer(1,-2,-6,1,()=>{
        path('M11 0Q25 -9 107 -35Q124 -38 124 0Q124 37 109 34Q41 16 11 0',
          grad(12,0,125,0,'#ffa328','#ce510f','#f48b12'))
        for(let i=0;i<36;i++){
          let dx=23+rand()*80
          layer(.23,0,0,1,()=>oval(dx,0,5+rand()*14,1.9,rand()>.4?'#ffe39c':'#8b3209'),(rand()-.5)*.53)
        }
      },j*tau/10+.16)
    }
    oval(-2,-6,15,15,'#ffe4a2')
    oval(-2,-6,8,8,'#983f13')
    for(let j=0;j<1000;j++){
      const a=rand()*tau, r=rand()*131
      oval(r*sin(a)-2,r*cos(a)-6,rand()*2+.1,1.9,'#6b240d42')
    }
  },-.27)
}
function cinnamon(x,y,angle){
  layer(1,x,y,1,()=>{
    shadow(()=>rect(-24,-130,48,259,8,grad(-24,0,24,0,'#6c250e','#cc7735','#983a1a','#4a210b','#9d4420')),14,12)
    for(let i=0;i<72;i++)rect(rand()*43-22,rand()*170-125,1,rand()*74,1,'#64231288')
    oval(0,124,23,8,'#55250d','#eb9d52',4)
    oval(7,124,8,4,'#3b1b0b','#bf652a',3)
  },angle)
}
function heart(x,y,k,col){
  layer(1,x,y,k,()=>path('M0 18C-45 -13 -13 -32 0 -13C15 -32 44 -12 0 18',col))
}
function plate(){
  layer(1,540,960,1,()=>{
    shadow(()=>oval(0,0,393,393,'#bda186'),52,36,'#320409ab')
    oval(0,0,397,397,grad(-240,-360,282,353,'#fffcef','#fff4d8','#dec3a1'))
    oval(0,-3,391,391,null,'#fffcf0',5)
    oval(0,-3,376,376,null,cranberry,5)
    oval(0,-3,367,367,null,cranberry,1.8)
    for(let j=0;j<24;j++){
      layer(1,0,-3,1,()=>{
        heart(0,-339,.85,cranberry)
        for(let h of [-1,1]){
          layer(1,h*34,-337,1,()=>{
            oval(0,0,10,4.2,sage)
            oval(h*8,-12,7.7,3.9,sage)
          },h*.7)
        }
      },j*tau/24)
    }
    oval(0,-3,309,309,null,cranberry,3)
    oval(0,0,301,301,grad(-145,-292,170,280,'#d8bda0','#ffeac3','#ffffef'))
    oval(0,4,282,282,grad(-170,-180,180,290,'#faeace','#fff8e8','#fff4dc'))
  })
}
function cutlery(){
  for(let [x,d] of [
    [77,'M-43 -323Q-35 -331 -33 -319L-28 -194Q-24 -184 -21 -194L-17 -322Q-14 -332 -9 -322L-5 -194Q0 -180 4 -194L10 -324Q14 -331 17 -322L21 -194Q25 -182 29 -194L34 -318Q40 -331 43 -322L47 -155Q46 -122 22 -105Q9 -93 13 -42L29 292C34 348 -34 348 -29 292L-13 -42Q-9 -93 -22 -105Q-46 -122 -47 -155Z'],
    [1002,'M26 -330Q-40 -304 -44 -68L-37 10Q-31 24 -10 24L-23 295Q-22 331 9 332Q41 332 37 295L27 20L33 -318Q34 -329 26 -330Z']]){
    layer(1,x,975,1,()=>{
      shadow(()=>path(d,grad(-40,0,39,0,'#905521','#efd288','#ffebb0','#d29c44','#a57836'),'#e8c477',3),16,13)
      const dx=x===77?0:8
      layer(1,dx,0,1,()=>{
        path('M-7 65L-15 287Q-17 312 3 316',null,'#ffebaf',5)
        path('M9 67L16 291Q13 305 7 310',null,'#976927',3)
        heart(0,278,.48,'#aa732e')
        for(let y of [29,36,49])rect(-14,y,29,4,1,'#a87228')
      })
    },x===77?-.038:.034)
  }
}
function table(){
  rect(0,0,W,H,0,grad(0,0,W,H,'#9b181e','#b92a2e','#8b141d'))
  for(let axis=0;axis<2;axis++){
    layer(1,0,0,1,()=>{
      if(axis)c.transform(0,1,1,0,0,0)
      for(let i=-86;i<H;i+=194){
        rect(i,0,68,H,0,'#52061933')
        rect(i+11,0,46,H,0,'#52061921')
        for(let j of [-9,75,125,131])rect(i+j,0,2,H,0,'#ff975929')
      }
      for(let i=0;i<H;i+=3)rect(i,0,1,H,0,'#ffbb8520')
    })
  }
  glow(320,870,1170,1240,'#ff855438')
  glow(564,222,720,597,'#53041579')
  citrus(-17,224,.92)
  spruce(-120,0,.19,1.23)
  spruce(1148,-62,1.95,.89)
  spruce(1073,-52,2.84,.81)
  spruce(-119,1747,-.68,1.1)
  spruce(-15,1935,-.4,1.07)
  citrus(117,1717,1.04)
  cinnamon(198,1793,-.91)
  cinnamon(225,1753,-.91)
  spruce(1155,1910,-2.97,1.55)
  spruce(1129,1851,-2.07,1.21)
  citrus(1078,1507,.82)
  cutlery()
  plate()
  return snapshot()
}

function bake(){
  c.clearRect(0,0,W,H)
  const dough='M-68 -107C-162 -215 -39 -303 43 -264Q129 -225 72 -112L185 -137C259 -152 282 -49 215 -25L121 9L179 165C213 256 96 277 60 223L0 130L-59 221C-92 283 -217 244 -180 161L-115 8L-211 -25C-287 -55 -240 -154 -182 -136Z'
  layer(1,327,327,1,()=>{
    layer(1,0,10,1,()=>path(dough,'#87421a','#773014',5))
    path(dough,'#be6526','#a85421',6)
    c.save();c.clip(new Path2D(dough))
    glow(-30,-63,293,374,'#f8a945ee')
    for(let i=0;i<16800;i++){
      let x=rand()*540-270,y=rand()*540-270,s=rand()**4*3+.4
      oval(x,y,s,s*.78,rand()<.57?'#63280b51':'#ffde914d')
    }
    c.restore()
    function icing(d,w=10,col='#fff9e5'){
      layer(1,0,4,1,()=>path(d,null,'#8f421b99',w+1))
      path(d,null,col,w)
    }
    for(let side of [-1,1]){
      layer(1,0,0,1,()=>{
        c.scale(side,1)
        oval(35,-194,10,12,'#572617')
        oval(32,-198,3,4,cream)
        oval(57,-165,12,9,'#e97c57')
        icing('M151 -121Q167 -117 158 -101T169 -81T177 -60T188 -29')
        icing('M75 187Q74 171 95 173T117 160T139 151T165 153')
      })
    }
    icing('M-32 -165Q3 -123 34 -168',8,'#632914')
    icing('M-52 -101Q-8 -79 49 -100',13)
    for(let i=0;i<3;i++){
      let y=-48+i*50
      oval(0,y+4,15,16,'#9e4c1e')
      oval(0,y,15,15,[cranberry,sage,cranberry][i])
      oval(-5,y-6,5,4,'#fff2b4b5')
    }
    icing('M-58 -226Q-32 -220 -26 -235T2 -232T30 -232T53 -224',8)
  })
  return snapshot(0,0,654,654)
}
const biteTimes=[8.2,8.73,9.26]
const bites=[[-191,-88],[-137,190],[128,193]]
function pepperman(t,x,y,k,tilt){
  const bitesTaken=biteTimes.filter(v=>t>=v).length
  const art=cookie[bitesTaken]
  layer(1,x,y,k,()=>{
    shadow(()=>c.drawImage(art,-327,-327),16,13,'#5b281281')
    for(let i=0;i<bitesTaken;i++){
      const p=at(t,biteTimes[i],biteTimes[i]+.29)
      for(let j=0;j<21;j++){
        let dir=j*4.12,r=p*(22+113*(j*17.3%1)),size=(j*7.59%1)*7+1
        oval(bites[i][0]+r*sin(dir),bites[i][1]+r*cos(dir),size,.79*size,j%2?'#a65824':'#c68138')
      }
    }
  },tilt)
}
function prepare(){
  for(let [family,file] of [['roman','georgiab'],['swash','georgiai']]){
    if(!GlobalFonts.registerFromPath('C:/Windows/Fonts/'+file+'.ttf',family))throw new Error(file)
  }
  grain=makeGrain()
  scenery=table()
  cookie=[bake()]
  for(let [u,v] of bites){
    c.save(); c.globalCompositeOperation='destination-out'
    for(let i=0;i<10;i++){
      oval(327+u+61*cos(i*tau/10),327+v+59*sin(i*tau/10),39,39,'black')
    }
    oval(327+u,327+v,65,65,'black')
    c.restore()
    cookie.push(snapshot(0,0,654,654))
  }
}
function marks(x,y,a,col){
  layer(1,x,y,1,()=>{
    path('M0 0L31 0 M-7 -18L18 -33 M-7 18L17 34',null,col,9)
  },a)
}
function phone(t,x,y,angle,buzz){
  layer(1,x,y,1,()=>{
    shadow(()=>rect(-147,-273,294,558,48,'#162428'),26,21,'#3c1e178c')
    rect(-154,-153,12,67,6,'#171b26')
    rect(-154,-77,12,63,6,'#171b26')
    rect(142,-118,12,91,6,'#171b26')
    rect(-147,-280,294,557,48,'#192029','#4b4941',4)
    rect(-134,-267,268,530,37,grad(0,-265,0,265,'#344354','#182635','#0a1820'))
    rect(-47,-255,94,21,12,'#0a1219')
    type('Julaften',0,-178,30,600,cream)
    type('17:00',0,-103,78,500,white)
    layer(1,0,28,1,()=>{
      rect(-66,-58,132,132,31,'#ffde92')
      rect(-45,-28,90,65,19,'#763620')
      path('M-27 28L-31 53L-2 30Z','#763620')
      for (const x of [-21,0,21]) oval(x,5,6,6,'#ffde92')
      const count=t<.84?1:t<1.68?2:t<3.91?3:9
      layer(1,64,-51,1+.14*buzz,()=>{
        oval(0,0,33,33,'#f1352d','#fff6df',4)
        type(String(count),0,14,41,800)
      })
      type('Kundechat',0,126,37,700)
    })
    rect(-48,239,96,6,3,'#fff8dc')
    if(buzz>.12){
      for(let sign of [-1,1]){
        layer(buzz,sign*183,-36,1,()=>{
          c.scale(sign,1)
          path('M0 -47Q27 -5 0 42M20 -69Q64 -3 20 65',null,'#982b1f',9)
        })
      }
    }
  },angle)
}

// Reuse the Vintra silhouette, with jointed paper arms and an articulated visor.
function puppet(t,x,y,k,angle,pose='smile',reach=0,look=0){
  layer(1,x,y,k,()=>{
    c.translate(-124,-106)
    const edge='#fffaf0',shell=grad(70,50,171,210,'#f3f7fa','#bcd3e4','#397fe6')
    const headTilt=pose==='push'?-.115:.045*sin(t*4.6)
    const effort=pose==='push'
    // The broad ivory edge and short drop shadows give each piece a cut-paper backing.
    shadow(()=>path('M76 125Q67 160 83 187Q121 219 163 187Q180 162 170 125Z',shell,edge,6),11,10)
    for(let side of [-1,1]){
      if(pose==='cheer'&&side===-1)continue
      layer(1,124,142,1,()=>{
        c.scale(side,1)
        const ext=side>0?reach:0
        const px=76+39*ext,py=27-36*ext+sin(5*t)*4
        const arm='M40 0Q'+(px-6)+' '+(-11-8*ext)+' '+px+' '+py
        path(arm,null,edge,26)
        path(arm,null,'#80abe0',19)
        layer(1,px,py,1,()=>{
          const glove=grad(-12,-12,9,16,'#f3f7fa','#bcd3e4','#588cdd')
          path('M-16 -3Q-9 -12 -10 -15Q-8 -24 0 -16L4 -13C21 -15 23 8 9 15Q-3 21 -12 13Z',glove,edge,3)
          path('M-7 -3Q3 -10 9 -7',null,white,1.6)
        },ext*1.3)
      })
    }
    layer(1,125,127,1,()=>{
      c.translate(-125,-127)
      for(let a of [45,186])rect(a,76,18,44,9,'#397fe6',edge,4)
      path('M57 90C57 24 188 23 192 90L188 122Q124 153 62 122Z',shell,edge,5)
      path('M70 86C70 69 94 60 125 60S180 69 180 86L178 110Q125 132 72 110Z','#142d3c','#526878',2)
      const blink=Math.pow(Math.max(0,cos(t*4.5+2)),75)
      for(const px of [97,153]){
        layer(1,px+look*7,89,1,()=>{
          c.scale(px===97?1:-1,1-.9*blink)
          if(effort)path('M-9 -8L8 0 -9 6',null,mint,5)
          else if(pose==='watch'||pose==='bite')oval(0,-2,5.4,10,mint)
          else path('M-10 1Q0 -15 10 1',null,mint,6)
        })
      }
      if(pose==='bite')oval(127+look*5,105,9,8,mint)
      else if(effort||pose==='watch')path('M119 105L133 105',null,mint,4)
      else path('M114 104Q125 117 137 104',null,mint,5)
      christmasHat(t)
    },headTilt)
    if(pose==='cheer'){
      layer(1,74,144,1,()=>{
        path('M0 0Q-37 12 -47 -32',null,edge,22)
        path('M0 0Q-37 12 -47 -32',null,'#80abe0',15)
        layer(1,-47,-32,1,()=>{
          c.translate(-40,-113)
          path('M33 116C18 113 14 103 18 98L25 101L19 82Q18 76 24 76L35 94L33 71Q34 65 39 68L45 92L51 78Q55 73 59 79L55 104Q51 117 43 119Z',
            grad(24,77,46,117,'#ecf8ff','#87afe5'),edge,3)
        },.22*sin(t*9))
      },-.13+.1*sin(9*t))
    }
  },angle)
}

// Blocking is on twos, with held poses for the double take and each bite.
function key(t,pairs){
  let prev=pairs[0]
  for(let next of pairs.slice(1)){
    if(t<=next[0])return mix(prev[1],next[1],at(t,prev[0],next[0]))
    prev=next
  }
  return prev[1]
}
function lettering(t){
  const a=at(t,5.69,5.91),b=at(t,9.87,10.08),z=at(t,11.9,12.12)
  const leave=at(t,5.42,5.67),next=at(t,9.61,9.86),last=at(t,11.63,11.87)
  layer(1-leave,540,323-60*leave,1,()=>{
    print('Hvem svarer',0,0,98)
    print('kundene i jula?',0,148,106,'swash','#ffdda1')
    path('M-211 208Q-54 188 218 205Q-67 196 -211 215Z','#ffdda1')
  },-.042)
  layer(a-next,540,316+44*(1-a)-66*next,1,()=>{
    print('VintraChat',0,0,107)
    print('svarer for deg.',0,149,111,'swash','#ffdda1')
  },-.054)
  layer(b-last,540,426,1+.055*sin(b*PI),()=>{
    print('Du kan ta fri.',0,0,123,'swash','#ffdda1')
  },-.055)
  layer(z,540,432+115*(1-z),1,()=>{
    print('God jul!',0,0,174,'swash','#ffdda1')
    heart(294,-133,1.15,cream)
  },-.055)
}
function work(t){
  const enter=at(t,1.3,2.21), shove=at(t,2.64,3.53), recoil=at(t,3.92,4.43)
  const load=at(t,4.49,4.86),kick=at(t,4.86,5.21),fly=clamp((t-5.12)/.58)
  const out=at(t,5.6,6.44)
  const buzz=Math.max(...[.09,.84,1.68,3.91].map(start=>1-at(Math.abs(t-start-.15),.09,.29)))
  const press=at(t,2.38,2.66)-at(t,3.62,3.88)+at(t,4.79,5.05)-at(t,5.27,5.48)
  const x=542+253*shove-235*recoil+140*kick+650*fly
  phone(t,x+12*buzz*sin(38*t),960-54*sin(fly*PI),.1+.05*buzz*cos(t*40)+.09*shove-.27*recoil+1.92*fly,buzz)
  const pose=press>.48?'push':t>5.22?'cheer':'watch'
  const px=193-428*(1-enter)+235*shove-235*recoil-40*load+201*kick-655*out
  const py=1010+30*cos(4*t)-56*press-110*kick
  puppet(t,px,py,1.77,.14+.08*press-.41*load+.31*kick,pose,press,1)
  if(t>=2.08&&t<2.58)marks(271,733,-.75,cranberry)
  if(t>4.21&&t<4.73)marks(289,746,-.55,cranberry)
  if(t>5.07&&t<5.34)marks(585,1085,1.08,cranberry)
}
function snack(t){
  const land=at(t,5.88,6.88),second=at(t,9.91,10.57),clear=at(t,11.52,12.31)
  const crunch=Math.max(...biteTimes.map(v=>1-at(Math.abs(v-t),0,.2)))
  pepperman(t,540-1010*second,958+1320*(1-land),.99-.055*crunch+.06*sin(PI*land),-.19+.92*(1-land)-.55*second)
  if(second>0)pepperman(7,540+1107*(1-second)-134*clear,956+1280*clear,1,.19-.92*(1-second)+clear)
  const hungry=Math.max(...biteTimes.map(v=>1-at(Math.abs(v-.08-t),.06,.21)))
  const x=key(t,[[6,1330],[7.18,791],[7.55,794],[8,224],[8.2,311],[8.36,213],[8.56,363],[8.73,434],[8.9,361],[9.1,834],[9.26,742],[9.48,852],[10,1068],[10.62,876],[11.4,883],[12.14,1380]])
  const y=key(t,[[6,1499],[7.2,1282],[7.6,1310],[7.97,928],[8.2,910],[8.34,935],[8.58,1340],[8.73,1221],[8.92,1388],[9.08,1236],[9.26,1159],[9.5,1289],[10,1365],[10.7,1167],[11.6,1172],[12.3,1402]])
  const tilt=key(t,[[6,-.57],[7.5,-.35],[8,.61],[8.41,.56],[8.73,.1],[9.23,-.41],[9.6,-.24],[11,-.38]])
  puppet(t,x,y,1.55,tilt,hungry>.4?'bite':t<7.6?'watch':'smile',0,x<540?1:-1)
  if(crunch>.46)marks(x+(x<540?-124:126),y-133,x<540?-2.4:-.68,cranberry)
}
function closing(t){
  const z=at(t,11.98,12.56),back=at(t,12.65,13.28)
  layer(z,540,960+130*(1-z),1,()=>{
    c.drawImage(logo,-83,-207,149,120)
    type('VintraChat',0,-3,90,800,ink)
    print('svarer kundene',0,77,54,'swash',sage)
    print('mens du feirer.',0,139,54,'swash',sage)
    heart(0,187,.7,cranberry)
  })
  layer(back,540,1517+60*(1-back),1,()=>type('vintranordic.com',0,0,61,700,cream))
  puppet(t,883+427*(1-back),1256+9*sin(4*t),1.52,-.39,'cheer')
}
function draw(t){
  t=Math.floor(t*15+.001)/15
  const zoom=1+.21*at(t,2.5,3.13)-.21*at(t,5.12,5.86)+.15*at(t,7.56,7.98)-.15*at(t,9.37,9.85)
  const follow=96*(at(t,3.91,4.42)-at(t,4.94,5.36))
  layer(1,540+follow,960,zoom,()=>{
    c.translate(-540,-960)
    c.drawImage(scenery,0,0)
    lettering(t)
    if(t<6.46)work(t)
    if(t>=5.88&&t<12.4)snack(t)
    if(t>=11.98)closing(t)
  })
  c.drawImage(grain,0,0)
}
async function main(){
  logo=await loadImage('assets/logo.png')
  prepare()
  draw(2.2)
  fs.writeFileSync('poster.jpg',canvas.toBuffer('image/jpeg',96))
  if(!process.argv.includes('--preview')) return render()
  const small=createCanvas(1620,1152)
  const shots=[0.3,2.2,3.4,4.6,5.5,7.2,8.7,10,11.4,14.5]
  shots.forEach((t,i)=>{
    draw(t)
    small.getContext('2d').drawImage(canvas,i%5*324,Math.floor(i/5)*576,324,576)
  })
  fs.mkdirSync('.preview',{recursive:true})
  fs.writeFileSync('.preview/check.png',small.toBuffer('image/png'))
}
async function render(){
  const music=require('./sound.cjs')()
  const file='Vintra-Nordic.mp4'
  fs.writeFileSync('music.pcm',music)
  const enc=spawn('node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',[
    '-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',''+fps,'-i','pipe:0',
    '-f','s16le','-ar','48000','-ac','2','-i','music.pcm',
    '-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','15',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-b:a','256k','-movflags','+faststart',file
  ],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const finished=once(enc,'close')
  for(let i=0;i<fps*seconds;i++){
    draw(i/fps)
    if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain')
    if(i%60===0)console.log('Frame',i,new Date().toISOString())
  }
  enc.stdin.end()
  const [code]=await finished
  if(code)throw new Error('FFmpeg '+code)
  fs.unlinkSync('music.pcm')
  console.log(file,fs.statSync(file).size)
}
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1})
module.exports={W,H,canvas,c,clamp,ease,at,mix,key,layer,grad,glow,rect,oval,path,type,shadow,snapshot,makeGrain,rand}
