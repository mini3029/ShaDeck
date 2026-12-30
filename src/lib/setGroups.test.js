import { describe, expect, it } from 'vitest'
import { groupSets, toggleGroup } from './setGroups'

const SETS = [
  { id: 10011, name: '눈꽃' },
  { id: 10006, name: '아포칼립스' },
  { id: 10005, name: '화취유희' },
  { id: 10002, name: '진화하는 무한' },
  { id: 10001, name: '전설의 개막' },
  { id: 10000, name: '기본팩' },
]

const cards = [
  { set: 10011, rotation: true },
  { set: 10006, rotation: true },
  { set: 10005, rotation: false },
  { set: 10002, rotation: false },
  { set: 10001, rotation: true },
  { set: 10000, rotation: true },
  // 토큰은 판단에서 제외
  { set: 10005, rotation: true, token: true },
]

describe('groupSets', () => {
  it('카드 데이터의 로테이션 여부로 카드팩을 나누고, 원래 순서를 유지', () => {
    const { rotation, unlimited } = groupSets(SETS, cards)
    expect(rotation.map((s) => s.id)).toEqual([10011, 10006, 10001, 10000])
    expect(unlimited.map((s) => s.id)).toEqual([10005, 10002])
  })

  it('카드가 하나도 없는 카드팩은 언리미티드로', () => {
    const { unlimited } = groupSets([{ id: 99999, name: '빈 팩' }], cards)
    expect(unlimited.map((s) => s.id)).toEqual([99999])
  })
})

describe('toggleGroup', () => {
  const group = [10005, 10002]

  it('일부만 선택돼 있으면 묶음 전체를 추가', () => {
    expect(toggleGroup([10011, 10005], group)).toEqual([10011, 10005, 10002])
  })

  it('묶음 전체가 선택돼 있으면 묶음만 해제', () => {
    expect(toggleGroup([10011, 10005, 10002], group)).toEqual([10011])
  })
})
