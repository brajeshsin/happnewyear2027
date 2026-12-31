import { useFrame } from '@react-three/fiber'
import { SafeCanvas } from './SafeCanvas'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'

const scanLines = [
  '> Initializing Brajesh Greeting Engine...',
  '> Connecting to celebration network...',
  '> Scanning positive vibes...',
  '> Detecting happiness...',
  '> Analyzing beautiful memories...',
  '> Compiling dreams and wishes...',
  '> Designing New Year surprise...',
  '> Greeting successfully generated ✓',
]

function ScannerGeometry({ complete }) {
  const groupRef = useRef()
  const particleRef = useRef()
  const particles = useMemo(() => {
    const count = window.innerWidth < 768 ? 180 : 320
    const values = new Float32Array(count * 3)
    let seed = 917
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2
      const radius = 1.15 + random() * 1.15
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = (random() - 0.5) * 3.2
      values[i * 3 + 2] = Math.sin(angle) * radius
    }
    return values
  }, [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const speed = complete ? 1.7 : 0.38
    groupRef.current.rotation.z += delta * speed
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.32) * 0.13
    if (particleRef.current) {
      particleRef.current.rotation.y -= delta * (complete ? 0.8 : 0.16)
      particleRef.current.scale.setScalar(complete ? 1 + Math.sin(state.clock.elapsedTime * 5) * 0.08 : 1)
    }
  })

  return (
    <group>
      <group ref={groupRef}>
        {[1.8, 2.15, 2.55].map((radius, index) => (
          <mesh key={radius} rotation={[Math.PI / 2 + index * 0.34, index * 0.48, index * 0.22]}>
            <torusGeometry args={[radius, index === 1 ? 0.018 : 0.012, 8, 96]} />
            <meshBasicMaterial color={index === 1 ? '#8b5cff' : '#55d9ff'} transparent opacity={index === 1 ? 0.78 : 0.58} />
          </mesh>
        ))}
      </group>
      <points ref={particleRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial color={complete ? '#f7d27a' : '#70dcff'} size={0.018} transparent opacity={0.78} />
      </points>
    </group>
  )
}

export function GreetingScanner({ onReveal }) {
  const [lineIndex, setLineIndex] = useState(0)
  const [typedText, setTypedText] = useState('')
  const [progress, setProgress] = useState(0)
  const [complete, setComplete] = useState(false)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (complete) return
    const duration = reduceMotion ? 700 : 3200
    const progressTimer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min(value + 1, 100)
        if (next === 100) {
          window.setTimeout(() => setComplete(true), reduceMotion ? 120 : 420)
        }
        return next
      })
    }, duration / 100)

    return () => window.clearInterval(progressTimer)
  }, [complete, reduceMotion])

  useEffect(() => {
    if (lineIndex >= scanLines.length) return
    let charIndex = 0
    const typingTimer = window.setInterval(() => {
      charIndex += 1
      setTypedText(scanLines[lineIndex].slice(0, charIndex))
      if (charIndex >= scanLines[lineIndex].length) {
        window.clearInterval(typingTimer)
        window.setTimeout(() => {
          setLineIndex((value) => Math.min(value + 1, scanLines.length))
        }, reduceMotion ? 180 : 520)
      }
    }, reduceMotion ? 8 : 18)

    return () => window.clearInterval(typingTimer)
  }, [lineIndex, reduceMotion])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_center,rgba(45,168,255,.16),transparent_35%),linear-gradient(rgba(72,191,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(72,191,255,.035)_1px,transparent_1px)] [background-size:100%_100%,38px_38px,38px_38px]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent_20%,rgba(75,210,255,.035)_50%,transparent_80%)]" />
      <div className="absolute left-1/2 top-[48%] h-[min(56vw,410px)] w-[min(56vw,410px)] -translate-x-1/2 -translate-y-1/2 max-sm:h-[280px] max-sm:w-[280px]">
        <SafeCanvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.35]} gl={{ antialias: true, alpha: true }}>
          <ScannerGeometry complete={complete} />
        </SafeCanvas>
        <div className={`absolute inset-[12%] rounded-full border ${complete ? 'border-[#f7d27a]/70 shadow-[0_0_70px_rgba(247,210,122,.38)]' : 'border-cyan-300/35 shadow-[0_0_45px_rgba(76,210,255,.22)]'} transition-all duration-700`}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: reduceMotion ? 12 : 5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-[7%] rounded-full border border-dashed border-cyan-200/35"
          />
          <div className="absolute inset-[18%] grid place-items-center overflow-hidden rounded-full border border-blue-300/20 bg-[#07152b]/35 backdrop-blur-sm">
            <motion.div
              animate={complete ? { y: '-50%', opacity: 0 } : { y: ['-70%', '70%'], opacity: [0, 0.9, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="absolute left-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-200 to-transparent shadow-[0_0_20px_4px_rgba(82,220,255,.75)]"
            />
            <div className="text-center">
              <p className="font-mono text-[8px] tracking-[0.35em] text-cyan-200/60 sm:text-[10px]">BRAJESH GREETINGS</p>
              <p className="mt-1 text-xl font-light text-white sm:text-3xl">{progress}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[6%] left-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-cyan-200/15 bg-[#07101f]/75 px-4 py-3 backdrop-blur-xl sm:bottom-[4%] sm:px-5">
        <div className="mb-2 flex items-center justify-between font-mono text-[8px] tracking-[0.22em] text-cyan-100/55 sm:text-[9px]">
          <span>GREETING ENGINE</span>
          <span className={complete ? 'text-[#f7d27a]' : 'text-cyan-300'}>{complete ? '100% READY' : 'SCANNING'}</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-cyan-950/70">
          <motion.div
            animate={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-400 shadow-[0_0_12px_rgba(90,220,255,.8)]"
          />
        </div>
        <div className="mt-2 min-h-5 font-mono text-[9px] leading-5 text-cyan-100/85 sm:text-[11px]">
          {scanLines.slice(0, Math.min(lineIndex + 1, scanLines.length)).slice(-2).map((line, index) => (
            <p key={line} className={index === 0 ? 'text-cyan-100/35' : 'text-cyan-100/90'}>
              {index === 1 ? typedText : line}
              {index === 1 && !complete && <span className="ml-1 inline-block h-3 w-[5px] animate-pulse bg-cyan-200 align-middle" />}
            </p>
          ))}
        </div>
      </div>

      {complete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute left-1/2 top-[8%] z-20 w-[calc(100%-2rem)] -translate-x-1/2 text-center sm:top-[7%]"
        >
          <p className="text-[10px] font-bold tracking-[0.22em] text-cyan-100/70 sm:text-sm">A SPECIAL NEW YEAR WISH IS READY FOR YOU!</p>
          <motion.button
            type="button"
            onClick={onReveal}
            whileHover={{ scale: 1.035 }}
            whileTap={{ scale: 0.97 }}
            className="mt-4 rounded-full border border-[#f7d27a]/60 bg-[linear-gradient(135deg,#fff1ac,#e9bd62,#b98632)] px-6 py-3 text-[10px] font-bold tracking-[0.16em] text-[#071020] shadow-[0_12px_45px_rgba(246,201,103,.22)]"
          >
            ✨ REVEAL MY WISH ✨
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  )
}
