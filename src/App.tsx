import { useEffect, useMemo, useRef, useState } from "react"

function useNow(refreshMs = 200) {
  const [now, setNow] = useState<Date>(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), refreshMs)
    return () => clearInterval(id)
  }, [refreshMs])
  return now
}

function two(n: number) {
  return n.toString().padStart(2, "0")
}

function formatHM(totalSeconds: number) {
  const s = Math.floor(totalSeconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${two(h)}:${two(m)}`
}
function formatS(totalSeconds: number) {
  return two(Math.floor(totalSeconds % 60))
}


export default function App() {
  const now = useNow(200)

  // ======= Relógio / Data =======
const timeStr = useMemo(() => {
  const h = two(now.getHours())
  const m = two(now.getMinutes())
  const s = two(now.getSeconds())
  return { hm: `${h}:${m}`, sec: s }
}, [now])


  const dateStr = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    const str = fmt.format(now)
    return str.charAt(0).toUpperCase() + str.slice(1)
  }, [now])

  // ======= Cronômetro CRESCENTE =======
  const [elapsed, setElapsed] = useState<number>(0) // em segundos
  const [running, setRunning] = useState<boolean>(false)

  const rafRef = useRef<number | null>(null)
  const lastTsRef = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts
      const dt = (ts - lastTsRef.current) / 1000
      lastTsRef.current = ts
      setElapsed((prev) => prev + dt)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
    }
  }, [running])

  const handleStartPause = () => setRunning((r) => !r)
  const handleReset = () => {
    setRunning(false)
    setElapsed(0)
  }

  // ======= Fullscreen =======
  const toggleFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      console.log("Erro ao alternar fullscreen")
    }
  }
async function keepScreenAwake() {
  try { await (navigator as Navigator & { wakeLock?: { request: (type: string) => Promise<void> } }).wakeLock?.request('screen') } catch {
    console.log("Erro ao manter a tela ativa")
  }
}
  return (
    <div className="app">
      {/* Relógio */}
      <section className="clock stage">
        <div className="time" aria-label="Hora atual">
  {timeStr.hm}
  <span className="small-seconds"  style={{
        display: "inline-block",
        width: "3ch",      // reserva espaço para ":" + 2 dígitos
        textAlign: "left", // mantém alinhado à esquerda
          }}
          >:{timeStr.sec}</span>
</div>

        <div className="date" aria-label="Data">{dateStr}</div>
      </section>

      {/* Cronômetro crescente */}
      <section className="timer stage" aria-label="Cronômetro crescente">
        <div className="timer-display">
  {formatHM(elapsed)}
          <span className="small-seconds"
           style={{
        display: "inline-block",
        width: "3ch",      // reserva espaço para ":" + 2 dígitos
        textAlign: "left", // mantém alinhado à esquerda
      }}
          >:{formatS(elapsed)}</span>
</div>

        <div className="controls">
          <button onClick={handleStartPause}>
            {running ? "Pause" : "Start"}
          </button>
          <button onClick={handleReset}>Reset</button>
        </div>
      </section>

      {/* Footer */}
      <section className="footer">
        <button onClick={toggleFullScreen}>
          {document.fullscreenElement ? "Sair do Fullscreen" : "Entrar em Fullscreen"}
        </button>
        <button onClick={keepScreenAwake}>
           manter a tela ativa
        </button>
        
        <span className="fullscreen-tip">Dica: deixe o tablet na horizontal e desative o bloqueio de tela.</span>
      </section>
    </div>
  )
}
