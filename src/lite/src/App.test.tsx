import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('Lite 首屏：最近一版发得怎么样', () => {
  it('第一屏是这一版的四站进度，不是组件清单', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.stations .st')).toHaveLength(4)
    for (const t of ['GitHub Release', '官网', 'FlatPark', 'Snap']) {
      expect(screen.getAllByText(t).length).toBeGreaterThan(0)
    }
    // 官网那类宣传册信息不占第一屏
    const firstSection = container.querySelector('.stations')?.textContent ?? ''
    expect(firstSection).not.toMatch(/工作台|命令行/)
  })

  it('每站给出状态与日期，且没有任何按钮', () => {
    const { container } = render(<App />)
    const states = [...container.querySelectorAll('.st .badge')].map((e) => e.textContent)
    expect(states).toEqual(['已发', '已发', '未发', '未发'])
    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(screen.getAllByText(/截至 2026-12-05/).length).toBeGreaterThan(0)
  })

  it('组件版本降到第二屏，与服务端同源', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.versions li')).toHaveLength(5)
    expect(screen.getByRole('heading', { level: 2, name: '各组件版本' })).toBeInTheDocument()
  })
})

afterEach(cleanup)
