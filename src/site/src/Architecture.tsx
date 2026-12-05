import './Architecture.css'

// 产品架构四层：用户界面层 → 应用层 → 领域层 → 适配层
const LAYERS = [
  { key: 'ui', label: '用户界面层', items: ['量潮开源社区', '量潮科技', '量潮创始人'] },
  { key: 'app', label: '应用层', items: ['量潮数据', '量潮课堂', '量潮云', '量潮咨询'] },
  { key: 'domain', label: '领域层', items: ['量潮产品云', '…'] },
  { key: 'adapter', label: '适配层', items: ['量潮飞书云', '…'] },
]

const LAYER_H = 84
const GAP = 24
const TOP = 16
const LEFT = 148
const RIGHT = 792

// 胶囊宽度按字数估，避免中文挤在一起
const pillW = (s: string) => Math.max(76, s.length * 15 + 30)

// 窄屏版按 320 单位重排：层名在上、胶囊换行。320 单位缩到手机宽度仍在 1:1 上下，字号不跟着视口缩水
const C_W = 320
const C_PAD = 14
const C_GAP = 14
const C_TOP = 12
const C_LABEL = 34 // 层名占掉的高度
const C_PILL_H = 30
const C_PILL_GAP = 10

type Pill = { x: number; w: number; label: string }

function wrap(items: string[]): Pill[][] {
  const rows: Pill[][] = []
  let row: Pill[] = []
  let x = C_PAD
  for (const label of items) {
    const w = pillW(label)
    if (x + w > C_W - C_PAD && row.length > 0) {
      rows.push(row)
      row = []
      x = C_PAD
    }
    row.push({ x, w, label })
    x += w + C_GAP
  }
  if (row.length > 0) rows.push(row)
  return rows
}

const bandH = (rows: Pill[][]) => C_LABEL + rows.length * C_PILL_H + (rows.length - 1) * C_PILL_GAP + 14

const ARIA =
  '产品架构四层：用户界面层有量潮开源社区、量潮科技、量潮创始人；应用层有量潮数据、量潮课堂、量潮云、量潮咨询；领域层是各种各样的云，如量潮产品云；适配层是各种适配工具，如量潮飞书云'

export default function Architecture({ compact = false }: { compact?: boolean }) {
  // 紧凑版的行切分与层高一次算好，viewBox 高度跟着走
  const rowsPerLayer = LAYERS.map((layer) => wrap(layer.items))
  const heights = rowsPerLayer.map(bandH)
  const tops = heights.map((_, i) => C_TOP + heights.slice(0, i).reduce((sum, h) => sum + h + C_GAP, 0))
  const cH = tops[tops.length - 1] + heights[heights.length - 1] + 12

  return (
    <div className="arch" role="img" aria-label={ARIA}>
      {compact ? (
        <svg className="compact" viewBox={`0 0 ${C_W} ${cH}`}>
          {LAYERS.map((layer, i) => {
            const band = { top: tops[i], h: heights[i], rows: rowsPerLayer[i] }
            return (
              <g key={layer.key} className={`layer l${i + 1}`} style={{ animationDelay: `${i * 0.16}s` }}>
                <rect className="band" x="0" y={band.top} width={C_W} height={band.h} rx="12" />
                <rect className="tick" x="0" y={band.top} width="4" height={band.h} rx="2" />
                <text className="layerName" x={C_PAD} y={band.top + 22}>
                  {layer.label}
                </text>
                {band.rows.map((row, ri) => (
                  <g key={ri}>
                    {row.map((p) => {
                      const py = band.top + C_LABEL + ri * (C_PILL_H + C_PILL_GAP)
                      return (
                        <g key={p.label}>
                          <rect className="pill" x={p.x} y={py} width={p.w} height={C_PILL_H} rx={C_PILL_H / 2} />
                          <text className="pillText" x={p.x + p.w / 2} y={py + C_PILL_H / 2 + 5} textAnchor="middle">
                            {p.label}
                          </text>
                        </g>
                      )
                    })}
                  </g>
                ))}
                {i < LAYERS.length - 1 && (
                  <path
                    className="down"
                    d={`M${C_W - 24} ${band.top + band.h + 2} L${C_W - 24} ${band.top + band.h + C_GAP - 2}`}
                  />
                )}
              </g>
            )
          })}
        </svg>
      ) : (
        <svg viewBox="0 0 960 460">
          {LAYERS.map((layer, i) => {
            const y = TOP + i * (LAYER_H + GAP)
            let x = LEFT + 20
            return (
              <g key={layer.key} className={`layer l${i + 1}`} style={{ animationDelay: `${i * 0.16}s` }}>
                <rect className="band" x="0" y={y} width="960" height={LAYER_H} rx="16" />
                <rect className="tick" x="0" y={y} width="5" height={LAYER_H} rx="2.5" />
                <text className="layerName" x="22" y={y + LAYER_H / 2 + 5}>
                  {layer.label}
                </text>
                {layer.items.map((item) => {
                  const w = pillW(item)
                  const el = (
                    <g key={item}>
                      <rect className="pill" x={x} y={y + LAYER_H / 2 - 17} width={w} height="34" rx="17" />
                      <text className="pillText" x={x + w / 2} y={y + LAYER_H / 2 + 5} textAnchor="middle">
                        {item}
                      </text>
                    </g>
                  )
                  x += w + 14
                  return el
                })}
                {i < LAYERS.length - 1 && (
                  <path
                    className="down"
                    d={`M${RIGHT - 40} ${y + LAYER_H + 2} L${RIGHT - 40} ${y + LAYER_H + GAP - 2}`}
                  />
                )}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
