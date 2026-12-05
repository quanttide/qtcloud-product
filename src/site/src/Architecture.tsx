import './Architecture.css'

// 产品架构四层：用户界面层 → 应用层 → 领域层 → 适配层
const LAYERS = [
  { key: 'ui', label: '用户界面层', items: ['量潮开源社区', 'quanttide.com', '量潮科技', '量潮创始人'] },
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

export default function Architecture() {
  return (
    <div
      className="arch"
      role="img"
      aria-label="产品架构四层：用户界面层有量潮开源社区、quanttide.com、量潮科技、量潮创始人；应用层有量潮数据、量潮课堂、量潮云、量潮咨询；领域层是各种各样的云，如量潮产品云；适配层是各种适配工具，如量潮飞书云"
    >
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
    </div>
  )
}
