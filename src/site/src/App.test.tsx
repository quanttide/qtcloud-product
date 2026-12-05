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

describe('官网首屏', () => {
  it('主张、旅程舞台与四道门都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /发布不该每次都从头想一遍/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /一次发布要送到多个平台/ })).toBeInTheDocument()
    expect(container.querySelectorAll('.dest')).toHaveLength(3)
    for (const t of ['Snap', '官网', 'FlatPark']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    for (const t of ['瞄一眼', '审与批', '让它跑', '接进去']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
  })

  it('没有把策略交给平台的说法', () => {
    const { container } = render(<App />)
    expect(container.textContent ?? '').not.toMatch(/一键|全自动/)
  })
})

afterEach(cleanup)
