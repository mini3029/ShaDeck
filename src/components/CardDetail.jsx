import { useEffect, useRef, useState } from 'react'
import { CLASS_BY_ID, RARITY_BY_ID, SET_BY_ID, TYPE_BY_ID, imageUrl } from '../constants'
import SkillText from './SkillText'

export default function CardDetail({ card, onClose }) {
  const dialogRef = useRef(null)
  const [showEvo, setShowEvo] = useState(false)

  // 언마운트 시 close()를 부르면 close 이벤트 → onClose가 다시 호출되므로 정리 함수는 두지 않는다.
  // (StrictMode에서 effect가 두 번 실행되어도 open 체크로 중복 호출을 막는다)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const cls = CLASS_BY_ID[card.class]
  const image = showEvo && card.evoImage ? card.evoImage : card.image

  return (
    <dialog
      ref={dialogRef}
      className="card-detail"
      style={{ '--class-color': cls.color }}
      aria-labelledby="card-detail-name"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="detail-body">
        <div className="detail-art">
          <img src={imageUrl(image)} alt={card.name} width="530" height="687" />
          {card.evoImage && (
            <div className="evo-switch" role="group" aria-label="카드 상태">
              <button type="button" aria-pressed={!showEvo} onClick={() => setShowEvo(false)}>
                진화 전
              </button>
              <button type="button" aria-pressed={showEvo} onClick={() => setShowEvo(true)}>
                진화 후
              </button>
            </div>
          )}
        </div>

        <div className="detail-text">
          <h2 id="card-detail-name">{card.name}</h2>
          <dl className="detail-meta">
            <div>
              <dt>클래스</dt>
              <dd className="class-name">{cls.name}</dd>
            </div>
            <div>
              <dt>종류</dt>
              <dd>{TYPE_BY_ID[card.type].name}</dd>
            </div>
            <div>
              <dt>비용</dt>
              <dd>{card.cost}</dd>
            </div>
            {card.type === 'follower' && (
              <div>
                <dt>공격력/체력</dt>
                <dd>
                  {card.atk}/{card.life}
                </dd>
              </div>
            )}
            <div>
              <dt>레어도</dt>
              <dd>{RARITY_BY_ID[card.rarity].name}</dd>
            </div>
            <div>
              <dt>카드팩</dt>
              <dd>{SET_BY_ID[card.set]?.name ?? card.set}</dd>
            </div>
          </dl>

          <SkillText text={card.skill} />

          {card.flavour && <blockquote className="flavour">{card.flavour}</blockquote>}
          {card.cv && <p className="cv">CV {card.cv}</p>}
        </div>
      </div>

      <button type="button" className="close-button" onClick={onClose} aria-label="닫기">
        ×
      </button>
    </dialog>
  )
}
