import './App.css'
import data from './data/products.json'

// 手机上只回答一个问题：现在是什么状态。没有按钮，没有操作。
const STAGES = ['设计', '骨架', '预览', '上线']

type Part = { name: string; scope: string; ver: string; stage: number }
const { product, parts, generatedAt } = data as {
  product: string
  parts: Part[]
  generatedAt: string
}

const seen = new Date(generatedAt)
const seenText = `${seen.getFullYear()}-${String(seen.getMonth() + 1).padStart(2, '0')}-${String(
  seen.getDate(),
).padStart(2, '0')}`

function App() {
  return (
    <main className="page">
      <header className="head">
        <p className="eyebrow">量潮产品云</p>
        <h1>{product}</h1>
        <p className="seen">截至 {seenText}</p>
      </header>

      <ul className="parts">
        {parts.map((p) => (
          <li key={p.scope}>
            <div className="line">
              <span className="pname">{p.name}</span>
              <span className="pver">{p.ver}</span>
            </div>
            <div className="track" aria-label={`${p.name}：${STAGES[p.stage - 1] ?? '设计'}`}>
              {STAGES.map((s, i) => (
                <span key={s} className={i < p.stage ? 'seg on' : 'seg'} />
              ))}
            </div>
            <p className="stage">{STAGES[Math.max(0, p.stage - 1)]}</p>
          </li>
        ))}
      </ul>

      <footer>要看细节、要动手，去工作台。</footer>
    </main>
  )
}

export default App
