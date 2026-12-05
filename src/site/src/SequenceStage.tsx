import { useEffect, useRef, useState } from 'react'
import './SequenceStage.css'

// 镜头语言演示：五幕，讲「帮你编排发布顺序，并在顺序上做决定」
const CAPTIONS = ['', '散着', '排一遍', '快的先，慢的压轴', '这一下，你点', '收成一条策略']
const PHASES = 5
const DUR = 1900

export default function SequenceStage() {
  const [phase, setPhase] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  // 进入视口才开演；不走动画时直接停在末幕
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
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // 幕间推进：只在演出中挂定时器
  useEffect(() => {
    if (phase < 1 || phase >= PHASES) return
    const id = window.setTimeout(() => setPhase((p) => p + 1), DUR)
    return () => window.clearTimeout(id)
  }, [phase])

  const done = phase >= PHASES

  return (
    <div className="stage" data-phase={phase} ref={box}>
      <div
        className="stageInner"
        role="img"
        aria-label="演示：散乱的渠道被编排成一条顺序——预览版先行、候选版跟上、正式版等你点头、里程碑压轴，最后收成一条可调的策略"
      >
        <div className="camera">
          <div className="chaos" aria-hidden="true">
            <span className="chip c1">预览</span>
            <span className="chip c2">里程碑</span>
            <span className="chip c3">候选</span>
            <span className="chip c4">正式</span>
            <span className="chip c5">渠道</span>
          </div>

          <div className="line" aria-hidden="true">
            <i className="rail" />
            <i className="progress" />
            <span className="node n1">预览</span>
            <span className="node n2">候选</span>
            <span className="node n3 held">正式</span>
            <span className="node n4 slow">里程碑</span>
            <i className="dragDot" />
          </div>
        </div>
      </div>

      <p className="caption" aria-live="polite">
        {CAPTIONS[Math.min(phase, PHASES)]}
      </p>

      {done && (
        <button className="replay" type="button" onClick={() => setPhase(1)}>
          重看
        </button>
      )}
    </div>
  )
}
