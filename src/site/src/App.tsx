import './App.css'
import ReleaseEngine from './ReleaseEngine'

// 整页只有一件事：我们怎么一步一步发
function App() {
  return (
    <main className="page">
      <header className="top">
        <p className="brand">量潮产品云</p>
        <h1>我们怎么一步一步发</h1>
      </header>

      <ReleaseEngine />

      <footer>发布这一环，交给量潮产品云。</footer>
    </main>
  )
}

export default App
