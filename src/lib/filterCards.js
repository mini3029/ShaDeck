import { MAX_COST_BUTTON } from '../constants'
import { plainSkill } from './skillText'

export const EMPTY_FILTERS = {
  query: '',
  classes: [],
  costs: [],
  types: [],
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
    filters.rarities.length > 0 ||
    filters.sets.length > 0 ||
    filters.rotationOnly
  )
}

// 검색용 텍스트(이름 + 다른 스타일 이름 + 태그 제거한 능력 설명)를 미리 만들어 둔다.
export function indexCards(cards) {
  return cards.map((card) => {
    const styleNames = (card.styles ?? []).map((style) => style.name ?? '')
    return {
      ...card,
      searchText: [card.name, ...styleNames, plainSkill(card.skill)].join('\n').toLowerCase(),
    }
  })
}

const matches = (selected, value) => selected.length === 0 || selected.includes(value)

export function filterCards(cards, filters) {
  const query = filters.query.trim().toLowerCase()
  const terms = query ? query.split(/\s+/) : []

  return cards.filter((card) => {
    if (!matches(filters.classes, card.class)) return false
    if (!matches(filters.costs, Math.min(card.cost, MAX_COST_BUTTON))) return false
    if (!matches(filters.types, card.type)) return false
    if (!matches(filters.rarities, card.rarity)) return false
    if (!matches(filters.sets, card.set)) return false
    if (filters.rotationOnly && !card.rotation) return false
    return terms.every((term) => card.searchText.includes(term))
  })
}
