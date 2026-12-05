import { useEffect, useRef, useState } from 'react'
import './ReleaseEngine.css'

// 我们的发布顺序：0 出制品 → 1 Web 上线 → 2.1 FlatPark 人工审 → 2.2 Snap
const CAPTIONS = [
  '',
  '先出这一版',
  'Web 先上：自家官网，最快',
  '再走 Linux 这条线',
  '先过人工审这一关',
  '最后上 Snap，四端都在线',
]
const PHASES = 5
const DUR = 2300

export default function ReleaseEngine() {
  const [phase, setPhase] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  // 整页只有这一个东西：进页面就开演，不用等滚动
  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const id = window.setTimeout(() => setPhase(still ? PHASES : 1), 500)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    if (phase < 1 || phase >= PHASES) return
    const id = window.setTimeout(() => setPhase((p) => p + 1), DUR)
    return () => window.clearTimeout(id)
  }, [phase])

  return (
    <div className="engine" data-phase={phase} ref={box}>
      <div
        className="canvas"
        role="img"
        aria-label="我们的一步步发布：第 0 站出制品；第 1 站 Web 直接上线官网；第 2.1 站过 FlatPark 人工审；第 2.2 站上 Snap；四端全部在线"
      >
        <svg viewBox="0 0 920 392">
          {/* 0 站：制品 */}
          <g className="st s0">
            <rect className="card" x="24" y="176" width="190" height="92" rx="16" />
            <text className="idx" x="46" y="206">0</text>
            <text className="name" x="119" y="212" textAnchor="middle">GitHub Release</text>
            <text className="meta" x="119" y="238" textAnchor="middle">这一版已经打包好</text>
            <circle className="dot" cx="119" cy="256" r="7" />
          </g>

          {/* 连线 */}
          <path className="wire w1" d="M214 200 C280 200, 300 122, 366 122" />
          <path className="wire w2" d="M214 244 C280 244, 300 302, 366 302" />
          <path className="wire w3" d="M556 302 L672 302" />

          {/* 1 站：Web（优先） */}
          <g className="st s1">
            <rect className="card" x="366" y="76" width="190" height="92" rx="16" />
            <text className="idx" x="388" y="106">1</text>
            <text className="name" x="461" y="112" textAnchor="middle">官网</text>
            <text className="meta" x="461" y="138" textAnchor="middle">自己发，直接上线</text>
            <circle className="dot" cx="461" cy="156" r="7" />
          </g>

          {/* 2.1 站：FlatPark（人工审） */}
          <g className="st s21">
            <rect className="card" x="366" y="256" width="190" height="92" rx="16" />
            <text className="idx" x="388" y="286">2.1</text>
            <text className="name" x="461" y="292" textAnchor="middle">FlatPark</text>
            <text className="meta" x="461" y="318" textAnchor="middle">真人审一遍</text>
            <circle className="dot" cx="461" cy="336" r="7" />
            <g className="wait">
              <circle cx="461" cy="302" r="0" />
            </g>
          </g>

          {/* 2.2 站：Snap（快审） */}
          <g className="st s22">
            <rect className="card" x="672" y="256" width="190" height="92" rx="16" />
            <text className="idx" x="694" y="286">2.2</text>
            <text className="name" x="767" y="292" textAnchor="middle">Snap</text>
            <text className="meta" x="767" y="318" textAnchor="middle">机器审，最快</text>
            <circle className="dot" cx="767" cy="336" r="7" />
          </g>

          {/* 人工审的转圈：只在 2.1 等着时出现 */}
          <g className="review">
            <circle cx="461" cy="292" r="22" />
          </g>

          {/* 人的光标：只在这一站出现一次 */}
          <path className="cursor" d="M0 0 l0 20 l5 -4 l4 8 l4 -2 l-4 -8 l6 0 z" />
        </svg>
      </div>

      <p className="caption" aria-live="polite">
        {CAPTIONS[Math.min(phase, PHASES)]}
      </p>

      {phase >= PHASES && (
        <button className="replay" type="button" onClick={() => setPhase(1)}>
          再看一遍
        </button>
      )}
    </div>
  )
}
