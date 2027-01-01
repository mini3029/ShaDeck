import { useDeferredValue, useMemo, useRef, useState } from 'react'
import CardDetail from '../components/CardDetail'
import CardGrid from '../components/CardGrid'
import Disclaimer from '../components/Disclaimer'
import FilterPanel, { SearchBox } from '../components/FilterPanel'
import Pagination from '../components/Pagination'
import { EMPTY_FILTERS, filterCards, isFiltered } from '../lib/filterCards'
import { clampPage, pageCount, pageSlice } from '../lib/pagination'
import { groupSets } from '../lib/setGroups'
import { SETS } from '../constants'

// 2·3·4·6·8열 어느 쪽이어도 마지막 줄이 꽉 차는 수
const PAGE_SIZE = 48

export default function CardDatabase({ cards, byId }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const resultsRef = useRef(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  // 상세 창에서 카드 이름을 눌러 이동한 기록. 마지막 항목이 현재 보이는 카드.
  const [history, setHistory] = useState([])
  const deferredFilters = useDeferredValue(filters)

  const setGroups = useMemo(() => groupSets(SETS, cards), [cards])
  const visible = useMemo(() => filterCards(cards, deferredFilters), [cards, deferredFilters])
  const totalPages = pageCount(visible.length, PAGE_SIZE)
  const currentPage = clampPage(page, visible.length, PAGE_SIZE)
  const pageCards = pageSlice(visible, currentPage, PAGE_SIZE)

  // 필터·검색어가 바뀌면 1페이지부터
  const updateFilters = (next) => {
    setFilters(next)
    setPage(1)
  }
  const reset = () => updateFilters(EMPTY_FILTERS)
  // 데스크톱은 카드 목록 영역만 스크롤되고, 모바일은 페이지 전체가 스크롤된다
  const goToPage = (next) => {
    setPage(next)
    const results = resultsRef.current
    if (!results) return
    if (results.scrollHeight > results.clientHeight) results.scrollTo({ top: 0 })
    else results.scrollIntoView({ block: 'start' })
  }
  const current = history.length ? byId.get(history[history.length - 1]) : null

  return (
    <div className="db-page">
      <div className="db-sidebar">
        <SearchBox value={filters.query} onChange={(query) => updateFilters({ ...filters, query })} />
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
          onChange={updateFilters}
          open={filtersOpen}
          setGroups={setGroups}
        />
      </div>

      <section className="results" aria-label="카드 목록" ref={resultsRef}>
        <div className="results-bar">
          <p aria-live="polite">
            카드 <strong>{visible.length}</strong>장
            {totalPages > 1 && (
              <span className="page-status">
                {currentPage} / {totalPages}페이지
              </span>
            )}
          </p>
          {isFiltered(filters) && (
            <button type="button" className="text-button" onClick={reset}>
              필터 초기화
            </button>
          )}
        </div>
        <CardGrid cards={pageCards} onSelect={(card) => setHistory([card.id])} onReset={reset} />
        <Pagination page={currentPage} totalPages={totalPages} onChange={goToPage} />
        <Disclaimer />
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
