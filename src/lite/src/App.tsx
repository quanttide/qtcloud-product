import { useEffect, useState } from 'react'
import './App.css'

// lite 是餐厅：只画两级关系，不做第二份说明。
// 一级「门店与中央厨房」＝产品之间的关系；二级「餐厅与后厨」＝一家门店内部的组成关系。
// 两幅图里没有文案段落：位置、连线、箭头本身就是内容，标签只标名字与角色。
// 这是壳，不随某一版的说法变——四朵云各治什么混乱、配方怎么流转、客户是谁，都是暂定表述，不画进来。
// 货架补的是另一件事：这一层具体在哪个地址。两层与图上同名，每层内都是标准的 site / docs / lite / studio。

const STORES = ['量潮数据', '量潮课堂', '量潮咨询', '量潮云']
const CLOUDS = ['数据云', '编程云', 'DevOps 云', '产品云', '…']

const PILL_W = 74
const PILL_GAP = 9

// 货架：域名是这一页的正文（出口地址），逐个实测过才写进来。
// 四个端位缺一个就留空位写 —— 不猜地址、不放假链接；这里不放版本、阶段与排期，那些在工作台。
type Hosts = { site: string; docs: string | null; lite: string; studio: string | null }
type Entry = { name: string; hosts: Hosts }

const SLOTS: (keyof Hosts)[] = ['site', 'docs', 'lite', 'studio']

const SHELF: { band: string; items: Entry[] }[] = [
  {
    band: '门店',
    items: [
      { name: '量潮数据', hosts: { site: 'data.quanttide.com', docs: 'docs.data.quanttide.com', lite: 'lite.data.quanttide.com', studio: 'studio.data.quanttide.com' } },
      { name: '量潮课堂', hosts: { site: 'class.quanttide.com', docs: 'docs.class.quanttide.com', lite: 'lite.class.quanttide.com', studio: 'studio.class.quanttide.com' } },
      { name: '量潮咨询', hosts: { site: 'consult.quanttide.com', docs: 'docs.consult.quanttide.com', lite: 'lite.consult.quanttide.com', studio: 'studio.consult.quanttide.com' } },
      { name: '量潮云', hosts: { site: 'cloud.quanttide.com', docs: 'docs.cloud.quanttide.com', lite: 'lite.cloud.quanttide.com', studio: 'studio.cloud.quanttide.com' } },
    ],
  },
  {
    band: '中央厨房',
    items: [
      { name: '数据云', hosts: { site: 'data.cloud.quanttide.com', docs: 'docs.data.cloud.quanttide.com', lite: 'lite.data.cloud.quanttide.com', studio: 'studio.data.cloud.quanttide.com' } },
      { name: '编程云', hosts: { site: 'code.cloud.quanttide.com', docs: null, lite: 'lite.code.cloud.quanttide.com', studio: null } },
      { name: 'DevOps 云', hosts: { site: 'devops.cloud.quanttide.com', docs: null, lite: 'lite.devops.cloud.quanttide.com', studio: 'studio.devops.cloud.quanttide.com' } },
      { name: '产品云', hosts: { site: 'product.cloud.quanttide.com', docs: null, lite: 'lite.product.cloud.quanttide.com', studio: 'studio.product.cloud.quanttide.com' } },
    ],
  },
]

const countBand = (band: { items: Entry[] }) =>
  band.items.reduce((n, e) => n + SLOTS.filter((s) => e.hosts[s]).length, 0)
const SHELF_TOTAL = SHELF.reduce((n, b) => n + countBand(b), 0)

// 两页：架构（两幅关系图）/ 清单（两层货架）。底部两个标签切换，顶上一行写当前页。
type Tab = 'arch' | 'list'

const TABS: { id: Tab; label: string }[] = [
  { id: 'arch', label: '架构' },
  { id: 'list', label: '清单' },
]

/** 标签图标：架构两上一箭头（与图上同构），清单三行 */
function TabIcon({ id }: { id: Tab }) {
  if (id === 'arch') {
    return (
      <svg className="tabIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="4" y="4" width="16" height="5" rx="1.5" />
        <rect x="4" y="15" width="16" height="5" rx="1.5" />
        <path d="M12 11.5v3M10.4 12.6 12 11l1.6 1.6" />
      </svg>
    )
  }
  return (
    <svg className="tabIcon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="5.5" cy="7" r="1.3" />
      <circle cx="5.5" cy="12" r="1.3" />
      <circle cx="5.5" cy="17" r="1.3" />
      <path d="M9.5 7h10M9.5 12h10M9.5 17h10" />
    </svg>
  )
}

/** 一级：门店在上，中央厨房在下，箭头朝上＝供货上架 */
function Stores({ selected, onSelect }: { selected: string | null; onSelect: (name: string) => void }) {
  return (
    <svg
      className="diagram"
      viewBox="0 0 352 210"
      role="img"
      aria-label="门店与中央厨房：量潮数据、量潮课堂、量潮咨询、量潮云 在上一层，数据云、编程云、DevOps 云、产品云 在下一层，箭头由下向上"
    >
      <rect className="band" x="0" y="6" width="352" height="64" rx="12" />
      <text className="bandName" x="14" y="24">门店</text>
      {STORES.map((name, i) => {
        const x = 14 + i * (PILL_W + PILL_GAP)
        const on = selected === name
        return (
          <g
            key={name}
            className={on ? 'node on' : 'node'}
            tabIndex={0}
            role="button"
            aria-pressed={on}
            onClick={() => onSelect(name)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(name)
            }}
          >
            <rect className="pill" x={x} y={32} width={PILL_W} height={26} rx={13} />
            <text className="pillText" x={x + PILL_W / 2} y={49} textAnchor="middle">
              {name}
            </text>
          </g>
        )
      })}

      {STORES.map((name, i) => {
        const cx = 14 + i * (PILL_W + PILL_GAP) + PILL_W / 2
        return (
          <g key={`up-${name}`} className="flow">
            <line x1={cx} y1={106} x2={cx} y2={80} />
            <path d={`M${cx - 4} 86 L${cx} 77 L${cx + 4} 86`} />
          </g>
        )
      })}

      <rect className="band" x="0" y="128" width="352" height="64" rx="12" />
      <text className="bandName" x="14" y="146">中央厨房</text>
      {CLOUDS.map((name, i) => {
        const x = 14 + i * 68
        const known = name !== '…'
        const on = selected === name
        if (!known) {
          return (
            <g key={name} className="node quiet">
              <rect className="pill" x={x} y={154} width={62} height={26} rx={13} />
              <text className="pillText" x={x + 31} y={171} textAnchor="middle">
                {name}
              </text>
            </g>
          )
        }
        return (
          <g
            key={name}
            className={on ? 'node on' : 'node'}
            tabIndex={0}
            role="button"
            aria-pressed={on}
            onClick={() => onSelect(name)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(name)
            }}
          >
            <rect className="pill" x={x} y={154} width={62} height={26} rx={13} />
            <text className="pillText" x={x + 31} y={171} textAnchor="middle">
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** 二级：一家门店的内部——店招带人进餐厅，后厨在后面做，事实只在一处 */
function Inside({ store }: { store: string | null }) {
  return (
    <figure className="fig">
      <svg
        className="diagram"
        viewBox="0 0 340 196"
        role="img"
        aria-label="一家门店内部：site 店招通向 lite 餐厅，studio 后厨从后面供餐，cli 给 AI 取货，四者共用 provider 的事实"
      >
        <rect className="band" x="0" y="14" width="340" height="56" rx="12" />
        <g className="node quiet">
          <rect className="pill" x="12" y="30" width="78" height="30" rx="15" />
          <text className="pillText" x="51" y="43" textAnchor="middle">site</text>
          <text className="roleText" x="51" y="54" textAnchor="middle">店招</text>
        </g>
        <g className="flow">
          <line x1="94" y1="45" x2="124" y2="45" />
          <path d="M118 41 L127 45 L118 49" />
        </g>
        <g className="node on">
          <rect className="pill" x="130" y="30" width="104" height="30" rx="15" />
          <text className="pillText" x="182" y="43" textAnchor="middle">lite</text>
          <text className="roleText" x="182" y="54" textAnchor="middle">餐厅</text>
        </g>

        <g className="flow">
          <line x1="182" y1="94" x2="182" y2="66" />
          <path d="M178 72 L182 63 L186 72" />
        </g>
        <g className="node">
          <rect className="pill" x="130" y="96" width="104" height="30" rx="15" />
          <text className="pillText" x="182" y="109" textAnchor="middle">studio</text>
          <text className="roleText" x="182" y="120" textAnchor="middle">后厨</text>
        </g>

        <g className="flow">
          <line x1="286" y1="150" x2="286" y2="128" />
          <path d="M282 134 L286 125 L290 134" />
        </g>
        <g className="node quiet">
          <rect className="pill" x="248" y="96" width="76" height="30" rx="15" />
          <text className="pillText" x="286" y="109" textAnchor="middle">cli</text>
          <text className="roleText" x="286" y="120" textAnchor="middle">给 AI</text>
        </g>

        <rect className="band solid" x="0" y="150" width="340" height="34" rx="12" />
        <text className="pillText soft" x="170" y="171" textAnchor="middle">provider · 事实只存一份</text>
      </svg>
      <figcaption>
        <span className="cap">餐厅与后厨</span>
        <span className="capSub">{store ? `产品之内 · ${store}` : '产品之内'}</span>
      </figcaption>
    </figure>
  )
}

/** 货架：两层与图上同名，每层内四个端位。域名就是可点的正文 */
function Shelf({ selected }: { selected: string | null }) {
  return (
    <figure className="fig shelf">
      <div className="shelfBands">
        {SHELF.map((band) => (
          <section className="shelfBand" key={band.band}>
            <h2 className="bandHead">
              <span className="bandTitle">{band.band}</span>
              <span className="bandCount">{countBand(band)} 个入口</span>
            </h2>
            <ul className="shelfList">
              {band.items.map((item) => (
                <li
                  className={selected === item.name ? 'entry on' : 'entry'}
                  key={item.name}
                  data-entry={item.name}
                >
                  <span className="entryName">{item.name}</span>
                  <dl className="slots">
                    {SLOTS.map((slot) => {
                      const host = item.hosts[slot]
                      return (
                        <div className="slot" key={slot}>
                          <dt>{slot}</dt>
                          <dd>
                            {host ? (
                              <a href={`https://${host}`} target="_blank" rel="noreferrer noopener">
                                {host}
                              </a>
                            ) : (
                              <span className="none" aria-label={`${slot} 未开`}>
                                —
                              </span>
                            )}
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <figcaption>
        <span className="cap">货架</span>
        <span className="capSub">
          两层 · {SHELF_TOTAL} 个入口
        </span>
      </figcaption>
    </figure>
  )
}

function App() {
  const [tab, setTab] = useState<Tab>('arch')
  const [store, setStore] = useState<string | null>(null)

  // 点图上任一层的节点：记下这一家，切到清单时它那一块加重并滚到眼前，其余入口一个都不筛掉
  const select = (name: string) => setStore(name)

  useEffect(() => {
    if (tab !== 'list' || !store) return
    document.querySelector(`[data-entry="${store}"]`)?.scrollIntoView?.({ block: 'nearest' })
  }, [tab, store])

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="topTitle">{tab === 'arch' ? '架构' : '清单'}</h1>
      </header>

      <main className="page">
        {tab === 'arch' ? (
          <>
            <figure className="fig">
              <Stores selected={store} onSelect={select} />
              <figcaption>
                <span className="cap">门店与中央厨房</span>
                <span className="capSub">产品之间</span>
              </figcaption>
            </figure>
            <Inside store={store} />
          </>
        ) : (
          <Shelf selected={store} />
        )}
      </main>

      <nav className="tabbar" aria-label="切换页面">
        {TABS.map((t) => (
          <button
            type="button"
            key={t.id}
            className="tab"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}
          >
            <TabIcon id={t.id} />
            <span className="tabLabel">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
