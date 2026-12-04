import { pageItems } from '../lib/pagination'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="페이지">
      <button
        type="button"
        className="page-step"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        이전
      </button>
      <ol>
        {pageItems(page, totalPages).map((item, i) =>
          item === '…' ? (
            <li key={`gap-${i}`} className="page-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className="page-number"
                aria-current={item === page ? 'page' : undefined}
                aria-label={`${item}페이지`}
                onClick={() => onChange(item)}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ol>
      <button
        type="button"
        className="page-step"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        다음
      </button>
    </nav>
  )
}
