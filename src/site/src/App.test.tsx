import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

// 冒烟测试：首屏必须渲染出内容。白屏（坏 import、渲染期崩溃）会在这里失败。
describe('官网首屏', () => {
  it('渲染主张、一句副标与四道门', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /发布不该每次都从头想一遍/ })).toBeInTheDocument()
    expect(screen.getByText(/想清楚一次就够/)).toBeInTheDocument()
    expect(screen.getByText('手机上瞄一眼')).toBeInTheDocument()
    expect(screen.getByText('审计划、批准与回退')).toBeInTheDocument()
    expect(screen.getByText('让 AI 或脚本跑')).toBeInTheDocument()
    expect(screen.getByText('接进你自己的系统')).toBeInTheDocument()
  })

  it('不出现把策略交给平台的说法', () => {
    const { container } = render(<App />)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/一键|全自动/)
  })
})

afterEach(cleanup)
