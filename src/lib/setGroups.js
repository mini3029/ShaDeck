// 카드팩을 로테이션 / 로테이션 외로 나눈다.
// 로테이션 여부는 카드 데이터의 rotation 표시로 판단하므로, 로테이션이 바뀌어도 코드 수정이 필요 없다.
// 로테이션에서 빠진 팩에도 예외적으로 로테이션 표시가 붙은 카드가 있을 수 있어서(예: 전설의 개막 142장 중 1장)
// 팩 카드의 절반을 넘게 로테이션일 때만 로테이션 팩으로 본다.
export function groupSets(sets, cards) {
  const counts = new Map() // set id → { rotation, total }
  for (const card of cards) {
    if (card.token) continue
    const entry = counts.get(card.set) ?? { rotation: 0, total: 0 }
    entry.total += 1
    if (card.rotation) entry.rotation += 1
    counts.set(card.set, entry)
  }
  const isRotation = (set) => {
    const entry = counts.get(set.id)
    return Boolean(entry) && entry.rotation * 2 > entry.total
  }
  return {
    rotation: sets.filter(isRotation),
    unlimited: sets.filter((s) => !isRotation(s)),
  }
}

// 카드팩 단축 선택(전체 / 로테이션): 선택된 카드팩이 묶음과 정확히 같을 때 활성 표시
export function isPresetActive(selected, presetIds) {
  return (
    presetIds.length > 0 &&
    selected.length === presetIds.length &&
    presetIds.every((id) => selected.includes(id))
  )
}

// 누르면 그 묶음만 선택, 이미 활성이면 전부 해제
export function togglePreset(selected, presetIds) {
  return isPresetActive(selected, presetIds) ? [] : [...presetIds]
}
