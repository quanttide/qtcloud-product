import './App.css'

// lite 是餐厅：这一端只讲清「你是谁、能拿到什么」，不摆厨房的版本、图纸与排期。
// 页面内容以创始人在 CEO 办公室的口述为准（端位、门店与中央厨房、餐厅与厨房、配方、每朵云治哪种混乱）。
// 内部事实（组件版本、需求、原型、计划、发布轨道）在 studio，不在这一端。

type Role = { name: string; who: string; what: string }
type Pair = { left: string; right: string; chain: string }

const ROLES: Role[] = [
  { name: 'site', who: '来访的人', what: '静态宣传站，一组产品的店招：这组是什么、进去看什么' },
  { name: 'lite', who: '员工与客户', what: 'C 端，餐厅：上架的是能直接用的东西，每一份都能追到厨房里的某个配方' },
  { name: 'studio', who: '企业', what: 'B 端，厨房：照着配方加工，配方与图纸都在这里' },
  { name: 'cli', who: 'AI', what: '给 AI 取货用，照着说明抄一遍就能拿到最新数据' },
]

const PAIRS: Pair[] = [
  {
    left: '门店与中央厨房',
    right: '量潮数据、量潮课堂、量潮咨询、量潮云 是门店；一朵朵云是中央厨房',
    chain: '供货链：中央厨房按配方生产，门店把它摆出来卖',
  },
  {
    left: '餐厅与厨房',
    right: '每组里 studio 是厨房、lite 是餐厅、site 是店招',
    chain: '交付链：厨房加工，餐厅端上桌',
  },
]

const FLOW = [
  { at: '云里', what: '被写下', note: '工艺，规范固化下来的那一份' },
  { at: '门店', what: '上架', note: '商品，摆在量潮数据、课堂、咨询、云上' },
  { at: 'studio', what: '照着做', note: '加工对象，企业侧按配方交付' },
  { at: 'lite', what: '交出去', note: '交付物，员工与客户直接拿去用' },
]

const CLOUDS = [
  { name: '数据云', chaos: '加工数据时散落的历史规范', fix: '固化成标准化厨房，菜谱与成品都留下' },
  { name: '编程云', chaos: 'AI 写的代码越来越多、越来越乱', fix: '理清大型系统里代码与结构的关系' },
  { name: 'DevOps 云', chaos: '研发流程各做各的自动化', fix: '把从本地到云端上线这一段串成一条线' },
  { name: '产品云', chaos: '产品多到架构本身讲不清', fix: '元层：先把产品之间是什么关系讲明白', self: true },
]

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

function App() {
  return (
    <main className="page">
      <header className="head">
        <h1>产品架构</h1>
        <p className="verdict big">同一份配方：在云里写下，在门店上架，在厨房照着做，在餐厅交给你</p>
      </header>

      <Section name="四个端位" verdict="四个端位接同一份事实，各接待一类人">
        <ul className="roles">
          {ROLES.map((r) => (
            <li key={r.name} className={r.name === 'lite' ? 'role here' : 'role'}>
              <span className="roleHead">
                <code className="roleName">{r.name}</code>
                <span className="roleWho">{r.who}</span>
              </span>
              <span className="roleWhat">{r.what}</span>
            </li>
          ))}
        </ul>
        <p className="note">四者共同接入 provider：事实只存一份，端位只决定给谁看。</p>
      </Section>

      <Section name="两层关系" verdict="两对关系主体不同，不能压成一层">
        <ul className="pairs">
          {PAIRS.map((p) => (
            <li key={p.left} className="pair">
              <span className="pairName">{p.left}</span>
              <span className="pairBody">{p.right}</span>
              <span className="pairChain">{p.chain}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section name="配方" verdict="唯一的跨层交接物，在四个位置流转">
        <ol className="flow">
          {FLOW.map((f, i) => (
            <li key={f.at} className="step">
              <span className="stepNo">{i + 1}</span>
              <span className="stepAt">{f.at}</span>
              <span className="stepWhat">{f.what}</span>
              <span className="stepNote">{f.note}</span>
            </li>
          ))}
        </ol>
        <p className="note">
          餐厅不生产：上架的每一份都要能追到厨房里的某个配方。厨房不接待：面向企业的加工动作不上 lite。改配方两处同时变。
        </p>
      </Section>

      <Section name="每朵云治一种混乱" verdict="云不是产品线，是治理单元">
        <ul className="clouds">
          {CLOUDS.map((c) => (
            <li key={c.name} className={c.self ? 'cloud self' : 'cloud'}>
              <span className="cloudName">{c.name}</span>
              <span className="cloudChaos">{c.chaos}</span>
              <span className="cloudFix">{c.fix}</span>
            </li>
          ))}
        </ul>
        <p className="note">量潮云同时是四家门店之一：它摆出来的是工具，不是配方。</p>
      </Section>

      <Section name="客户与验收" verdict="客户是企业或团队，不是个人">
        <p className="body">
          量潮科技自己是第一个企业用户；量潮实训基地是第一个外部企业用户，整套架构在它那里验收。
        </p>
      </Section>

      <footer className="exit">
        <span className="exitText">版本、阶段、需求、原型、排期、发布轨道属于厨房，都在工作台。</span>
        <a className="exitLink" href="https://studio.product.cloud.quanttide.com">
          studio.product.cloud.quanttide.com
        </a>
      </footer>
    </main>
  )
}

export default App
