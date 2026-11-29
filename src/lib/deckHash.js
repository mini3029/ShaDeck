// 게임 덱 공유 QR / 공식 덱 상세 URL의 해시 형식
//
//   https://shadowverse-wb.com/ko/deck/detail/?hash={대전형식}.{클래스}.{카드}.{카드}...
//
// - 카드 1장마다 카드 ID를 64진수로 적은 토큰 1개 (3장이면 같은 토큰 3번)
// - 일반 카드 ID(8자리)는 4글자, 스타터 카드 ID(86xxxxxx)는 5글자
// - 해시 자체가 덱 내용이라 만료되지 않고, 로그인·서버 없이 만들고 풀 수 있다

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
const SHARE_BASE_URL = 'https://shadowverse-wb.com/ko/deck/detail/?hash='

export function encodeCardId(id) {
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error(`잘못된 카드 ID: ${id}`)
  let token = ''
  for (let n = id; n > 0; n = Math.floor(n / 64)) token = ALPHABET[n % 64] + token
  return token
}

export function decodeCardToken(token) {
  if (!token) throw new Error('빈 카드 토큰')
  let id = 0
  for (const ch of token) {
    const digit = ALPHABET.indexOf(ch)
    if (digit < 0) throw new Error(`잘못된 카드 토큰: ${token}`)
    id = id * 64 + digit
  }
  return id
}

// cards: [{ id, count }] — 주어진 순서대로 토큰을 나열한다
export function encodeDeckHash({ format, classId, cards }) {
  const tokens = cards.flatMap(({ id, count }) => Array(count).fill(encodeCardId(id)))
  return [format, classId, ...tokens].join('.')
}

// → { format, classId, cards: [{ id, count }] } (카드는 처음 등장한 순서)
export function decodeDeckHash(hash) {
  const [formatPart, classPart, ...tokens] = hash.split('.')
  if (!/^\d+$/.test(formatPart) || !/^\d+$/.test(classPart ?? '')) {
    throw new Error(`잘못된 덱 해시: ${hash.slice(0, 20)}`)
  }
  const format = Number(formatPart)
  const classId = Number(classPart)

  const counts = new Map()
  for (const token of tokens) {
    const id = decodeCardToken(token)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return { format, classId, cards: [...counts].map(([id, count]) => ({ id, count })) }
}

// 스타터 모드는 같은 카드를 별도 ID(86xxxxxx)로 쓴다. 사이트 안에서는 항상 원래 카드 ID를 쓰고,
// 해시를 만들거나 풀 때만 변환한다. (cards.json의 starterId)
export const STARTER_FORMAT = 4

export function toGameCards(cards, format, byId) {
  if (format !== STARTER_FORMAT) return cards
  return cards.map(({ id, count }) => ({ id: byId.get(id)?.starterId ?? id, count }))
}

// 스타터 ID → 원래 카드 ID 조회 함수 (스타터 ID가 아니면 그대로)
export function starterIdLookup(byId) {
  const originalByStarter = new Map()
  for (const card of byId.values()) {
    if (card.starterId) originalByStarter.set(card.starterId, card.id)
  }
  return (id) => originalByStarter.get(id) ?? id
}

export function fromGameCards(cards, originalIdOf) {
  return cards.map(({ id, count }) => ({ id: originalIdOf(id), count }))
}

export function deckShareUrl(hash) {
  return `${SHARE_BASE_URL}${hash}`
}

// QR 내용·공유 URL·해시 문자열 어느 것이든 받아 해시만 꺼낸다. 없으면 null.
export function parseDeckHash(text) {
  const trimmed = (text ?? '').trim()
  if (!trimmed) return null
  const fromUrl = trimmed.match(/[?&]hash=([^&#\s]+)/)
  const candidate = fromUrl ? decodeURIComponent(fromUrl[1]) : trimmed
  return /^\d+\.\d+(\.[0-9A-Za-z\-_]+)*$/.test(candidate) ? candidate : null
}
