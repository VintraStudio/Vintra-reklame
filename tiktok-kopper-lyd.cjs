// Pizzicato, piano, and the sound of the cups sliding over felt.
const sampler=require('./sampler.cjs')
const mix=require('./tiktok-mix.cjs')
const {PI,sin,exp}=Math, tau=2*PI
module.exports=function soundtrack(swaps,seconds){
  const track=sampler(seconds)
  const {effect,note,play,noise}=track
  function contact(time,level,hz){
    effect(time,.115,level,t=>{
      const p=tau*hz*t
      return exp(-43*t)*(.85*sin(p)+.33*sin(2.59*p)+.7*noise()*exp(-167*t))
    })
    play('grain2',time,.075,.006,.82,0,.021)
  }
  function chord(time,keys,length,level){
    keys.forEach((key,i)=>note('piano',time+i*.009,key,length,level))
  }
  const D=[54,57,62], G=[55,59,62], A=[52,57,61]
  note('bass',0,38,.62,.049)
  chord(0,D,.77,.03)
  for(const [t,n] of [[0,74],[.27,78],[.41,81],[.79,78],[1.04,74]]){
    note('piano',t,n,.31,.046)
  }
  note('bass',.78,42,.53,.041)
  play('brush1',1.02,.33,.011)
  contact(1.41,.137,292)
  swaps.forEach(([start,end,slot,dir],i)=>{
    const dt=end-start, root=[38,35,31,38,35,31,33,33,38][i]
    note('bass',start,root,.84*dt,.055)
    chord(start+.42*dt,[D,[54,59,62],G,D,[54,59,62],G,A,A,D][i],dt*.53,.03)
    note('piano',start+.013,[69,71,74,78,74,71,69,73,74][i],.55*dt,.043)
    play('brush'+(i%3+1),start+.1*dt,.65*dt,.012,1.18-.32*dt,dir*.13,.08)
    let high=0,low=0
    effect(start,dt,.071,t=>{
      high+=.205*(noise()-high)
      low+=.058*(high-low)
      return sin(PI*t/dt)**2*(high-low)
    })
    contact(end-.017,.08,slot?293.66:220)
  })
  // Three ticks on the bulbs, followed by the reveal.
  for(const [i,t] of [6.68,7.29,7.9].entries()){
    note('bass',t,33,.42,.039)
    contact(t,.076,440)
    note('bell',t,[76,81,85][i],.48,.017)
    note('soft',t,[61,64,69][i],.55,.043)
  }
  play('brush3',8.34,.43,.019)
  for(const [i,k] of [62,66,69,74,78].entries()){
    note('piano',8.55+i*.078,k,.66,.039)
  }
  note('bass',8.58,38,.96,.051)
  note('bell',8.9,86,.8,.018)
  chord(9.33,D,.64,.035)
  note('piano',9.33,74,.61,.044)
  // A musical answer to the opening phrase as the mascot steps forward.
  play('brush3',9.65,.55,.015,.86)
  for(const [time,root,keys,melody] of [
    [10,31,G,[71,74,79]],[11,33,A,[73,76,81]],[12,38,D,[78,74,69]]
  ]){
    note('bass',time,root,.84,.05)
    chord(time,keys,.76,.026)
    melody.forEach((pitch,i)=>note('piano',time+[.013,.33,.51][i],pitch,i===2?.47:.31,.043))
    play('brush2',time+.405,.38,.009,1.04)
  }
  note('bass',13,38,1.36,.048)
  chord(13,D,1.41,.028)
  for(const [i,pitch] of [66,69,74].entries())note('piano',13+i*.13,pitch,1.1,.04)
  note('bell',13.26,86,1.18,.013)
  return mix(track,3.48)
}
