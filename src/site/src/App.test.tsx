import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('官网首屏：发布引擎', () => {
  it('确定四站与未定两端都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /量潮产品云 Studio 怎么一步一步发/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /发布顺序：第 0 站/ })).toBeInTheDocument()
    for (const t of ['GitHub Release', '官网', 'FlatPark', 'Snap', 'Windows', 'Mac']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    for (const t of ['0', '1', '2.1', '2.2']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.st')).toHaveLength(6)
  })

  it('截图已表达的文字不再写：没有字幕、说明、按钮、页脚', () => {
    const { container } = render(<App />)
    expect(container.querySelector('.caption')).toBeNull()
    expect(container.querySelector('.replay')).toBeNull()
    expect(container.querySelector('footer')).toBeNull()
    const text = container.textContent ?? ''
    // 图已表达的解释性文字一律不再写
    expect(text).not.toMatch(/自己发，直接上线|真人审一遍|机器审，最快|这一版已经打包好|发布这一环|先出这一版|四端都在线|真人审|机器审/)
    expect(text).toMatch(/量潮产品云 Studio 怎么一步一步发/)
  })
})

afterEach(cleanup)
