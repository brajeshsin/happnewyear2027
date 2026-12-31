import { useCallback, useEffect, useRef } from 'react'

export function useAmbientMusic() {
  const contextRef = useRef(null)
  const nodesRef = useRef([])
  const masterRef = useRef(null)

  useEffect(() => () => {
    nodesRef.current.forEach((node) => node.stop?.())
    contextRef.current?.close()
  }, [])

  const startAmbient = useCallback(async () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const context = contextRef.current?.state === 'closed'
      ? new AudioContext()
      : contextRef.current || new AudioContext()
    contextRef.current = context
    await context.resume()

    if (nodesRef.current.length) return
    const master = context.createGain()
    master.gain.setValueAtTime(0, context.currentTime)
    master.gain.linearRampToValueAtTime(0.16, context.currentTime + 1.2)
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -18
    limiter.knee.value = 18
    limiter.ratio.value = 6
    limiter.attack.value = 0.003
    limiter.release.value = 0.25
    master.connect(limiter)
    limiter.connect(context.destination)
    masterRef.current = master
    const nodes = []
    ;[130.81, 196, 261.63].forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = index === 0 ? 'sine' : 'triangle'
      oscillator.frequency.value = frequency
      gain.gain.value = index === 0 ? 0.72 : 0.32
      oscillator.connect(gain)
      gain.connect(master)
      oscillator.start()
      nodes.push(oscillator)
    })
    nodesRef.current = nodes
  }, [])

  const playCelebrationSound = useCallback(async () => {
    await startAmbient()
    const context = contextRef.current
    if (!context || !masterRef.current) return

    const now = context.currentTime
    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63, 261.63]
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'triangle'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0, now + index * 0.16)
      gain.gain.linearRampToValueAtTime(0.38, now + index * 0.16 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.16 + 0.28)
      oscillator.connect(gain)
      gain.connect(masterRef.current)
      oscillator.start(now + index * 0.16)
      oscillator.stop(now + index * 0.16 + 0.3)
    })

    ;[0, 0.22, 0.55, 0.9].forEach((delay, burstIndex) => {
      const duration = 0.14
      const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
      }
      const noise = context.createBufferSource()
      const filter = context.createBiquadFilter()
      const gain = context.createGain()
      noise.buffer = buffer
      filter.type = 'highpass'
      filter.frequency.value = 900 + burstIndex * 260
      gain.gain.setValueAtTime(0.55, now + delay)
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration)
      noise.connect(filter)
      filter.connect(gain)
      gain.connect(masterRef.current)
      noise.start(now + delay)
    })
  }, [startAmbient])

  return { playCelebrationSound, startAmbient }
}
