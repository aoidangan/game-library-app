import { useEffect, useRef, useState } from 'react'

const HLS_JS = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js'
let hlsPromise
function loadHlsJs() {
  if (window.Hls) return Promise.resolve(window.Hls)
  hlsPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = HLS_JS
    s.onload = () => resolve(window.Hls)
    s.onerror = () => {
      hlsPromise = null
      reject(new Error('hls.js'))
    }
    document.head.appendChild(s)
  })
  return hlsPromise
}

// games.json의 videos[] 항목에서 값을 읽어요. 키 이름이 조금 달라도 읽을 수 있게 했어요.
const srcOf = (v) => v.mp4 ?? v.url ?? v.src ?? v.hls ?? v.webm
const thumbOf = (v) => v.preview ?? v.thumbnail ?? v.thumb ?? v.poster
const nameOf = (v, i) => v.name ?? v.title ?? `영상 ${i + 1}`

// 영상 파일은 사용자가 누르기 전에는 받지 않아요 (데이터 절약). 누르면 이 컴포넌트가 그려지면서 받기 시작해요.
function Player({ src, poster, onError }) {
  const ref = useRef(null)
  useEffect(() => {
    const video = ref.current
    const isHls = /\.m3u8(\?|$)/.test(src)
    let hls
    let cancelled = false
    if (!isHls || video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src
      video.play().catch(() => {})
    } else {
      loadHlsJs()
        .then((Hls) => {
          if (cancelled) return
          if (!Hls?.isSupported()) return onError()
          hls = new Hls()
          hls.on(Hls.Events.ERROR, (_, d) => d.fatal && onError())
          hls.loadSource(src)
          hls.attachMedia(video)
          video.play().catch(() => {})
        })
        .catch(onError)
    }
    return () => {
      cancelled = true
      hls?.destroy()
    }
  }, [src, onError])
  return <video ref={ref} className="video-player" controls playsInline poster={poster} onError={onError} />
}

// 트레일러 목록. 누르면 앱 안에서 재생해요.
function Videos({ videos }) {
  const list = (videos ?? []).filter((v) => srcOf(v))
  const [current, setCurrent] = useState(null)
  const [failedIdx, setFailedIdx] = useState(null)
  const playing = current != null ? list[current] : null
  const failed = failedIdx === current
  return (
    <section className="detail-sec">
      <h3>영상{list.length > 0 ? ` ${list.length}개` : ''}</h3>
      {list.length === 0 && <p>없음</p>}
      {playing && !failed && (
        <Player key={current} src={srcOf(playing)} poster={thumbOf(playing)} onError={() => setFailedIdx(current)} />
      )}
      {playing && failed && <p className="video-error">영상을 재생하지 못했어요. 인터넷 연결을 확인해 주세요.</p>}
      <ul className="videos">
        {list.map((v, i) => (
          <li key={srcOf(v)}>
            <button type="button" className={`video-item${i === current ? ' on' : ''}`} onClick={() => setCurrent(i)}>
              <span
                className="video-thumb"
                style={thumbOf(v) ? { backgroundImage: `url('${thumbOf(v)}')` } : undefined}
              >
                <span className="video-play">{i === current ? '▶ 재생 중' : '▶'}</span>
              </span>
              <span className="video-name">{nameOf(v, i)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Videos
