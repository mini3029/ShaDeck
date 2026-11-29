import { parseSkill } from '../lib/skillText'

// 능력 텍스트 렌더링.
// - 카드 이름 키워드(links 에 있고 자기 자신이 아닌 것) → 누르면 해당 카드를 여는 버튼
// - 그 외 키워드 → 강조 표시만 (설명은 상세 창의 키워드 설명 칸에 표시)
// 진화시/초진화시 블록은 텍스트에 이미 [진화시] 키워드가 있으므로 별도 라벨 없이 색만 구분한다.
export default function SkillText({ text, links = {}, selfId, onOpenCard }) {
  const blocks = parseSkill(text)
  if (blocks.length === 0) return null

  return (
    <div className="skill">
      {blocks.map((block, i) => (
        <p key={i} className={`skill-block skill-${block.kind}`}>
          {block.segments.map((seg, j) => {
            if (!seg.keyword) return seg.text
            const linkedId = links[seg.text]
            if (linkedId && linkedId !== selfId && onOpenCard) {
              return (
                <button
                  key={j}
                  type="button"
                  className="kw kw-card"
                  onClick={() => onOpenCard(linkedId)}
                >
                  {seg.text}
                </button>
              )
            }
            return (
              <b key={j} className="kw">
                {seg.text}
              </b>
            )
          })}
        </p>
      ))}
    </div>
  )
}
