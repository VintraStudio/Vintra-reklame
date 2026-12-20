// Original 16-second swing cue in D major. Recorded instruments in assets/audio.
const sampler = require('./sampler.cjs')
const {sin, cos, PI, exp, min, max, abs} = Math
const tau = 2 * PI
const clamp = x => min(1, max(0, x))
const smooth = x => .5 - .5 * cos(PI * clamp(x))

module.exports = function score() {
  const {rate, frames, left, right, noise, play, note, effect} = sampler(16)
  // Bass roots and fifths, left hand, then the right hand in swung eighths.
  // Let the phrase breathe over the three bites without dropping the backing.
  const bars = [
    [[38,45], [54,57,62], [[0,66],[.32,69],[.51,74],[1.34,69]]],
    [[31,38], [55,59,62], [[.02,71],[.33,74],[.52,79],[1.01,74],[1.52,71]]],
    [[33,40], [52,57,61], [[.01,73],[.52,69],[.84,73],[1.02,76],[1.52,73]]],
    [[38,45], [54,57,62], [[0,66],[.31,69],[.51,74],[1.32,69],[1.51,66]]],
    [[35,42], [54,59,62], [[.01,71],[.54,66],[1.01,62],[1.53,66],[1.83,69]]],
    [[31,38], [55,59,62], [[.02,71],[.34,74],[.53,79],[1.34,74],[1.52,71]]],
    [[33,40], [52,57,61], [[0,73],[.32,69],[.54,76],[1.02,73],[1.51,69]]],
    [[38],    [54,57,62], [[0,66],[.32,69],[.52,74]]]
  ]
  bars.forEach(([bass, chord, melody], bar) => {
    const t = 2 * bar, end = bar === 7, quiet = bar === 4
    bass.forEach((pitch, i) => note('bass', t + i + .008, pitch, end ? 1.62 : .93,
      (pitch === 38 ? .042 : .054) * (i ? .88 : 1)))
    const accents = end ? [[0,1.95,1]] : quiet ? [[0,1.11,.86],[1, .94,.8]]
      : [[0,.73,.92],[.826,.39,.62],[1.49,.46,.78]]
    for (const [at, len, gain] of accents) {
      chord.forEach((pitch, j) => note('soft', t + at + j * .011, pitch, len,
        .029 * gain * [1,.82,.94][j]))
    }
    melody.forEach(([at, pitch], i) => {
      const next = melody[i+1]?.[0] ?? 2
      const strength = [1,.75,1.05,.85,.77][i]
      const gap = melody[i+1]?.[1] === pitch ? -.03 : .07
      note('piano', t + at + .014, pitch, next - at + (next === 2 ? -.025 : gap),
        .058 * strength * (quiet ? .74 : 1))
      if (i === 2 && [3,5,6,7].includes(bar)) {
        note('bell', t + at + .03, pitch >= 76 ? pitch : pitch + 12, 1.38, end ? .014 : .011)
      }
    })
    if (quiet) note('soft', t + .82, 66, 1.13, .023)
    if (end) return
    for (let beat = 0; beat < 4; beat++) {
      const at = t + beat / 2 + .006 * noise()
      const variant = (bar + beat) % 3
      play('brush' + (variant+1), at - [.087,.069,.123][variant], .39,
        (beat % 2 ? .009 : .005) * (quiet ? .46 : 1), 1 + .03 * noise())
      if (!quiet) play('grain' + (variant+1), at + .305, .16, .0026, .96 + .055 * noise())
      if (beat % 2 && !quiet) {
        play('jingle' + (beat === 1 ? 1 : 2), at - (beat === 1 ? .092 : .157), .75,
          bar < 3 ? .0032 : .0058)
      }
    }
  })

  // Centered foley. Keep the phone's motor below the piano, with a soft
  // spin-up and a short, uneven rattle as the case touches the plate.
  for (const start of [.09,.84,1.68,3.91]) {
    for (const offset of [0,.174]) {
      const hz = start > 3 ? 110 : 146.83
      let phase = 0, buzz = 0
      effect(start+offset, .15, offset ? .026 : .033, t => {
        phase += tau * hz / rate * (1 - .31 * exp(-118*t) - .22 * smooth((t-.1)/.05))
        buzz += .31 * (noise() - buzz)
        return smooth(t/.017) * smooth((.15-t)/.054) *
          (sin(phase) + .49*sin(2*phase) + 1.7*buzz*max(0,sin(phase))**5)
      })
    }
  }
  for (const [start,len,gain] of [[2.7,.82,.06],[3.97,.42,.056],[5.05,.48,.08],
      [6.1,.69,.053],[9.95,.56,.055],[11.69,.53,.05]]) {
    let lo = 0, hi = 0
    effect(start, len, gain, t => {
      hi += .14 * (noise() - hi)
      lo += .036 * (hi - lo)
      return (hi-lo) * sin(PI*t/len)**2
    })
  }
  for (const [start, pitch] of [[3.54,392],[4.4,440],[5.18,330],[6.87,294],[10.56,392]]) {
    effect(start, .19, .038, t => exp(-31*t) *
      (sin(tau*pitch*t) + .53*sin(tau*pitch*2.69*t) + .6*noise()*exp(-112*t)))
  }
  // Each bite has a short snap and a loose cluster of smaller crumbs.
  for (const [i, at] of [8.2,8.73,9.26].entries()) {
    play('grain' + (i+1), at, .29, .023, .58 + .05*i)
    for (let j = 0; j < 19; j++) {
      const delay = j ? .012 + .18*((noise()+1)/2)**1.6 : 0
      const decay = 92 + 47*noise(), cutoff = .42 + .25*noise()
      let low = 0, high = 0
      effect(at+delay, .095, (j ? .084 : .24)*exp(-10*delay), t => {
        high += cutoff*(noise()-high)
        low += .08*(high-low)
        return (high-low)*exp(-decay*t)
      })
    }
  }

  // Short diffuse room. Every reflection has the same energy in both
  // channels. Alternating the side signal adds width without a slap echo.
  const dry = Float32Array.from(left, (v,i) => (v+right[i])*.5)
  for (let j = 0; j < 48; j++) {
    const delay = Math.round(rate*(.012 + .0055*j + .002*noise()))
    const gain = .075 * exp(-j/15) * (noise() < 0 ? -1 : 1)
    const opposite = j % 2 ? -1 : 1
    let damp = 0, low = 0
    for (let i = delay; i < frames; i++) {
      damp += .42 * (dry[i-delay] - damp)
      low += .048 * (damp-low)
      const reflection = gain * (damp-low)
      left[i] += reflection
      right[i] += opposite * reflection
    }
  }

  // Smooth the combined energy of both channels with one gain envelope.
  const pcm = Buffer.alloc(frames * 4)
  let power = 0, gain = 1
  for (let i = 0; i < frames; i++) {
    const energy = (left[i]**2 + right[i]**2) / 2
    power += (energy - power) * (energy > power ? .001 : .00011)
    const target = (1 + power / .013) ** -.26
    gain += (target - gain) * (target < gain ? .003 : .00014)
    const level = 3.03 * gain * smooth(i/480) * smooth((frames-i)/37500)
    const peak = max(abs(left[i]), abs(right[i])) * level
    const limit = peak > .66 ? (.66 + .18*Math.tanh((peak-.66)/.18)) / peak : 1
    pcm.writeInt16LE(Math.round(left[i] * level * limit * 32767), 4*i)
    pcm.writeInt16LE(Math.round(right[i] * level * limit * 32767), 4*i+2)
  }
  return pcm
}
