import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

afterEach(cleanup)

describe('lite：餐厅一页讲完架构，不摆厨房的版本与排期', () => {
  it('五段按顺序铺开，标题是架构自己的词', () => {
    const { container } = render(<App />)
    const secs = [...container.querySelectorAll('.secTitle')].map((h) => h.firstChild?.textContent)
    expect(secs).toEqual(['四个端位', '两层关系', '配方', '每朵云治一种混乱', '客户与验收'])
  })

  it('首屏一句结论把配方走完四个位置', () => {
    render(<App />)
    expect(
      screen.getByText('同一份配方：在云里写下，在门店上架，在厨房照着做，在餐厅交给你'),
    ).toBeInTheDocument()
  })

  it('四个端位：site 店招、lite 餐厅、studio 厨房、cli 给 AI 取货，lite 自己加重', () => {
    const { container } = render(<App />)
    const roles = [...container.querySelectorAll('.roleName')].map((c) => c.textContent)
    expect(roles).toEqual(['site', 'lite', 'studio', 'cli'])
    expect(container.querySelectorAll('.role.here')).toHaveLength(1)
    expect(container.querySelector('.role.here .roleName')).toHaveTextContent('lite')
    expect(screen.getByText(/餐厅：上架的是能直接用的东西/)).toBeInTheDocument()
    expect(screen.getByText(/厨房：照着配方加工/)).toBeInTheDocument()
  })

  it('两层关系分两对，主体不混：门店与中央厨房在前，餐厅与厨房在后', () => {
    const { container } = render(<App />)
    const names = [...container.querySelectorAll('.pairName')].map((n) => n.textContent)
    expect(names).toEqual(['门店与中央厨房', '餐厅与厨房'])
    expect(screen.getByText(/量潮数据、量潮课堂、量潮咨询、量潮云 是门店/)).toBeInTheDocument()
    expect(screen.getByText(/studio 是厨房、lite 是餐厅、site 是店招/)).toBeInTheDocument()
  })

  it('配方四步：云里写下 → 门店上架 → studio 照着做 → lite 交出去，附三条约束', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.step')).toHaveLength(4)
    const at = [...container.querySelectorAll('.stepAt')].map((s) => s.textContent)
    expect(at).toEqual(['云里', '门店', 'studio', 'lite'])
    expect(screen.getByText(/餐厅不生产/)).toBeInTheDocument()
    expect(screen.getByText(/厨房不接待/)).toBeInTheDocument()
    expect(screen.getByText(/改配方两处同时变/)).toBeInTheDocument()
  })

  it('四朵云各治一种混乱，产品云标成元层；量潮云的双职单独交代', () => {
    const { container } = render(<App />)
    expect(container.querySelectorAll('.cloud')).toHaveLength(4)
    expect(container.querySelectorAll('.cloud.self')).toHaveLength(1)
    expect(container.querySelector('.cloud.self .cloudName')).toHaveTextContent('产品云')
    expect(screen.getByText(/元层：先把产品之间是什么关系讲明白/)).toBeInTheDocument()
    expect(screen.getByText(/量潮云同时是四家门店之一/)).toBeInTheDocument()
  })

  it('客户是企业或团队，实训基地是第一个外部企业用户', () => {
    render(<App />)
    expect(screen.getByText('客户是企业或团队，不是个人')).toBeInTheDocument()
    expect(screen.getByText(/第一个外部企业用户/)).toBeInTheDocument()
  })

  it('不再有产品清单与版本号：内部事实只留一条去工作台的出口', () => {
    const { container } = render(<App />)
    expect(container.querySelector('.plist')).toBeNull()
    expect(screen.queryByText('已发 2 站，还差 2 站')).toBeNull()
    expect(screen.queryByText(/0\.1\.0-beta/)).toBeNull()
    expect(screen.queryByRole('heading', { name: '产品' })).toBeNull()
    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.querySelector('.exitLink')).toHaveAttribute(
      'href',
      'https://studio.product.cloud.quanttide.com',
    )
  })
})
