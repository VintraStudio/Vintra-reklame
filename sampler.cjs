const fs = require('node:fs')
const path = require('node:path')
const rate = 48000
const {sin, cos, PI, exp, min, max, abs, sqrt} = Math
const tau = 2 * PI
const clamp = x => min(1, max(0, x))
const smooth = x => .5 - .5 * cos(PI * clamp(x))
const samples = new Map()

// Match the energy of the attacks so adjacent keys have comparable dynamics.
function sample(name) {
  if (samples.has(name)) return samples.get(name)
  const wav = fs.readFileSync(path.join(__dirname, 'assets/audio', name + '.wav'))
  const channels = wav.readUInt16LE(22), data = wav.indexOf('data')
  if (data < 0 || wav.readUInt32LE(24) !== rate || wav.readUInt16LE(34) !== 16)
    throw Error('Invalid instrument sample ' + name)
  const pcm = new Int16Array(wav.buffer, wav.byteOffset + data + 8, wav.readUInt32LE(data + 4) / 2)
  const length = pcm.length / channels
  const mid = new Float32Array(length), side = new Float32Array(length)
  const attack = min(length, .18 * rate)
  let energy = 0
  for (let i = 0; i < length; i++) {
    const l = pcm[i * channels], r = pcm[i * channels + channels - 1]
    mid[i] = (l + r) / 2
    side[i] = (l - r) / 2
    if (i < attack) energy += mid[i] ** 2
  }
  const result = {mid, side, norm: sqrt(attack / energy)}
  samples.set(name, result)
  return result
}

module.exports = function sampler(seconds) {
  const frames = seconds * rate
  const left = new Float32Array(frames), right = new Float32Array(frames)
  let seed = 4737
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }

  function play(name, time, duration, level, speed = 1, pan = 0, release = .12) {
    const {mid, side, norm} = sample(name)
    const start = Math.round(time * rate)
    const len = min(Math.floor((mid.length - 1) / speed), Math.round(duration * rate))
    for (let i = max(0, -start); i < len && start + i < frames; i++) {
      const x = i * speed, j = Math.floor(x), f = x - j
      const m = mid[j] + f * (mid[j+1] - mid[j])
      const s = .23 * (side[j] + f * (side[j+1] - side[j]))
      const gain = level * norm * min(1, i / 72) * smooth((len - i) / (release * rate))
      left[start+i] += gain * (m * (1-pan) + s)
      right[start+i] += gain * (m * (1+pan) - s)
    }
  }
  const keys = {soft:[55,60,67], piano:[60,67,72,79], bass:[31,34,38,40,42], bell:[79,84]}
  function note(instrument, time, midi, length, level) {
    const root = keys[instrument].reduce((a,b) => abs(a-midi) <= abs(b-midi) ? a : b)
    const pan = instrument === 'soft' ? -.032 : instrument === 'piano' ? .025 : 0
    play(instrument + root, time, length, level, 2 ** ((midi-root)/12), pan,
      instrument === 'bell' ? .36 : min(.23, length * .4))
  }

  function effect(time, length, volume, fn) {
    const start = Math.round(time * rate), len = Math.round(length * rate)
    for (let i = 0; i < len; i++) {
      const v = fn(i / rate) * volume * min(1, i / 35, (len-i) / 160)
      left[start+i] += v
      right[start+i] += v
    }
  }
  return {rate, frames, left, right, noise, play, note, effect}
}
