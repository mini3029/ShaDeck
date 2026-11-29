import { imageUrl } from '../constants'

export default function CardGrid({ cards, onSelect, onReset }) {
  if (cards.length === 0) {
    return (
      <div className="empty">
        <p>조건에 맞는 카드가 없습니다. 필터를 줄이거나 검색어를 바꿔 보세요.</p>
        <button type="button" className="text-button" onClick={onReset}>
          필터 초기화
        </button>
      </div>
    )
  }

  return (
    <ul className="card-grid">
      {cards.map((card) => (
        <li key={card.id}>
          <button type="button" className="card-thumb" onClick={() => onSelect(card)}>
            <img
              src={imageUrl(card.image)}
              alt={card.name}
              width="530"
              height="687"
              loading="lazy"
              decoding="async"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}
