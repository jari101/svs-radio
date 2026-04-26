'use client'

import { useRef, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

class SVSAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private rainGain: GainNode | null = null
  private padGain: GainNode | null = null
  private keysGain: GainNode | null = null
  private rainSource: AudioBufferSourceNode | null = null
  private padOscs: OscillatorNode[] = []
  private schedulerTimer: ReturnType<typeof setInterval> | null = null
  private nextNoteTime = 0
  private bpm = 60

  private init() {
    if (this.ctx) return
    this.ctx = new window.AudioContext()

    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = 0.8
    this.masterGain.connect(this.ctx.destination)

    this.rainGain = this.ctx.createGain()
    this.rainGain.gain.value = 0.5
    this.rainGain.connect(this.masterGain)

    this.padGain = this.ctx.createGain()
    this.padGain.gain.value = 0.3
    this.padGain.connect(this.masterGain)

    this.keysGain = this.ctx.createGain()
    this.keysGain.gain.value = 0.4
    this.keysGain.connect(this.masterGain)
  }

  private buildReverb(duration = 3, decay = 2): ConvolverNode {
    const ctx = this.ctx!
    const length = ctx.sampleRate * duration
    const ir = ctx.createBuffer(2, length, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = ir.getChannelData(c)
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
      }
    }
    const reverb = ctx.createConvolver()
    reverb.buffer = ir
    return reverb
  }

  private startRain() {
    const ctx = this.ctx!
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 1200

    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.value = 400
    bandpass.Q.value = 0.5

    source.connect(lowpass)
    lowpass.connect(bandpass)
    bandpass.connect(this.rainGain!)
    source.start()
    this.rainSource = source
  }

  private startPad() {
    const ctx = this.ctx!
    const reverb = this.buildReverb(4, 2)
    reverb.connect(this.padGain!)

    // C3, G3, Eb3, C4 — minor drone
    const freqs = [130.81, 196.0, 155.56, 261.63]
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq + i * 0.3

      const gain = ctx.createGain()
      gain.gain.value = 0.15

      osc.connect(gain)
      gain.connect(reverb)
      osc.start()
      this.padOscs.push(osc)
    })
  }

  private readonly SCALE = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25]

  private scheduleKey(time: number) {
    const ctx = this.ctx!
    const freq = this.SCALE[Math.floor(Math.random() * this.SCALE.length)]

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(0.3, time + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 2.2)

    osc.connect(gain)
    gain.connect(this.keysGain!)
    osc.start(time)
    osc.stop(time + 2.5)
  }

  private runScheduler() {
    const ctx = this.ctx!
    const secondsPerBeat = 60 / this.bpm

    if (this.nextNoteTime < ctx.currentTime + 0.15) {
      this.scheduleKey(this.nextNoteTime)
      this.nextNoteTime += secondsPerBeat * (1 + Math.random() * 2)
    }
  }

  start() {
    this.init()
    const ctx = this.ctx!
    if (ctx.state === 'suspended') ctx.resume()
    this.startRain()
    this.startPad()
    this.nextNoteTime = ctx.currentTime + 0.5
    this.schedulerTimer = setInterval(() => this.runScheduler(), 100)
  }

  stop() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer)
      this.schedulerTimer = null
    }
    this.rainSource?.stop()
    this.rainSource = null
    this.padOscs.forEach(o => { try { o.stop() } catch {} })
    this.padOscs = []
    this.ctx?.suspend()
  }

  destroy() {
    this.stop()
    this.ctx?.close()
    this.ctx = null
  }

  setRain(v: number) { if (this.rainGain) this.rainGain.gain.value = v }
  setPad(v: number) { if (this.padGain) this.padGain.gain.value = v }
  setKeys(v: number) { if (this.keysGain) this.keysGain.gain.value = v }
  setBPM(v: number) { this.bpm = v }
}

const BAR_HEIGHTS = [0.3, 0.6, 1, 0.7, 0.4, 0.8, 0.5, 0.9, 0.6, 0.3]

type Slider = { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number }

export default function SVSRadio() {
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [rain, setRain] = useState(0.5)
  const [pad, setPad] = useState(0.3)
  const [keys, setKeys] = useState(0.4)
  const [bpm, setBpm] = useState(60)
  const engine = useRef<SVSAudioEngine | null>(null)

  useEffect(() => {
    return () => { engine.current?.destroy() }
  }, [])

  function toggle() {
    if (!engine.current) engine.current = new SVSAudioEngine()
    if (playing) {
      engine.current.stop()
      setPlaying(false)
    } else {
      engine.current.start()
      setPlaying(true)
    }
  }

  function handleRain(v: number) { setRain(v); engine.current?.setRain(v) }
  function handlePad(v: number) { setPad(v); engine.current?.setPad(v) }
  function handleKeys(v: number) { setKeys(v); engine.current?.setKeys(v) }
  function handleBPM(v: number) { setBpm(v); engine.current?.setBPM(v) }

  const sliders: Slider[] = [
    { label: 'Rain', value: rain, onChange: handleRain, min: 0, max: 1, step: 0.01 },
    { label: 'Pad', value: pad, onChange: handlePad, min: 0, max: 1, step: 0.01 },
    { label: 'Keys', value: keys, onChange: handleKeys, min: 0, max: 1, step: 0.01 },
    { label: 'BPM', value: bpm, onChange: handleBPM, min: 40, max: 120, step: 1 },
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50 font-body">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle SVS Radio"
        className="w-12 h-12 rounded-full bg-svs-white text-svs-black flex items-center justify-center font-accent font-bold text-[10px] tracking-widest hover:opacity-90 transition-opacity"
      >
        SVS
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-16 right-0 w-72 bg-svs-black border border-svs-white/20 p-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <span className="font-accent text-[10px] tracking-[0.25em] uppercase text-svs-white/50">
                SVS Radio
              </span>
              <div className="flex items-end gap-px h-4">
                {BAR_HEIGHTS.map((h, i) => (
                  <motion.span
                    key={i}
                    className="w-0.5 bg-svs-white/70 rounded-full"
                    animate={playing ? { scaleY: [h, 1, 0.3, 0.85, h] } : { scaleY: h * 0.25 }}
                    transition={
                      playing
                        ? { duration: 0.7 + i * 0.09, repeat: Infinity, ease: 'easeInOut' }
                        : { duration: 0.3 }
                    }
                    style={{ height: '100%', transformOrigin: 'bottom' }}
                  />
                ))}
              </div>
            </div>

            {/* Play / Stop */}
            <button
              onClick={toggle}
              className="w-full mb-5 py-2 border border-svs-white/25 text-svs-white font-accent text-[10px] tracking-[0.2em] uppercase hover:bg-svs-white hover:text-svs-black transition-colors"
            >
              {playing ? 'Stop' : 'Play'}
            </button>

            {/* Sliders */}
            {sliders.map(({ label, value, onChange, min, max, step }) => (
              <div key={label} className="mb-3 last:mb-0">
                <div className="flex justify-between mb-1">
                  <span className="font-accent text-[10px] tracking-[0.15em] uppercase text-svs-white/50">
                    {label}
                  </span>
                  <span className="font-body text-[10px] text-svs-white/30">
                    {label === 'BPM' ? value : value.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={value}
                  onChange={e => onChange(Number(e.target.value))}
                  className="w-full accent-svs-white"
                />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
