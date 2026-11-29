import { useEffect, useRef, useState } from 'react'

// 스크린샷 전체 화면 보기. 닫기 버튼, 이전/다음 버튼, 좌우 스와이프, 키보드(←, →, Esc)를 지원해요.
function Lightbox({ shots, start, onClose }) {
  const [index, setIndex] = useState(start)
  const touchX = useRef(null)
  const count = shots.length

  const go = (step) => setIndex((i) => (i + step + count) % count)

  useEffect(() => {
    // 상세 화면의 Esc 닫기보다 먼저 받아서, Esc는 스크린샷만 닫아요.
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
      else return
      e.stopImmediatePropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const shot = shots[index]
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-label="스크린샷 크게 보기"
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null || count < 2) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
      }}
    >
      <button type="button" className="lightbox-close" aria-label="닫기" onClick={onClose}>
        ✕
      </button>
      <div className="lightbox-stage">
        {shot.full ? (
          <img key={shot.key} className="lightbox-img" src={shot.full} alt={`스크린샷 ${index + 1}`} onClick={(e) => e.stopPropagation()} />
        ) : (
          <div key={shot.key} className="lightbox-img lightbox-sprite" style={shot.style} role="img" aria-label={`스크린샷 ${index + 1}`} onClick={(e) => e.stopPropagation()} />
        )}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            className="lightbox-nav prev"
            aria-label="이전 스크린샷"
            onClick={(e) => {
              e.stopPropagation()
              go(-1)
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lightbox-nav next"
            aria-label="다음 스크린샷"
            onClick={(e) => {
              e.stopPropagation()
              go(1)
            }}
          >
            ›
          </button>
        </>
      )}
      <p className="lightbox-count">
        {index + 1} / {count}
      </p>
    </div>
  )
}

export default Lightbox
