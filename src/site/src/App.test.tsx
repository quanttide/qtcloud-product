import { describe, it, expect, afterEach, beforeAll } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

beforeAll(() => {
  class IO {
    observe() {}
    disconnect() {}
    unobserve() {}
  }
  Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: IO })
})

describe('官网首屏：发布引擎', () => {
  it('标题与四个站点都在，顺序与编号正确', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /我们怎么一步一步发/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /我们的一步步发布/ })).toBeInTheDocument()
    for (const t of ['GitHub Release', '官网', 'FlatPark', 'Snap']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    for (const t of ['0', '1', '2.1', '2.2']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.st')).toHaveLength(4)
  })

  it('没有次要元素：四道门与建议条都删掉了', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.doors')).toHaveLength(0)
    expect(container.querySelectorAll('.advice')).toHaveLength(0)
    expect(container.textContent ?? '').not.toMatch(/瞄一眼|审与批|让它跑|接进去/)
  })
})

afterEach(cleanup)
