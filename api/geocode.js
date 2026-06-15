import { geocodeAddress } from '../lib/geocode.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const address = req.query?.address?.trim()
  if (!address) {
    res.status(400).json({ error: 'address 파라미터가 필요합니다.' })
    return
  }

  const clientId =
    process.env.NAVER_MAP_CLIENT_ID ||
    process.env.VITE_NAVER_MAP_KEY_ID ||
    process.env.VITE_NAVER_MAP_CLIENT_ID
  const clientSecret = process.env.NAVER_MAP_CLIENT_SECRET

  try {
    const result = await geocodeAddress(address, clientId, clientSecret)
    res.status(200).json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Geocoding 호출 실패'
    const status = message.includes('설정되지 않았습니다') ? 500 : 404
    res.status(status).json({ error: message })
  }
}
