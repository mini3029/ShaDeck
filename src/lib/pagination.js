export function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize))
}

// page는 1부터. 범위를 벗어나면 가장 가까운 페이지로 맞춘다.
export function clampPage(page, total, pageSize) {
  return Math.min(Math.max(1, page), pageCount(total, pageSize))
}

export function pageSlice(items, page, pageSize) {
  const start = (clampPage(page, items.length, pageSize) - 1) * pageSize
  return items.slice(start, start + pageSize)
}

// 페이지 번호 버튼 목록: 처음·끝 페이지 + 현재 페이지 주변 2페이지, 나머지는 '…'
export function pageItems(current, total, around = 2) {
  const pages = new Set([1, total])
  for (let p = current - around; p <= current + around; p++) {
    if (p >= 1 && p <= total) pages.add(p)
  }
  const sorted = [...pages].sort((a, b) => a - b)

  const items = []
  for (const p of sorted) {
    const prev = items.at(-1)
    if (typeof prev === 'number' && p - prev === 2) items.push(prev + 1) // 숫자 하나만 빠지면 그냥 표시
    else if (typeof prev === 'number' && p - prev > 2) items.push('…')
    items.push(p)
  }
  return items
}
