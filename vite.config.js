import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { geocodeAddress } from './lib/geocode.js'

function geocodeApiPlugin() {
  return {
    name: 'geocode-api',
    configureServer(server) {
      server.middlewares.use('/api/geocode', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        const url = new URL(req.url, 'http://localhost')
        const address = url.searchParams.get('address')?.trim()
        const env = loadEnv(server.config.mode, process.cwd(), '')

        if (!address) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'address 파라미터가 필요합니다.' }))
          return
        }

        const clientId =
          env.NAVER_MAP_CLIENT_ID ||
          env.VITE_NAVER_MAP_KEY_ID ||
          env.VITE_NAVER_MAP_CLIENT_ID
        const clientSecret = env.NAVER_MAP_CLIENT_SECRET

        try {
          const result = await geocodeAddress(address, clientId, clientSecret)
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Geocoding 호출 실패'
          const status = message.includes('설정되지 않았습니다') ? 500 : 404
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: message }))
        }
      })
    },
  }
}

function leadApiPlugin() {
  return {
    name: 'lead-api',
    configureServer(server) {
      server.middlewares.use('/api/lead', async (req, res) => {
        const send = (status, obj) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(obj))
        }

        if (req.method !== 'POST') {
          send(405, { ok: false, error: 'Method not allowed' })
          return
        }

        const env = loadEnv(server.config.mode, process.cwd(), '')
        const webhookUrl = env.SHEET_WEBHOOK_URL
        if (!webhookUrl) {
          send(200, { ok: false, skipped: true, error: 'SHEET_WEBHOOK_URL 미설정' })
          return
        }

        let raw = ''
        for await (const chunk of req) raw += chunk
        let body = {}
        try { body = JSON.parse(raw || '{}') } catch { body = {} }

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
          send(200, result)
        } catch (error) {
          const message = error instanceof Error ? error.message : 'lead 전송 실패'
          send(502, { ok: false, error: message })
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), geocodeApiPlugin(), leadApiPlugin()],
})
