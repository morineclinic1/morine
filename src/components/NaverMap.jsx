import { useEffect, useRef, useState } from 'react'

const SCRIPT_ID = 'naver-maps-sdk'
const PIN_W = 44
const PIN_H = 56

function loadNaverMapsScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('ssr'))
  if (window.naver?.maps) return Promise.resolve()
  if (window.__naverMapsScriptPromise) return window.__naverMapsScriptPromise

  const keyId = import.meta.env.VITE_NAVER_MAP_KEY_ID || import.meta.env.VITE_NAVER_MAP_CLIENT_ID
  if (!keyId) {
    return Promise.reject(new Error('VITE_NAVER_MAP_KEY_ID 환경변수를 .env.local에 설정해주세요.'))
  }

  const src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(keyId)}`

  window.__naverMapsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID)
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('naver maps script load failed')))
      return
    }

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = src
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.naver?.maps) resolve()
      else reject(new Error('naver.maps not available after load'))
    }
    script.onerror = () => reject(new Error('naver maps script load failed'))
    document.head.appendChild(script)
  })

  return window.__naverMapsScriptPromise
}

async function fetchCoords(address, lat, lng) {
  if (lat != null && lng != null) {
    return { lat, lng }
  }

  if (!address) {
    throw new Error('표시할 주소 또는 좌표가 없습니다.')
  }

  const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`)
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data?.error || '주소 검색에 실패했습니다.')
  }

  return { lat: data.lat, lng: data.lng }
}

function splitTitle(title) {
  if (title.endsWith('의원') && title.length > 2) {
    return { brand: title.slice(0, -2), type: '의원' }
  }
  return { brand: title, type: '' }
}

function buildMarkerHtml(title) {
  const { brand, type } = splitTitle(title)

  return `
    <div class="naver-map-marker" style="position:relative;width:${PIN_W}px;height:${PIN_H}px;overflow:visible;pointer-events:none;">
      <div class="pin-shell" style="width:${PIN_W}px;height:${PIN_H}px;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22));">
        <svg width="${PIN_W}" height="${PIN_H}" viewBox="0 0 44 56" aria-hidden="true" style="display:block;">
          <defs>
            <linearGradient id="morine-pin-grad" x1="22" y1="2" x2="22" y2="54" gradientUnits="userSpaceOnUse">
              <stop stop-color="#2A5578"/>
              <stop offset="1" stop-color="#1C3D5A"/>
            </linearGradient>
          </defs>
          <path
            d="M22 2C12.06 2 4 10.06 4 20c0 12.2 18 34 18 34s18-21.8 18-34C40 10.06 31.94 2 22 2z"
            fill="url(#morine-pin-grad)"
            stroke="#fff"
            stroke-width="2.5"
          />
          <circle cx="22" cy="19.5" r="6.5" fill="#D4A436" stroke="#fff" stroke-width="2"/>
        </svg>
      </div>
      <div class="pin-label" style="position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);padding:11px 20px;background:#fff;border-radius:14px;white-space:nowrap;box-shadow:0 4px 16px rgba(28,61,90,0.14);border:2px solid #D4A436;font-family:'Pretendard Variable',Pretendard,sans-serif;line-height:1;">
        <span class="pin-brand" style="font-size:16px;font-weight:800;letter-spacing:-0.04em;color:#B8860B;">${brand}</span>${type ? `<span class="pin-type" style="font-size:16px;font-weight:800;letter-spacing:-0.04em;color:#1C3D5A;">${type}</span>` : ''}
      </div>
    </div>
  `
}

function refreshMap(map, center) {
  if (!map || !window.naver?.maps) return

  map.autoResize?.()
  window.naver.maps.Event.trigger(map, 'resize')
  if (center) map.setCenter(center)
}

function initMap(container, lat, lng, title, zoom) {
  const { Map, LatLng, Marker, Point, Size } = window.naver.maps
  const center = new LatLng(lat, lng)
  const map = new Map(container, {
    center,
    zoom,
    minZoom: 10,
    scaleControl: false,
    logoControl: true,
    mapDataControl: false,
    zoomControl: true,
    zoomControlOptions: {
      position: window.naver.maps.Position.TOP_RIGHT,
      style: window.naver.maps.ZoomControlStyle.SMALL,
    },
  })

  const marker = new Marker({
    position: center,
    map,
    title,
    icon: {
      content: buildMarkerHtml(title),
      size: new Size(PIN_W, PIN_H),
      anchor: new Point(PIN_W / 2, PIN_H),
    },
  })

  requestAnimationFrame(() => refreshMap(map, center))
  window.setTimeout(() => refreshMap(map, center), 100)
  window.setTimeout(() => refreshMap(map, center), 900)

  return { map, marker, center }
}

export default function NaverMap({
  address,
  lat,
  lng,
  title = '모린의원',
  searchQuery = '모린의원',
  zoom = 16,
  className = 'naver-map-wrap',
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const centerRef = useRef(null)
  const markerRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    let resizeObserver = null
    let intersectionObserver = null

    fetchCoords(address, lat, lng)
      .then(({ lat: centerLat, lng: centerLng }) => loadNaverMapsScript().then(() => ({ centerLat, centerLng })))
      .then(({ centerLat, centerLng }) => {
        if (cancelled || !containerRef.current || !window.naver?.maps) return

        const { map, marker, center } = initMap(containerRef.current, centerLat, centerLng, title, zoom)
        mapRef.current = map
        markerRef.current = marker
        centerRef.current = center

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => refreshMap(mapRef.current, centerRef.current))
          resizeObserver.observe(containerRef.current)
        }

        intersectionObserver = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              refreshMap(mapRef.current, centerRef.current)
            }
          },
          { threshold: 0.15 },
        )
        intersectionObserver.observe(containerRef.current)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message)
      })

    return () => {
      cancelled = true
      resizeObserver?.disconnect()
      intersectionObserver?.disconnect()
      markerRef.current?.setMap(null)
      markerRef.current = null
      mapRef.current = null
      centerRef.current = null
    }
  }, [address, lat, lng, zoom, title])

  if (error) {
    return (
      <div className={`${className} naver-map-error`}>
        <div className="naver-map-error-inner">
          <p>지도를 불러올 수 없습니다.</p>
          <small>{error}</small>
          <a
            href={`https://map.naver.com/p/search/${encodeURIComponent(searchQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="naver-map-fallback-link"
          >
            네이버 지도에서 보기
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      <div ref={containerRef} className="naver-map-canvas" />
      <a
        href={`https://map.naver.com/p/search/${encodeURIComponent(searchQuery)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="naver-map-link"
      >
        네이버 지도에서 보기
      </a>
    </div>
  )
}
