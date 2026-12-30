// 카드팩을 로테이션 / 언리미티드로 나눈다.
// 로테이션 여부는 카드 데이터의 rotation 표시로 판단하므로, 로테이션이 바뀌어도 코드 수정이 필요 없다.
export function groupSets(sets, cards) {
  const rotationSetIds = new Set(cards.filter((c) => !c.token && c.rotation).map((c) => c.set))
  return {
    rotation: sets.filter((s) => rotationSetIds.has(s.id)),
    unlimited: sets.filter((s) => !rotationSetIds.has(s.id)),
  }
}

// 묶음 제목 클릭: 묶음 전체가 선택돼 있으면 해제, 아니면 전체 선택
export function toggleGroup(selected, groupIds) {
  const allSelected = groupIds.every((id) => selected.includes(id))
  if (allSelected) return selected.filter((id) => !groupIds.includes(id))
  return [...selected, ...groupIds.filter((id) => !selected.includes(id))]
}
