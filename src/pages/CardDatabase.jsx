import { useDeferredValue, useMemo, useState } from 'react'
import CardDetail from '../components/CardDetail'
import CardGrid from '../components/CardGrid'
import FilterPanel, { SearchBox } from '../components/FilterPanel'
import { EMPTY_FILTERS, filterCards, isFiltered, tribeOptions } from '../lib/filterCards'

export default function CardDatabase({ cards, byId }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  // 상세 창에서 카드 이름을 눌러 이동한 기록. 마지막 항목이 현재 보이는 카드.
  const [history, setHistory] = useState([])
  const deferredFilters = useDeferredValue(filters)

  const tribes = useMemo(() => tribeOptions(cards), [cards])
  const visible = useMemo(() => filterCards(cards, deferredFilters), [cards, deferredFilters])
  const reset = () => setFilters(EMPTY_FILTERS)
  const current = history.length ? byId.get(history[history.length - 1]) : null

  return (
    <div className="db-page">
      <div className="db-sidebar">
        <SearchBox value={filters.query} onChange={(query) => setFilters({ ...filters, query })} />
        <button
          type="button"
          className="filter-toggle"
          aria-expanded={filtersOpen}
          aria-controls="filter-panel"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? '필터 닫기' : '필터 열기'}
        </button>
        <FilterPanel
          id="filter-panel"
          filters={filters}
          onChange={setFilters}
          open={filtersOpen}
          tribes={tribes}
        />
      </div>

      <section className="results" aria-label="카드 목록">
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
        <CardGrid cards={visible} onSelect={(card) => setHistory([card.id])} onReset={reset} />
      </section>

      {current && (
        <CardDetail
          card={current}
          byId={byId}
          canGoBack={history.length > 1}
          onBack={() => setHistory((h) => h.slice(0, -1))}
          onOpenCard={(id) => setHistory((h) => [...h, id])}
          onClose={() => setHistory([])}
        />
      )}
    </div>
  )
}
