import { EventEmitter } from 'events'
import type { ActiveLanding } from './security-toggles'

// Process-wide pub/sub for instant landing switches.
//
// Why a singleton on globalThis: Next.js in dev hot-reloads modules, which
// would otherwise create a new EventEmitter on every code change and
// orphan all SSE subscribers attached to the old one. Production also
// benefits — if two route handlers import this module through different
// module graphs (rare, but possible with bundler quirks) we still want a
// single emitter so the PATCH-side emit reaches GET-side listeners.
//
// Scope: SINGLE Node process only. If the app is ever scaled to multiple
// instances behind a load balancer this needs to be replaced with a
// cross-process channel (Postgres LISTEN/NOTIFY is the lowest-friction
// upgrade since we already have `pool`). Right now the app runs as one
// Next.js server on the VM, so in-memory is the right call.

type LandingListener = (landing: ActiveLanding) => void

declare global {
  // eslint-disable-next-line no-var
  var __landingEmitter: EventEmitter | undefined
}

function createEmitter(): EventEmitter {
  const e = new EventEmitter()
  // Default is 10 — with hundreds of concurrent SSE clients we'd flood
  // the console with MaxListenersExceededWarning. 0 disables the cap.
  e.setMaxListeners(0)
  return e
}

const emitter: EventEmitter =
  globalThis.__landingEmitter ?? (globalThis.__landingEmitter = createEmitter())

export function onLandingChange(listener: LandingListener): () => void {
  emitter.on('change', listener)
  // Return a disposer so callers (SSE route) can't forget to off() and
  // leak a listener per aborted connection.
  return () => emitter.off('change', listener)
}

export function emitLandingChange(landing: ActiveLanding): void {
  emitter.emit('change', landing)
}
