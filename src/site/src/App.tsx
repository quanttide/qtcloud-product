import './App.css'
import Architecture from './Architecture'
import StatusBoard from './StatusBoard'
import ReleaseEngine from './ReleaseEngine'

function App() {
  return (
    <main className="page">
      <h1>量潮产品云</h1>

      <section>
        <h2>产品架构</h2>
        <Architecture />
      </section>

      <section>
        <h2>产品状态</h2>
        <StatusBoard />
      </section>

      <section>
        <h2>产品发布</h2>
        <ReleaseEngine />
      </section>
    </main>
  )
}

export default App
