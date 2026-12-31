import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { SafeCanvas } from './SafeCanvas'

function HeartParticles({ breaking, reduceMotion }) {
  const pointsRef = useRef()
  const orbitRef = useRef()
  const groupRef = useRef()
  const formation = useRef({ value: 0, scatter: 0 })

  const count = window.innerWidth < 768 ? 1800 : 3200
  const { start, target, colors } = useMemo(() => {
    const startValues = new Float32Array(count * 3)
    const targetValues = new Float32Array(count * 3)
    const colorValues = new Float32Array(count * 3)
    let seed = 731
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < count; i += 1) {
      const index = i * 3
      const theta = random() * Math.PI * 2
      const radius = 2.5 + random() * 5
      startValues[index] = Math.cos(theta) * radius
      startValues[index + 1] = (random() - 0.5) * 5
      startValues[index + 2] = Math.sin(theta) * radius

      const t = random() * Math.PI * 2
      const volume = random()
      const scale = 0.105
      const shell = 0.76 + volume * 0.24
      targetValues[index] = 16 * Math.sin(t) ** 3 * scale * shell
      targetValues[index + 1] =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
        scale * shell
      targetValues[index + 2] = (random() - 0.5) * (0.16 + volume * 0.82)

      const gold = i % 4 === 0
      const color = gold ? new THREE.Color('#f7d27a') : new THREE.Color('#d96f91')
      colorValues[index] = color.r
      colorValues[index + 1] = color.g
      colorValues[index + 2] = color.b
    }

    return { start: startValues, target: targetValues, colors: colorValues }
  }, [count])

  const orbitParticles = useMemo(() => {
    const orbitCount = window.innerWidth < 768 ? 60 : 140
    const values = new Float32Array(orbitCount * 3)
    for (let i = 0; i < orbitCount; i += 1) {
      const angle = (i / orbitCount) * Math.PI * 2
      values[i * 3] = Math.cos(angle) * (2.2 + (i % 5) * 0.12)
      values[i * 3 + 1] = (i % 7) * 0.08 - 0.25
      values[i * 3 + 2] = Math.sin(angle) * (2.2 + (i % 5) * 0.12)
    }
    return values
  }, [])

  const outlineParticles = useMemo(() => {
    const outlineCount = window.innerWidth < 768 ? 220 : 420
    const values = new Float32Array(outlineCount * 3)
    for (let i = 0; i < outlineCount; i += 1) {
      const t = (i / outlineCount) * Math.PI * 2
      const index = i * 3
      values[index] = 16 * Math.sin(t) ** 3 * 0.105
      values[index + 1] =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
        0.105
      values[index + 2] = 0.12 + Math.sin(t * 3) * 0.025
    }
    return values
  }, [])

  useEffect(() => {
    gsap.killTweensOf(formation.current)
    const tween = gsap.to(formation.current, {
      value: reduceMotion ? 1 : 1,
      duration: reduceMotion ? 0.01 : 2.8,
      ease: 'power3.out',
    })
    return () => tween.kill()
  }, [reduceMotion])

  useEffect(() => {
    const tween = gsap.to(formation.current, {
      scatter: breaking ? 1 : 0,
      duration: reduceMotion ? 0.01 : 1.8,
      ease: 'power2.in',
    })
    return () => tween.kill()
  }, [breaking, reduceMotion])

  useFrame((state) => {
    if (!pointsRef.current) return
    const position = pointsRef.current.geometry.attributes.position
    const elapsed = state.clock.elapsedTime
    const eased = formation.current.value
    const scatter = formation.current.scatter

    for (let i = 0; i < count; i += 1) {
      const index = i * 3
      let x = THREE.MathUtils.lerp(start[index], target[index], eased)
      let y = THREE.MathUtils.lerp(start[index + 1], target[index + 1], eased)
      let z = THREE.MathUtils.lerp(start[index + 2], target[index + 2], eased)

      if (scatter > 0) {
        const angle = i * 2.399
        x += Math.cos(angle) * scatter * (2 + (i % 9) * 0.12)
        y += Math.sin(angle * 1.37) * scatter * (2.8 + (i % 7) * 0.1)
        z += Math.sin(angle) * scatter * 2
      }

      position.array[index] = x
      position.array[index + 1] = y
      position.array[index + 2] = z
    }
    position.needsUpdate = true

    if (groupRef.current) {
      const heartbeat = elapsed % 1.15
      const firstBeat = Math.exp(-((heartbeat - 0.18) ** 2) / 0.004)
      const secondBeat = Math.exp(-((heartbeat - 0.34) ** 2) / 0.004)
      const pulse = 1 + (eased > 0.92 && !reduceMotion ? (firstBeat + secondBeat * 0.65) * 0.025 : 0)
      groupRef.current.scale.setScalar(pulse)
      groupRef.current.rotation.y = elapsed * (reduceMotion ? 0 : 0.12)
      groupRef.current.rotation.z = Math.sin(elapsed * 0.45) * 0.035
    }
    if (orbitRef.current) orbitRef.current.rotation.y = elapsed * 0.38
  })

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[start.slice(), 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.018} vertexColors transparent opacity={0.96} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[outlineParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffedaa"
          size={0.032}
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <points ref={orbitRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[orbitParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffd8e2" size={0.025} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[3.5, 3.5]} />
        <meshBasicMaterial color="#f2a2b5" transparent opacity={0.025} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export function ParticleHeart({ onComplete }) {
  const [breaking, setBreaking] = useState(false)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setBreaking(true), reduceMotion ? 2500 : 6000),
      window.setTimeout(onComplete, reduceMotion ? 3000 : 7800),
    ]
    return () => timers.forEach(window.clearTimeout)
  }, [onComplete, reduceMotion])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.9 }}
      className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_center,rgba(174,76,105,.18),transparent_38%),linear-gradient(rgba(247,210,122,.018)_1px,transparent_1px),linear-gradient(90deg,rgba(247,210,122,.018)_1px,transparent_1px)] [background-size:100%_100%,34px_34px,34px_34px]"
    >
      <div className="absolute left-1/2 top-[47%] h-[min(72vw,520px)] w-[min(72vw,520px)] -translate-x-1/2 -translate-y-1/2 max-sm:h-[330px] max-sm:w-[330px]">
        <SafeCanvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.35]} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={0.35} />
          <pointLight position={[3, 4, 5]} color="#fff0c2" intensity={18} distance={12} />
          <pointLight position={[-4, -2, 3]} color="#df7696" intensity={10} distance={10} />
          <HeartParticles breaking={breaking} reduceMotion={reduceMotion} />
        </SafeCanvas>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 2.6, duration: 0.8 }}
        className="absolute bottom-[8%] left-1/2 w-[calc(100%-2rem)] -translate-x-1/2 text-center sm:bottom-[6%]"
      >
        <p className="gold-sequence text-[clamp(1.15rem,4vw,2.1rem)] font-serif font-bold tracking-[0.02em]">
          Sending Happiness &amp; Love Your Way ❤️
        </p>
        <p className="mt-3 text-[9px] tracking-[0.12em] text-white/65 sm:text-sm">
          May Your 2027 Be Filled With Love, Joy &amp; Beautiful Memories.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduceMotion ? 0 : 4.2, duration: 0.8 }}
        className="absolute right-5 top-5 text-right sm:right-9 sm:top-8"
      >
        <p className="text-[8px] tracking-[0.18em] text-[#e8c66f]/75 sm:text-[10px]">MADE WITH LOVE &amp; GOOD WISHES</p>
        <p className="heart-signature mt-1 text-[12px] text-white/95 sm:text-[17px]">FROM BRAJESH SINGH ❤️</p>
      </motion.div>
    </motion.div>
  )
}
