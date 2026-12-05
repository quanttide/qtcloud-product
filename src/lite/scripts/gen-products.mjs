// 从仓内各 scope 的版本文件里读出真实版本，生成 Lite 第一屏用的只读数据。
// 阶段（stage）不按版本号推：它是人的判断，依据写在下面的 STAGE_NOTE 里。
import fs from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(import.meta.dirname, '..', '..') // → src/
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'products.json')

// 0 设计 · 1 骨架 · 2 预览 · 3 上线（四段，与官网同一套语言）
const STAGE_NOTE = {
  site: '4 上线 · 有线上地址 product.cloud.quanttide.com',
  studio: '3 预览 · Flutter 界面代码在，未发布',
  provider: '3 预览 · Go handler 与测试在，未部署',
  cli: '2 骨架 · release 四动词调用即返回「尚未实现」',
  lite: '3 预览 · 第一屏可本地构建运行，未上线',
}

const read = (p) => fs.readFileSync(p, 'utf8')
const grab = (file, re) => {
  const m = read(file).match(re)
  if (!m) throw new Error(`读不到版本号：${file}`)
  return m[1]
}

const parts = [
  {
    name: '官网',
    scope: 'site',
    ver: grab(path.join(SRC, 'site/package.json'), /"version":\s*"([^"]+)"/),
    stage: 4,
  },
  {
    name: '工作台',
    scope: 'studio',
    ver: grab(path.join(SRC, 'studio/pubspec.yaml'), /^version:\s*(\S+)/m),
    stage: 3,
  },
  {
    name: '服务端',
    scope: 'provider',
    ver: grab(path.join(SRC, 'provider/CHANGELOG.md'), /##\s*\[?([0-9]+\.[0-9]+\.[0-9]+)/),
    stage: 3,
  },
  {
    name: '命令行',
    scope: 'cli',
    ver: grab(path.join(SRC, 'cli/Cargo.toml'), /^version\s*=\s*"([^"]+)"/m),
    stage: 2,
  },
  {
    name: 'Lite',
    scope: 'lite',
    ver: grab(path.join(SRC, 'lite/package.json'), /"version":\s*"([^"]+)"/),
    stage: 3,
  },
]

// 站点与 Lite 的"版本"是各自包的版本；产品整体版本取命令行与服务端的共同代次
const product = '0.1.0'

const payload = {
  generatedAt: new Date().toISOString(),
  product,
  parts,
  stageNote: STAGE_NOTE,
}

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(payload, null, 2) + '\n', 'utf8')
console.log(`products.json 已生成：${parts.length} 个组件，产品版本 ${product}`)
