import { useEffect, useRef, useState } from 'react'
import { CLASS_BY_ID, RARITY_BY_ID, SET_BY_ID, TYPE_BY_ID, imageUrl } from '../constants'
import { EFFECT_LABELS, KEYWORDS } from '../data/keywords'
import { keywordsIn } from '../lib/skillText'
import SkillText from './SkillText'

function glossaryFor(card) {
  const texts = [card.skill, ...(card.effects ?? []).map((e) => e.skill)]
  const names = [...new Set(texts.flatMap(keywordsIn))]
  // 특수 효과(크레스트 등) 자체도 설명 대상
  for (const effect of card.effects ?? []) {
    const label = EFFECT_LABELS[effect.type]
    if (label && !names.includes(label)) names.push(label)
  }
  return names.filter((name) => KEYWORDS[name]).map((name) => [name, KEYWORDS[name]])
}

function setName(card) {
  if (card.token) return '토큰'
  return SET_BY_ID[card.set]?.name ?? String(card.set)
}

export default function CardDetail({ card, byId, canGoBack, onBack, onOpenCard, onClose }) {
  const dialogRef = useRef(null)

  // 언마운트 시 close()를 부르면 close 이벤트 → onClose가 다시 호출되므로 정리 함수는 두지 않는다.
  // (StrictMode에서 effect가 두 번 실행되어도 open 체크로 중복 호출을 막는다)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  // 다른 카드로 이동하면 맨 위로 스크롤
  useEffect(() => {
    dialogRef.current?.scrollTo(0, 0)
  }, [card.id])

  return (
    <dialog
      ref={dialogRef}
      className="card-detail"
      style={{ '--class-color': CLASS_BY_ID[card.class].color }}
      aria-labelledby="card-detail-name"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="detail-toolbar">
        {canGoBack && (
          <button type="button" className="back-button" onClick={onBack}>
            ← 이전 카드
          </button>
        )}
        <button type="button" className="close-button" onClick={onClose} aria-label="닫기">
          ×
        </button>
      </div>

      {/* key로 카드가 바뀔 때 진화 전/후 선택 등 내부 상태를 초기화 */}
      <CardDetailBody key={card.id} card={card} byId={byId} onOpenCard={onOpenCard} />
    </dialog>
  )
}

// 선택한 스타일의 값으로 덮어쓴 표시용 카드. 스타일에 없는 항목은 원래 카드 값을 쓴다.
// 단, 일러스트레이터는 그림이 다르므로 원래 카드 값을 쓰지 않는다(스타일에 있을 때만 표시).
function applyStyle(card, style) {
  if (!style) return card
  return {
    ...card,
    name: style.name ?? card.name,
    image: style.image,
    evoImage: style.evoImage ?? card.evoImage,
    flavour: style.flavour ?? card.flavour,
    evoFlavour: style.evoFlavour ?? card.evoFlavour,
    cv: style.cv ?? card.cv,
    illustrator: style.illustrator,
  }
}

function CardDetailBody({ card, byId, onOpenCard }) {
  const [showEvo, setShowEvo] = useState(false)
  // 0 = 기본 일러스트, 1~ = card.styles[n-1]
  const [styleIndex, setStyleIndex] = useState(0)

  const cls = CLASS_BY_ID[card.class]
  const view = applyStyle(card, card.styles?.[styleIndex - 1])
  const evolved = showEvo && Boolean(view.evoImage)
  const image = evolved ? view.evoImage : view.image
  const flavour = evolved && view.evoFlavour ? view.evoFlavour : view.flavour
  const glossary = glossaryFor(card)
  const related = (card.related ?? []).map((id) => byId.get(id)).filter(Boolean)
  const skillProps = { links: card.links, selfId: card.id, onOpenCard }

  return (
    <div className={`detail-body${glossary.length ? ' has-glossary' : ''}`}>
      <div className="detail-art">
        <img src={imageUrl(image)} alt={view.name} width="530" height="687" />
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
        {card.styles && (
          <div className="style-picker" role="group" aria-label="일러스트 스타일">
            {['기본', ...card.styles.map((_, i) => `스타일 ${i + 1}`)].map((label, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={styleIndex === i}
                onClick={() => {
                  // 스타일을 바꾸면 진화 전 이미지부터 보여 준다
                  setStyleIndex(i)
                  setShowEvo(false)
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="detail-text">
        <h2 id="card-detail-name">{view.name}</h2>
        <dl className="detail-meta">
          <div>
            <dt>클래스</dt>
            <dd className="class-name">{cls.name}</dd>
          </div>
          <div>
            <dt>종류</dt>
            <dd>{TYPE_BY_ID[card.type].name}</dd>
          </div>
          {card.tribes && (
            <div>
              <dt>종족</dt>
              <dd>{card.tribes.join(', ')}</dd>
            </div>
          )}
          {!card.token && (
            <div>
              <dt>레어도</dt>
              <dd>{RARITY_BY_ID[card.rarity].name}</dd>
            </div>
          )}
          <div>
            <dt>카드팩</dt>
            <dd>{setName(card)}</dd>
          </div>
        </dl>

        <SkillText text={card.skill} {...skillProps} />

        {card.effects?.map((effect, i) => (
          <section key={i} className="detail-effect">
            <h3>
              {EFFECT_LABELS[effect.type] ?? '특수 효과'}
              {effect.type !== 'crest' && effect.type !== 'faith' && (
                <span className="effect-cost">비용 {effect.cost}</span>
              )}
            </h3>
            <SkillText text={effect.skill} {...skillProps} />
          </section>
        ))}

        {related.length > 0 && (
          <section className="detail-related">
            <h3>관련 카드</h3>
            <ul>
              {related.map((rc) => (
                <li key={rc.id}>
                  <button type="button" onClick={() => onOpenCard(rc.id)}>
                    <img
                      src={imageUrl(rc.image)}
                      alt=""
                      width="530"
                      height="687"
                      loading="lazy"
                    />
                    <span>{rc.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {flavour && <blockquote className="flavour">{flavour}</blockquote>}
        {(view.cv || view.illustrator) && (
          <p className="credits">
            {view.cv && <span>CV {view.cv}</span>}
            {view.illustrator && <span>일러스트 {view.illustrator}</span>}
          </p>
        )}
      </div>

      {glossary.length > 0 && (
        <aside className="detail-glossary" aria-label="키워드 설명">
          <h3>키워드</h3>
          <dl>
            {glossary.map(([name, desc]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </aside>
      )}
  </div>
  )
}
