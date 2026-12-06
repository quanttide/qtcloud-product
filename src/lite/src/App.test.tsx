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
    expect(container.querySelectorAll('.ring')).toHaveLength(1)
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
})
