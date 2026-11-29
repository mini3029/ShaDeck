import { describe, expect, it } from 'vitest'
import {
  decodeCardToken,
  decodeDeckHash,
  deckShareUrl,
  encodeCardId,
  encodeDeckHash,
  fromGameCards,
  parseDeckHash,
  STARTER_FORMAT,
  starterIdLookup,
  toGameCards,
} from './deckHash'

// 게임 QR에서 해독한 실제 공유 URL (로테이션 / 언리미티드 / 스타터)
const ROTATION_URL =
  'https://shadowverse-wb.com/ko/deck/detail/?hash=1.3.e4Gg.e4Gg.e4Gg.eBpU.eBpU.eBpU.cH3E.cH3E.cH3E.fKNE.fKNE.fKNE.fDXk.fDXk.fDXk.eB7k.eB7k.eB7k.fKcs.fKcs.fKcs.fKpM.fKpM.fKpM.fKsU.fKsU.fKsU.fKZk.fKZk.fKZk.eBKO.eBKO.fL2-.fL2-.fL2-.fL38.fL38.eBpe.eBpe.eBpe'
const UNLIMITED_URL = ROTATION_URL.replace('hash=1.3.', 'hash=2.3.')
const STARTER_URL =
  'https://shadowverse-wb.com/ko/deck/detail/?hash=4.1.58tuE.58tuE.58tuE.58tui.58tui.58tui.58txM.58txM.58txM.58thk.58thk.58thk.58rCM.58rCM.58rCM.58rCW.58rCW.58rCW.58rCq.58rCq.58rCq.58rhc.58rhc.58rhc.58rDw.58rDw.58rDw.58tec.58tec.58tec.58tem.58tem.58tem.58tf4.58tf4.58tf4.58tus.58tus.58tus.58u7s'

const ROTATION_CARDS = [
  { id: 10503210, count: 3 },
  { id: 10534110, count: 3 },
  { id: 10031310, count: 3 },
  { id: 10831310, count: 3 },
  { id: 10803310, count: 3 },
  { id: 10531310, count: 3 },
  { id: 10832310, count: 3 },
  { id: 10833110, count: 3 },
  { id: 10833310, count: 3 },
  { id: 10832110, count: 3 },
  { id: 10532120, count: 2 },
  { id: 10834110, count: 3 },
  { id: 10834120, count: 2 },
  { id: 10534120, count: 3 },
]

describe('카드 ID 토큰', () => {
  it('8자리 카드 ID는 4글자 토큰', () => {
    expect(encodeCardId(10503210)).toBe('e4Gg')
    expect(encodeCardId(10831310)).toBe('fKNE')
    expect(decodeCardToken('fL2-')).toBe(10834110)
  })

  it('스타터 카드 ID(86xxxxxx)는 5글자 토큰', () => {
    expect(encodeCardId(86212110)).toBe('58tuE')
    expect(decodeCardToken('58u7s')).toBe(86213110)
  })

  it('잘못된 문자는 거부', () => {
    expect(() => decodeCardToken('ab*c')).toThrow()
    expect(() => decodeCardToken('')).toThrow()
  })
})

describe('덱 해시 해독', () => {
  it('로테이션 덱: 형식·클래스·카드 장수', () => {
    const deck = decodeDeckHash(parseDeckHash(ROTATION_URL))
    expect(deck.format).toBe(1)
    expect(deck.classId).toBe(3)
    expect(deck.cards).toEqual(ROTATION_CARDS)
    expect(deck.cards.reduce((n, c) => n + c.count, 0)).toBe(40)
  })

  it('언리미티드 덱은 형식 값만 다름', () => {
    const deck = decodeDeckHash(parseDeckHash(UNLIMITED_URL))
    expect(deck.format).toBe(2)
    expect(deck.cards).toEqual(ROTATION_CARDS)
  })

  it('스타터 덱: 5글자 토큰도 해독', () => {
    const deck = decodeDeckHash(parseDeckHash(STARTER_URL))
    expect(deck.format).toBe(4)
    expect(deck.classId).toBe(1)
    expect(deck.cards[0]).toEqual({ id: 86212110, count: 3 })
    expect(deck.cards.at(-1)).toEqual({ id: 86213110, count: 1 })
    expect(deck.cards.reduce((n, c) => n + c.count, 0)).toBe(40)
  })

  it('형식이나 클래스가 숫자가 아니면 거부', () => {
    expect(() => decodeDeckHash('x.3.e4Gg')).toThrow()
    expect(() => decodeDeckHash('1')).toThrow()
  })
})

describe('덱 해시 생성', () => {
  it('게임 QR과 글자 하나까지 같은 URL을 만든다', () => {
    expect(deckShareUrl(encodeDeckHash({ format: 1, classId: 3, cards: ROTATION_CARDS }))).toBe(
      ROTATION_URL,
    )
  })

  it('스타터 덱도 그대로 왕복된다', () => {
    const deck = decodeDeckHash(parseDeckHash(STARTER_URL))
    expect(deckShareUrl(encodeDeckHash(deck))).toBe(STARTER_URL)
  })
})

describe('스타터 카드 ID 변환', () => {
  // 원래 카드 10012110 ↔ 스타터 카드 86212110, 토큰 90031210은 스타터에서도 같은 ID
  const byId = new Map([
    [10012110, { id: 10012110, starterId: 86212110 }],
    [90031210, { id: 90031210 }],
  ])

  it('스타터 형식이면 게임용 스타터 ID로 바꾼다', () => {
    const cards = [
      { id: 10012110, count: 3 },
      { id: 90031210, count: 1 },
    ]
    expect(toGameCards(cards, STARTER_FORMAT, byId)).toEqual([
      { id: 86212110, count: 3 },
      { id: 90031210, count: 1 },
    ])
  })

  it('다른 형식이면 그대로 둔다', () => {
    const cards = [{ id: 10012110, count: 3 }]
    expect(toGameCards(cards, 1, byId)).toEqual(cards)
  })

  it('해독한 스타터 ID를 원래 카드 ID로 되돌린다', () => {
    const originalIdOf = starterIdLookup(byId)
    expect(fromGameCards([{ id: 86212110, count: 3 }], originalIdOf)).toEqual([
      { id: 10012110, count: 3 },
    ])
    expect(fromGameCards([{ id: 10503210, count: 2 }], originalIdOf)).toEqual([
      { id: 10503210, count: 2 },
    ])
  })
})

describe('공유 텍스트에서 해시 추출', () => {
  it('URL, 해시 단독, 앞뒤 공백 모두 처리', () => {
    const hash = parseDeckHash(ROTATION_URL)
    expect(hash.startsWith('1.3.e4Gg')).toBe(true)
    expect(parseDeckHash(`  ${hash}\n`)).toBe(hash)
  })

  it('해시가 없으면 null', () => {
    expect(parseDeckHash('https://example.com/')).toBeNull()
    expect(parseDeckHash('')).toBeNull()
  })
})
