import { useEffect, useState } from 'react'
import './ReleaseEngine.css'

// 图自己说话：确定的四站用实线，还没定先后的两端用虚线
const PHASES = 5
const DUR = 1900

export default function ReleaseEngine() {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const id = window.setTimeout(() => setPhase(still ? PHASES : 1), 450)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    if (phase < 1 || phase >= PHASES) return
    const id = window.setTimeout(() => setPhase((p) => p + 1), DUR)
    return () => window.clearTimeout(id)
  }, [phase])

  return (
    <div
      className="engine"
      data-phase={phase}
      role="img"
      aria-label="发布顺序：第 0 站 GitHub Release 出制品；第 1 站官网先上；第 2.1 站 FlatPark 真人审一遍；第 2.2 站 Snap。之后 Windows 与 Mac 都要发，但谁先谁后还没定"
    >
      <svg viewBox="0 0 968 392">
        {/* 0 站 */}
        <g className="st s0">
          <rect className="card" x="20" y="152" width="182" height="88" rx="16" />
          <text className="idx" x="40" y="182">0</text>
          <text className="name" x="111" y="200" textAnchor="middle">GitHub Release</text>
          <circle className="dot" cx="111" cy="222" r="7" />
        </g>

        {/* 确定的连线 */}
        <path className="wire w1" d="M202 178 C258 178, 250 96, 296 96" />
        <path className="wire w2" d="M202 216 C258 216, 250 296, 296 296" />
        <path className="wire w3" d="M466 296 L520 296" />

        {/* 1 站 */}
        <g className="st s1">
          <rect className="card" x="296" y="52" width="170" height="88" rx="16" />
          <text className="idx" x="316" y="82">1</text>
          <text className="name" x="381" y="100" textAnchor="middle">官网</text>
          <circle className="dot" cx="381" cy="122" r="7" />
        </g>

        {/* 2.1 站 */}
        <g className="st s21">
          <rect className="card" x="296" y="252" width="170" height="88" rx="16" />
          <text className="idx" x="316" y="282">2.1</text>
          <text className="name" x="381" y="300" textAnchor="middle">FlatPark</text>
          <circle className="dot" cx="381" cy="322" r="7" />
          <circle className="ring" cx="381" cy="300" r="30" />
        </g>

        {/* 2.2 站 */}
        <g className="st s22">
          <rect className="card" x="520" y="252" width="170" height="88" rx="16" />
          <text className="idx" x="540" y="282">2.2</text>
          <text className="name" x="605" y="300" textAnchor="middle">Snap</text>
          <circle className="dot" cx="605" cy="322" r="7" />
        </g>

        {/* 未定的两支：虚线，不给编号 */}
        <path className="ghost g1" d="M690 296 L730 296 L730 190 L756 190" />
        <path className="ghost g2" d="M730 296 L730 306 L756 306" />
        <path className="ghost g3" d="M840 228 L840 264" />
        <circle className="qmark" cx="840" cy="246" r="13" />
        <text className="qglyph" x="840" y="252" textAnchor="middle">?</text>

        <g className="st win">
          <rect className="card ghostCard" x="756" y="152" width="168" height="76" rx="14" />
          <text className="name" x="840" y="197" textAnchor="middle">Windows</text>
        </g>

        <g className="st mac">
          <rect className="card ghostCard" x="756" y="264" width="168" height="76" rx="14" />
          <text className="name" x="840" y="309" textAnchor="middle">Mac</text>
        </g>

        {/* 人只在这一处过手 */}
        <path className="cursor" d="M0 0 l0 20 l5 -4 l4 8 l4 -2 l-4 -8 l6 0 z" />
      </svg>
    </div>
  )
}
