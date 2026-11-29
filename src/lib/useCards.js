import { useEffect, useState } from 'react'
import { indexCards } from './filterCards'

const CARDS_URL = `${import.meta.env.BASE_URL}data/cards.json`

// 카드 데이터(토큰 포함)를 불러와 목록용 카드와 ID 조회용 맵을 만든다.
export function useCards() {
  const [state, setState] = useState({ cards: [], byId: new Map(), status: 'loading' })

  useEffect(() => {
    let cancelled = false
    // 카드 데이터 갱신 후 예전 캐시가 쓰이지 않도록 매번 서버에 변경 여부를 확인(변경 없으면 304)
    fetch(CARDS_URL, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        const all = indexCards(data)
        setState({
          cards: all.filter((c) => !c.token),
          byId: new Map(all.map((c) => [c.id, c])),
          status: 'ready',
        })
      })
      .catch(() => !cancelled && setState({ cards: [], byId: new Map(), status: 'error' }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
