import './App.css'
import release from './data/release.json'
import versions from './data/versions.json'

// 手机上只回答一个问题：最近一版发得怎么样。没有按钮。
type Station = { no: string; name: string; state: string; at: string | null }
type Part = { name: string; scope: string; ver: string; stage: number }

const STATE_TEXT: Record<string, string> = { done: '已发', waiting: '等人审', pending: '未发' }
const STAGES = ['设计', '骨架', '预览', '上线']

const rel = release as { updatedAt: string; version: string; stations: Station[]; note: string }
const ver = versions as { generatedAt: string; product: string; parts: Part[] }

const day = (iso: string) => iso.slice(0, 10)

function App() {
  return (
    <main className="page">
      <header className="head">
        <p className="eyebrow">最近一版</p>
        <h1>{rel.version}</h1>
        <p className="seen">截至 {rel.updatedAt}</p>
      </header>

      <ol className="stations">
        {rel.stations.map((s) => (
          <li key={s.no} className={`st ${s.state}`}>
            <span className="no">{s.no}</span>
            <span className="nm">{s.name}</span>
            <span className="badge">{STATE_TEXT[s.state] ?? s.state}</span>
            <span className="at">{s.at ?? '—'}</span>
          </li>
        ))}
      </ol>

      <p className="note">{rel.note}</p>

      <section className="versions">
        <h2>各组件版本</h2>
        <ul>
          {ver.parts.map((p) => (
            <li key={p.scope}>
              <span className="pname">{p.name}</span>
              <span className="pver">{p.ver}</span>
              <span className="pstage">{STAGES[Math.max(0, p.stage - 1)]}</span>
            </li>
          ))}
        </ul>
        <p className="seen">截至 {day(ver.generatedAt)}</p>
      </section>

      <footer>要看细节、要动手，去工作台。</footer>
    </main>
  )
}

export default App
