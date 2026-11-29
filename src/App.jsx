import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import CardDetail from './components/CardDetail'
import CardGrid from './components/CardGrid'
import ClassStrip from './components/ClassStrip'
import FilterPanel from './components/FilterPanel'
import { EMPTY_FILTERS, filterCards, indexCards, isFiltered } from './lib/filterCards'
import './App.css'

const CARDS_URL = `${import.meta.env.BASE_URL}data/cards.json`

function useCards() {
  const [state, setState] = useState({ cards: [], status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetch(CARDS_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => !cancelled && setState({ cards: indexCards(data), status: 'ready' }))
      .catch(() => !cancelled && setState({ cards: [], status: 'error' }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}

function App() {
  const { cards, status } = useCards()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [selected, setSelected] = useState(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const deferredFilters = useDeferredValue(filters)

  const visible = useMemo(() => filterCards(cards, deferredFilters), [cards, deferredFilters])
  const reset = () => setFilters(EMPTY_FILTERS)

  return (
    <div className="app">
      <header className="site-header">
        <h1 className="logo">ShaDeck</h1>
        <input
          type="search"
          className="search"
          placeholder="카드 이름이나 능력으로 검색"
          aria-label="카드 검색"
          value={filters.query}
          onChange={(e) => setFilters({ ...filters, query: e.target.value })}
        />
      </header>

      <ClassStrip
        selected={filters.classes}
        onChange={(classes) => setFilters({ ...filters, classes })}
      />

      <div className="layout">
        <button
          type="button"
          className="filter-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? '상세 필터 닫기' : '상세 필터 열기'}
        </button>
        <FilterPanel
          id="filter-panel"
          filters={filters}
          onChange={setFilters}
          open={filtersOpen}
        />

        <main className="results">
          {status === 'loading' && <p className="status">카드 목록을 불러오는 중입니다.</p>}
          {status === 'error' && (
            <p className="status">
              카드 목록을 불러오지 못했습니다. 네트워크 연결을 확인하고 새로고침해 주세요.
            </p>
          )}
          {status === 'ready' && (
            <>
              <div className="results-bar">
                <p aria-live="polite">
                  카드 <strong>{visible.length}</strong>장
                </p>
                {isFiltered(filters) && (
                  <button type="button" className="text-button" onClick={reset}>
                    필터 초기화
                  </button>
                )}
              </div>
              <CardGrid cards={visible} onSelect={setSelected} onReset={reset} />
            </>
          )}
        </main>
      </div>

      <footer className="disclaimer">
        비공식 팬 사이트입니다. 모든 카드 이미지와 텍스트의 권리는 Cygames, Inc.에 있습니다.
      </footer>

      {selected && (
        <CardDetail key={selected.id} card={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}

export default App
