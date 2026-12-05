import './StatusBoard.css'
import data from './data/versions.json'

// 产品状态：整体版本 + 五个组件各自走到哪一步。数据与 Lite 同源。
const STAGES = ['设计', '骨架', '预览', '上线']

type Part = { name: string; scope: string; ver: string; stage: number }
const { product, parts } = data as { product: string; parts: Part[] }

const COL_X = 400
const COL_W = 112
const COL_GAP = 8
const ROW_Y = 150
const ROW_H = 46

export default function StatusBoard() {
  return (
    <div
      className="board"
      role="img"
      aria-label="产品状态：整体版本 v0.1.0；官网已上线，工作台、服务端与 Lite 到了预览，命令行还在骨架阶段"
    >
      <svg viewBox="0 0 960 398">
        <g className="ver">
          <rect x="0" y="8" width="268" height="104" rx="18" />
          <text className="verLabel" x="26" y="46">产品版本</text>
          <text className="verNum" x="24" y="90">v{product}</text>
        </g>

        {STAGES.map((s, i) => (
          <text key={s} className="head" x={COL_X + i * (COL_W + COL_GAP) + COL_W / 2} y="52" textAnchor="middle">
            {s}
          </text>
        ))}

        {parts.map((p, i) => {
          const y = ROW_Y + i * ROW_H
          return (
            <g key={p.scope} className={`row r${i + 1}`} style={{ animationDelay: `${0.2 + i * 0.14}s` }}>
              <text className="partName" x="0" y={y + 6}>{p.name}</text>
              <text className="partVer" x="150" y={y + 6}>{p.ver}</text>
              {STAGES.map((_, j) => (
                <rect
                  key={j}
                  className={j < p.stage ? 'seg on' : 'seg'}
                  x={COL_X + j * (COL_W + COL_GAP)}
                  y={y - 6}
                  width={COL_W}
                  height="18"
                  rx="9"
                  style={{ transitionDelay: `${0.3 + i * 0.14 + j * 0.06}s` }}
                />
              ))}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
