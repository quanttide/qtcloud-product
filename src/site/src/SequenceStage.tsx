import { useEffect, useRef, useState } from 'react'
import './SequenceStage.css'

// 一条发布旅程：断的 → 连成一条 → 机器往前 → 只剩你点一下 → 省心
const SEGS = [
  { key: 'preview', label: '预览', x: 80, w: 170, q: '这版发不发' },
  { key: 'candidate', label: '候选', x: 258, w: 170, q: '发给谁' },
  { key: 'stable', label: '正式', x: 436, w: 190, q: '要不要我点头' },
  { key: 'milestone', label: '里程碑', x: 634, w: 186, q: '出了问题找谁' },
]

const CAPTIONS = ['', '每一次，都要重想一遍', '这一次，把规矩说清', '之后它自己往前', '只剩这一下', '这一次，只花一下']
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
        aria-label="一条发布旅程的五幕：一堆断开的渠道与疑问，被一句话连成一条顺序；之后它自己往前推，到正式版停下等你点一下；点完走到底，这一次你只花了一下"
      >
        <svg className="road" viewBox="0 0 900 300">
          {/* 轴底 */}
          <line className="axis" x1="80" y1="170" x2="840" y2="170" />

          {/* 已经走完的部分 */}
          <line className="done" x1="80" y1="170" x2="80" y2="170" />

          {/* 四段渠道 */}
          {SEGS.map((s, i) => (
            <g key={s.key} className={`seg s${i + 1}${s.key === 'stable' ? ' held' : ''}`}>
              <rect x={s.x} y={158} width={s.w} height={24} rx={12} />
              <circle cx={s.x + s.w / 2} cy={170} r={7} />
              <text x={s.x + s.w / 2} y={212} textAnchor="middle" className="segLabel">
                {s.label}
              </text>
            </g>
          ))}

          {/* 第一幕的疑问：它们是碎片的来源 */}
          {SEGS.map((s, i) => (
            <text key={`q${i}`} x={s.x + s.w / 2} y={112} textAnchor="middle" className={`ask a${i + 1}`}>
              {s.q}
            </text>
          ))}

          {/* 终点：发出去了 */}
          <g className="outlet">
            <circle cx="866" cy="170" r="12" />
            <path d="M860 170 l4 5 l8 -10" />
          </g>

          {/* 人的光标：整片只在两处出现 */}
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
