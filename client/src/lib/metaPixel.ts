type PixelQueue = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: (...args: unknown[]) => void
  loaded: boolean
  version: string
}

export function createMetaPixelTracker(pixelId: () => string, hasConsent: () => boolean) {
  let initialized = false
  let lastPage: string | undefined

  function load() {
    const id = pixelId().trim()
    if (!id || !hasConsent()) return false
    if (initialized) return true
    initialized = true
    if (!window.fbq) {
      const pixel = ((...args: unknown[]) => {
        if (pixel.callMethod) pixel.callMethod.apply(pixel, args)
        else pixel.queue.push(args)
      }) as PixelQueue
      pixel.queue = []
      pixel.push = pixel
      pixel.loaded = true
      pixel.version = '2.0'
      window.fbq = pixel
      window._fbq = pixel
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://connect.facebook.net/en_US/fbevents.js'
      document.head.append(script)
    }
    window.fbq('set', 'autoConfig', false, id)
    window.fbq('init', id)
    return true
  }

  return {
    applyConsent(granted: boolean) {
      if (!granted) {
        if (initialized) {
          const pixel = window.fbq as PixelQueue | undefined
          if (pixel?.queue && !pixel.callMethod) {
            pixel.queue = pixel.queue.filter(args => args[0] !== 'track' && args[0] !== 'trackCustom')
          }
          window.fbq?.('consent', 'revoke')
        }
        lastPage = undefined
        return
      }
      if (load()) window.fbq?.('consent', 'grant')
    },
    pageView(pathname: string) {
      if (!load() || lastPage === pathname) return
      lastPage = pathname
      window.fbq?.('track', 'PageView')
    }
  }
}
