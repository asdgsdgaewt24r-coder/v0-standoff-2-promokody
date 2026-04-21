import { NextRequest } from 'next/server'
import { getActiveLandingCached } from '@/lib/security-toggles'
import { onLandingChange } from '@/lib/landing-events'

// Server-Sent Events stream. Every open visitor page keeps one connection
// here; when the admin flips active_landing the PATCH handler in
// /api/site-settings emits a 'change' event and this stream pushes the
// new value to every connected client within ~1 RTT. No polling, no 30s
// wait — live.
//
// Why SSE and not WebSockets: one-way server→client is all we need, SSE
// rides on plain HTTP/1.1 so nginx/Cloudflare proxy it without any
// upgrade dance, and the browser EventSource API auto-reconnects on
// network blips for free.
//
// Why nodejs runtime: the Edge runtime can't hold a long-lived stream
// attached to a Node EventEmitter, and we need EventEmitter for the
// in-process pub/sub.

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
// A minute-long poll fallback already existed; SSE connections live
// MUCH longer than the default 10s function timeout on some hosts.
// On our VM there's no timeout so any high number works.
export const maxDuration = 3600

const encoder = new TextEncoder()

function frame(event: string, data: unknown): Uint8Array {
  // SSE wire format: `event: NAME\ndata: JSON\n\n`. The trailing blank
  // line is what flushes the message to the client — missing it means
  // the message sits in the buffer forever.
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

export async function GET(request: NextRequest) {
  const initialLanding = await getActiveLandingCached()

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false

      const safeEnqueue = (chunk: Uint8Array) => {
        if (closed) return
        try {
          controller.enqueue(chunk)
        } catch {
          // Controller already closed by the runtime (client hung up
          // before our abort handler fired). Mark closed so we stop.
          closed = true
        }
      }

      // Fire the current value immediately so a client that just
      // connected knows the authoritative state without waiting for
      // the next change. Also useful after a reconnect.
      safeEnqueue(frame('landing', { active_landing: initialLanding }))

      // Push on every admin change. The disposer is captured below so
      // we always detach when the client disconnects — otherwise each
      // aborted connection would leak one listener on the global
      // EventEmitter and eventually cause GC pressure under load.
      const dispose = onLandingChange((landing) => {
        safeEnqueue(frame('landing', { active_landing: landing }))
      })

      // Keepalive comment every 25s. Needed because:
      //   1. Cloudflare closes idle connections at 100s
      //   2. nginx default proxy_read_timeout is 60s
      //   3. some browsers/mobile carriers time out idle sockets faster
      // A `: comment` line is valid SSE and ignored by the client parser.
      const keepalive = setInterval(() => {
        safeEnqueue(encoder.encode(': keepalive\n\n'))
      }, 25_000)

      const cleanup = () => {
        if (closed) return
        closed = true
        clearInterval(keepalive)
        dispose()
        try {
          controller.close()
        } catch {
          // Already closed by the runtime — nothing to do.
        }
      }

      // AbortSignal fires when the client navigates away / closes the
      // tab / loses connection. Without this the listener + interval
      // stay attached forever.
      request.signal.addEventListener('abort', cleanup)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      // `no-transform` stops Cloudflare from auto-compressing, which
      // would buffer the stream until a block boundary and delay pushes.
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      // CRITICAL for nginx — without this header nginx buffers the
      // response body and the client sees messages in chunks once
      // every few KB, not in real time. Our nginx config (sites-available
      // /kupu4d.info) doesn't set proxy_buffering off, so we rely on
      // this header to per-request disable buffering.
      'X-Accel-Buffering': 'no',
    },
  })
}
