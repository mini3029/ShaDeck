import { describe, expect, it } from 'vitest'
import { pageCount, pageItems, pageSlice } from './pagination'

describe('pageCount', () => {
  it('나머지가 있으면 올림, 0장이어도 최소 1페이지', () => {
    expect(pageCount(887, 48)).toBe(19)
    expect(pageCount(48, 48)).toBe(1)
    expect(pageCount(0, 48)).toBe(1)
  })
})

describe('pageSlice', () => {
  const items = Array.from({ length: 100 }, (_, i) => i)

  it('해당 페이지의 항목만', () => {
    expect(pageSlice(items, 1, 48)).toEqual(items.slice(0, 48))
    expect(pageSlice(items, 3, 48)).toEqual([96, 97, 98, 99])
  })

  it('범위를 벗어난 페이지는 마지막/첫 페이지로', () => {
    expect(pageSlice(items, 99, 48)).toEqual([96, 97, 98, 99])
    expect(pageSlice(items, 0, 48)).toEqual(items.slice(0, 48))
  })
})

describe('pageItems (페이지 번호 버튼 목록)', () => {
  it('페이지가 적으면 전부 표시', () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('가운데 페이지: 처음·끝 + 주변 2페이지, 사이는 생략', () => {
    expect(pageItems(10, 19)).toEqual([1, '…', 8, 9, 10, 11, 12, '…', 19])
  })

  it('앞쪽/뒤쪽 페이지는 한쪽만 생략', () => {
    expect(pageItems(1, 19)).toEqual([1, 2, 3, '…', 19])
    expect(pageItems(4, 19)).toEqual([1, 2, 3, 4, 5, 6, '…', 19])
    expect(pageItems(19, 19)).toEqual([1, '…', 17, 18, 19])
  })

  it('생략 기호가 숫자 하나만 가리면 그 숫자를 표시', () => {
    // 1 … 3 대신 1 2 3
    expect(pageItems(5, 19)).toEqual([1, 2, 3, 4, 5, 6, 7, '…', 19])
  })
})
