import { parseSkill } from '../lib/skillText'

// 진화시/초진화시 블록은 텍스트에 이미 [진화시] 키워드가 있으므로 별도 라벨 없이 색만 구분한다.
export default function SkillText({ text }) {
  const blocks = parseSkill(text)
  if (blocks.length === 0) return null

  return (
    <div className="skill">
      {blocks.map((block, i) => (
        <p key={i} className={`skill-block skill-${block.kind}`}>
          {block.segments.map((seg, j) =>
            seg.keyword ? (
              <b key={j} className="kw">
                {seg.text}
              </b>
            ) : (
              seg.text
            ),
          )}
        </p>
      ))}
    </div>
  )
}
