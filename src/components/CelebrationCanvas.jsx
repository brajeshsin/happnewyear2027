import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SafeCanvas } from './SafeCanvas'

function StarField({ springX, springY }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const count = window.innerWidth < 768 ? 420 : 850
    const values = new Float32Array(count * 3)
    let seed = 731
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    for (let i = 0; i < count; i += 1) {
      values[i * 3] = (random() - 0.5) * 18
      values[i * 3 + 1] = (random() - 0.5) * 11
      values[i * 3 + 2] = (random() - 0.5) * 8
    }
    return values
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.012
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, springY?.get() * 0.12 || 0, 0.04)
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, -springX?.get() * 0.12 || 0, 0.04)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#f2cf82" size={0.018} sizeAttenuation transparent opacity={0.72} />
    </points>
  )
}

export function CelebrationCanvas({ trigger, springX, springY, active = false, interactive = true }) {
  const canvasRef = useRef(null)
  const triggerRef = useRef(trigger)
  const interactiveRef = useRef(interactive)
  const activeRef = useRef(active)
  const previousActiveRef = useRef(active)
  const reduceMotionRef = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    triggerRef.current = trigger
  }, [trigger])

  useEffect(() => {
    interactiveRef.current = interactive
  }, [interactive])

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { reduceMotionRef.current = media.matches }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let particles = []
    let rockets = []
    let animationId
    let autoTimer
    let specialTimers = []
    let lastTrigger = triggerRef.current

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const palettes = [
      ['#f6cf72', '#fff2b4', '#caa04e', '#ffb85c'],
      ['#55baff', '#8de7ff', '#c9efff', '#7a86ff'],
      ['#a75cff', '#d39cff', '#ff79bb', '#f7c2dc'],
      ['#ff79b8', '#ffb4d8', '#f6cf72', '#e8c66f'],
      ['#f6cf72', '#fff2b4', '#7adfff', '#b47cff'],
    ]

    const addExplosion = (x, y, palette, amount = width < 768 ? 44 : 82, ring = false) => {
      for (let i = 0; i < amount; i += 1) {
        const angle = ring
          ? (Math.PI * 2 * i) / amount
          : Math.random() * Math.PI * 2
        const speed = ring
          ? 2.4 + Math.random() * 1.2
          : (1.4 + Math.random() * 4.2) * (width < 768 ? 0.78 : 1)
        const color = palette[i % palette.length]
        particles.push({
          kind: 'firework',
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 72 + Math.random() * 55,
          maxLife: 127,
          size: 1 + Math.random() * 2,
          color,
          gravity: 0.035 + Math.random() * 0.018,
          spark: Math.random() > 0.72,
        })
      }
    }

    const launchFirework = (targetX = width * (0.2 + Math.random() * 0.6), targetY = height * (0.12 + Math.random() * 0.38), palette = palettes[Math.floor(Math.random() * palettes.length)], special = false) => {
      if (reduceMotionRef.current) {
        addExplosion(targetX, targetY, palette, special ? 36 : 24, special)
        return
      }
      rockets.push({
        kind: 'rocket',
        x: targetX + (Math.random() - 0.5) * 70,
        y: height + 12,
        tx: targetX,
        ty: targetY,
        trail: [],
        life: 55 + Math.random() * 25,
        palette,
        special,
      })
    }

    const addConfetti = () => {
      const amount = width < 768 ? 55 : 120
      for (let i = 0; i < amount; i += 1) {
        particles.push({
          kind: 'confetti',
          x: width * (0.25 + Math.random() * 0.5),
          y: height * (0.32 + Math.random() * 0.12),
          vx: (Math.random() - 0.5) * 9,
          vy: -4 - Math.random() * 8,
          life: 130 + Math.random() * 70,
          maxLife: 200,
          size: 3 + Math.random() * 5,
          color: ['#f6cf72', '#fff1aa', '#d39d3f', '#e8c66f'][i % 4],
          gravity: 0.11,
          spin: Math.random() * 0.2,
        })
      }
    }

    const burst = () => {
      addConfetti()
      launchFirework(width * 0.25, height * 0.28)
      specialTimers.push(window.setTimeout(() => launchFirework(width * 0.72, height * 0.22), 180))
      specialTimers.push(window.setTimeout(() => launchFirework(width * 0.5, height * 0.34), 420))
    }

    const specialBurst = () => {
      launchFirework(width * 0.5, height * 0.25, palettes[0], true)
      specialTimers.push(window.setTimeout(() => launchFirework(width * 0.38, height * 0.36, palettes[1]), 260))
      specialTimers.push(window.setTimeout(() => launchFirework(width * 0.62, height * 0.36, palettes[2]), 380))
    }

    const pointerDown = (event) => {
      if (!interactiveRef.current) return
      if (event.target?.closest?.('button, a, input, textarea, select')) return
      launchFirework(event.clientX, event.clientY)
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height)
      if (triggerRef.current !== lastTrigger) {
        lastTrigger = triggerRef.current
        burst()
      }
      if (activeRef.current && !previousActiveRef.current) {
        previousActiveRef.current = true
        specialBurst()
      }
      if (!activeRef.current) previousActiveRef.current = false

      rockets = rockets.filter((rocket) => {
        rocket.trail.push({ x: rocket.x, y: rocket.y })
        if (rocket.trail.length > 8) rocket.trail.shift()
        rocket.x += (rocket.tx - rocket.x) * 0.075
        rocket.y += (rocket.ty - rocket.y) * 0.075
        rocket.life -= 1

        rocket.trail.forEach((point, index) => {
          ctx.globalAlpha = (index + 1) / rocket.trail.length
          ctx.fillStyle = rocket.palette[index % rocket.palette.length]
          ctx.shadowBlur = 10
          ctx.shadowColor = ctx.fillStyle
          ctx.beginPath()
          ctx.arc(point.x, point.y, 1 + index * 0.18, 0, Math.PI * 2)
          ctx.fill()
        })

        ctx.globalAlpha = 1
        ctx.shadowBlur = 16
        ctx.shadowColor = rocket.palette[0]
        ctx.fillStyle = '#fff2b4'
        ctx.beginPath()
        ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0

        const arrived = Math.hypot(rocket.tx - rocket.x, rocket.ty - rocket.y) < 10 || rocket.life <= 0
        if (arrived) addExplosion(rocket.tx, rocket.ty, rocket.palette, rocket.special ? (width < 768 ? 90 : 150) : (width < 768 ? 44 : 82), rocket.special)
        return !arrived
      })

      particles = particles.filter((particle) => {
        particle.life -= 1
        particle.vx *= 0.992
        particle.vy *= 0.992
        particle.vy += particle.gravity
        particle.x += particle.vx
        particle.y += particle.vy
        if (particle.life <= 0) return false

        const alpha = Math.min(1, particle.life / 25)
        ctx.globalAlpha = alpha
        ctx.fillStyle = particle.color
        ctx.strokeStyle = particle.color
        ctx.shadowBlur = particle.kind === 'firework' ? 8 : 0
        ctx.shadowColor = particle.color
        if (particle.kind === 'confetti') {
          ctx.save()
          ctx.translate(particle.x, particle.y)
          ctx.rotate(particle.life * particle.spin)
          ctx.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.55)
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, particle.spark ? particle.size * 1.35 : particle.size, 0, Math.PI * 2)
          ctx.fill()
          if (particle.spark) {
            ctx.globalAlpha = alpha * 0.55
            ctx.beginPath()
            ctx.moveTo(particle.x - particle.vx * 2.2, particle.y - particle.vy * 2.2)
            ctx.lineTo(particle.x, particle.y)
            ctx.stroke()
          }
        }
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
        return true
      })

      animationId = requestAnimationFrame(animate)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', pointerDown, { passive: true })

    const scheduleAuto = () => {
      if (particles.length < (width < 768 ? 220 : 420) && !reduceMotionRef.current) {
        launchFirework()
      }
    }
    scheduleAuto()
    autoTimer = window.setInterval(scheduleAuto, reduceMotionRef.current ? 3800 : width < 768 ? 2600 : 1900)

    animate()
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', pointerDown)
      window.clearInterval(autoTimer)
      specialTimers.forEach(window.clearTimeout)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <>
      <div className="absolute inset-0 z-[1] opacity-90">
        <SafeCanvas fallbackClassName="star-field-fallback" camera={{ position: [0, 0, 5], fov: 50 }} dpr={[1, 1.5]} gl={{ antialias: false, alpha: true }}>
          <StarField springX={springX} springY={springY} />
        </SafeCanvas>
      </div>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" />
    </>
  )
}
