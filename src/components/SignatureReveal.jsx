import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { SafeCanvas } from './SafeCanvas'

function SignatureDust({ reduceMotion, burst }) {
  const dustRef = useRef()
  const burstRef = useRef()
  const mobile = window.innerWidth < 768

  const dust = useMemo(() => {
    const count = mobile ? 220 : 480
    const values = new Float32Array(count * 3)
    let seed = 731
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      values[i * 3] = (random() - 0.5) * 12
      values[i * 3 + 1] = (random() - 0.5) * 7
      values[i * 3 + 2] = (random() - 0.5) * 5
    }
    return values
  }, [mobile])

  const burstParticles = useMemo(() => {
    const count = mobile ? 260 : 520
    const values = new Float32Array(count * 3)
    let seed = 2027
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2
      const radius = 0.15 + random() * 5
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = Math.sin(angle) * radius * 0.42
      values[i * 3 + 2] = (random() - 0.5) * 2
    }
    return values
  }, [mobile])

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime
    if (dustRef.current) {
      dustRef.current.rotation.z = elapsed * (reduceMotion ? 0 : 0.012)
      dustRef.current.position.y = Math.sin(elapsed * 0.22) * (reduceMotion ? 0 : 0.12)
    }
    if (burstRef.current) {
      burstRef.current.visible = burst
      burstRef.current.scale.setScalar(1 + (burst ? Math.min(elapsed * 0.12, 1.25) : 0))
      burstRef.current.rotation.z = elapsed * (reduceMotion ? 0 : 0.05)
    }
  })

  return (
    <>
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#f6d58a"
          size={0.018}
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <points ref={burstRef} visible={burst}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[burstParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff0ad"
          size={0.04}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  )
}

export function SignatureReveal({ onComplete }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [signatureReady, setSignatureReady] = useState(reduceMotion)
  const [burst, setBurst] = useState(reduceMotion)
  const signatureRef = useRef()
  const completionTimer = useRef()

  useEffect(() => {
    if (reduceMotion) {
      completionTimer.current = window.setTimeout(onComplete, 1900)
      return () => window.clearTimeout(completionTimer.current)
    }

    const context = gsap.context(() => {
      gsap.timeline({
        onComplete: () => setSignatureReady(true),
      })
        .from('.signature-intro', { opacity: 0, y: -12, duration: 1.1, ease: 'power3.out' })
        .fromTo(
          '.signature-name',
          { clipPath: 'inset(0 100% 0 0)', filter: 'blur(8px)' },
          { clipPath: 'inset(0 0% 0 0)', filter: 'blur(0px)', duration: 3.2, ease: 'power2.inOut' },
          0.8,
        )
        .from('.signature-spark', { opacity: 0, scale: 0.3, duration: 0.8, stagger: 0.06, ease: 'back.out(2)' }, 2.9)
        .add(() => setBurst(true), 3.2)
    }, signatureRef)

    completionTimer.current = window.setTimeout(onComplete, 8200)

    return () => {
      context.revert()
      window.clearTimeout(completionTimer.current)
    }
  }, [onComplete, reduceMotion])

  const name = 'Brajesh Singh'

  return (
    <motion.div
      ref={signatureRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: reduceMotion ? 0.01 : 1 }}
      className="signature-reveal absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(143,103,40,.16),transparent_28%),linear-gradient(145deg,#02040b,#08101e_58%,#02030a)]" />
      <div className="absolute inset-0">
        <SafeCanvas
          camera={{ position: [0, 0, 7], fov: 42 }}
          dpr={[1, 1.35]}
          gl={{ antialias: true, alpha: true }}
        >
          <SignatureDust reduceMotion={reduceMotion} burst={burst} />
        </SafeCanvas>
      </div>

      <div className="absolute left-1/2 top-[18%] w-[calc(100%-2rem)] -translate-x-1/2 text-center">
        <motion.p
          className="signature-intro text-[9px] font-bold tracking-[0.38em] text-[#dcc178]/70 sm:text-xs"
        >
          A SPECIAL GREETING FROM...
        </motion.p>
      </div>

      <div className="absolute left-1/2 top-[43%] w-[calc(100%-2rem)] -translate-x-1/2 text-center">
        <div className="signature-name-wrap relative mx-auto w-fit">
          <motion.h2
            className="signature-name"
            aria-label={name}
          >
            {name}
          </motion.h2>
          <div className="signature-trail" />
          {[0, 1, 2, 3, 4, 5].map((spark) => (
            <span
              key={spark}
              className={`signature-spark signature-spark-${spark}`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: signatureReady ? 1 : 0, y: signatureReady ? 0 : 28 }}
        transition={{ duration: reduceMotion ? 0.01 : 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-x-0 bottom-[10%] text-center sm:bottom-[8%]"
      >
        <p className="text-[9px] font-bold tracking-[0.38em] text-[#e6c971]/75 sm:text-xs">
          MADE WITH ❤️
        </p>
        <p className="mt-3 text-[11px] font-bold tracking-[0.24em] text-white/92 sm:text-base">
          BY BRAJESH SINGH
        </p>
        <p className="mt-4 text-[9px] tracking-[0.16em] text-[#dfbe72]/85 sm:text-sm">
          WISHING YOU A BEAUTIFUL 2027
        </p>
      </motion.div>
    </motion.div>
  )
}
