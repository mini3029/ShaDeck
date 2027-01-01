import Disclaimer from '../components/Disclaimer'

export default function DeckBuilder() {
  return (
    <>
      <div className="placeholder-page">
        <h2>덱 빌더를 준비하고 있습니다</h2>
        <p>카드 DB의 카드로 덱을 만들고, 링크로 공유할 수 있게 될 예정입니다.</p>
        <a href="#cards" className="text-button">
          카드 DB로 이동
        </a>
      </div>
      <Disclaimer />
    </>
  )
}
