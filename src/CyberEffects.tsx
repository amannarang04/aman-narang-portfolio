import { useEffect, useRef, useState } from 'react'

const glyphs = '01<>[]{}アカサタナハマヤラワΩΣ∆'

export function MatrixRain({ enabled }: { enabled: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || !enabled) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = media.matches
    let columns: number[] = []
    let frame = 0
    let last = 0
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      element.width = Math.floor(window.innerWidth * scale)
      element.height = Math.floor(window.innerHeight * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      columns = Array.from({ length: Math.ceil(window.innerWidth / 20) }, () => Math.random() * -45)
    }
    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      if (reduced || document.hidden || now - last < 55) return
      last = now
      context.fillStyle = 'rgba(3, 6, 17, 0.11)'
      context.fillRect(0, 0, window.innerWidth, window.innerHeight)
      context.font = '11px JetBrains Mono, monospace'
      columns.forEach((y, column) => {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)]
        context.fillStyle = Math.random() > .975 ? '#e3fcff' : '#00e5ff'
        context.fillText(char, column * 20, y * 17)
        columns[column] = y * 17 > window.innerHeight + 40 && Math.random() > .975 ? -3 : y + .7 + Math.random() * .45
      })
    }
    const onMotion = (event: MediaQueryListEvent) => { reduced = event.matches }
    media.addEventListener('change', onMotion)
    window.addEventListener('resize', resize, { passive: true })
    resize()
    frame = requestAnimationFrame(render)
    return () => { cancelAnimationFrame(frame); media.removeEventListener('change', onMotion); window.removeEventListener('resize', resize) }
  }, [enabled])
  return <canvas className={`matrix-rain ${enabled ? 'matrix-on' : 'matrix-off'}`} ref={canvas} aria-hidden="true" />
}

export function BootSequence({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onFinish(); return }
    const timers = [300, 650, 1000, 1380, 1740].map((delay, index) => window.setTimeout(() => {
      setStep(index + 1)
      if (index === 4) window.setTimeout(onFinish, 420)
    }, delay))
    return () => timers.forEach(window.clearTimeout)
  }, [onFinish])
  const lines = ['Initialize AmanOS boot sequence v2.0.26...', 'Loading developer profile...', 'Connecting to the GitHub matrix...', 'Mounting projects & experiments...', 'Interface ready. Welcome, human.']
  return <div className="boot-screen" role="status" aria-live="polite">
    <div className="boot-scan" />
    <div className="boot-window">
      <div className="boot-head"><span><i /> AMAN_OS <b>/</b> STARTUP SEQUENCE</span><span>BUILD 2026.01</span></div>
      <div className="boot-glyph">A<span>.</span></div>
      <div className="boot-lines">{lines.slice(0, step).map((line, index) => <div className={`boot-line boot-line-${index}`} key={line}><span>{'0' + (index + 1)}</span>{line}<b>{index < step - 1 ? 'OK' : '...'}</b></div>)}</div>
      <div className="boot-track"><i style={{ width: `${Math.min(step * 20, 100)}%` }} /></div>
      <div className="boot-foot"><span>{step >= 5 ? 'SYSTEM ONLINE · ACCESS GRANTED' : `INITIALIZING SYSTEM · ${String(Math.min(step * 20, 100)).padStart(3, '0')}%`}</span><button onClick={onFinish}>SKIP BOOT <span>↗</span></button></div>
    </div>
  </div>
}
