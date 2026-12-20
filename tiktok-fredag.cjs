// A very short message from the boss. Same office and character as episode one.
const {render,room,grain,robot,desk}=require('./tiktok.cjs')
const {c,at,key,layer,grad,glow,rect,oval,path,type,shadow}=require('./render.cjs')
const {sin,PI,abs,max}=Math
const white='#f5fbff',mint='#a1ffdf',navy='#0b1c37'
const score=require('./tiktok-sound.cjs')

function acting(t){
  const blink=max(...[.2,1.57,2.48,4.78,5.06,6.44,8.06,9.55].map(p=>1-at(abs(t-p),.012,.078)))
  return {
    gazeX:key(t,[[0,3],[.27,3],[.48,0],[1.33,0],[1.6,-6],[2.62,-6],[2.81,2],[3.37,2],[3.57,6],[4.01,6],[4.21,0],[5.98,0],[6.2,-6],[6.5,-6],[6.82,0],[7.96,0],[8.22,5],[8.85,5],[9.1,0],[9.8,3]]),
    gazeY:key(t,[[0,5],[.27,5],[.43,0],[1.41,0],[1.62,-5],[3.91,-5],[4.17,0],[6.7,0],[6.9,-3],[7.8,-3],[8.1,6],[8.79,6],[9.03,0],[9.59,0],[10,5]]),
    tilt:key(t,[[0,.025],[.66,-.052],[1.39,-.052],[1.78,.016],[2.5,.016],[3.3,.092],[4.08,.092],[4.47,0],[5.67,0],[6.68,-.073],[7.24,.025],[8.01,.025],[8.54,.12],[9.42,.12],[10,.025]]),
    lift:key(t,[[0,2],[.45,-3],[1.36,-3],[1.86,-1],[2.55,-1],[3.03,-6],[4.27,0],[6.95,0],[7.5,3],[8.4,5],[9.26,0],[10,2]]),
    smile:key(t,[[0,.45],[.48,1],[1.33,1],[1.91,.44],[2.43,.44],[2.86,0],[3.8,-.47],[4.33,0],[6.66,0],[7.3,-.45],[9.23,-.45],[9.64,0],[10,.45]]),
    happy:t>=.2&&t<1.57,shut:blink
  }
}
function message(t){
  const ask=1-at(t,3.05,3.24)
  layer(ask,519,299+22*(1-at(t,0,.18)),1,()=>{
    rect(-374,-92,748,178,46,'#d5fff4')
    path('M337 73Q332 101 355 113Q314 113 288 76Z','#d5fff4')
    type('Meg',-323,-32,41,700,'#22665a','left')
    type('Kan jeg ta fri på fredag?',-323,44,60,700,navy,'left')
  })
  const appear=at(t,1.41,1.58)
  const zoom=at(t,3.1,3.44), hide=at(t,5.16,5.34)
  layer(appear-hide,240+263*zoom,508+32*(1-appear)-165*zoom,1+1.02*zoom,()=>{
    rect(-124,-95,248,177,42,white)
    path('M-94 67Q-90 94 -109 111Q-62 108 -54 71Z',white)
    type('Sjefen',-80,-37,40,700,'#526580','left')
    if(t<2.45){
      for(let j=0;j<3;j++)oval(-50+46*j,25-14*max(0,sin(12*t-j)),10,10,'#7b8596')
    }else{
      type('Ok',-80,47,76,700,navy,'left')
      oval(27,40,8.6,8.6,navy)
    }
    const emphasis=at(t,3.55,3.94)
    if(emphasis>0){
      let ink=''
      for(let i=0;i<=50;i++){
        const a=-1.6+6.92*emphasis*i/50
        ink+=(i?'L':'M')+(30+(18+i*.085)*Math.cos(a))+' '+(39+20*sin(a)-3*Math.cos(a))
      }
      path(ink,null,'#df393f',3.5)
    }
  })
}
// The last beat is a fresh CV, with the mascot's deadpan staff photo.
function resume(t){
  const up=at(t,8.04,8.49),down=at(t,9.58,9.96)
  if(up===0||down===1)return
  const show=up-down
  layer(1,516,2100-846*show,1,()=>{
    shadow(()=>rect(-315,-119,630,864,9,grad(-225,-123,280,590,'#fffef6','#e1eafa','#afbdd6')),25,10,'#03102388')
    c.save()
    c.beginPath();c.roundRect(-270,-74,158,184,13);c.clip()
    rect(-270,-74,158,184,0,grad(-269,-72,-120,118,'#214075','#80b9ed'))
    layer(1,-191,30,.218,()=>{
      c.translate(-507,-1034)
      robot(0,{gazeX:0,gazeY:0,tilt:0,lift:0,smile:0,shut:0,happy:false})
    })
    c.restore()
    type('CV',-69,5,90,900,navy,'left')
    type('VintraChat',-68,76,55,700,navy,'left')
    rect(-268,144,530,3,0,'#a2b5ca')
    type('Erfaring',-268,216,48,800,navy,'left')
    type('Kundeservice',-268,278,42,500,'#445a70','left')
    for(let j=0;j<6;j++)rect(-268,320+37*j,j%3===2?310:508,12,6,'#8194af69')
  },-.092+.24*(1-show))
}
function scene(t){
  const close=at(t,3.12,3.44)*(1-at(t,5.22,5.51))
  const zoom=1+.05*at(t,0,3.13)+.45*close-.05*at(t,5.45,9.96)
  layer(1,511,951+88*close,zoom,()=>{
    c.translate(-511,-951)
    c.drawImage(room,0,0)
    robot(t,acting(t))
    desk(t)
  })
  message(t)
  const setup=at(t,5.33,5.53),reveal=at(t,6.97,7.16),out=at(t,9.67,9.95)
  layer(setup-out,510,396+22*(1-setup)-51*reveal,1,()=>{
    type('Har jeg fri på fredag',0,0,86,800,white)
    if(!reveal)type('…',0,83,89,800,white)
    layer(reveal,0,119+15*(1-reveal),1,()=>type('eller for alltid?',0,0,109,900,mint))
  })
  resume(t)
  layer(.36,0,0,1,()=>c.drawImage(grain,0,0))
}
render({name:'Vintra-Fredag',previewName:'fredag',poster:2.86,score:()=>score('friday'),scene,
  shots:[.61,1.98,2.86,3.31,3.97,4.81,5.91,7.41,8.37,8.62,9.39,9.94]})
  .catch(e=>{console.error(e);process.exitCode=1})
