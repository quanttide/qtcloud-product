import './App.css'

// 首屏：主张 → 收束对比 → 建议 → 四道门。文案以 docs/intro 为事实源，视觉规则见 docs/dev-guide/visual-language.md
function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="brand">量潮产品云</p>
        <h1>发布不该每次都从头想一遍。</h1>
        <p className="lede">
          该判断的，想清楚一次就够：怎么排、什么时候自动往前、哪一步要你点头——都是你定的。
          改一条规则就生效，不用从头再发一遍。
        </p>
      </header>

      <section className="shift" aria-label="从每次重想到说一次">
        <div className="before">
          <h2>过去，每一次都要重想</h2>
          <ul>
            <li>这一版该不该发</li>
            <li>发给谁</li>
            <li>重要节点要不要花这份力气</li>
            <li>出了问题该找谁</li>
            <li>上次那条规矩到底为什么定的</li>
          </ul>
        </div>

        <div className="arrow" aria-hidden="true">→</div>

        <div className="after">
          <h2>现在，说一次，它照着做</h2>
          <div className="dials">
            <div className="dial">
              <span className="cond">预览版满一天、没出问题</span>
              <span className="knob">自动往前</span>
            </div>
            <div className="dial held">
              <span className="cond">正式版</span>
              <span className="knob">等你点头</span>
            </div>
            <div className="dial">
              <span className="cond">重要节点</span>
              <span className="knob">按你说的走</span>
            </div>
          </div>
        </div>
      </section>

      <section className="advice" aria-label="它会这样提醒">
        <span className="tag">它会这样提醒你</span>
        <p>建议这一版先发预览版，观察一天再动正式版。</p>
      </section>

      <section className="doors" aria-label="从哪进入">
        <h2>手上只有几十秒，从这里进去</h2>
        <ul>
          <li>
            <h3>手机上瞄一眼</h3>
            <p>发出去没有、有没有事在等我。</p>
            <span className="soon">即将开放</span>
          </li>
          <li>
            <h3>审计划、批准与回退</h3>
            <p>看这一版在各渠道怎么变，再决定发不发。</p>
            <span className="soon">即将开放</span>
          </li>
          <li>
            <h3>让 AI 或脚本跑</h3>
            <p>起草计划、跑检查；执行留给人。</p>
            <span className="soon">即将开放</span>
          </li>
          <li>
            <h3>接进你自己的系统</h3>
            <p>发布库存与结果的只读接口。</p>
            <span className="soon">即将开放</span>
          </li>
        </ul>
      </section>

      <footer>发布这一环，交给量潮产品云。</footer>
    </main>
  )
}

export default App
