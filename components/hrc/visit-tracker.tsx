'use client'

import { useAnalytics } from '@/hooks/use-analytics'

/**
 * Mounted once per page — fires the `visit` analytics event for the
 * `hrc` landing type. We can't call useAnalytics directly from a
 * server component / page.tsx, so this thin client wrapper exists
 * solely to register the visit and unmount silently.
 *
 * The hook itself stores first-touch UTM/yclid/ad_* macros, so this
 * is also where Yandex.Direct attribution gets persisted for every
 * sub-page of /hrc — not just the landing root.
 */
export default function HrcVisitTracker() {
  useAnalytics('hrc')
  return null
}
