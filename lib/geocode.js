const GEOCODE_ENDPOINT = 'https://maps.apigw.ntruss.com/map-geocode/v2/geocode'

export async function geocodeAddress(address, clientId, clientSecret) {
  if (!address?.trim()) {
    throw new Error('address 파라미터가 필요합니다.')
  }
  if (!clientId || !clientSecret) {
    throw new Error('Geocoding 자격증명이 설정되지 않았습니다. NAVER_MAP_CLIENT_SECRET 환경변수를 추가해주세요.')
  }

  const upstream = await fetch(
    `${GEOCODE_ENDPOINT}?query=${encodeURIComponent(address.trim())}`,
    {
      method: 'GET',
      headers: {
        'X-NCP-APIGW-API-KEY-ID': clientId,
        'X-NCP-APIGW-API-KEY': clientSecret,
        Accept: 'application/json',
      },
    },
  )

  if (!upstream.ok) {
    const text = await upstream.text().catch(() => '')
    throw new Error(`NCP Geocoding 오류 (${upstream.status}): ${text.slice(0, 200)}`)
  }

  const data = await upstream.json()
  const first = data.addresses?.[0]

  if (!first?.x || !first?.y) {
    throw new Error('해당 주소로 좌표를 찾지 못했습니다.')
  }

  return {
    lat: Number(first.y),
    lng: Number(first.x),
    roadAddress: first.roadAddress ?? null,
    jibunAddress: first.jibunAddress ?? null,
  }
}
