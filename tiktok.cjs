// VintraChat's first shift on TikTok. Original character in assets/host.svg.
const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const {createCanvas,loadImage} = require('@napi-rs/canvas')
const {W,H,canvas,c,at,key,layer,grad,glow,rect,oval,path,type,snapshot,makeGrain,rand} = require('./render.cjs')
const {sin,PI,max,abs}=Math
const fps=30
const grain=makeGrain(), ice='#dcf1ff', mint='#67ffdc', dark='#0b1932'
let logo
function skyline(){
  // Dusk outside the office. Reflections in the fjord stay out of focus.
  rect(0,0,W,H,0,grad(0,0,0,1220,'#071327','#112e54','#385578','#bc7f79','#182d49'))
  path('M0 790L155 682L257 756L330 720L510 805L733 698L772 702L928 623L1080 665V1020H0Z','#2c4160')
  path('M0 738L191 827L251 800L551 899L804 755L906 793L1080 727V1000H0Z','#1e304a')
  for(let x=0;x<W;x+=5) {
    const y=895+rand()*44, color=rand()>.2?'#ffba73':'#e1f9ff'
    oval(x,y,2,2,color)
    if(rand()<.28)rect(x,949,3,rand()*170,1,color+'60')
  }
  for(let x=-10;x<W;){
    const w=47+rand()*130,y=882+rand()*220
    rect(x,y,w,450,0,rand()>.5?'#132139':'#111c30')
    for(let v=y+14;v<1320;v+=25)for(let u=x+8;u<x+w-13;u+=18)
      if(rand()>.67)rect(u,v,10,13,1,rand()>.3?'#ffc98b':'#8cacc7')
    x+=w+3
  }
  const view=snapshot()
  c.save();c.filter='blur(8px)';c.drawImage(view,-30,-30,W+60,H+60);c.restore()
  for(const x of [92,966]){
    rect(x,0,43,1440,0,grad(x,0,x+43,0,'#10192a','#182b3d','#0a1426'))
    rect(x,0,2,1440,0,'#82b6dc33')
  }
  rect(0,0,W,750,0,grad(0,0,0,750,'#031022a6','#03102200'))
  rect(0,1220,W,700,0,'#101e2d')
  // A warm task light, with a narrow brass rim.
  path('M-50 1235L86 949L-34 634',null,'#0a1426',34)
  path('M-50 1235L86 949L-34 634',null,'#685543',6)
  layer(1,53,738,1,()=>{
    path('M-170 15L-83 -146Q0 -175 83 -146L170 15Z',grad(-142,0,145,0,'#472a2b','#c47641','#edab63','#824325'))
    oval(0,15,170,37,grad(0,-10,0,48,'#feba67','#fff4cf'),'#f7ad60',7)
    glow(0,58,346,244,'#ffb04486')
  },-.38)
  glow(95,1063,437,572,'#ee8b423f')
  rect(0,1332,W,588,0,grad(0,1332,0,1920,'#604739','#372937','#141829','#0b1120'))
  glow(46,1414,629,204,'#ffae588a')
  for(let i=0;i<480;i++)rect(rand()*1180-100,1335+rand()*570,rand()*430,.8,0,'#f4d6bb0d')
  return snapshot()
}
const room=skyline()
const blink=(t,when)=>1-at(abs(t-when),.013,.094)
function robot(t,acting){
  const gazeX=key(t,[[0,-5],[.24,-5],[.38,0],[2.18,0],[2.34,-6],[3.3,-6],[3.46,0],[4.31,0],[4.46,-5],[4.78,-5],[4.91,4],[5.22,4],[5.4,0],[6.43,0],[6.56,-4],[6.9,-4],[7.21,0],[9.53,0],[9.76,-5]])
  const gazeY=key(t,[[0,6],[.23,6],[.4,0],[2.15,0],[2.33,-6],[3.37,-6],[3.5,0],[4.31,0],[4.46,6],[5.2,6],[5.45,0],[6.4,0],[6.56,6],[6.94,6],[7.22,0],[9.52,0],[9.77,6]])
  const tilt=key(t,[[0,.012],[.62,-.035],[2.1,-.035],[2.67,-.104],[3.25,-.104],[3.72,.011],[4.22,.011],[4.63,.065],[5.42,.025],[7.04,.025],[7.45,-.058],[9.33,-.058],[10,.012]])
  const smile=key(t,[[0,.25],[.51,.87],[1.97,.87],[2.43,0],[6.85,0],[7.44,1],[9.38,1],[10,.25]])
  const shut=max(...[.29,2.22,4.08,5.32,7.21,9.51].map(b=>blink(t,b)))
  const lift=key(t,[[0,3],[.58,-3],[2,-2],[2.57,-5],[3.68,0],[4.36,0],[4.6,5],[5.41,0],[6.95,3],[7.4,-4],[8.2,-2],[8.36,1],[8.53,-3],[9.3,-2],[10,3]])
  const expression=acting || {gazeX,gazeY,tilt,smile,shut,lift,happy:t>=7.21&&t<9.51}
  layer(1,507,1034+4*sin(PI*t),4.1,()=>{
    const {gazeX,gazeY,tilt,smile,shut,lift,happy}=expression
    c.translate(-125,-106)
    // Keep the hands fully behind the laptop. The eyes carry the reaction.
    path('M76 125Q67 160 83 187Q121 219 163 187Q180 162 170 125Z',grad(75,151,174,166,'#ffda9e','#8db3d6','#376194'),dark,2)
    layer(1,125,124+lift,1,()=>{
      c.translate(-125,-124)
      const ax=125-12*tilt+.58*sin(t*PI*2)
      path('M125 51L'+ax+' 20',null,'#254371',6)
      path('M124 51L'+(ax-1)+' 20',null,'#95c6ec',1.7)
      glow(ax,17,27,27,'#4fffdc62')
      oval(ax,17,8,8,grad(ax-5,11,ax+5,23,'#c1fff7',mint,'#119888'),'#a4fff0',1)
      oval(ax-2.7,14,2,1.6,'#fff')
      for(let x of [45,186]){
        rect(x,76,18,44,9,grad(x,79,x+16,117,'#86baff','#3065cb','#163d88'),ice,1.3)
        rect(x+4,82,3,23,1.5,'#a9daff8c')
      }
      const dome='M57 90C57 24 188 23 192 90L188 122Q124 153 62 122Z'
      path(dome,grad(66,58,187,122,'#ffe4b4','#e6f2ff','#b3cce6','#6e92bb','#557ca1'),'#ccedff',1.3)
      path('M59 91C59 29 183 22 191 86Q181 49 121 49Q77 49 59 91','#ffffff68')
      path('M74 69Q86 50 113 48',null,'#fff9e8cb',3.2)
      path('M64 120Q121 146 187 119Q123 150 64 120','#4268a588')
      const screen='M70 86C70 69 94 60 125 60S180 69 180 86L178 110Q125 132 72 110Z'
      path(screen,grad(112,59,117,127,'#25394a','#08162a','#060e1d'),'#547086',2.4)
      path('M72 85C74 66 105 62 130 62L96 117L74 110Z','#ffffff08')
      layer(1,gazeX,gazeY,1,()=>{
        for(const x of [99,151]){
          glow(x,88,18,18,'#37ffcb33')
          const d=7.3*(1-shut)
          if(happy){
            const w=4.3+4.7*(1-shut)
            path('M'+(x-w)+' 89q'+w+' '+(-2.6*d)+' '+(2*w)+' 0',null,mint,4.6)
          }else rect(x-4.3,87-d,8.6,2*d+2,4.3,mint)
        }
        path('M116 104Q125 '+(104+14*smile)+' 134 104',null,mint,3.7)
      })
    },tilt)
  })
}
function desk(t){
  glow(520,1444,581,74,'#000310ee')
  // Brushed dark aluminium screen back and recessed logo.
  path('M170 1429L109 1138Q105 1110 135 1110H870Q903 1110 897 1138L839 1429Z',
    grad(434,1108,553,1428,'#57657a','#3b465c','#242f47'),'#a3bac9',3.5)
  path('M111 1139Q107 1112 137 1112H754',null,'#ffdcaa',2.2)
  rect(108,1426,793,25,9,grad(0,1426,0,1451,'#95aec8','#53617a','#22283b'))
  rect(420,1426,154,7,3,'#192337')
  c.drawImage(logo,367,1238,67,54)
  type('Vintra',530,1285,61,800,'#e3eef8')
  glow(917,1509,195,31,'#090b1bd9')
  path('M992 1335C1090 1297 1072 1457 984 1437',null,'#698098',28)
  path('M825 1304Q825 1452 847 1486Q922 1510 982 1486Q1004 1434 1004 1304Z',
    grad(825,1410,1004,1408,'#ffd299','#e9dad0','#a2b2c1','#5f758f','#3e516a'))
  oval(914,1304,89,20,'#7e665a','#e9e3da',6)
  oval(914,1308,78,12,'#2e1c24')
  for(let j=0;j<2;j++)for(let i=0;i<55;i++){
    const a=(i/55+t*.4+j*.42)%1
    layer(sin(PI*a),909+26*j+13*sin(9*a+.6*PI*t+j),1291-a*187,1,()=>glow(0,0,9+15*a,16,'#ffedce0c'))
  }
}
function comment(t){
  const appear=at(t,2.18,2.36)
  layer(appear-at(t,3.6,3.75),504,384+30*(1-appear),1,()=>{
    rect(-386,-132,772,264,44,'#fafbff')
    type('1 kommentar',0,-68,43,700,dark)
    rect(-346,-39,692,2,0,'#dfe4ed')
    oval(-285,44,53,53,'#344b82')
    type('E',-285,63,55,800,ice)
    type('Emil',-196,24,43,700,'#546079','left')
    type('først',-196,93,69,600,dark,'left')
    path('M296 69C288 61 268 49 268 33C268 18 286 14 296 27C306 14 324 18 324 33C324 49 304 61 296 69Z',null,'#60708a',5)
  })
}
function response(t){
  const show=at(t,5.27,5.44), reveal=at(t,6.97,7.13), fade=at(t,9.74,9.96)
  layer(show-fade,505,282+32*(1-show)-73*reveal,1,()=>{
    const h=273+103*reveal
    rect(-398,0,796,h,49,'#d5fff4')
    layer(1,0,h-1,1,()=>path('M351 -9Q352 19 376 34Q316 30 298 -8Z','#d5fff4'))
    type('VintraChat',-338,67,43,800,'#146657','left',-.025)
    type('Hei, Emil! Jeg har',-338,150,68,600,dark,'left')
    type('undersøkt saken.',-338,227,68,600,dark,'left')
    layer(reveal,-338,324+12*(1-reveal),1,()=>type('Du var først.',0,0,78,900,dark,'left'))
  })
  const solved=at(t,8.27,8.41)
  layer(solved-fade,503,1266,1+.14*(1-solved),()=>{
    rect(-293,-66,586,132,66,'#062f32','#79f6c7',4)
    path('M-238 0L-217 21L-180 -22',null,mint,12)
    type('Sak #0001 løst',39,20,57,800,'#c5ffe9')
  },-.042)
}
function draw(t){
  const punch=t>=3.75&&t<5.27
  const zoom=punch?1.61+.06*at(t,3.75,5.27):1+.055*at(t,0,3.75)*(1-at(t,5.27,9.85))
  layer(1,512,951-(punch?102:0),zoom,()=>{
    c.translate(-512,-951)
    c.drawImage(room,0,0)
    robot(t)
    desk(t)
  })
  layer(1-at(t,2.04,2.21),507,313,1,()=>{
    type('Når sjefen lar',0,0,91,800,'#f8fbff')
    type('kundeservice',0,99,91,800,'#f8fbff')
    type('styre TikTok',0,198,91,800,'#f8fbff')
  })
  comment(t)
  response(t)
  layer(.36,0,0,1,()=>c.drawImage(grain,0,0))
}
async function render(episode={}){
  logo=await loadImage('assets/logo.png')
  const {name='Vintra-TikTok',seconds=10,poster=.78,scene=draw,score=require('./tiktok-sound.cjs'),
    previewName='tiktok',shots=[0,.78,2.75,3.47,4.08,4.75,5.95,6.56,7.34,8.22,9.3,9.94]}=episode
  const preview=process.argv.includes('--preview')
  if(preview){
    const sheet=createCanvas(4*270,3*480)
    shots.forEach((t,i)=>{
      scene(t,logo)
      sheet.getContext('2d').drawImage(canvas,270*(i%4),480*Math.floor(i/4),270,480)
    })
    fs.mkdirSync('.preview',{recursive:true})
    fs.writeFileSync('.preview/'+previewName+'.png',sheet.toBuffer('image/png'))
    return
  }
  scene(poster,logo)
  fs.writeFileSync(name+'.jpg',canvas.toBuffer('image/jpeg',96))
  const music=score()
  const pcm=previewName+'.pcm'
  fs.writeFileSync(pcm,music)
  const enc=spawn('node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',[
    '-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','pipe:0',
    '-f','s16le','-ar','48000','-ac','2','-i',pcm,
    '-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-b:a','256k','-movflags','+faststart',name+'.mp4'
  ],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(enc,'close')
  for(let i=0;i<fps*seconds;i++){
    scene(i/fps,logo)
    if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain')
  }
  enc.stdin.end()
  const [result]=await done
  if(result)throw Error('Encoder exited with '+result)
  fs.unlinkSync(pcm)
}
module.exports={render,room,grain,robot,desk}
if(require.main===module)render().catch(e=>{console.error(e);process.exitCode=1})
