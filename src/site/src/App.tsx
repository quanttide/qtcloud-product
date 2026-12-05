import './App.css'
import SequenceStage from './SequenceStage'

// 首屏：动画承担叙事（编排顺序 + 顺序上的决定），文字只留主张与极短标签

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

      <SequenceStage />

      <section className="advice" aria-label="它会这样提醒">
        <span className="tag">它会这样提醒你</span>
        <p>建议先发 Snap——它审核最快；官网跟上；FlatPark 等这一版稳了再提。</p>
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
