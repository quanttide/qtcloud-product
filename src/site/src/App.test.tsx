import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('官网首屏', () => {
  it('三个小节，顺序是架构、状态、发布', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /量潮产品云/ })).toBeInTheDocument()
    const h2s = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent)
    expect(h2s).toEqual(['产品架构', '产品状态', '产品发布'])
  })

  it('架构四层都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('img', { name: /产品架构四层/ })).toBeInTheDocument()
    for (const t of ['用户界面层', '应用层', '领域层', '适配层']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.layer')).toHaveLength(4)
  })

  it('状态：整体版本与五个组件各自的进度', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('img', { name: /产品状态：整体版本 v0.1.0-beta.7/ })).toBeInTheDocument()
    expect(screen.getByText('v0.1.0-beta.7')).toBeInTheDocument()
    for (const t of ['官网', '工作台', '服务端', '命令行', '小程序']) {
      expect(screen.getAllByText(t).length).toBeGreaterThan(0)
    }
    expect(container.querySelectorAll('.row')).toHaveLength(5)
    // 已达的段：4+4+4+2+4 = 18（服务端已上线，命令行还在实现）
    expect(container.querySelectorAll('.seg.on')).toHaveLength(18)
  })

  it('发布：四站与未定两端', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('img', { name: /发布顺序：第 0 站/ })).toBeInTheDocument()
    for (const t of ['GitHub Release', '官网', 'FlatPark', 'Snap', 'Windows', 'Mac']) {
      expect(screen.getAllByText(t).length).toBeGreaterThan(0)
    }
    expect(container.querySelectorAll('.st')).toHaveLength(6)
  })

  it('图已说清的解释性文字不再写', () => {
    const { container } = render(<App />)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/自己发，直接上线|真人审一遍|机器审，最快|发布这一环/)
  })
})

afterEach(cleanup)
