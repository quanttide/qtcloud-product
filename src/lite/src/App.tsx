import { useEffect, useState } from 'react'
import './App.css'
import products from './data/products.json'
import versions from './data/versions.json'
import release from './data/release.json'

// 渐进式披露 + 视觉优先：环 → 阶梯 → 轨道。一页一个视觉重点。
type Part = { name: string; scope: string; ver: string; stage: number }
type Station = { no: string; name: string; state: string; at: string | null }
type Product = { id: string; name: string }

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

/** 第一层的视觉重点：一个环，弧长就是这一版走了几站 */
function Ring({ done, total }: { done: number; total: number }) {
  const r = 17
  const c = 2 * Math.PI * r
  const filled = (done / total) * c
  return (
    <svg className="ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle className="ringBase" cx="22" cy="22" r={r} />
      <circle
        className="ringArc"
        cx="22"
        cy="22"
        r={r}
        strokeDasharray={`${filled} ${c}`}
        transform="rotate(-90 22 22)"
      />
    </svg>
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
              <span className="nm">{p.name}</span>
              <Ring done={doneCount} total={rel.stations.length} />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function ProductDetail({ product }: { product: Product }) {
  const top = Math.max(...ver.parts.map((p) => p.stage))
  return (
    <>
      <a className="back" href="#/" aria-label="返回产品">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{product.name}</h1>
      </header>

      {/* 第二层的视觉重点：阶梯。柱高就是走到哪一步 */}
      <div className="stairs" role="img" aria-label="各组件进度：官网已上线，工作台、服务端与 Lite 在预览，命令行在骨架">
        {ver.parts.map((p) => (
          <div className="col" key={p.scope}>
            <div className="barWrap">
              <div className="bar" style={{ height: `${(p.stage / top) * 100}%` }} />
            </div>
            <span className="cname">{p.name}</span>
          </div>
        ))}
      </div>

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
      </header>

      {/* 第三层的视觉重点：轨道。走到哪一站，圆点就实到哪一站 */}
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
