import { useState } from 'react'
import './App.css'

// lite 是餐厅：只画两级关系，不做第二份说明。
// 一级「门店与中央厨房」＝产品之间的关系；二级「餐厅与后厨」＝一家门店内部的组成关系。
// 两幅图里没有文案段落：位置、连线、箭头本身就是内容，标签只标名字与角色。
// 这是壳，不随某一版的说法变——四朵云各治什么混乱、配方怎么流转、客户是谁，都是暂定表述，不画进来。

const STORES = ['量潮数据', '量潮课堂', '量潮咨询', '量潮云']
const CLOUDS = ['数据云', '编程云', 'DevOps 云', '产品云', '…']

const PILL_W = 74
const PILL_GAP = 9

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
        return (
          <g key={name} className="node quiet">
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
function Inside() {
  return (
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
  )
}

function App() {
  const [store, setStore] = useState<string | null>(null)

  return (
    <main className="page">
      <figure className="fig">
        <Stores selected={store} onSelect={setStore} />
        <figcaption>
          <span className="cap">门店与中央厨房</span>
          <span className="capSub">产品之间</span>
        </figcaption>
      </figure>

      <figure className="fig">
        <Inside />
        <figcaption>
          <span className="cap">餐厅与后厨</span>
          <span className="capSub">{store ? `产品之内 · ${store}` : '产品之内'}</span>
        </figcaption>
      </figure>
    </main>
  )
}

export default App
