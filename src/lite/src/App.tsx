import { useEffect, useState } from 'react'
import './App.css'
import products from './data/products.json'
import versions from './data/versions.json'
import release from './data/release.json'
import requirement from './data/requirement.json'
import prototype from './data/prototype.json'
import planData from './data/plan.json'

// 两级入口：产品清单 → 一个产品（结构 / 需求 / 原型 / 发布情况都在这一页）。
// 路径路由，不带 #：/ 、/products/<id>；OSS 把 404 落到 404.html（index 的副本），深链接直开可用。
type Part = { name: string; scope: string; ver: string; stage: number }
type Station = { no: string; name: string; state: string; at: string | null; url?: string }
type Product = { id: string; name: string }
type Task = { name: string; stories: string[] }
type Activity = { name: string; desc: string; tasks: Task[] }
type StoryMap = { portrait: string; activities: Activity[] }
type Screen = { name: string; view: string; url?: string }
type Proto = { ver: string; preview: string; screens: Screen[] }
type PlanPhase = { name: string; pri: 'P0' | 'P1'; note: string }
type Plan = { updatedAt: string; phases: PlanPhase[]; pending: string }
type Rel = { updatedAt: string; stations: Station[]; note: string }
type Route = { view: 'list' } | { view: 'product'; id: string }

const STAGES = ['设计', '实现', '验收', '上线']
const STATE_TEXT: Record<string, string> = { done: '已发', waiting: '等人审', pending: '未发' }

const ver = versions as { generatedAt: string; product: string; parts: Part[] }
const rels = release as Record<string, Rel>
const list = products as Product[]
const maps = requirement as Record<string, StoryMap>
const protos = prototype as Record<string, Proto>
const plans = planData as Record<string, Plan>

// 组件版本这一份眼下只记产品云自己的；需求、原型、发布站点按产品分存。
const SELF = 'qtcloud-product'

/** 站内路由：/ 清单、/products/<id> 一个产品 */
function parsePath(pathname: string): Route {
  const parts = pathname.replace(/^\//, '').split('/').filter(Boolean)
  if (parts[0] === 'products' && parts[1]) return { view: 'product', id: decodeURIComponent(parts[1]) }
  return { view: 'list' }
}

function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname))
  useEffect(() => {
    const onChange = () => setRoute(parsePath(window.location.pathname))
    window.addEventListener('popstate', onChange)
    return () => window.removeEventListener('popstate', onChange)
  }, [])
  return route
}

const doneCount = (r: Rel) => r.stations.filter((s) => s.state === 'done').length
const storyCount = (m: StoryMap) => m.activities.reduce((n, a) => n + a.tasks.reduce((k, t) => k + t.stories.length, 0), 0)
const taskCount = (m: StoryMap) => m.activities.reduce((n, a) => n + a.tasks.length, 0)

/** 每一段的结论：一句话，说这一段看下来是什么结果 */
const stationVerdict = (r: Rel) => {
  const done = doneCount(r)
  const left = r.stations.length - done
  return left > 0 ? `已发 ${done} 站，还差 ${left} 站` : `已发 ${done} 站`
}
const requirementVerdict = (m: StoryMap) =>
  `${m.activities.length} 个活动、${taskCount(m)} 个任务、${storyCount(m)} 条故事`
const prototypeVerdict = (p: Proto) => `${p.screens.length} 页，${p.ver}`
/** 页可以单开一张，也可以只是原型页里的一个锚点 */
const screenHref = (p: Proto, s: Screen) => s.url ?? `${p.preview}#${s.view}`
const partsVerdict = (() => {
  const top = Math.max(...ver.parts.map((p) => p.stage))
  const bottom = Math.min(...ver.parts.map((p) => p.stage))
  if (top === bottom) return `五个组件都在${STAGES[top - 1]}`
  const hi = ver.parts.filter((p) => p.stage === top).map((p) => p.name).join('、')
  const lo = ver.parts.filter((p) => p.stage === bottom).map((p) => p.name).join('、')
  return `${hi}已${STAGES[top - 1]}；${lo}还在${STAGES[bottom - 1]}`
})()

/** 清单上那一行：这个产品发出去了几站；没有站点事实的就不说 */
function stageVerdict(product: Product): string {
  const r = rels[product.id]
  return r ? stationVerdict(r) : '还没排发布'
}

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
            <a href={`/products/${p.id}`}>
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

/** 一段：标题 + 一句话结论 + 内容 */
function Section({ name, verdict, children }: { name: string; verdict: string; children: React.ReactNode }) {
  return (
    <section className="sec">
      <h2 className="secTitle">
        {name}
        <span className="verdict">{verdict}</span>
      </h2>
      {children}
    </section>
  )
}

function Structure() {
  return (
    <Section name="结构" verdict={partsVerdict}>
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
    </Section>
  )
}

function Requirement({ map }: { map: StoryMap }) {
  return (
    <Section name="需求" verdict={requirementVerdict(map)}>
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
    </Section>
  )
}

function Prototype({ proto }: { proto: Proto }) {
  return (
    <Section name="原型" verdict={prototypeVerdict(proto)}>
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
    </Section>
  )
}

/** 计划段：迭代计划的阶段快照，源头改了手工同步 */
function Plan({ plan }: { plan: Plan }) {
  const p0 = plan.phases.filter((p) => p.pri === 'P0').length
  return (
    <Section name="计划" verdict={`${plan.phases.length} 个阶段 · ${p0} 个 P0`}>
      <ol className="planlist">
        {plan.phases.map((p) => (
          <li key={p.name}>
            <span className={`pri ${p.pri.toLowerCase()}`}>{p.pri}</span>
            <span className="nm">{p.name}</span>
            <span className="pnote">{p.note}</span>
          </li>
        ))}
      </ol>
      <p className="pending">{plan.pending}</p>
      <p className="seen">计划 · 截至 {plan.updatedAt}</p>
    </Section>
  )
}

function Release({ rel, name }: { rel: Rel; name: string }) {
  return (
    <Section name="发布情况" verdict={rel.note}>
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
      <p className="seen">{name} · 截至 {rel.updatedAt}</p>
    </Section>
  )
}

function ProductPage({ product }: { product: Product }) {
  const rel = rels[product.id]
  const map = maps[product.id]
  const proto = protos[product.id]
  const plan = plans[product.id]
  return (
    <>
      <a className="back" href="/" aria-label="返回产品清单">
        <span aria-hidden="true">‹</span>
      </a>
      <header className="head">
        <h1>{product.name}</h1>
        <p className="verdict big">{stageVerdict(product)}</p>
      </header>

      {product.id === SELF && <Structure />}
      {map && <Requirement map={map} />}
      {proto && <Prototype proto={proto} />}
      {plan && <Plan plan={plan} />}
      {rel && <Release rel={rel} name={product.id === SELF ? ver.product : product.name} />}
    </>
  )
}

function viewFor(route: Route) {
  if (route.view === 'list') return <ProductList />

  const product = list.find((p) => p.id === route.id)
  if (!product) {
    return (
      <>
        <a className="back" href="/" aria-label="返回产品清单">
          <span aria-hidden="true">‹</span>
        </a>
        <p className="note">没有这个产品。</p>
      </>
    )
  }
  return <ProductPage product={product} />
}

function App() {
  const route = useRoute()
  return <main className="page">{viewFor(route)}</main>
}

export default App
