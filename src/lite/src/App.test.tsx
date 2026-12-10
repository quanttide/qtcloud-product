import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

afterEach(cleanup)

describe('lite：两幅关系图，展示而不告知', () => {
  it('一页只有两幅图，图注是两级主线', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.diagram')).toHaveLength(2)
    const caps = [...container.querySelectorAll('.cap')].map((c) => c.textContent)
    expect(caps).toEqual(['门店与中央厨房', '餐厅与后厨'])
    expect(container.querySelectorAll('p')).toHaveLength(0)
    expect(container.querySelectorAll('.sec, .role, .cloud, .pair')).toHaveLength(0)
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

  it('没有版本号、发布状态与产品清单——那些在工作室', () => {
    const { container } = render(<App />)
    expect(container.textContent).not.toMatch(/0\.1\.0|已发|站点|发布轨道/)
    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.querySelectorAll('a')).toHaveLength(0)
  })
})
