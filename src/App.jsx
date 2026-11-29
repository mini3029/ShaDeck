import { useCards } from './lib/useCards'
import { useHashTab } from './lib/useHashTab'
import CardDatabase from './pages/CardDatabase'
import DeckBuilder from './pages/DeckBuilder'
import './App.css'

const TABS = [
  { id: 'cards', name: '카드 DB' },
  { id: 'decks', name: '덱 빌더' },
]
const TAB_IDS = TABS.map((t) => t.id)

function App() {
  const { cards, byId, status } = useCards()
  const [tab, setTab] = useHashTab(TAB_IDS, 'cards')

  return (
    <div className="app">
      <header className="site-header">
        <h1 className="logo">ShaDeck</h1>
        <nav className="tabs" aria-label="메뉴">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className="tab"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                setTab(t.id)
              }}
            >
              {t.name}
            </a>
          ))}
        </nav>
      </header>

      <main>
        {status === 'loading' && <p className="status">카드 목록을 불러오는 중입니다.</p>}
        {status === 'error' && (
          <p className="status">
            카드 목록을 불러오지 못했습니다. 네트워크 연결을 확인하고 새로고침해 주세요.
          </p>
        )}
        {/* 탭을 오가도 검색어·필터가 유지되도록 두 탭 모두 마운트해 두고 숨김 처리 */}
        {status === 'ready' && (
          <>
            <div hidden={tab !== 'cards'}>
              <CardDatabase cards={cards} byId={byId} />
            </div>
            <div hidden={tab !== 'decks'}>
              <DeckBuilder />
            </div>
          </>
        )}
      </main>

      <footer className="disclaimer">
        비공식 팬 사이트입니다. 모든 카드 이미지와 텍스트의 권리는 Cygames, Inc.에 있습니다.
      </footer>
    </div>
  )
}

export default App
