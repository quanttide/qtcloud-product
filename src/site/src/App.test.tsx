import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('官网首屏', () => {
  it('主张与四道门都在，图形主体渲染', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /发布不该每次都从头想一遍/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /散乱的判断收束成三条可调轨道/ })).toBeInTheDocument()
    for (const t of ['瞄一眼', '审与批', '让它跑', '接进去']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.track')).toHaveLength(3)
  })

  it('不出现把策略交给平台的说法，也不堆长文案', () => {
    const { container } = render(<App />)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/一键|全自动/)
    expect(text.length).toBeLessThan(180)
  })
})

afterEach(cleanup)
