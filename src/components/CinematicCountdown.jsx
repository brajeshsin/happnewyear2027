import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { SafeCanvas } from './SafeCanvas'
import gsap from 'gsap'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

function CountdownParticles({ reduceMotion, exploding }) {
  const pointsRef = useRef()
  const ringRef = useRef()
  const stateRef = useRef({ explosion: 0 })

  const count = window.innerWidth < 768 ? 900 : 1800
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3)
    let seed = 2027
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      const index = i * 3
      const angle = random() * Math.PI * 2
      const radius = 1.8 + random() * 5.5
      values[index] = Math.cos(angle) * radius
      values[index + 1] = (random() - 0.5) * 6
      values[index + 2] = Math.sin(angle) * radius - 1
    }
    return values
  }, [count])

  const ringPositions = useMemo(() => {
    const ringCount = window.innerWidth < 768 ? 180 : 360
    const values = new Float32Array(ringCount * 3)
    for (let i = 0; i < ringCount; i += 1) {
      const angle = (i / ringCount) * Math.PI * 2
      values[i * 3] = Math.cos(angle) * 3.8
      values[i * 3 + 1] = Math.sin(angle) * 2.15
      values[i * 3 + 2] = (i % 8) * 0.03 - 0.1
    }
    return values
  }, [])

  useEffect(() => {
    const tween = gsap.to(stateRef.current, {
      explosion: exploding ? 1 : 0,
      duration: reduceMotion ? 0.01 : 1.25,
      ease: 'power4.out',
    })
    return () => tween.kill()
  }, [exploding, reduceMotion])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * (reduceMotion ? 0 : 0.035)
      pointsRef.current.scale.setScalar(1 + stateRef.current.explosion * 1.65)
      pointsRef.current.material.opacity = 0.58 + stateRef.current.explosion * 0.4
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * (reduceMotion ? 0 : 0.08)
      ringRef.current.scale.setScalar(1 + stateRef.current.explosion * 1.45)
      ringRef.current.material.opacity = stateRef.current.explosion > 0.1 ? 0.9 : 0.28
    }
  })

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#f6cf72"
          size={0.035}
          transparent
          opacity={0.58}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <points ref={ringRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ringPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff0b2"
          size={0.028}
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  )
}

function CountdownScene({ reduceMotion, exploding, finalReveal }) {
  const textRef = useRef()

  useFrame((state) => {
    if (!textRef.current) return
    textRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.38) * (reduceMotion ? 0 : 0.16)
    textRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.26) * (reduceMotion ? 0 : 0.04)
  })

  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 5, 7]} color="#fff1b8" intensity={28} distance={16} />
      <pointLight position={[-5, -2, 4]} color="#c99135" intensity={14} distance={12} />
      <CountdownParticles reduceMotion={reduceMotion} exploding={exploding} />
      {finalReveal && (
        <group ref={textRef} position={[0, 0.15, 0]}>
          <Text
            font="/fonts/DejaVuSans-Bold.ttf"
            fontSize={window.innerWidth < 768 ? 1.05 : 1.55}
            letterSpacing={-0.055}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.012}
            outlineColor="#fff2b4"
          >
            2027
            <meshStandardMaterial
              color="#e9bd62"
              metalness={0.95}
              roughness={0.16}
              emissive="#8d6219"
              emissiveIntensity={0.24}
            />
          </Text>
        </group>
      )}
    </>
  )
}

export function CinematicCountdown({ onComplete }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [count, setCount] = useState(reduceMotion ? 1 : 3)
  const [exploding, setExploding] = useState(reduceMotion)
  const [finalReveal, setFinalReveal] = useState(reduceMotion)
  const completionTimer = useRef()

  useEffect(() => {
    if (reduceMotion) {
      completionTimer.current = window.setTimeout(onComplete, 1900)
      return () => window.clearTimeout(completionTimer.current)
    }

    const timeline = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        completionTimer.current = window.setTimeout(onComplete, 5200)
      },
    })

    timeline
      .set({}, {}, 0.55)
      .add(() => setCount(3), 0.55)
      .add(() => setCount(2), 2.05)
      .add(() => setCount(1), 3.55)
      .add(() => setExploding(true), 5)
      .add(() => setFinalReveal(true), 5.35)

    return () => {
      timeline.kill()
      window.clearTimeout(completionTimer.current)
    }
  }, [onComplete, reduceMotion])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.75 }}
      className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_center,rgba(174,122,39,.17),transparent_32%),#02030a]"
    >
      <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(circle,rgba(255,226,157,.38)_1px,transparent_1px)] [background-size:46px_46px]" />
      <div className="absolute inset-0">
        <SafeCanvas
          camera={{ position: [0, 0, 7], fov: 42 }}
          dpr={[1, 1.35]}
          gl={{ antialias: true, alpha: true }}
        >
          <CountdownScene reduceMotion={reduceMotion} exploding={exploding} finalReveal={finalReveal} />
        </SafeCanvas>
      </div>

      <AnimatePresence mode="wait">
        {!exploding && (
          <motion.div
            key={count}
            initial={{ opacity: 0, scale: 2.2, rotateY: -38, filter: 'blur(18px)' }}
            animate={{ opacity: 1, scale: 1, rotateY: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.35, rotateY: 30, filter: 'blur(12px)' }}
            transition={{ duration: reduceMotion ? 0.01 : 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="countdown-number absolute inset-0 grid place-items-center"
          >
            {count}
          </motion.div>
        )}
      </AnimatePresence>

      {exploding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.55, 1], scale: [0.86, 1.12, 0.98, 1] }}
          transition={{ duration: reduceMotion ? 0.01 : 1.4, times: [0, 0.12, 0.36, 1] }}
          className="absolute inset-x-0 top-[72%] z-10 text-center"
        >
          <p className="gold-sequence text-[clamp(1.05rem,4vw,2.2rem)] font-serif font-bold tracking-[0.08em]">
            A NEW CHAPTER BEGINS!
          </p>
          <p className="mt-3 text-[9px] font-bold tracking-[0.28em] text-white/65 sm:text-xs">
            HAPPY NEW YEAR 2027
          </p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: exploding ? 1 : 0 }}
        className="countdown-flash pointer-events-none absolute inset-0 z-20"
      />
    </motion.div>
  )
}
