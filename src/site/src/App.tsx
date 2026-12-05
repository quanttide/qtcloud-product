import { useEffect, useState } from 'react'
import './App.css'
import Architecture from './Architecture'
import StatusBoard from './StatusBoard'
import ReleaseEngine from './ReleaseEngine'

// 56rem 以下三张图换成紧凑版：再宽就放得下原图，再窄原图缩到看不清
const NARROW = '(max-width: 56rem)'

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia?.(NARROW).matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.(NARROW)
    if (!mq) return
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return narrow
}

function App() {
  const narrow = useNarrow()
  return (
    <main className="page">
      <h1>量潮产品云</h1>

      <section>
        <h2>产品架构</h2>
        <Architecture compact={narrow} />
      </section>

      <section>
        <h2>产品状态</h2>
        <StatusBoard compact={narrow} />
      </section>

      <section>
        <h2>产品发布</h2>
        <ReleaseEngine compact={narrow} />
      </section>
    </main>
  )
}

export default App
