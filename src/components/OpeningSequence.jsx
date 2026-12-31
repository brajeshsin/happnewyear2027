import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { GreetingScanner } from './GreetingScanner'
import { ParticleHeart } from './ParticleHeart'
import { CinematicCountdown } from './CinematicCountdown'
import { TimeTravelPortal } from './TimeTravelPortal'
import { SignatureReveal } from './SignatureReveal'

const lines = [
  '> initializing new_year.exe',
  '> loading memories...',
  '> upgrading dreams...',
  '> connecting happiness...',
  '> compiling wishes...',
]

export function OpeningSequence({ onComplete, onFireworks }) {
  const [phase, setPhase] = useState(0)
  const [progress, setProgress] = useState(0)
  const [visibleLines, setVisibleLines] = useState(1)
  const sequenceTimers = useRef([])

  useEffect(() => {
    const initialTimers = [
      window.setTimeout(() => setPhase(1), 3000),
      window.setTimeout(() => setPhase(2), 6000),
      window.setTimeout(() => setPhase(3), 8000),
    ]
    sequenceTimers.current.push(...initialTimers)
    const heartTimers = sequenceTimers.current
    const lineTimer = window.setInterval(() => {
      setVisibleLines((value) => Math.min(value + 1, lines.length))
    }, 520)
    const progressTimer = window.setInterval(() => {
      setProgress((value) => Math.min(value + 2, 100))
    }, 60)

    return () => {
      heartTimers.forEach(window.clearTimeout)
      window.clearInterval(lineTimer)
      window.clearInterval(progressTimer)
    }
  }, [])

  const revealExistingWish = () => {
    onFireworks()
    setPhase(4)
  }

  const heartComplete = () => {
    setPhase(5)
  }

  const countdownComplete = () => {
    setPhase(6)
  }

  const portalComplete = () => {
    setPhase(7)
  }

  const signatureComplete = () => onComplete()

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-[60] grid h-[100svh] w-screen place-items-center overflow-hidden bg-[#02030a]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,44,96,.22),transparent_38%),linear-gradient(rgba(77,255,150,.018)_1px,transparent_1px),linear-gradient(90deg,rgba(77,255,150,.018)_1px,transparent_1px)] [background-size:100%_100%,32px_32px,32px_32px]" />
      <div className="scene-vignette pointer-events-none absolute inset-0 z-[55]" />

      <AnimatePresence mode="wait">
        {phase === 0 && (
          <motion.div key="terminal" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} className="relative w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-lg border border-emerald-300/20 bg-[#050806]/95 shadow-[0_24px_90px_rgba(0,0,0,.7)]">
            <div className="flex h-9 items-center gap-2 border-b border-emerald-300/10 px-4">
              <span className="h-2 w-2 rounded-full bg-[#ff6b68]" />
              <span className="h-2 w-2 rounded-full bg-[#ffd166]" />
              <span className="h-2 w-2 rounded-full bg-[#42d782]" />
              <span className="ml-auto font-mono text-[9px] text-emerald-300/45">BRAJESH_SYSTEM</span>
            </div>
            <div className="min-h-[230px] px-5 py-5 font-mono text-[11px] leading-7 text-[#78eaa3] sm:min-h-[270px] sm:px-7 sm:text-sm">
              {lines.slice(0, visibleLines).map((line, index) => (
                <motion.p key={line} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={index === 0 ? 'text-white/90' : ''}>
                  {line}<span className="ml-1 inline-block h-4 w-[7px] translate-y-1 animate-pulse bg-[#78eaa3]" />
                </motion.p>
              ))}
            </div>
          </motion.div>
        )}

        {phase === 1 && (
          <motion.div key="compile" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center px-6">
            <div className="w-full max-w-lg text-center font-mono">
              <p className="mb-6 text-sm text-[#78eaa3] sm:text-base">Compiling happiness.exe...</p>
              <div className="h-2 overflow-hidden rounded-full border border-emerald-300/20 bg-emerald-950/40">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-[#78eaa3] to-[#f4cf7a]" animate={{ width: `${progress}%` }} />
              </div>
              <p className="mt-3 text-right text-[10px] tracking-[0.3em] text-emerald-200/60">{progress}%</p>
            </div>
          </motion.div>
        )}

        {phase === 2 && (
          <motion.div key="glitch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-hidden">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <motion.div key={item} initial={{ y: `${item * 18}%`, x: '-100%' }} animate={{ x: ['-100%', '110%', '-30%'] }} transition={{ duration: 0.7, delay: item * 0.08, ease: 'easeInOut' }} className="absolute left-0 h-[14%] w-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.12),rgba(89,255,175,.22),transparent)]" style={{ top: `${item * 17}%` }} />
            ))}
            <div className="grid h-full place-items-center">
              <motion.p initial={{ scaleX: 0.2, skewX: -18, opacity: 0 }} animate={{ scaleX: 1, skewX: 0, opacity: [0, 1, 0.2, 1] }} className="font-mono text-sm tracking-[0.55em] text-emerald-200">INITIALIZING GREETING SCANNER</motion.p>
            </div>
          </motion.div>
        )}

        {phase === 3 && <GreetingScanner key="scanner" onReveal={revealExistingWish} />}

        {phase === 4 && <ParticleHeart key="heart" onComplete={heartComplete} />}

        {phase === 5 && <CinematicCountdown key="countdown" onComplete={countdownComplete} />}

        {phase === 6 && <TimeTravelPortal key="portal" onComplete={portalComplete} onFireworks={onFireworks} />}

        {phase === 7 && <SignatureReveal key="signature" onComplete={signatureComplete} />}
      </AnimatePresence>
    </motion.div>
  )
}
