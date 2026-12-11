import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

afterEach(cleanup)

/** 评审清单点名要收的 9 个非游戏入口，逐个验在线 */
const REVIEW = [
  'lite.data.quanttide.com',
  'studio.data.quanttide.com',
  'lite.data.cloud.quanttide.com',
  'studio.data.cloud.quanttide.com',
  'lite.product.cloud.quanttide.com',
  'studio.product.cloud.quanttide.com',
  'lite.cloud.quanttide.com',
  'lite.code.cloud.quanttide.com',
  'docs.data.cloud.quanttide.com',
]

const toList = () => fireEvent.click(screen.getByRole('button', { name: '清单' }))
const toArch = () => fireEvent.click(screen.getByRole('button', { name: '架构' }))

describe('lite 两页：架构与清单，底部两个标签切换', () => {
  it('默认落在架构页：顶上一行写页名，底下两个标签，当前页只有架构', () => {
    const { container } = render(<App />)
    expect(container.querySelector('.topTitle')).toHaveTextContent('架构')
    const tabs = [...container.querySelectorAll('.tab')].map((t) => t.textContent)
    expect(tabs).toEqual(['架构', '清单'])
    expect(screen.getByRole('button', { name: '架构' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: '清单' })).not.toHaveAttribute('aria-current')
    expect(container.querySelectorAll('.diagram')).toHaveLength(2)
    expect(container.querySelector('.shelf')).toBeNull()
  })

  it('切到清单页：两幅图收起，货架出来，顶上一行跟着换', () => {
    const { container } = render(<App />)
    toList()
    expect(container.querySelector('.topTitle')).toHaveTextContent('清单')
    expect(screen.getByRole('button', { name: '清单' })).toHaveAttribute('aria-current', 'page')
    expect(container.querySelectorAll('.diagram')).toHaveLength(0)
    expect(container.querySelector('.shelf')).toBeInTheDocument()
    toArch()
    expect(container.querySelectorAll('.diagram')).toHaveLength(2)
    expect(container.querySelector('.shelf')).toBeNull()
  })

  it('两页都没有段落文字', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('p')).toHaveLength(0)
    toList()
    expect(container.querySelectorAll('p')).toHaveLength(0)
    expect(container.querySelectorAll('.sec, .role, .cloud, .pair')).toHaveLength(0)
  })
})

describe('架构页：两幅关系图，展示而不告知', () => {
  it('一页两幅图，图注是两级主线', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.diagram')).toHaveLength(2)
    const caps = [...container.querySelectorAll('.cap')].map((c) => c.textContent)
    expect(caps).toEqual(['门店与中央厨房', '餐厅与后厨'])
  })

  it('一级：四家门店在上层，中央厨房在下层，箭头由下向上', () => {
    const { container } = render(<App />)
    const first = container.querySelectorAll('.diagram')[0]
    const stores = [...first.querySelectorAll('.bandName')].map((t) => t.textContent)
    expect(stores).toEqual(['门店', '中央厨房'])
    const names = [...first.querySelectorAll('.pillText')].map((t) => t.textContent)
    expect(names.slice(0, 4)).toEqual(['量潮数据', '量潮课堂', '量潮咨询', '量潮云'])
    expect(names).toContain('数据云')
    expect(names).toContain('产品云')
    // 四条上架箭头，且没有向下的
    expect(first.querySelectorAll('.flow')).toHaveLength(4)
    expect(first.querySelectorAll('svg path')).toHaveLength(4)
    // 不写字说明——只有标签与箭头
    expect(first.textContent).not.toMatch(/上架|供货|进货/)
  })

  it('二级：店招 → 餐厅，后厨从后面供餐，底部是 provider', () => {
    const { container } = render(<App />)
    const second = container.querySelectorAll('.diagram')[1]
    const names = [...second.querySelectorAll('.pillText')].map((t) => t.textContent)
    expect(names).toEqual(['site', 'lite', 'studio', 'cli', 'provider · 事实只存一份'])
    const roles = [...second.querySelectorAll('.roleText')].map((t) => t.textContent)
    expect(roles).toEqual(['店招', '餐厅', '后厨', '给 AI'])
    // 当前这一端是餐厅，只有它加重
    expect(second.querySelectorAll('.node.on')).toHaveLength(1)
    expect(second.querySelector('.node.on .pillText')).toHaveTextContent('lite')
  })

  it('点一家门店，第二级图注跟着换成那家门店，选中态只有一家', () => {
    const { container } = render(<App />)
    const classroom = screen.getByRole('button', { name: '量潮课堂' })
    fireEvent.click(classroom)

    expect(screen.getByText('产品之内 · 量潮课堂')).toBeInTheDocument()
    expect(classroom).toHaveAttribute('aria-pressed', 'true')
    const pressed = container.querySelectorAll('[aria-pressed="true"]')
    expect(pressed).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: '量潮云' }))
    expect(screen.getByText('产品之内 · 量潮云')).toBeInTheDocument()
  })

  it('键盘也能换门店，默认没有选中任何一家', () => {
    render(<App />)
    expect(screen.getByText('产品之内')).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('button', { name: '量潮数据' }), { key: 'Enter' })
    expect(screen.getByText('产品之内 · 量潮数据')).toBeInTheDocument()
  })

  it('没有版本号与发布状态——那些在工作室', () => {
    const { container } = render(<App />)
    expect(container.textContent).not.toMatch(/0\.1\.0|已发|站点|发布轨道/)
    // 只有底部两个标签是 <button>，图上节点是 role="button" 的 <g>
    expect(container.querySelectorAll('button')).toHaveLength(2)
    expect(container.querySelectorAll('.tab')).toHaveLength(2)
  })
})

describe('清单页：两层货架，每层内 site / docs / lite / studio 四个端位', () => {
  it('层名与图上一致，入口逐个数得清', () => {
    const { container } = render(<App />)
    toList()
    const bands = [...container.querySelectorAll('.bandTitle')].map((t) => t.textContent)
    expect(bands).toEqual(['门店', '中央厨房'])
    const counts = [...container.querySelectorAll('.bandCount')].map((t) => t.textContent)
    expect(counts).toEqual(['16 个入口', '12 个入口'])
    expect(container.querySelector('.shelf .capSub')).toHaveTextContent('两层 · 28 个入口')
    expect(container.querySelectorAll('.entry')).toHaveLength(8)
  })

  it('评审清单点名的 9 个非游戏入口全在，都是 https 外链', () => {
    const { container } = render(<App />)
    toList()
    const links = [...container.querySelectorAll('a')]
    const hrefs = links.map((a) => a.getAttribute('href'))
    for (const host of REVIEW) {
      expect(hrefs).toContain(`https://${host}`)
    }
    expect(links).toHaveLength(28)
    for (const a of links) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\/[a-z0-9.-]+\.quanttide\.com$/)
      expect(a).toHaveAttribute('target', '_blank')
      expect(a.getAttribute('rel')).toContain('noopener')
      expect(a.textContent).not.toMatch(/^https?:\/\//)
    }
  })

  it('没开的端位留空位：写 —，不放假链接', () => {
    const { container } = render(<App />)
    toList()
    const code = container.querySelector('[data-entry="编程云"]')!
    expect(code.querySelectorAll('a')).toHaveLength(2)
    expect(code.textContent).toContain('code.cloud.quanttide.com')
    expect(code.textContent).toContain('lite.code.cloud.quanttide.com')
    const blanks = [...code.querySelectorAll('.none')].map((s) => s.textContent)
    expect(blanks).toHaveLength(2)
    expect([...code.querySelectorAll('.slot dt')].map((t) => t.textContent)).toEqual([
      'site',
      'docs',
      'lite',
      'studio',
    ])
    // 四个空位全站只有这四处
    expect(container.querySelectorAll('.none')).toHaveLength(4)
  })

  it('架构页点中一家，清单页里对应那一块加重，其余不筛掉', () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '数据云' }))
    toList()
    expect(container.querySelector('[data-entry="数据云"]')).toHaveClass('on')
    expect(container.querySelectorAll('.entry.on')).toHaveLength(1)
    // 八个入口一个都还在
    expect(container.querySelectorAll('.entry')).toHaveLength(8)

    toArch()
    fireEvent.click(screen.getByRole('button', { name: '量潮咨询' }))
    toList()
    expect(container.querySelector('[data-entry="量潮咨询"]')).toHaveClass('on')
    expect(container.querySelectorAll('.entry.on')).toHaveLength(1)
  })
})
