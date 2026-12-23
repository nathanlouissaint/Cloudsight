import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { analytics, consent } from '../lib/analytics'

export function AnalyticsPageView() {
  const { pathname } = useLocation()
  useEffect(() => {
    const track = () => {
      analytics.pageView(pathname)
      analytics.marketingPageView(pathname)
    }
    track()
    return consent.subscribe(track)
  }, [pathname])
  return null
}
