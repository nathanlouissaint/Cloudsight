import { analytics, consent, type AnalyticsEventName } from '../lib/analytics'

type AuditEvent = 'audit_landing_view' | 'audit_cta_clicked' | 'audit_form_started' | 'audit_form_abandoned' | 'audit_form_validation_error' | 'audit_form_submission_failed' | 'audit_form_submitted' | 'audit_thank_you_viewed' | 'strategy_call_clicked'
export function trackAudit(event: AuditEvent, channels: { analytics: boolean; marketing: boolean } = { analytics: true, marketing: true }) {
  const preferences = consent.get()
  if (preferences?.analytics && channels.analytics) {
    const props = { page_location: location.origin + location.pathname, page_referrer: (()=>{try{return document.referrer ? new URL(document.referrer).origin : ''}catch{return ''}})() }
    analytics.track(event as AnalyticsEventName, props)
    if (event === 'audit_form_submitted') analytics.track('generate_lead', props)
  }
  if (preferences?.marketing && channels.marketing) {
    if (event === 'audit_landing_view' || event === 'audit_thank_you_viewed') analytics.marketingPageView()
    if (event === 'audit_landing_view') window.fbq?.('track', 'ViewContent')
    if (event === 'audit_form_submitted') window.fbq?.('track', 'Lead')
  }
}
export function createAuditLandingTracker() {
  const viewed = { analytics: false, marketing: false }
  return () => {
    const preferences = consent.get()
    const channels = {
      analytics: !!preferences?.analytics && !viewed.analytics,
      marketing: !!preferences?.marketing && !viewed.marketing
    }
    if (!channels.analytics && !channels.marketing) return
    if (channels.analytics) viewed.analytics = true
    if (channels.marketing) viewed.marketing = true
    trackAudit('audit_landing_view', channels)
  }
}
const key = 'cloudsight-audit-attribution'
export function captureAttribution() {
  if (!consent.get()?.marketing) { try { sessionStorage.removeItem(key) } catch { /* unavailable */ } return {} }
  const params = new URLSearchParams(location.search); const values: Record<string,string> = {}
  for (const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','placement','campaign_id','adset_id','ad_id','fbclid','advertising_angle']) { const value=params.get(name); if(value) values[name]=value.slice(0,200) }
  if(values.utm_medium==='paid_social') { if(!values.campaign_id && values.utm_campaign)values.campaign_id=values.utm_campaign; if(!values.adset_id && values.utm_term)values.adset_id=values.utm_term; if(!values.ad_id && values.utm_content)values.ad_id=values.utm_content }
  try { const prior=JSON.parse(sessionStorage.getItem(key)||'{}') as Record<string,string>;if(!prior.referrer && document.referrer){try{prior.referrer=new URL(document.referrer).origin}catch{/* invalid */}} const result={...prior,...values};sessionStorage.setItem(key,JSON.stringify(result));return result } catch { return values }
}
