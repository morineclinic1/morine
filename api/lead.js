// 문의폼 수집 프록시: 브라우저 → /api/lead → Apps Script 웹앱 → 구글 시트
// Apps Script URL(SHEET_WEBHOOK_URL)을 브라우저에 노출하지 않고, CORS도 회피한다.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' })
    return
  }

  const webhookUrl = process.env.SHEET_WEBHOOK_URL
  if (!webhookUrl) {
    // 엔드포인트 미설정 시에도 프론트는 톡톡 연결로 정상 동작하도록 200으로 응답
    res.status(200).json({ ok: false, skipped: true, error: 'SHEET_WEBHOOK_URL 미설정' })
    return
  }

  // body 파싱 (Vercel이 application/json은 자동 파싱하지만 안전하게 둘 다 처리)
  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  body = body || {}

  const payload = {
    type: body.type === 'exit' ? 'exit' : 'consult',
    name: String(body.name || '').slice(0, 100),
    phone: String(body.phone || '').slice(0, 40),
    area: String(body.area || '').slice(0, 100),
    preferred: String(body.preferred || '').slice(0, 100),
    source: String(body.source || '').slice(0, 100),
    page: String(body.page || '').slice(0, 300),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
  }

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    })
    const text = await upstream.text()
    let result
    try { result = JSON.parse(text) } catch { result = { ok: upstream.ok, raw: text.slice(0, 200) } }
    res.status(200).json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'lead 전송 실패'
    res.status(502).json({ ok: false, error: message })
  }
}
