import { useEffect, useState } from 'react'
import './App.css'
import products from './data/products.json'
import versions from './data/versions.json'
import release from './data/release.json'

// 渐进式披露：产品列表 → 一个产品的结构 → 它的发布情况。一页只回答一件事。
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

function ProductList() {
  return (
    <>
      <header className="head">
        <h1>产品</h1>
      </header>
      <ul className="list">
        {list.map((p) => (
          <li key={p.id}>
            <a href={`#/p/${p.id}`}>
              <span className="nm">{p.name}</span>
              <span className="sub">
                {rel.version} · 已发 {doneCount}/{rel.stations.length} 站
              </span>
              <span className="chev" aria-hidden="true">›</span>
            </a>
          </li>
        ))}
      </ul>
      <footer>点开一个产品，看它现在到哪一步。</footer>
    </>
  )
}

function ProductDetail({ product }: { product: Product }) {
  return (
    <>
      <a className="back" href="#/">‹ 产品</a>
      <header className="head">
        <h1>{product.name}</h1>
        <p className="seen">{ver.product} · 五个组件</p>
      </header>

      <ul className="list tight">
        {ver.parts.map((p) => (
          <li key={p.scope}>
            <div className="row">
              <span className="nm">{p.name}</span>
              <span className="pver">{p.ver}</span>
              <span className="pstage">{STAGES[Math.max(0, p.stage - 1)]}</span>
            </div>
          </li>
        ))}
      </ul>

      <a className="next" href={`#/p/${product.id}/release`}>
        看发布情况
        <span aria-hidden="true">›</span>
      </a>
    </>
  )
}

function ReleaseInfo({ product }: { product: Product }) {
  return (
    <>
      <a className="back" href={`#/p/${product.id}`}>‹ {product.name}</a>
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
      <footer>要看细节、要动手，去工作台。</footer>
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
        <a className="back" href="#/">‹ 产品</a>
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
