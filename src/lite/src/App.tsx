import { useEffect, useState } from 'react'
import './App.css'
import products from './data/products.json'
import versions from './data/versions.json'
import release from './data/release.json'

// 渐进式披露：一层一个结论 + 一个视觉重点，基本信息照样给
type Part = { name: string; scope: string; ver: string; stage: number }
type Station = { no: string; name: string; state: string; at: string | null }
type Product = { id: string; name: string }

const STAGES = ['设计', '骨架', '预览', '上线']
const STATE_TEXT: Record<string, string> = { done: '已发', waiting: '等人审', pending: '未发' }

const ver = versions as { generatedAt: string; product: string; parts: Part[] }
const rel = release as { updatedAt: string; version: string; stations: Station[]; note: string }
const list = products as Product[]

function useRoute() {
  const read = () => window.location.hash || '#/'
  const [hash, setHash] = useState(read)
  useEffect(() => {
    const onHash = () => setHash(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return hash
}

const doneCount = rel.stations.filter((s) => s.state === 'done').length
const total = rel.stations.length

/** 每一层的结论：一句话，说这一层看下来是什么结果 */
const productVerdict = `已发 ${doneCount} 站，还差 ${total - doneCount} 站`
const partsVerdict = (() => {
  const top = Math.max(...ver.parts.map((p) => p.stage))
  const bottom = Math.min(...ver.parts.map((p) => p.stage))
  if (top === bottom) return `五个组件都在${STAGES[top - 1]}`
  const hi = ver.parts.filter((p) => p.stage === top).map((p) => p.name).join('、')
  const lo = ver.parts.filter((p) => p.stage === bottom).map((p) => p.name).join('、')
  return `${hi}已${STAGES[top - 1]}；${lo}还在${STAGES[bottom - 1]}`
})()

function Ring({ done, total: all }: { done: number; total: number }) {
  const r = 17
  const c = 2 * Math.PI * r
  return (
    <svg className="ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle className="ringBase" cx="22" cy="22" r={r} />
      <circle
        className="ringArc"
        cx="22"
        cy="22"
        r={r}
        strokeDasharray={`${(done / all) * c} ${c}`}
        transform="rotate(-90 22 22)"
      />
    </svg>
  )
}

/** 四点阵：走到第几段就实到第几段，横向排开就是一条可扫的线 */
function Dots({ stage }: { stage: number }) {
  return (
    <span className="dots" aria-hidden="true">
      {STAGES.map((s, i) => (
        <i key={s} className={i < stage ? 'on' : ''} />
      ))}
    </span>
  )
}

function ProductList() {
  return (
    <>
      <header className="head">
        <h1>产品</h1>
      </header>
      <ul className="plist">
        {list.map((p) => (
          <li key={p.id}>
            <a href={`#/p/${p.id}`}>
              <span className="body">
                <span className="nm">{p.name}</span>
                <span className="verdict">{productVerdict}</span>
              </span>
              <Ring done={doneCount} total={total} />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function ProductDetail({ product }: { product: Product }) {
  return (
    <>
      <a className="back" href="#/" aria-label="返回产品">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{product.name}</h1>
        <p className="verdict big">{partsVerdict}</p>
      </header>

      <ul className="parts">
        {ver.parts.map((p) => (
          <li key={p.scope}>
            <span className="nm">{p.name}</span>
            <span className="pver">{p.ver}</span>
            <Dots stage={p.stage} />
            <span className={`pstage s${p.stage}`}>{STAGES[p.stage - 1]}</span>
          </li>
        ))}
      </ul>

      <a className="next" href={`#/p/${product.id}/release`}>
        <span className="nextLabel">发布情况</span>
        <span className="nextArrow" aria-hidden="true">›</span>
      </a>
    </>
  )
}

function ReleaseInfo({ product }: { product: Product }) {
  return (
    <>
      <a className="back" href={`#/p/${product.id}`} aria-label="返回产品结构">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{rel.version}</h1>
        <p className="verdict big">{rel.note}</p>
      </header>

      <ol className="track">
        {rel.stations.map((s) => (
          <li key={s.no} className={`stop ${s.state}`}>
            <span className="node">
              {s.state === 'done' && (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 12.5l4 4 8-9" />
                </svg>
              )}
            </span>
            <span className="nm">{s.name}</span>
            <span className="st-state">{STATE_TEXT[s.state] ?? s.state}</span>
            <span className="at">{s.at ?? '—'}</span>
          </li>
        ))}
      </ol>
      <p className="seen">截至 {rel.updatedAt}</p>
    </>
  )
}

function viewFor(hash: string) {
  const m = hash.match(/^#\/p\/([\w-]+)(\/release)?/)
  if (!m) return <ProductList />

  const product = list.find((p) => p.id === m[1])
  if (!product) {
    return (
      <>
        <a className="back" href="#/" aria-label="返回产品">
          <span aria-hidden="true">‹</span>
        </a>
        <p className="note">没有这个产品。</p>
      </>
    )
  }
  return m[2] ? <ReleaseInfo product={product} /> : <ProductDetail product={product} />
}

function App() {
  const hash = useRoute()
  return <main className="page">{viewFor(hash)}</main>
}

export default App
