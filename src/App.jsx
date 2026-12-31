import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import gsap from 'gsap'
import { Heart, RefreshCw, Share2 } from 'lucide-react'
import { CelebrationCanvas } from './components/CelebrationCanvas'
import { OpeningSequence } from './components/OpeningSequence'
import { useAmbientMusic } from './hooks/useAmbientMusic'

const GOLD = '#f6cf72'

function App() {
  const [celebration, setCelebration] = useState(0)
  const [showMessage, setShowMessage] = useState(false)
  const [showOpening, setShowOpening] = useState(true)
  const heroRef = useRef(null)
  const { playCelebrationSound, startAmbient } = useAmbientMusic()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, { stiffness: 70, damping: 18 })
  const springY = useSpring(pointerY, { stiffness: 70, damping: 18 })

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.opening-line', { y: -30, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.15 })
      gsap.from('.hero-title', { scale: 0.86, y: 35, opacity: 0, duration: 1.35, ease: 'expo.out', delay: 0.55 })
      gsap.from('.hero-cta', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 1.45 })
      gsap.to('.orb', { y: 'random(-18,18)', x: 'random(-12,12)', duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 0.35 })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const unlockAudio = () => {
      startAmbient()
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
    window.addEventListener('pointerdown', unlockAudio, { passive: true })
    window.addEventListener('keydown', unlockAudio)
    return () => {
      window.removeEventListener('pointerdown', unlockAudio)
      window.removeEventListener('keydown', unlockAudio)
    }
  }, [startAmbient])

  const celebrate = useCallback(() => {
    setCelebration((value) => value + 1)
    playCelebrationSound()
  }, [playCelebrationSound])

  const finishOpening = useCallback(() => setShowOpening(false), [])

  const replay = () => {
    setShowMessage(false)
    setCelebration((value) => value + 1)
    playCelebrationSound()
  }

  const handlePointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left - rect.width / 2) / rect.width)
    pointerY.set((event.clientY - rect.top - rect.height / 2) / rect.height)
  }

  const share = async () => {
    const text = 'Happy New Year 2027! Wishing you a year of happiness and success. — Brajesh Singh'
    const url = window.location.href
    if (navigator.share) {
      try { await navigator.share({ title: 'Happy New Year 2027', text, url }) } catch { /* cancelled */ }
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <main
      ref={heroRef}
      className={`relative h-[100svh] min-h-[100svh] overflow-hidden bg-[#050816] ${showMessage ? 'celebration-active' : ''}`}
      onPointerMove={handlePointer}
      onPointerLeave={() => { pointerX.set(0); pointerY.set(0) }}
    >
      <AnimatePresence>
        {showOpening && (
          <OpeningSequence onComplete={finishOpening} onFireworks={celebrate} />
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(35,62,133,.38),transparent_28%),radial-gradient(circle_at_18%_82%,rgba(12,38,91,.32),transparent_28%),linear-gradient(145deg,#03050d_0%,#071127_58%,#03040a_100%)]" />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] [background-size:70px_70px] [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
      <CelebrationCanvas
        trigger={celebration}
        springX={springX}
        springY={springY}
        active={showMessage}
        interactive={!showOpening}
      />

      <div className="orb absolute left-[8%] top-[18%] h-2 w-2 rounded-full bg-[#f8d98a] shadow-[0_0_18px_5px_rgba(248,217,138,.38)]" />
      <div className="orb absolute right-[12%] top-[28%] h-1.5 w-1.5 rounded-full bg-[#fff0b8] shadow-[0_0_15px_4px_rgba(255,240,184,.45)]" />
      <div className="orb absolute bottom-[25%] left-[18%] h-1 w-1 rounded-full bg-[#dcae50] shadow-[0_0_14px_4px_rgba(220,174,80,.4)]" />

      <header className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <div className="opening-line flex items-center gap-2 text-[10px] font-semibold tracking-[0.28em] text-white/65">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#e6bd62]" />
          2027 / MIDNIGHT
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={share} aria-label="Share greeting" className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.055] text-white/85 backdrop-blur-xl transition hover:border-[#e6bd62]/50 hover:text-[#f4cf7a]">
            <Share2 size={16} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showMessage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: -18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ delay: 0.25, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="special-firework-message pointer-events-none absolute left-1/2 top-[10%] z-[18] w-[calc(100%-2rem)] -translate-x-1/2 text-center sm:top-[8%]"
          >
            <p className="gold-sequence text-[clamp(1.4rem,5vw,3.8rem)] font-serif font-black tracking-[0.02em]">
              HAPPY NEW YEAR 2027
            </p>
            <p className="mt-2 text-[9px] font-bold tracking-[0.22em] text-white/72 sm:text-sm">
              May Your Dreams Come True!
            </p>
            <p className="mt-2 text-[8px] tracking-[0.18em] text-[#e8c66f]/85 sm:text-[10px]">
              WITH BEST WISHES, BRAJESH SINGH ❤️
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <section className={`hero-section relative z-10 mx-auto flex h-[100svh] max-w-[1400px] flex-col items-center justify-center px-5 pb-12 pt-12 text-center sm:px-8 sm:pb-16 sm:pt-16 ${showMessage ? 'translate-y-[-0.75rem] sm:translate-y-[-7.5rem]' : '-translate-y-3 sm:-translate-y-5'}`}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 1 }} className="mb-5 flex items-center gap-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d9ad55] sm:w-14" />
          <span className="opening-line text-[9px] font-bold uppercase tracking-[0.48em] text-[#e8c66f] sm:text-[11px]">A celebration of new beginnings</span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d9ad55] sm:w-14" />
        </motion.div>

        <motion.div
          className="hero-title relative"
          style={{ x: springX, y: springY }}
        >
          <h1 className="gold-title text-[clamp(2.7rem,8.2vw,8.8rem)] leading-[0.82] tracking-[-0.055em]" aria-label="Happy New Year">
            HAPPY NEW YEAR
          </h1>
          <div className="relative mt-3 sm:mt-5">
            <div className="year-glow absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <p className="gold-title relative text-[clamp(5.5rem,15vw,15rem)] leading-[0.82] tracking-[-0.07em]">2027</p>
          </div>
        </motion.div>

        <p className="mt-7 max-w-xl text-[11px] font-medium tracking-[0.16em] text-white/58 sm:mt-9 sm:text-sm sm:tracking-[0.22em]">
          “A New Beginning. A Thousand New Possibilities.”
        </p>

        {!showMessage && (
          <div className="hero-cta mt-7 flex flex-col items-center gap-3 sm:mt-9 sm:flex-row">
            <motion.button
              type="button"
              onClick={() => { celebrate(); setShowMessage(true) }}
              whileHover={{ scale: 1.035 }}
              whileTap={{ scale: 0.97 }}
              className="celebrate-button group relative flex h-14 items-center gap-3 overflow-hidden rounded-full border border-[#f4cf7a]/55 px-7 text-[11px] font-bold tracking-[0.18em] text-[#071020] shadow-[0_12px_45px_rgba(246,201,103,.18)]"
            >
              <span className="absolute inset-0 -translate-x-[130%] bg-[linear-gradient(105deg,transparent,rgba(255,255,255,.68),transparent)] transition-transform duration-700 group-hover:translate-x-[130%]" />
              <span className="relative">LET&apos;S CELEBRATE</span>
              <span className="relative text-base">✨</span>
            </motion.button>
            <button type="button" onClick={replay} className="flex h-12 items-center gap-2 rounded-full px-4 text-[10px] font-bold tracking-[0.16em] text-white/55 transition hover:text-[#f4cf7a]">
              <RefreshCw size={14} /> REPLAY
            </button>
          </div>
        )}
      </section>

      <AnimatePresence>
        {showMessage && (
          <motion.section
            initial={{ opacity: 0, y: 50, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            className="absolute bottom-6 left-1/2 z-20 w-[calc(100%-2.5rem)] max-w-3xl -translate-x-1/2 sm:bottom-8 sm:w-[calc(100%-4rem)]"
            aria-label="New Year greeting"
          >
            <div className="greeting-card relative w-full rounded-[1.5rem] border border-white/10 bg-[linear-gradient(145deg,rgba(13,29,61,.94),rgba(5,8,22,.96))] px-5 py-5 text-center shadow-[0_24px_90px_rgba(0,0,0,.48)] backdrop-blur-2xl sm:rounded-[2rem] sm:px-12 sm:py-5">
              <div className="absolute left-1/2 top-0 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#e8c66f]/70 to-transparent" />
              <Heart className="mx-auto mb-5 text-[#e8c66f]" size={19} fill={GOLD} />
              <p className="mx-auto max-w-2xl text-[12px] leading-5 text-white/72 sm:text-[16px] sm:leading-8">
                May this New Year bring endless happiness, good health, success, love and unforgettable memories into your life.{' '}
                <br className="hidden sm:block" /><br className="hidden sm:block" />
                May your dreams turn into reality and every day bring new reasons to smile.{' '}
                <br className="hidden sm:block" /><br className="hidden sm:block" />
                Wishing you and your family a wonderful and prosperous New Year 2027!
              </p>
              <div className="mt-8">
                <p className="text-[10px] font-medium tracking-[0.32em] text-[#dfbe72]">WITH LOVE &amp; BEST WISHES</p>
                <p className="mt-2 text-[18px] font-semibold tracking-[0.12em] text-white sm:text-[20px]">BRAJESH SINGH <span className="text-[#e8c66f]">♥</span></p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
