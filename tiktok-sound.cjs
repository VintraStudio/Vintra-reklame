// Ten-second office sketch. Small piano trio, then a pause for the reaction.
const sampler=require('./sampler.cjs')
const {sin,PI,exp}=Math, tau=2*PI
module.exports=function soundtrack(episode){
  const {rate,frames,left,right,play,note,effect,noise}=sampler(10)
  const friday=episode==='friday'
  const bars=[
    [0,38,[54,57,62],[[0,69],[.365,74],[.585,78],[1.46,74],[1.7,69]]],
    [2.25,31,[55,59,62],[[.02,71],[.58,74],[.95,71]]],
    [7,38,[54,57,62],[[.02,74],[.39,69],[.575,66],[1.133,69],[1.51,74]]],
  ]
  if(friday){
    bars[0][3]=[[0,66],[.34,69],[.56,74],[1.13,69],[1.51,66],[1.72,69]]
    bars[2][3]=[[0,78],[.38,74],[.59,69],[1.14,66],[1.67,62]]
    bars.splice(1,1)
  }
  for(const [time,root,chord,melody] of bars){
    note('bass',time,root,.98,.051)
    const cut=time===2.25
    if(!cut)note('bass',time+1.126,root+7,.86,.043)
    for(const delta of (cut?[0,.935]:[0,.935,1.677])){
      chord.forEach((n,j)=>note('soft',time+delta+j*.011,n,delta?.43:.8,delta?.021:.027))
    }
    melody.forEach(([at,pitch],i)=>{
      const duration=(melody[i+1]?.[0]??(cut?1.48:2.21))-at
      note('piano',time+at+.009,pitch,duration,.051*(i%2?.81:1))
    })
    for(let j=0;j<(cut?2:4);j++){
      play('brush'+(1+j%3),time+j*.5625-.072,.36,j%2?.009:.005,1)
      play('grain'+(1+j%3),time+j*.5625+.343,.177,.0035,.95)
    }
  }
  // Incoming chat, key strokes and return. A quiet room tone spans the cut.
  let air=0,low=0
  effect(0,10,.011,t=>{
    air+=.073*(noise()-air)
    low+=.01*(air-low)
    return air-low
  })
  const alerts=friday?[[.05,81],[2.46,79],[2.57,74]]:[[2.18,79],[2.29,83],[5.3,81],[7.012,81],[7.13,86]]
  for(const [start,pitch] of alerts){
    note('bell',start,pitch,.464,.021)
  }
  function tap(at,v,speed){
    play('grain1',at,.086,.009*v,1.1*speed,0,.025)
    effect(at,.071,.092*v,s=>exp(-88*s)*(.65*noise()+sin(tau*475*speed*s)+.42*sin(tau*1360*speed*s)))
    effect(at+.043,.05,.053*v,s=>exp(-105*s)*(.6*noise()+sin(tau*645*speed*s)))
  }
  if(friday){
    // The dot arrives, then the room goes quiet for the double blink.
    note('bass',2.46,31,.55,.047)
    note('piano',2.46,55,.46,.043)
    tap(3.25,1.29,.68)
    play('brush3',3.5,.46,.013,.8)
    note('bass',3.27,31,.69,.045)
    for(const t of [4.78,5.06])tap(t,.38,1.22)
    play('brush2',8.03,.48,.014,.94)
    play('grain2',8.4,.2,.013,.8)
    tap(8.48,.75,.72)
  }else for(const t of [.031,.122,4.446,4.515,4.641,4.702,4.776,4.92,5.01,5.18,6.52,6.594,6.72,6.89]){
    const send=t===5.18||t===6.89
    tap(t,send?1.31:.8+.16*noise(),send?.73:1+.15*noise())
  }
  note('bass',5.28,33,.83,.041)
  note('bass',6.13,40,.77,.038)
  ;[52,57,61].forEach((pitch,j)=>note('soft',5.29+.016*j,pitch,1.48,.028))
  note('piano',5.64,73,.48,.04)
  note('piano',6.17,69,.54,.043)
  if(!friday){
    // Short mechanical double impact for the case-closed stamp.
    tap(8.36,1.31,.69)
    effect(8.36,.13,.135,t=>exp(-47*t)*(sin(tau*147*t)+.5*noise()))
  }
  ;[54,57,62,66,74].forEach((pitch,j)=>note('piano',9.21+.012*j,pitch,.75,.032))
  note('bass',9.21,38,.72,.047)
  return require('./tiktok-mix.cjs')({rate,frames,left,right,noise})
}
