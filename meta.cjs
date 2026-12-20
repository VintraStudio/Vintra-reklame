// Two independent layouts, one 16.5 s edit. The clock times illustrate an
// overnight enquiry. All messages come from the public Fjord Studio demo.
const fs = require('node:fs')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {canvas,c,clamp,at,layer,grad,rect,oval,path,type,makeGrain}=require('./render.cjs')
const W=1080, H=1920, fps=30, duration=16.5
const {sin,PI,max,floor}=Math
const paper='#f4f7f6', teal='#4affd0', ink='#102b3b',night='#04151f'
const grain=makeGrain()
const images={}
const fast=x=>1-(1-clamp(x))**4
const fade=(t,a,b)=>fast((t-a)/(b-a))
function text(s,x,y,size,weight,color,space=-.049,align='left'){
  type(s,x,y,size,weight,color,align,space)
}
function brand(x,y,k=1){
  layer(1,x,y,k,()=>{
    c.drawImage(images.logo,0,-57,84,68)
    text('Vintra Nordic',98,0,66,800,paper,-.062)
  })
}
function photo(im,h,anchor,k,offset){
  const scale=max(W/im.width,h/im.height)*k
  c.drawImage(im,-(scale*im.width-W)*anchor,-(scale*im.height-h)*offset,im.width*scale,im.height*scale)
}
function hour(value,x,y,k,t){
  layer(1,x,y,k,()=>{
    const morning=value==='08:00'
    const xs=morning?[3,180,421,601]:[0,158,398,572]
    for(const [j,char] of [...value.replace(':','')].entries()){
      const p=morning?at(t,10+j*.045,10.23+j*.045):j===3?at(t,.1,.36):1
      const prev=morning?'2347'[j]:'6'
      c.save()
      c.beginPath();c.rect(-20,-217,860,233);c.clip()
      if(p<1)text(prev,xs[j],-243*p,276,500,paper,0)
      text(char,xs[j],243*(1-p),276,500,paper,0)
      c.restore()
    }
    for(const h of [-124,-41]){
      oval(morning?382:355,h,16,16,sin(t*2*PI)>.66?'#55bba8':teal)
    }
  })
}
function lines(rows,x,y,size,t,start,step=1.07){
  rows.forEach(([s,col],i)=>{
    const f=fade(t,start+i*.095,start+.41+i*.095)
    layer(f,x,y+i*size*step+57*(1-f),1,()=>{
      text(s,0,0,size,700,col||paper,-.058)
    })
  })
}
function city(t,h,feed){
  const f=feed?0:1
  photo(images.kveld,h,.108+.013*t,1.03+.017*t,.47)
  rect(0,0,W,h,0,grad(0,0,0,h,'#051724ef','#04131c97','#04121bb8','#04111a40'))
  const close=at(t,2.15,2.72)
  rect(0,0,W,h,0,'rgba(2,19,28,'+(.49*close)+')')
  brand(78,139+f*197,.76)
  const y=673+f*171
  layer(1-at(t,2.12,2.5),0,-67*close,1,()=>{
    hour('23:47',63,y,1.10,t)
    lines([['Hvem svarer'],['kundene dine nå?',teal]],75,y+159,98,t,-.51)
  })
  const open=fade(t,2.22,2.78)
  if(open>0){
    layer(open,0,91*(1-open),1,()=>{
      text('Chatboten svarer.',76,300+f*208,88,700,paper)
    })
    widget(t,feed,open)
  }
}
function widget(t,feed,open){
  // Use the exact header and message regions. Reveal them in order, increasing
  // the panel height in sync with the arrival of each response.
  const im=images.largefirst, im2=images.largechat
  const pass=at(t,4.55,4.93),sent=at(t,7.87,8.23)
  const w=feed?911:858,x=76,y=feed?361:590
  const k=w/1083, height=479+318*pass+251*sent
  layer(open,x,y+(1-open)*135,k,()=>{
    c.save()
    c.shadowBlur=54;c.shadowOffsetY=20;c.shadowColor='#00000049'
    rect(0,0,1083,height,59,'white')
    c.restore()
    c.save();c.beginPath();c.roundRect(0,0,1083,height,59);c.clip()
    c.drawImage(im,0,0,1083,169,0,0,1083,169)
    const q=fade(t,2.44,2.76)
    layer(q,0,41*(1-q),1,()=>c.drawImage(im,0,211,1083,216,0,211,1083,216))
    layer(pass,0,24*(1-pass),1,()=>c.drawImage(im,0,488,1083,299,0,452,1083,299))
    layer(sent,0,40*(1-sent),1,()=>c.drawImage(im2,0,511,1083,227,0,782,1083,227))
    c.restore()
    layer(at(t,3.57,3.85)*(1-pass),0,0,1,()=>{
      for(let i=0;i<3;i++)oval(76+i*23,410-8*max(0,sin(t*11-i)),7,7,'#078772')
    })
  })
  layer(open,x,y+height*k+63,1,()=>text('Eksempel fra Fjord Studio',0,0,37,500,'#d1e2e7',-.022))
}
function morning(t,h,feed){
  const f=feed?0:1
  photo(images.morgen,h,.51,1.14-.028*(t-10),.45)
  rect(0,0,W,h,0,grad(0,0,0,h,'#241911af','#24181256','#1a150f8f','#2919076e'))
  rect(0,0,W,h,0,grad(0,0,W,0,'#0e152989','#171c210a'))
  brand(78,139+f*197,.76)
  hour('08:00',62,449+f*240,1.06,t)
  lines([['Du tar over'],['når du åpner.']],74,577+f*243,101,t,10.04)
  const f1=fade(t,10.34,10.84),width=feed?883:858
  layer(f1,76,800+f*252+68*(1-f1),width/885,()=>{
    c.save();c.beginPath();c.roundRect(0,0,885,235,39);c.clip()
    rect(0,0,885,235,0,'#fff')
    c.drawImage(images.sak,5,507,875,196,5,19,875,196)
    c.restore()
  })
}
function close(t,h,feed){
  const f=feed?0:1
  // Match the demo's restrained green and navy identity.
  const shift=at(t,12.69,13.23)
  layer(1,0,h*(1-shift),1,()=>{
    c.beginPath();c.rect(0,0,W,h);c.clip()
    rect(0,0,W,h,0,ink)
    photo(images.kveld,h,.56+.019*(t-13),1.18,.5)
    rect(0,0,W,h,0,grad(0,0,0,h,'#031520e8','#061e2eea','#071622cc','#07192696'))
    brand(78,172+f*196,.99)
    lines([['Gi kundene svar'],['etter stengetid.',teal]],74,486+f*218,109,t,12.89)
    const action=fade(t,13.25,13.66)
    layer(action,78,851+f*232+54*(1-action),1,()=>{
      text('Se VintraChat i aksjon på',0,0,57,500,paper,-.04)
      text('vintranordic.com',-4,125,104,800,paper,-.06)
      const d=at(t,13.55,14.06)
      rect(0,165,811*d,6,3,teal)
      layer(d,804,165,1,()=>path('M-23 -21L0 0L-23 21',null,teal,6))
    })
  })
}
function scene(t,h){
  const feed=h===1350
  c.save(); c.beginPath();c.rect(0,0,W,h);c.clip()
  if(t<10)city(t,h,feed)
  else if(t<13.24)morning(t,h,feed)
  if(t>=12.69)close(t,h,feed)
  layer(.31,0,0,1,()=>c.drawImage(grain,0,0))
  c.restore()
}
function still(h){
  const feed=h===1350
  photo(images.kveld,h,.133,1.06,.48)
  rect(0,0,W,h,0,grad(0,0,0,h,'#051724db','#04131c99','#04121be0','#04111a6b'))
  brand(74,feed?150:311,.87)
  const y=feed?467:694
  hour('23:47',62,y,1.12,1.18)
  lines([['Hvem svarer'],['kundene dine nå?',teal]],75,y+142,98,1,0)
  text('VintraChat svarer på nettsiden',76,y+382,59,500,paper,-.033)
  text('din etter stengetid.',76,y+454,59,500,paper,-.033)
  text('Se demoen på',76,y+614,47,600,teal,-.02)
  text('vintranordic.com',72,y+713,86,800,paper,-.054)
  path('M799 '+(y+710)+'l52 -52m-42 0h42v42',null,teal,8)
  layer(.31,0,0,1,()=>c.drawImage(grain,0,0))
}
async function output(h){
  const name='Vintra-'+(h===1350?'Feed':'Reels')
  const preview=process.argv.includes('--preview')
  const target=h===H?canvas:createCanvas(W,h),ctx=target.getContext('2d')
  const draw=t=>{scene(t,h);if(target!==canvas)ctx.drawImage(canvas,0,0)}
  still(h)
  if(target!==canvas)ctx.drawImage(canvas,0,0)
  fs.writeFileSync('Vintra-Annonse-'+(h===H?'9x16':'4x5')+'.jpg',target.toBuffer('image/jpeg',96))
  if(process.argv.includes('--still'))return
  if(preview){
    const sheet=createCanvas(4*270,3*h/4)
    const times=[0,.76,2.74,4.86,6.23,8.83,10.2,11.43,12.78,13.18,14.36,16.12]
    times.forEach((t,i)=>{
      draw(t);sheet.getContext('2d').drawImage(target,(i%4)*270,floor(i/4)*h/4,270,h/4)
    })
    fs.writeFileSync('.preview/'+name+'.jpg',sheet.toBuffer('image/jpeg',93))
    return
  }
  draw(1.18)
  fs.writeFileSync(name+'.jpg',target.toBuffer('image/jpeg',96))
  const enc=spawn('node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',[
    '-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+h,'-r',String(fps),'-i','pipe:0',
    '-f','s16le','-ar','48000','-ac','2','-i','.preview/meta.pcm',
    '-vf','scale=out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16',
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart',name+'.mp4'
  ],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(enc,'close')
  for(let i=0;i<fps*duration;i++){
    draw(i/fps)
    if(!enc.stdin.write(target.data()))await once(enc.stdin,'drain')
  }
  enc.stdin.end()
  const [result]=await done
  if(result)throw Error('Video export failed '+result)
}
async function main(){
  fs.mkdirSync('.preview',{recursive:true})
  for(const name of ['kveld','morgen','largefirst','largechat','sak','logo']){
    images[name]=await loadImage(name==='logo'?'assets/logo.png':'assets/meta/'+name+(['kveld','morgen'].includes(name)?'.jpg':'.png'))
  }
  if(!process.argv.includes('--preview')&&!process.argv.includes('--still'))fs.writeFileSync('.preview/meta.pcm',require('./meta-lyd.cjs')(duration))
  for(const h of [1920,1350])await output(h)
}
main().catch(e=>{console.error(e);process.exitCode=1})
