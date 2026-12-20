// Original instrumental. A dry clock pulse gives way to a warmer groove at 08:00.
const sampler=require('./sampler.cjs')
const master=require('./tiktok-mix.cjs')
const {sin,PI,exp,min,max}=Math,tau=PI*2

module.exports=function score(seconds){
  const track=sampler(seconds)
  const {rate,left,right,frames,noise,play,note,effect}=track
  function tick(t,volume,tone){
    let previous=0
    effect(t,.073,volume,s=>{
      const v=noise()
      const click=.44*(v-previous)
      previous=v
      return exp(-118*s)*(click+sin(tau*tone*s)+.46*sin(tau*tone*1.82*s))
    })
    play('grain2',t,.063,volume*.052,1.2,0,.026)
  }
  function drum(t,g){
    effect(t,.31,g,s=>{
      const p=tau*(52*s+1.22*(1-exp(-94*s)))
      return exp(-14*s)*(sin(p)+.3*sin(p*2)+.34*noise()*exp(-360*s))
    })
  }
  function swish(t,len,g){
    let air=0,low=0
    effect(t,len,g,s=>{
      air+=.16*(noise()-air)
      low+=.024*(air-low)
      return (air-low)*sin(PI*s/len)**2
    })
  }
  // Gmaj7 - Bm - D - A. The upper voices are common tones at each edit.
  const chords=[
    [31,55,59,62,66],[35,54,59,62,66],[38,54,57,62,66],[33,52,57,61,64],
    [31,55,59,62,66],[38,54,57,62,66],[33,52,57,61,64],[38,54,57,62,66]
  ]
  for(const [bar,[root,...keys]] of chords.entries()){
    const t=bar*2
    note('bass',t,root,.91,.049)
    if(bar!==4)note('bass',t+1,root+7,.86,.039)
    keys.forEach((n,j)=>{
      note('soft',t+j*.017,n,1.85,.021)
      if(bar!==4)note('soft',t+1.257+j*.009,n,.61,.013)
    })
    for(const dt of [0,1,1.75]){
      if(dt===1.75&&bar%2===0)continue
      if(bar===4&&dt>=1)continue
      drum(t+dt,dt===0?.166:.127)
    }
    for(let j=0;j<4;j++){
      if(bar===4&&j>1)continue
      const at=t+j*.5
      play('grain'+(1+(bar+j)%3),at+.257,.13,.0046,1.3+.031*noise(),.06*noise())
      if(j%2===1){
        play('brush'+(bar%2+1),at-.082,.27,.011,.98+.04*noise(),0,.07)
        tick(at,.068,762+23*noise())
      }
    }
  }
  for(const [t,n,v] of [[.015,71,.049],[.742,74,.039],[1.505,78,.034],[2.49,74,.042],
    [3.24,71,.032],[4,69,.041],[4.74,74,.048],[5.5,78,.033],[6.02,76,.038],
    [6.76,73,.043],[7.5,69,.04],[8.032,71,.046],[8.755,74,.04],[9.26,78,.033],
    [10.02,78,.044],[10.76,81,.039],[11.53,74,.042],[12.01,73,.05],[12.755,76,.042],
    [13.25,81,.043],[13.74,76,.034],[14,74,.05],[14.75,69,.035],[15.24,74,.037]]){
    note('piano',t,n,.94,v)
  }
  for(const [t,n] of [[2.45,83],[4.675,81],[8.06,83],[10.48,86]])note('bell',t,n,.64,.011)
  for(const [i,t] of [.11,.32,1.32,2.32,9.9,10.05,10.13,10.21,10.31].entries())tick(t,.12,i%2===0?1250:931)
  for(const t of [2.035,4.36,7.64,9.55,12.62])swish(t,.46,.059)
  note('bass',15.52,38,.88,.047)
  ;[54,57,62,66].forEach((n,i)=>note('soft',15.52+.016*i,n,.91,.023))
  // A filtered room return under the dry melody.
  const dry=Float32Array.from(left,(x,i)=>(x+right[i])*.5)
  for(const [delay,amount] of [[.167,.082],[.375,.06],[.48,.035]]){
    const offset=Math.round(delay*rate)
    let warm=0,base=0
    for(let i=offset;i<frames;i++){
      warm+=.35*(dry[i-offset]-warm)
      base+=.047*(warm-base)
      const wet=(warm-base)*amount
      left[i]+=wet
      right[i]+=wet
    }
  }
  return master(track,3.65)
}
