import { useEffect, useRef, useState } from 'react'
import './SequenceStage.css'

// 一次发布要送到好几个平台。难点不是「发不发」，是「先发哪一端」
const DESTS = [
  { key: 'snap', name: 'Snap', tag: '快审', from: 636, to: 64 },
  { key: 'site', name: '官网', tag: '自己发', from: 60, to: 352 },
  { key: 'flatpark', name: 'FlatPark', tag: '人工审', from: 352, to: 640 },
]

const ASKS = ['先发哪一端', '谁在等谁', '卡审了怎么办']

const CAPTIONS = ['', '往哪发，先发哪一端', '顺序，你定一次', '按顺序，一端一端走', '一端卡住，其余照走', '三端都发出去了']
const PHASES = 5
const DUR = 2200

export default function SequenceStage() {
  const [phase, setPhase] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    if (still || typeof IntersectionObserver === 'undefined') {
      const t = window.setTimeout(() => setPhase(PHASES), 0)
      return () => window.clearTimeout(t)
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPhase(1)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (phase < 1 || phase >= PHASES) return
    const id = window.setTimeout(() => setPhase((p) => p + 1), DUR)
    return () => window.clearTimeout(id)
  }, [phase])

  return (
    <div className="stage" data-phase={phase} ref={box}>
      <div
        className="stageInner"
        role="img"
        aria-label="一次发布要送到多个平台：顺序由你定；排好之后各端按顺序推进，其中一端卡在审核时，其余照你定的规矩继续走"
      >
        <svg className="board" viewBox="0 0 900 340">
          {/* 源头：这一版已就绪 */}
          <g className="origin">
            <rect x="64" y="22" width="196" height="40" rx="20" />
            <text x="162" y="47" textAnchor="middle">这一版已就绪</text>
          </g>

          {/* 分发总线 */}
          <path className="bus" d="M162 62 L162 104 L748 104 L748 138" />

          {/* 三个发布目的地：整组位移，内部坐标固定 */}
          {DESTS.map((d, i) => (
            <g key={d.key} className={`dest d${i + 1}`} style={{ transform: `translateX(${d.from}px)` }}>
              <rect className="card" x="0" y="140" width="196" height="96" rx="14" />
              <text className="name" x="98" y="180" textAnchor="middle">
                {d.name}
              </text>
              <text className="tag" x="98" y="204" textAnchor="middle">
                {d.tag}
              </text>
              <circle className="bullet" cx="24" cy="162" r="12" />
              <text className="order" x="24" y="167" textAnchor="middle">
                {i + 1}
              </text>
              <circle className="state" cx="98" cy="222" r="9" />
            </g>
          ))}

          {/* 串行依赖 */}
          <g className="deps">
            <path d="M264 188 L348 188" />
            <path d="M552 188 L636 188" />
          </g>

          {/* 第一幕的疑问 */}
          {ASKS.map((q, i) => (
            <text key={q} className={`ask a${i + 1}`} x={[162, 450, 738][i]} y={128} textAnchor="middle">
              {q}
            </text>
          ))}

          {/* 审核中：只有会走人工审的那一端卡在这里 */}
          <g className="review">
            <circle cx="738" cy="222" r="17" />
            <path d="M738 213 l0 9 l6 4" />
          </g>

          {/* 人的光标：全片两次——排顺序、卡住时定一下 */}
          <path className="cursor" d="M0 0 l0 22 l6 -5 l4 9 l5 -3 l-4 -9 l7 0 z" />
        </svg>
      </div>

      <p className="caption" aria-live="polite">
        {CAPTIONS[Math.min(phase, PHASES)]}
      </p>

      {phase >= PHASES && (
        <button className="replay" type="button" onClick={() => setPhase(1)}>
          重看
        </button>
      )}
    </div>
  )
}
