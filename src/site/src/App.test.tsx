import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('官网首屏', () => {
  it('两个小节：产品架构在前，产品发布在后', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /量潮产品云 Studio/ })).toBeInTheDocument()
    const h2s = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent)
    expect(h2s).toEqual(['产品架构', '产品发布'])
  })

  it('架构四层与发布四站都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('img', { name: /产品架构四层/ })).toBeInTheDocument()
    for (const t of ['用户界面层', '应用层', '领域层', '适配层']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    for (const t of ['量潮开源社区', '量潮课堂', '量潮产品云', '量潮飞书云']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.layer')).toHaveLength(4)

    expect(screen.getByRole('img', { name: /发布顺序：第 0 站/ })).toBeInTheDocument()
    for (const t of ['GitHub Release', '官网', 'FlatPark', 'Snap', 'Windows', 'Mac']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    for (const t of ['0', '1', '2.1', '2.2']) {
      expect(screen.getByText(t)).toBeInTheDocument()
    }
    expect(container.querySelectorAll('.st')).toHaveLength(6)
  })

  it('图已说清的解释性文字不再写', () => {
    const { container } = render(<App />)
    expect(container.querySelector('.caption')).toBeNull()
    expect(container.querySelector('.replay')).toBeNull()
    expect(container.querySelector('footer')).toBeNull()
    expect(container.textContent ?? '').not.toMatch(/自己发，直接上线|真人审一遍|机器审，最快|发布这一环/)
  })
})

afterEach(cleanup)
