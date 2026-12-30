export const IMAGE_BASE_URL = 'https://shadowverse-wb.com/uploads/card_image/kor/card/'

export const imageUrl = (hash) => `${IMAGE_BASE_URL}${hash}.png`

export const CLASSES = [
  { id: 0, name: '중립', color: '#b3aca2' },
  { id: 1, name: '엘프', color: '#74c47a' },
  { id: 2, name: '로얄', color: '#e6c34f' },
  { id: 3, name: '위치', color: '#9483ea' },
  { id: 4, name: '드래곤', color: '#e58a45' },
  { id: 5, name: '나이트메어', color: '#d04f78' },
  { id: 6, name: '비숍', color: '#ece5c8' },
  { id: 7, name: '네메시스', color: '#4fc6dc' },
]

export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]))

export const TYPES = [
  { id: 'follower', name: '추종자' },
  { id: 'amulet', name: '마법진' },
  { id: 'spell', name: '주문' },
]

export const TYPE_BY_ID = Object.fromEntries(TYPES.map((t) => [t.id, t]))

export const RARITIES = [
  { id: 1, name: '브론즈' },
  { id: 2, name: '실버' },
  { id: 3, name: '골드' },
  { id: 4, name: '레전드' },
]

export const RARITY_BY_ID = Object.fromEntries(RARITIES.map((r) => [r.id, r]))

// 최신 팩이 위로 오도록 역순 정렬
export const SETS = [
  { id: 10011, name: '반짝반짝 눈꽃 축제' },
  { id: 10010, name: '니겔헤리아 신살 사건' },
  { id: 10009, name: '아즈볼트의 귀환자' },
  { id: 10008, name: '운명을 잇는 이야기' },
  { id: 10007, name: '신살 아나테마' },
  { id: 10006, name: '아포칼립스 팩트' },
  { id: 10005, name: '화취유희' },
  { id: 10004, name: '창공의 육룡' },
  { id: 10003, name: '재앙의 계승자' },
  { id: 10002, name: '진화하는 무한' },
  { id: 10001, name: '전설의 개막' },
  { id: 10000, name: '기본팩' },
]

export const SET_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s]))

// 10은 "10 이상"
export const COSTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
export const MAX_COST_BUTTON = 10

// 덱 해시의 대전 형식 값 (3 = 인피니티는 사용하지 않음)
export const BATTLE_FORMATS = [
  { id: 1, name: '로테이션' },
  { id: 2, name: '언리미티드' },
  { id: 4, name: '스타터' },
]
