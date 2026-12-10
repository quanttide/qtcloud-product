// 跨 scope 的版本事实：只在这里读仓内文件，site 与 studio（产品档案）都吃这一份输出。
// 阶段（stage）不按版本号推，是人的判断，依据写在 STAGE_NOTE 里。
// 同一份事实另出两份：给工作台（studio）打包用，给服务端（provider）当数据源用。
// 站取自 lite 的 release.json，组件取自下面的 parts——谁都不另立数据源。
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(import.meta.dirname, '..')
const OUTS = [path.join(SRC, 'site/src/data/versions.json'), path.join(SRC, 'studio/assets/data/product/versions.json')]
const WORKBENCH_OUT = path.join(SRC, 'studio/assets/data/release.json')
// 服务端服务的发布状态：CI 把 assets/data/ 整个同步进桶，/releases/current 读的就是这份。
const PROVIDER_OUT = path.join(SRC, '..', 'assets/data/release.json')
// 发布站与状态的仓内事实：产品档案随 lite 的旧内容一起迁到 studio，lite 不再持有数据。
const RELEASE = path.join(SRC, 'studio/assets/data/product/release.json')

const STAGE_NOTE = {
  site: '4 上线 · 有线上地址 product.cloud.quanttide.com',
  studio: '4 上线 · 有线上地址 studio.product.cloud.quanttide.com',
  provider: '4 上线 · 有线上地址 qtclouduct-prod-bongtrosfa.cn-hangzhou.fcapp.run',
  cli: '2 实现 · release 四动词调用即返回「尚未实现」',
  lite: '4 上线 · 有线上地址 lite.product.cloud.quanttide.com',
}

const read = (p) => fs.readFileSync(p, 'utf8')
const grab = (file, re) => {
  const m = read(file).match(re)
  if (!m) throw new Error(`读不到版本号：${file}`)
  return m[1]
}

const parts = [
  { name: '官网', scope: 'site', ver: grab(path.join(SRC, 'site/package.json'), /"version":\s*"([^"]+)"/), stage: 4 },
  { name: '工作台', scope: 'studio', ver: grab(path.join(SRC, 'studio/pubspec.yaml'), /^version:\s*(\S+)/m), stage: 4 },
  { name: '服务端', scope: 'provider', ver: grab(path.join(SRC, 'provider/CHANGELOG.md'), /##\s*\[?([0-9]+\.[0-9]+\.[0-9]+)/), stage: 4 },
  { name: '命令行', scope: 'cli', ver: grab(path.join(SRC, 'cli/Cargo.toml'), /^version\s*=\s*"([^"]+)"/m), stage: 2 },
  { name: '餐厅端', scope: 'lite', ver: grab(path.join(SRC, 'lite/package.json'), /"version":\s*"([^"]+)"/), stage: 4 },
]

const product = read(path.join(SRC, '..', 'VERSION')).trim()
const payload = { generatedAt: new Date().toISOString(), product, parts, stageNote: STAGE_NOTE }
for (const out of OUTS) {
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(payload, null, 2) + '\n', 'utf8')
}

// 工作台要的是「站走到哪 + 组件到位没有」，两份事实合成一份供渲染。
// release.json 按产品分存，工作台与服端只取产品云自己那一份。
const release = JSON.parse(read(RELEASE))['qtcloud-product']
const workbench = {
  generatedAt: payload.generatedAt,
  product,
  stationsUpdatedAt: release.updatedAt,
  stations: release.stations,
  stationsNote: release.note ?? '',
  components: parts.map((p) => ({
    name: p.name,
    scope: p.scope,
    ver: p.ver,
    stage: p.stage,
    note: STAGE_NOTE[p.scope] ?? '',
  })),
}
for (const out of [WORKBENCH_OUT, PROVIDER_OUT]) {
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(workbench, null, 2) + '\n', 'utf8')
}

console.log(`versions.json → ${OUTS.length} 处：${parts.length} 个组件；release.json → 工作台 + 服务端`)

// 原型页的真身在档案仓（父仓子模块，本仓 CI 看不到）。本仓留一份跟着发，
// 与 versions.json 一样：本地跑一遍从档案仓同步过来，CI 直接用仓库里那份。
// 原型属于产品档案（厨房侧的图纸），跟着 studio 发，不进 lite。
const PROTO_SRC = path.resolve(SRC, '../../..', 'data/profile/qtclass/prototype-lite.html')
const PROTO_OUT = path.join(SRC, 'studio/assets/prototype/qtclass/prototype-lite.html')
if (fs.existsSync(PROTO_SRC)) {
  fs.mkdirSync(path.dirname(PROTO_OUT), { recursive: true })
  fs.copyFileSync(PROTO_SRC, PROTO_OUT)
  console.log(`qtclass 原型页 ← 档案仓，同步到 ${path.relative(SRC, PROTO_OUT)}`)
} else {
  console.log(`qtclass 原型页：本地没有档案仓，用仓库里那份 ${path.relative(SRC, PROTO_OUT)}`)
}
