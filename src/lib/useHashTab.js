import { useEffect, useState } from 'react'

function readHash(tabs, fallback) {
  const hash = window.location.hash.replace(/^#\/?/, '')
  return tabs.includes(hash) ? hash : fallback
}

// URL 해시(#cards, #decks)와 현재 탭을 동기화한다. 새로고침·링크 공유 시에도 탭이 유지된다.
// tabs 는 모듈 상수처럼 바뀌지 않는 배열을 넘겨야 한다.
export function useHashTab(tabs, fallback) {
  const [tab, setTab] = useState(() => readHash(tabs, fallback))

  useEffect(() => {
    const onChange = () => setTab(readHash(tabs, fallback))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [tabs, fallback])

  const change = (next) => {
    window.location.hash = next
  }

  return [tab, change]
}
