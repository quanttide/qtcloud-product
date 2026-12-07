import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

const go = (hash: string) => window.history.pushState({}, '', hash)

beforeEach(() => go('#/'))
afterEach(cleanup)

describe('小程序：结论 + 视觉重点，基本信息不丢', () => {
  it('一层：产品名、结论句与环', () => {
    const { container } = render(<App />)
    expect(screen.getByText('量潮产品云')).toBeInTheDocument()
    expect(screen.getByText('已发 2 站，还差 2 站')).toBeInTheDocument()
    expect(container.querySelectorAll('.ring')).toHaveLength(2)
  })

  it('二层：结论句 + 五行皆有点阵、版本与阶段词', () => {
    go('#/p/qtcloud-product')
    const { container } = render(<App />)
    expect(screen.getByText(/已上线；命令行还在实现/)).toBeInTheDocument()
    expect(screen.getByText(/官网、工作台、服务端、小程序已上线/)).toBeInTheDocument()
    expect(container.querySelectorAll('.parts li')).toHaveLength(5)
    expect(container.querySelectorAll('.dots')).toHaveLength(5)
    // 基本信息保留：版本号与阶段词都在
    expect(screen.getAllByText(/0\.1\.0/).length).toBeGreaterThan(0)
    expect(screen.getAllByText('上线').length).toBe(4)
    expect(screen.getByText('实现')).toBeInTheDocument()
  })

  it('三层：结论句、四站状态与日期、勾只给已发的站', () => {
    go('#/p/qtcloud-product/release')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.stop')).toHaveLength(4)
    expect(container.querySelectorAll('.stop.done')).toHaveLength(2)
    expect(container.querySelectorAll('.node svg')).toHaveLength(2)
    expect(screen.getByText(/Linux 两站尚未发/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: '0.1.0-beta.7' })).toBeInTheDocument()
    expect(screen.getAllByText('已发')).toHaveLength(2)
    expect(screen.getAllByText('未发')).toHaveLength(2)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('一层：没有发布站点的产品只说手上有什么', () => {
    render(<App />)
    expect(screen.getByText('量潮课堂')).toBeInTheDocument()
    expect(screen.getByText('已发 2 站')).toBeInTheDocument()
  })

  it('二层：课堂只有需求、原型、发布情况三层，没有组件表', () => {
    go('#/p/qtclass')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.parts')).toHaveLength(0)
    expect(container.querySelectorAll('.next')).toHaveLength(3)
    expect(screen.getByText('需求')).toBeInTheDocument()
    expect(screen.getByText('原型')).toBeInTheDocument()
    expect(screen.getByText('发布情况')).toBeInTheDocument()
  })

  it('需求层：结论句、画像与八条故事', () => {
    go('#/p/qtclass/requirement')
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '需求' })).toBeInTheDocument()
    expect(screen.getByText('2 个活动、4 个任务、8 条故事')).toBeInTheDocument()
    expect(screen.getByText(/快速进入生产流程的学员/)).toBeInTheDocument()
    expect(container.querySelectorAll('.map .act')).toHaveLength(2)
    expect(container.querySelectorAll('.task')).toHaveLength(4)
    expect(container.querySelectorAll('.stories li')).toHaveLength(8)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('原型层：三屏、版本、可交互原型外链，零按钮', () => {
    go('#/p/qtclass/prototype')
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '原型' })).toBeInTheDocument()
    expect(screen.getByText('3 屏，v0.12')).toBeInTheDocument()
    expect(container.querySelectorAll('.parts li')).toHaveLength(3)
    expect(container.querySelectorAll('.parts a')).toHaveLength(3)
    expect(screen.getByText('看可交互原型').closest('a')).toHaveAttribute(
      'href',
      'https://quanttide.github.io/quanttide-course-lab/innovation-prototype/innovation-prototype-latest.html',
    )
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('发布情况层：课堂两站都带线上地址，且可点', () => {
    go('#/p/qtclass/release')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.stop')).toHaveLength(2)
    expect(container.querySelectorAll('.stop.done')).toHaveLength(2)
    const links = [...container.querySelectorAll('.stop a.addr')].map((a) => a.getAttribute('href'))
    expect(links).toEqual([
      'https://course.cloud.quanttide.com',
      'https://lite.course.cloud.quanttide.com',
    ])
    expect(screen.getByText(/都已发到 Web/)).toBeInTheDocument()
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })
})
