import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { SafeCanvas } from './SafeCanvas'

function PortalScene({ stage, reduceMotion, onFireworks }) {
  const ringsRef = useRef()
  const tunnelRef = useRef()
  const fragmentsRef = useRef()
  const portalRef = useRef()
  const yearRef = useRef()
  const motionState = useRef({ tunnel: 0, cameraZ: 7, pulse: 0 })
  const fireworksCalled = useRef(false)

  const mobile = window.innerWidth < 768

  const tunnelParticles = useMemo(() => {
    const count = mobile ? 700 : 1400
    const values = new Float32Array(count * 3)
    let seed = 2026
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2
      const radius = 0.35 + Math.pow(random(), 0.55) * 4.8
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = Math.sin(angle) * radius
      values[i * 3 + 2] = -random() * 38
    }
    return values
  }, [mobile])

  const fragmentParticles = useMemo(() => {
    const count = mobile ? 160 : 320
    const values = new Float32Array(count * 3)
    let seed = 31122026
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2
      const radius = 1.2 + random() * 4.2
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = (random() - 0.5) * 7
      values[i * 3 + 2] = -random() * 15
    }
    return values
  }, [mobile])

  useEffect(() => {
    const tween = gsap.to(motionState.current, {
      tunnel: stage >= 4 ? 1 : 0,
      cameraZ: stage >= 4 ? 1.15 : stage >= 2 ? 5.8 : 7,
      pulse: stage >= 3 ? 1 : 0,
      duration: reduceMotion ? 0.01 : stage >= 4 ? 2.4 : 1.3,
      ease: 'power3.inOut',
    })
    if (stage >= 5 && !fireworksCalled.current) {
      fireworksCalled.current = true
      onFireworks()
    }
    return () => tween.kill()
  }, [stage, reduceMotion, onFireworks])

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime
    const camera = state.camera
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, motionState.current.cameraZ, reduceMotion ? 1 : 0.055)
    camera.position.x = Math.sin(elapsed * 0.18) * (stage >= 4 ? 0.16 : 0.04)
    camera.lookAt(0, 0, -5)

    if (ringsRef.current) {
      ringsRef.current.rotation.z = elapsed * (reduceMotion ? 0 : 0.13)
      ringsRef.current.rotation.x = Math.sin(elapsed * 0.27) * 0.08
      const pulse = 1 + motionState.current.pulse * (1 + Math.sin(elapsed * 5) * 0.035)
      ringsRef.current.scale.setScalar(pulse)
    }
    if (portalRef.current) {
      portalRef.current.scale.setScalar(stage >= 3 ? 1.42 : stage === 2 ? 1.12 : 0.92)
      portalRef.current.rotation.z -= delta * (reduceMotion ? 0 : 0.24)
    }
    if (tunnelRef.current) {
      tunnelRef.current.position.z = ((elapsed * 5.5) % 38) - (stage >= 4 ? 0 : 38)
      tunnelRef.current.rotation.z = elapsed * (reduceMotion ? 0 : 0.035)
      tunnelRef.current.visible = stage >= 4
    }
    if (fragmentsRef.current) {
      fragmentsRef.current.rotation.z = elapsed * (reduceMotion ? 0 : -0.09)
      fragmentsRef.current.position.z = stage >= 4 ? elapsed * 1.8 - 8 : 0
      fragmentsRef.current.visible = stage >= 3
    }
    if (yearRef.current) {
      yearRef.current.position.z = THREE.MathUtils.lerp(yearRef.current.position.z, stage >= 5 ? 0 : -2, 0.08)
      yearRef.current.scale.setScalar(stage >= 5 ? 1 : 0.72)
    }
  })

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 3, 5]} color="#fff0bd" intensity={24} distance={14} />
      <pointLight position={[-4, 0, 2]} color="#4b69ff" intensity={18} distance={12} />
      <pointLight position={[4, -2, 1]} color="#a84fff" intensity={16} distance={12} />

      <group ref={portalRef} position={[0, 0, -1.5]}>
        <group ref={ringsRef}>
          {[2.15, 2.48, 2.82, 3.18].map((radius, index) => (
            <mesh key={radius} rotation={[0, 0, index * 0.38]}>
              <torusGeometry args={[radius, index === 1 ? 0.025 : 0.018, 10, 160]} />
              <meshBasicMaterial
                color={index % 2 === 0 ? '#55aaff' : index === 1 ? '#f5c969' : '#9d68ff'}
                transparent
                opacity={stage >= 3 ? 0.92 : 0.55}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
          {[-0.72, 0, 0.72].map((rotation) => (
            <mesh key={rotation} rotation={[rotation, rotation * 0.42, rotation]}>
              <torusGeometry args={[2.58, 0.012, 6, 180]} />
              <meshBasicMaterial color="#82d7ff" transparent opacity={0.48} blending={THREE.AdditiveBlending} />
            </mesh>
          ))}
        </group>
      </group>

      {stage < 5 && (
        <Text
          font="/fonts/DejaVuSans-Bold.ttf"
          fontSize={mobile ? 0.82 : 1.25}
          letterSpacing={-0.04}
          anchorX="center"
          anchorY="middle"
          position={[0, 0, -0.5]}
          outlineWidth={0.014}
          outlineColor="#9dcaff"
        >
          2026
          <meshStandardMaterial
            color="#75baff"
            metalness={0.88}
            roughness={0.18}
            emissive="#4d4fca"
            emissiveIntensity={0.46}
          />
        </Text>
      )}

      <points ref={tunnelRef} visible={stage >= 4}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[tunnelParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff1b5"
          size={0.045}
          transparent
          opacity={0.92}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      <points ref={fragmentsRef} visible={stage >= 3}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fragmentParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#78cfff"
          size={0.032}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {stage >= 5 && (
        <group ref={yearRef} position={[0, 0.2, -2]}>
          <Text
            font="/fonts/DejaVuSans-Bold.ttf"
            fontSize={mobile ? 1.08 : 1.65}
            letterSpacing={-0.06}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.014}
            outlineColor="#fff1ae"
          >
            2027
            <meshStandardMaterial
              color="#edc46c"
              metalness={0.97}
              roughness={0.13}
              emissive="#9a681d"
              emissiveIntensity={0.32}
            />
          </Text>
        </group>
      )}
    </>
  )
}

export function TimeTravelPortal({ onComplete, onFireworks }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [stage, setStage] = useState(reduceMotion ? 5 : 0)
  const [progress, setProgress] = useState(reduceMotion ? 100 : 0)
  const completionTimer = useRef()

  useEffect(() => {
    if (reduceMotion) {
      completionTimer.current = window.setTimeout(onComplete, 1900)
      return () => window.clearTimeout(completionTimer.current)
    }

    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
    timeline
      .add(() => setStage(0), 0)
      .add(() => setStage(1), 1.3)
      .add(() => setStage(2), 3.5)
      .add(() => setStage(3), 5.8)
      .add(() => setStage(4), 7.2)
      .add(() => setStage(5), 9.1)
      .add(() => setStage(6), 10.8)

    const progressTween = gsap.to({ value: 0 }, {
      value: 100,
      duration: 5.2,
      ease: 'power2.inOut',
      onUpdate() {
        setProgress(Math.round(this.targets()[0].value))
      },
    })

    completionTimer.current = window.setTimeout(onComplete, 10500)

    return () => {
      timeline.kill()
      progressTween.kill()
      window.clearTimeout(completionTimer.current)
    }
  }, [onComplete, reduceMotion])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.9 }}
      className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_center,rgba(70,86,190,.24),transparent_28%),radial-gradient(circle_at_70%_30%,rgba(139,80,255,.12),transparent_24%),#02030a]"
    >
      <div className="absolute inset-0">
        <SafeCanvas
          camera={{ position: [0, 0, 7], fov: 42 }}
          dpr={[1, 1.35]}
          gl={{ antialias: true, alpha: true }}
        >
          <PortalScene stage={stage} reduceMotion={reduceMotion} onFireworks={onFireworks} />
        </SafeCanvas>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: stage < 3 ? 1 : 0.4, y: 0 }}
        className="absolute left-1/2 top-[7%] w-[calc(100%-2rem)] -translate-x-1/2 text-center"
      >
        <p className="font-mono text-[8px] tracking-[0.28em] text-cyan-100/65 sm:text-[10px]">
          31 DECEMBER 2026
        </p>
        <div className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full border border-cyan-300/15 bg-[#071127]/70 px-3 py-1.5 font-mono text-[8px] text-cyan-100/60 backdrop-blur-xl">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_10px_#67d8ff]" />
          TEMPORAL CORE ONLINE
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {stage >= 1 && stage < 3 && (
          <motion.div
            key="journey"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute bottom-[10%] left-1/2 w-[calc(100%-3rem)] max-w-lg -translate-x-1/2 text-center"
          >
            <p className="text-[10px] font-bold tracking-[0.34em] text-cyan-100/80 sm:text-sm">
              SETTING COURSE FOR 2027...
            </p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full border border-cyan-300/15 bg-[#071127]/80">
              <motion.div
                animate={{ width: `${progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-[#f5d477] shadow-[0_0_18px_rgba(118,204,255,.75)]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {stage >= 3 && stage < 5 && (
        <motion.p
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute bottom-[9%] left-1/2 w-[calc(100%-2rem)] -translate-x-1/2 text-center text-[10px] font-bold tracking-[0.28em] text-[#f5d477] sm:text-sm"
        >
          DESTINATION: YEAR 2027
        </motion.p>
      )}

      {stage >= 5 && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute inset-x-0 bottom-[7%] z-10 text-center"
        >
          <p className="gold-sequence text-[clamp(1.12rem,4.5vw,2.5rem)] font-serif font-black tracking-[0.02em]">
            GOODBYE 2026. HELLO 2027!
          </p>
          <p className="mt-3 text-[8px] tracking-[0.16em] text-white/70 sm:text-sm">
            A NEW YEAR. A NEW JOURNEY. INFINITE POSSIBILITIES.
          </p>
        </motion.div>
      )}

      {stage >= 5 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: reduceMotion ? 0.01 : 1.5 }}
          className="portal-explosion pointer-events-none absolute inset-0 z-[8]"
        />
      )}
    </motion.div>
  )
}
