import { MAX_COST_BUTTON } from '../constants'
import { plainSkill } from './skillText'

export const EMPTY_FILTERS = {
  query: '',
  classes: [],
  costs: [],
  types: [],
  tribes: [],
  rarities: [],
  sets: [],
  rotationOnly: false,
}

export function isFiltered(filters) {
  return (
    filters.query.trim() !== '' ||
    filters.classes.length > 0 ||
    filters.costs.length > 0 ||
    filters.types.length > 0 ||
    filters.tribes.length > 0 ||
    filters.rarities.length > 0 ||
    filters.sets.length > 0 ||
    filters.rotationOnly
  )
}

// 카드 목록에 실제로 등장하는 종족 (가나다순). 새 종족이 추가되면 자동으로 필터에 나타난다.
export function tribeOptions(cards) {
  const names = new Set(cards.flatMap((card) => card.tribes ?? []))
  return [...names].sort((a, b) => a.localeCompare(b, 'ko')).map((name) => ({ id: name, name }))
}

// 검색용 텍스트(이름 + 태그 제거한 능력 설명)를 미리 만들어 둔다.
export function indexCards(cards) {
  return cards.map((card) => ({
    ...card,
    searchText: `${card.name}\n${plainSkill(card.skill)}`.toLowerCase(),
  }))
}

const matches = (selected, value) => selected.length === 0 || selected.includes(value)

export function filterCards(cards, filters) {
  const query = filters.query.trim().toLowerCase()
  const terms = query ? query.split(/\s+/) : []

  return cards.filter((card) => {
    if (!matches(filters.classes, card.class)) return false
    if (!matches(filters.costs, Math.min(card.cost, MAX_COST_BUTTON))) return false
    if (!matches(filters.types, card.type)) return false
    if (filters.tribes.length > 0 && !card.tribes?.some((t) => filters.tribes.includes(t)))
      return false
    if (!matches(filters.rarities, card.rarity)) return false
    if (!matches(filters.sets, card.set)) return false
    if (filters.rotationOnly && !card.rotation) return false
    return terms.every((term) => card.searchText.includes(term))
  })
}
