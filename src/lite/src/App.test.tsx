import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

describe('Lite 第一屏：现在是什么状态', () => {
  it('产品版本与五个组件的版本都在', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '0.1.0' })).toBeInTheDocument()
    expect(container.querySelectorAll('.parts li')).toHaveLength(5)
    for (const t of ['官网', '工作台', '服务端', '命令行', 'Lite']) {
      expect(screen.getAllByText(t).length).toBeGreaterThan(0)
    }
  })

  it('每行给出阶段进度，没有任何按钮', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.track')).toHaveLength(5)
    // 4+3+3+2+3 = 15 段点亮
    expect(container.querySelectorAll('.seg.on')).toHaveLength(15)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('给出数据日期并指向工作台', () => {
    render(<App />)
    expect(screen.getByText(/截至/)).toBeInTheDocument()
    expect(screen.getByText(/去工作台/)).toBeInTheDocument()
  })
})

afterEach(cleanup)
