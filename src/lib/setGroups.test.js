import { describe, expect, it } from 'vitest'
import { groupSets, isPresetActive, togglePreset } from './setGroups'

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

  it('로테이션 카드가 일부(절반 이하)만 있는 카드팩은 로테이션 외로', () => {
    // 전설의 개막: 142장 중 1장만 로테이션 표시
    const mixed = [
      { set: 10001, rotation: true },
      { set: 10001, rotation: false },
      { set: 10001, rotation: false },
    ]
    const { rotation, unlimited } = groupSets([{ id: 10001, name: '전설의 개막' }], mixed)
    expect(rotation).toEqual([])
    expect(unlimited.map((s) => s.id)).toEqual([10001])
  })

  it('카드가 하나도 없는 카드팩은 언리미티드로', () => {
    const { unlimited } = groupSets([{ id: 99999, name: '빈 팩' }], cards)
    expect(unlimited.map((s) => s.id)).toEqual([99999])
  })
})

describe('카드팩 단축 선택 (전체 / 로테이션)', () => {
  const rotationIds = [10011, 10006, 10000]

  it('선택된 카드팩이 묶음과 정확히 같을 때만 활성', () => {
    expect(isPresetActive([10000, 10011, 10006], rotationIds)).toBe(true)
    expect(isPresetActive([10011, 10006], rotationIds)).toBe(false)
    expect(isPresetActive([10011, 10006, 10000, 10005], rotationIds)).toBe(false)
    expect(isPresetActive([], [])).toBe(false)
  })

  it('누르면 그 묶음만 선택, 이미 활성이면 전부 해제', () => {
    expect(togglePreset([10005], rotationIds)).toEqual(rotationIds)
    expect(togglePreset([10000, 10011, 10006], rotationIds)).toEqual([])
  })
})
