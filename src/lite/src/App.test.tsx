import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

const go = (hash: string) => window.history.pushState({}, '', hash)

beforeEach(() => go('#/'))
afterEach(cleanup)

describe('Lite 渐进式披露 + 视觉优先', () => {
  it('一层：产品名 + 一个环，没有状态文字', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: '产品' })).toBeInTheDocument()
    expect(screen.getByText('量潮产品云')).toBeInTheDocument()
    expect(container.querySelectorAll('.ring')).toHaveLength(1)
    // 状态由环表达，不再写「已发 x/4 站」「版本号」
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/已发|站|0\.1\.0/)
  })

  it('二层：阶梯表达进度，没有阶段词与版本号', () => {
    go('#/p/qtcloud-product')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.stairs .col')).toHaveLength(5)
    expect(container.querySelectorAll('.bar')).toHaveLength(5)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/上线|预览|骨架|设计/)
    expect(screen.getByText('发布情况')).toBeInTheDocument()
  })

  it('三层：轨道表达站点状态，勾只在已发的站', () => {
    go('#/p/qtcloud-product/release')
    const { container } = render(<App />)
    expect(container.querySelectorAll('.stop')).toHaveLength(4)
    expect(container.querySelectorAll('.stop.done')).toHaveLength(2)
    expect(container.querySelectorAll('.node svg')).toHaveLength(2)
    const text = container.textContent ?? ''
    expect(text).not.toMatch(/已发|未发|等人审/)
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })

  it('每层都能退回上一层', () => {
    go('#/p/qtcloud-product/release')
    const { container } = render(<App />)
    const back = container.querySelector('.back')
    expect(back?.getAttribute('href')).toBe('#/p/qtcloud-product')
  })
})
