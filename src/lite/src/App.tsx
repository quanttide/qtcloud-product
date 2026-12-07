import { useEffect, useState } from 'react'
import './App.css'
import products from './data/products.json'
import versions from './data/versions.json'
import release from './data/release.json'
import requirement from './data/requirement.json'
import prototype from './data/prototype.json'

// 渐进式披露：一层一个结论 + 一个视觉重点，基本信息照样给
type Part = { name: string; scope: string; ver: string; stage: number }
type Station = { no: string; name: string; state: string; at: string | null; url?: string }
type Product = { id: string; name: string }
type Task = { name: string; stories: string[] }
type Activity = { name: string; desc: string; tasks: Task[] }
type StoryMap = { portrait: string; activities: Activity[] }
type Screen = { name: string; view: string; url?: string }
type Proto = { ver: string; preview: string; screens: Screen[] }
type Rel = { updatedAt: string; stations: Station[]; note: string }
type Chapter = 'requirement' | 'prototype' | 'release'

const STAGES = ['设计', '实现', '验收', '上线']
const STATE_TEXT: Record<string, string> = { done: '已发', waiting: '等人审', pending: '未发' }

const ver = versions as { generatedAt: string; product: string; parts: Part[] }
const rels = release as Record<string, Rel>
const list = products as Product[]
const maps = requirement as Record<string, StoryMap>
const protos = prototype as Record<string, Proto>

// 组件版本这一份眼下只记产品云自己的；需求、原型、发布站点按产品分存。
const SELF = 'qtcloud-product'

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

const doneCount = (r: Rel) => r.stations.filter((s) => s.state === 'done').length
const storyCount = (m: StoryMap) => m.activities.reduce((n, a) => n + a.tasks.reduce((k, t) => k + t.stories.length, 0), 0)
const taskCount = (m: StoryMap) => m.activities.reduce((n, a) => n + a.tasks.length, 0)

/** 每一层的结论：一句话，说这一层看下来是什么结果 */
const stationVerdict = (r: Rel) => {
  const done = doneCount(r)
  const left = r.stations.length - done
  return left > 0 ? `已发 ${done} 站，还差 ${left} 站` : `已发 ${done} 站`
}
const requirementVerdict = (m: StoryMap) =>
  `${m.activities.length} 个活动、${taskCount(m)} 个任务、${storyCount(m)} 条故事`
const prototypeVerdict = (p: Proto) => `${p.screens.length} 页，${p.ver}`
/** 屏可以单开一页，也可以只是原型页里的一个锚点 */
const screenHref = (p: Proto, s: Screen) => s.url ?? `${p.preview}#${s.view}`

/** 第一层：这个产品发出去了几站；没有站点事实的就不说 */
function stageVerdict(product: Product): string {
  const r = rels[product.id]
  return r ? stationVerdict(r) : '还没排发布'
}

/** 第二层：组件走到哪一步；没有组件事实的就说需求与原型到哪 */
function structureVerdict(product: Product): string {
  if (product.id === SELF) return partsVerdict
  const map = maps[product.id]
  const proto = protos[product.id]
  if (map && proto) return `需求已定，原型 ${proto.screens.length} 屏`
  if (map) return '需求已定，原型还没有'
  if (proto) return `原型 ${proto.screens.length} 屏，需求还没有`
  return '还没有需求与原型'
}

/** 一个产品的层，按产品实际有的东西给：需求 → 原型 → 发布情况 */
function chaptersOf(id: string): Chapter[] {
  const out: Chapter[] = []
  if (maps[id]) out.push('requirement')
  if (protos[id]) out.push('prototype')
  if (rels[id]) out.push('release')
  return out
}

const CHAPTER_NAME: Record<Chapter, string> = { requirement: '需求', prototype: '原型', release: '发布情况' }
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
                <span className="verdict">{stageVerdict(p)}</span>
              </span>
              {rels[p.id] ? (
                <Ring done={doneCount(rels[p.id])} total={rels[p.id].stations.length} />
              ) : (
                <span className="nextArrow" aria-hidden="true">›</span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function ProductDetail({ product }: { product: Product }) {
  const self = product.id === SELF
  return (
    <>
      <a className="back" href="#/" aria-label="返回产品">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{product.name}</h1>
        <p className="verdict big">{structureVerdict(product)}</p>
      </header>

      {self && (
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
      )}

      {chaptersOf(product.id).map((c) => (
        <a key={c} className="next" href={`#/p/${product.id}/${c}`}>
          <span className="nextLabel">{CHAPTER_NAME[c]}</span>
          <span className="nextArrow" aria-hidden="true">›</span>
        </a>
      ))}
    </>
  )
}

function RequirementInfo({ product }: { product: Product }) {
  const map = maps[product.id]
  return (
    <>
      <a className="back" href={`#/p/${product.id}`} aria-label="返回产品结构">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>需求</h1>
        <p className="verdict big">{requirementVerdict(map)}</p>
      </header>

      <p className="portrait">{map.portrait}</p>

      <ol className="map">
        {map.activities.map((a) => (
          <li key={a.name} className="act">
            <span className="nm">{a.name}</span>
            {a.desc && <span className="desc">{a.desc}</span>}
            {a.tasks.map((t) => (
              <div key={t.name} className="task">
                <span className="tnm">{t.name}</span>
                <ul className="stories">
                  {t.stories.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </li>
        ))}
      </ol>

      <p className="seen">用户故事地图 · {product.name}</p>
    </>
  )
}

function PrototypeInfo({ product }: { product: Product }) {
  const proto = protos[product.id]
  return (
    <>
      <a className="back" href={`#/p/${product.id}`} aria-label="返回产品结构">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>原型</h1>
        <p className="verdict big">{prototypeVerdict(proto)}</p>
      </header>

      <ul className="parts">
        {proto.screens.map((s) => (
          <li key={s.view}>
            <a className="nm" href={screenHref(proto, s)} target="_blank" rel="noreferrer">
              {s.name}
            </a>
            <span className="pver">{s.view}</span>
          </li>
        ))}
      </ul>

      <a className="next" href={proto.preview} target="_blank" rel="noreferrer">
        <span className="nextLabel">看原型</span>
        <span className="nextArrow" aria-hidden="true">›</span>
      </a>
    </>
  )
}

function ReleaseInfo({ product }: { product: Product }) {
  const r = rels[product.id]
  return (
    <>
      <a className="back" href={`#/p/${product.id}`} aria-label="返回产品结构">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{product.id === SELF ? ver.product : product.name}</h1>
        <p className="verdict big">{r.note}</p>
      </header>

      <ol className="track">
        {r.stations.map((s) => (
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
            {s.url ? (
              <a className="at addr" href={s.url} target="_blank" rel="noreferrer">
                {s.url.replace(/^https?:\/\//, '')}
              </a>
            ) : (
              <span className="at">{s.at ?? '—'}</span>
            )}
          </li>
        ))}
      </ol>
      <p className="seen">截至 {r.updatedAt}</p>
    </>
  )
}

function viewFor(hash: string) {
  const m = hash.match(/^#\/p\/([\w-]+)(\/(requirement|prototype|release))?/)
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
  if (m[2] === '/requirement') return maps[product.id] ? <RequirementInfo product={product} /> : <NoChapter product={product} />
  if (m[2] === '/prototype') return protos[product.id] ? <PrototypeInfo product={product} /> : <NoChapter product={product} />
  return m[2] === '/release' ? <ReleaseInfo product={product} /> : <ProductDetail product={product} />
}

function NoChapter({ product }: { product: Product }) {
  return (
    <>
      <a className="back" href={`#/p/${product.id}`} aria-label="返回产品结构">
        <span aria-hidden="true">‹</span>
      </a>
      <p className="note">这一层还没有内容。</p>
    </>
  )
}

function App() {
  const hash = useRoute()
  return <main className="page">{viewFor(hash)}</main>
}

export default App
