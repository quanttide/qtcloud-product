import './App.css'

// 首屏：以图形承担表达，文字只留必要标签。文案事实源 docs/intro，视觉规范 docs/dev-guide/visual-language.md

// 左侧「散乱的重想」：位置写死，避免每次渲染抖动
const SCATTER = [
  { x: 28, y: 38, a: -22, l: 46 },
  { x: 96, y: 22, a: 14, l: 62 },
  { x: 150, y: 62, a: -8, l: 38 },
  { x: 44, y: 96, a: 34, l: 54 },
  { x: 118, y: 118, a: -30, l: 44 },
  { x: 196, y: 34, a: 12, l: 34 },
  { x: 24, y: 158, a: -14, l: 58 },
  { x: 88, y: 176, a: 20, l: 40 },
  { x: 168, y: 148, a: -26, l: 48 },
  { x: 212, y: 96, a: 8, l: 30 },
  { x: 140, y: 206, a: 16, l: 52 },
  { x: 58, y: 224, a: -18, l: 36 },
]

function Scatter() {
  return (
    <g className="scatter" aria-hidden="true">
      {SCATTER.map((s, i) => (
        <line
          key={i}
          x1={s.x}
          y1={s.y}
          x2={s.x + Math.cos((s.a * Math.PI) / 180) * s.l}
          y2={s.y + Math.sin((s.a * Math.PI) / 180) * s.l}
          strokeWidth={i % 3 === 0 ? 3 : 2}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <circle key={`d${i}`} cx={[70, 132, 186, 46][i]} cy={[136, 84, 176, 196][i]} r={i === 1 ? 6 : 4} />
      ))}
    </g>
  )
}

// 中间收束：散乱的点汇成三条轨道
const FLOWS = [
  { from: 132, to: 118, d: 'M250 96 C320 96, 350 118, 404 118' },
  { from: 70, to: 190, d: 'M250 140 C320 140, 350 190, 404 190' },
  { from: 186, to: 262, d: 'M250 180 C320 200, 350 262, 404 262' },
]

function Flows() {
  return (
    <g className="flows" aria-hidden="true">
      {FLOWS.map((f, i) => (
        <path key={i} d={f.d} strokeWidth={2} />
      ))}
    </g>
  )
}

const TRACKS = [
  { y: 118, label: '自动往前', knobX: 520 },
  { y: 190, label: '等你点头', knobX: 604, held: true },
  { y: 262, label: '按你说的', knobX: 480 },
]

function Tracks() {
  return (
    <g className="tracks">
      {TRACKS.map((t) => (
        <g key={t.label} className={`track${t.held ? ' held' : ''}`}>
          <rect x={404} y={t.y - 15} width={432} height={30} rx={15} className="rail" />
          <rect x={t.knobX} y={t.y - 15} width={132} height={30} rx={15} className="knobShape" />
          <text x={t.knobX + 66} y={t.y + 5} textAnchor="middle" className="knobText">
            {t.label}
          </text>
          <circle cx={824} cy={t.y} r={5} className="outlet" />
        </g>
      ))}
    </g>
  )
}

function Pipeline() {
  return (
    <svg className="pipeline" viewBox="0 0 860 300" role="img"
      aria-label="散乱的判断收束成三条可调轨道：自动往前、等你点头、按你说的">
      <Scatter />
      <Flows />
      <Tracks />
    </svg>
  )
}

const GATES = [
  {
    key: 'lite',
    title: '瞄一眼',
    hint: '手机',
    icon: (
      <>
        <rect x="7" y="2" width="14" height="24" rx="3" />
        <line x1="11" y1="22" x2="17" y2="22" />
      </>
    ),
  },
  {
    key: 'studio',
    title: '审与批',
    hint: '桌面',
    icon: (
      <>
        <rect x="2" y="4" width="24" height="16" rx="2" />
        <line x1="9" y1="25" x2="19" y2="25" />
        <line x1="14" y1="20" x2="14" y2="25" />
      </>
    ),
  },
  {
    key: 'cli',
    title: '让它跑',
    hint: '脚本',
    icon: (
      <>
        <rect x="2" y="3" width="24" height="20" rx="3" />
        <polyline points="8,10 12,14 8,18" />
        <line x1="14" y1="18" x2="19" y2="18" />
      </>
    ),
  },
  {
    key: 'api',
    title: '接进去',
    hint: '接口',
    icon: (
      <>
        <circle cx="12" cy="14" r="6" />
        <line x1="12" y1="2" x2="12" y2="8" />
        <line x1="12" y1="20" x2="12" y2="26" />
        <line x1="4" y1="14" x2="2" y2="14" />
        <line x1="20" y1="14" x2="22" y2="14" />
      </>
    ),
  },
]

function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="brand">量潮产品云</p>
        <h1>发布不该每次都从头想一遍。</h1>
      </header>

      <section className="visual" aria-label="散乱的判断收束成可调的轨道">
        <Pipeline />
      </section>

      <section className="advice" aria-label="它会这样提醒">
        <span className="tag">它会这样提醒你</span>
        <p>建议这一版先发预览版，观察一天再动正式版。</p>
      </section>

      <section className="doors" aria-label="从哪进入">
        <ul>
          {GATES.map((g) => (
            <li key={g.key}>
              <svg className="gateIcon" viewBox="0 0 28 28" aria-hidden="true">
                {g.icon}
              </svg>
              <strong>{g.title}</strong>
              <span className="hint">{g.hint}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer>发布这一环，交给量潮产品云。</footer>
    </main>
  )
}

export default App
