import { describe, it, expect, afterEach, beforeAll } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

beforeAll(() => {
  // jsdom 没有 IntersectionObserver：给个不触发的桩，组件会停在首幕
  class IO {
    observe() {}
    disconnect() {}
    unobserve() {}
  }
  Object.defineProperty(window, 'IntersectionObserver', { writable: true, value: IO })
})

describe('官网首屏', () => {
  it('主张、动画舞台与四道门都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /发布不该每次都从头想一遍/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /演示：散乱的渠道被编排成一条顺序/ })).toBeInTheDocument()
    expect(container.querySelectorAll('.node')).toHaveLength(4)
    for (const t of ['瞄一眼', '审与批', '让它跑', '接进去']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
  })

  it('文字极少，也没有把策略交给平台的说法', () => {
    const { container } = render(<App />)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/一键|全自动/)
    expect(text.length).toBeLessThan(150)
  })
})

afterEach(cleanup)
