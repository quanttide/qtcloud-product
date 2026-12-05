import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

const go = (hash: string) => window.history.pushState({}, '', hash)

beforeEach(() => go('#/'))
afterEach(cleanup)

describe('Lite 渐进式披露', () => {
  it('一级：先看到所有产品，一页只此一件事', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '产品' })).toBeInTheDocument()
    expect(screen.getByText('量潮产品云')).toBeInTheDocument()
    // 这一页不出现组件与站点细节
    expect(screen.queryByText('GitHub Release')).toBeNull()
    expect(screen.queryByText('命令行')).toBeNull()
  })

  it('二级：点进一个产品，看到它的结构（组件）', () => {
    go('#/p/qtcloud-product')
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '量潮产品云' })).toBeInTheDocument()
    expect(container.querySelectorAll('.list.tight li')).toHaveLength(5)
    // 这一页不出现四站进度
    expect(screen.queryByText('FlatPark')).toBeNull()
    expect(screen.getByText('看发布情况')).toBeInTheDocument()
  })

  it('三级：再看发布情况，四站进度与日期', () => {
    go('#/p/qtcloud-product/release')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.st')).toHaveLength(4)
    const badges = [...container.querySelectorAll('.badge')].map((e) => e.textContent)
    expect(badges).toEqual(['已发', '已发', '未发', '未发'])
    expect(screen.getAllByText(/截至/).length).toBeGreaterThan(0)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('未知产品给出退路', () => {
    go('#/p/nope')
    render(<App />)
    expect(screen.getByText('没有这个产品。')).toBeInTheDocument()
  })
})
