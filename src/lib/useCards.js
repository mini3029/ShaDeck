import { useEffect, useState } from 'react'
import { indexCards } from './filterCards'

const CARDS_URL = `${import.meta.env.BASE_URL}data/cards.json`

// 카드 데이터(토큰 포함)를 불러와 목록용 카드와 ID 조회용 맵을 만든다.
export function useCards() {
  const [state, setState] = useState({ cards: [], byId: new Map(), status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetch(CARDS_URL)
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
