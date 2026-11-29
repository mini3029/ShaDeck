// 카드 능력 텍스트의 게임 내 마크업:
//   <color=Keyword>…</color>  키워드 강조
//   <hr>                      능력 구분선
//   <ev>…</ev>                진화시 능력
//   <sev>…</sev>              초진화시 능력

const TAG_PATTERN = /<\/?(color(=[^>]*)?|ev|sev|hr)>/g

export function plainSkill(text) {
  return text.replace(TAG_PATTERN, ' ').replace(/[ \t]+/g, ' ').trim()
}

// 텍스트에 나오는 키워드 이름 목록 (중복 제거, 등장 순서 유지)
export function keywordsIn(text) {
  const found = [...(text ?? '').matchAll(/<color=[^>]*>(.*?)<\/color>/gs)].map((m) => m[1])
  return [...new Set(found)]
}

// 능력 텍스트를 <hr> 기준 블록으로 나누고, 각 블록을 일반 텍스트/키워드 조각으로 쪼갠다.
export function parseSkill(text) {
  if (!text) return []
  return text
    .split('<hr>')
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      const kind = block.startsWith('<sev>') ? 'sev' : block.startsWith('<ev>') ? 'ev' : 'base'
      const body = block.replace(/<\/?s?ev>/g, '').trim()
      const segments = body
        .split(/(<color=[^>]*>.*?<\/color>)/s)
        .filter((s) => s !== '')
        .map((s) => {
          const m = s.match(/^<color=[^>]*>(.*?)<\/color>$/s)
          return m ? { keyword: true, text: m[1] } : { keyword: false, text: s }
        })
      return { kind, segments }
    })
}
