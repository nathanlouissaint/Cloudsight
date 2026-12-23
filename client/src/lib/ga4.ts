import pages from '../seo/pages.json'

const knownPaths = new Set(Object.keys(pages))
type GaWindow = Window & typeof globalThis & Record<string, unknown>

export function safeAnalyticsLocation(pathname: string) {
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  return location.origin + (knownPaths.has(path) ? path : '/')
}

export function createGa4Tracker(measurementId: () => string, hasConsent: () => boolean) {
  let loaded = false
  let lastPage: string | undefined

  function load() {
    const id = measurementId().trim()
    if (!id || !hasConsent()) return false
    ;(window as GaWindow)[`ga-disable-${id}`] = false
    if (loaded) return true
    loaded = true
    window.dataLayer = window.dataLayer ?? []
    window.gtag = function () { window.dataLayer?.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    window.gtag('config', id, { send_page_view: false, page_location: safeAnalyticsLocation(location.pathname), page_referrer: '', page_title: 'CloudSight', allow_google_signals: false, allow_ad_personalization_signals: false })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
    document.head.append(script)
    return true
  }

  return {
    applyConsent(granted: boolean) {
      const id = measurementId().trim()
      if (!granted) {
        if (id) (window as GaWindow)[`ga-disable-${id}`] = true
        lastPage = undefined
        return
      }
      if (load()) window.gtag?.('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    },
    pageView(pathname: string) {
      if (!load() || lastPage === pathname) return
      lastPage = pathname
      window.gtag?.('event', 'page_view', { send_to: measurementId().trim(), page_location: safeAnalyticsLocation(pathname), page_referrer: '', page_title: 'CloudSight' })
    },
    track(event: string, environment: string) {
      if (!load()) return
      window.gtag?.('event', event, { send_to: measurementId().trim(), environment, page_location: safeAnalyticsLocation(location.pathname), page_referrer: '', page_title: 'CloudSight' })
    }
  }
}
