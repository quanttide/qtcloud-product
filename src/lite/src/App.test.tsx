import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

const go = (path: string) => window.history.pushState({}, '', path)

beforeEach(() => go('/'))
afterEach(cleanup)

describe('小程序：两级入口，一页读完一个产品', () => {
  it('一级：产品名、结论句、有站点才给环，链接是路径不是 #', () => {
    const { container } = render(<App />)
    expect(screen.getByText('量潮产品云')).toBeInTheDocument()
    expect(screen.getByText('已发 2 站，还差 2 站')).toBeInTheDocument()
    expect(screen.getByText('量潮课堂')).toBeInTheDocument()
    expect(screen.getByText('已发 2 站')).toBeInTheDocument()
    expect(container.querySelectorAll('.ring')).toHaveLength(2)
    const hrefs = [...container.querySelectorAll('.plist a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(['/products/qtcloud-product', '/products/qtclass'])
  })

  it('二级：产品云一页到底——结构与发布情况两段，没有需求与原型', () => {
    go('/products/qtcloud-product')
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '量潮产品云' })).toBeInTheDocument()
    const secs = [...container.querySelectorAll('.secTitle')].map((h) => h.firstChild?.textContent)
    expect(secs).toEqual(['结构', '发布情况'])
    expect(container.querySelectorAll('.parts li')).toHaveLength(5)
    expect(container.querySelectorAll('.stop')).toHaveLength(4)
    expect(container.querySelectorAll('.stop.done')).toHaveLength(2)
    expect(container.querySelectorAll('.node svg')).toHaveLength(2)
    expect(screen.getByText(/Linux 两站尚未发/)).toBeInTheDocument()
    expect(screen.getAllByText('0.1.0-beta.7').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('二级：课堂一页到底——需求、原型、计划、发布情况四段，每段一个结论句', () => {
    go('/products/qtclass')
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '量潮课堂' })).toBeInTheDocument()
    const secs = [...container.querySelectorAll('.secTitle')].map((h) => h.firstChild?.textContent)
    expect(secs).toEqual(['需求', '原型', '计划', '发布情况'])
    expect(screen.getByText('2 个活动、4 个任务、8 条故事')).toBeInTheDocument()
    expect(screen.getByText('8 页，V2.0')).toBeInTheDocument()
    expect(screen.getByText(/都已发到 Web/)).toBeInTheDocument()
  })

  it('需求段：画像一句 + 两层活动、四层任务、八条故事', () => {
    go('/products/qtclass')
    const { container } = render(<App />)
    expect(screen.getByText(/快速进入生产流程的学员/)).toBeInTheDocument()
    expect(container.querySelectorAll('.map .act')).toHaveLength(2)
    expect(container.querySelectorAll('.task')).toHaveLength(4)
    expect(container.querySelectorAll('.stories li')).toHaveLength(8)
  })

  it('原型段：八页都落到原型页锚点，看原型是外链', () => {
    go('/products/qtclass')
    const { container } = render(<App />)
    const hrefs = [...container.querySelectorAll('.parts a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual([
      'qtclass/prototype-lite.html#p1',
      'qtclass/prototype-lite.html#p2',
      'qtclass/prototype-lite.html#p3',
      'qtclass/prototype-lite.html#p4',
      'qtclass/prototype-lite.html#p5',
      'qtclass/prototype-lite.html#p6',
      'qtclass/prototype-lite.html#p7',
      'qtclass/prototype-lite.html#p8',
    ])
    expect(screen.getByText('看原型').closest('a')).toHaveAttribute('href', 'qtclass/prototype-lite.html')
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('计划段：九个阶段带优先级，支付项挂在段尾，不是链接', () => {
    go('/products/qtclass')
    const { container } = render(<App />)
    expect(screen.getByText('9 个阶段 · 4 个 P0')).toBeInTheDocument()
    expect(container.querySelectorAll('.planlist li')).toHaveLength(9)
    expect(screen.getByText(/等支付云/)).toBeInTheDocument()
    expect(container.querySelectorAll('.planlist a')).toHaveLength(0)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('发布情况段：课堂两站都带线上地址，且可点', () => {
    go('/products/qtclass')
    const { container } = render(<App />)
    const links = [...container.querySelectorAll('.stop a.addr')].map((a) => a.getAttribute('href'))
    expect(links).toEqual([
      'https://course.cloud.quanttide.com',
      'https://lite.course.cloud.quanttide.com',
    ])
    expect(container.querySelectorAll('.stop.done')).toHaveLength(2)
  })

  it('不存在的产品给一句话，链接回清单', () => {
    go('/products/nope')
    const { container } = render(<App />)
    expect(screen.getByText('没有这个产品。')).toBeInTheDocument()
    expect(container.querySelector('.back')).toHaveAttribute('href', '/')
  })
})
