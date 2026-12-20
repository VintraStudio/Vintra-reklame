const {min,max,abs,exp,tanh}=Math
module.exports=function mix({rate,frames,left,right,noise},volume=3.28){
  const pcm=Buffer.alloc(frames*4)
  const dry=Float32Array.from(left,(v,i)=>(v+right[i])*.5)
  // Very short stereo room, summed before the linked compressor.
  for(let j=0;j<20;j++){
    const delay=Math.round((.015+.0047*j+.002*noise())*rate)
    const gain=.055*exp(-j/14)*(noise()>0?1:-1)
    let low=0
    for(let i=delay;i<frames;i++){
      low+=.075*(dry[i-delay]-low)
      const v=gain*(dry[i-delay]-low)
      left[i]+=v
      right[i]+=j%2?v:-v
    }
  }
  let power=0,gain=1
  for(let i=0;i<frames;i++){
    const v=(left[i]**2+right[i]**2)/2
    power+=(v-power)*(v>power?.0015:.00013)
    const target=(1+power/.011)**-.31
    gain+=(target-gain)*(target<gain?.003:.00016)
    const level=volume*gain*min(1,i/650,(frames-i)/19300)
    const peak=max(abs(left[i]),abs(right[i]))*level
    const amp=32767*level*(peak>.62?(.62+.185*tanh((peak-.62)/.185))/peak:1)
    pcm.writeInt16LE(Math.round(amp*left[i]),4*i)
    pcm.writeInt16LE(Math.round(amp*right[i]),4*i+2)
  }
  return pcm
}
