import { createGa4Tracker } from './ga4'
import { createMetaPixelTracker } from './metaPixel'

export type AnalyticsEventName =
  | "audit_landing_view"
  | "audit_cta_clicked"
  | "audit_form_started"
  | "audit_form_abandoned"
  | "audit_form_validation_error"
  | "audit_form_submission_failed"
  | "audit_form_submitted"
  | "audit_thank_you_viewed"
  | "strategy_call_clicked"
  | "generate_lead"
  | "landing_viewed"
  | "hero_cta_clicked"
  | "signup_started"
  | "signup_completed"
  | "aws_connection_started"
  | "mock_aws_account_verified"
  | "sample_data_selected"
  | "aws_access_requested"
  | "budget_created"
  | "analysis_viewed"
  | "demo_requested"
  | "website_audit_page_viewed"
  | "website_audit_cta_clicked"
  | "website_audit_form_started"
  | "website_audit_form_submitted"
  | "website_audit_qualified_lead"
  | "website_audit_booking_clicked"
  | "website_audit_selected_work_clicked"
  | "portfolio_project_viewed"
  | "portfolio_case_study_clicked"
  | "portfolio_live_demo_clicked"
  | "portfolio_return_to_cloudsight"
  | "portfolio_booking_clicked"
  | "homepage_viewed"
  | "website_review_cta_clicked"
  | "calendly_outbound_clicked"
  | "homepage_faq_opened"
  | "homepage_scroll_75";

type AnalyticsPropertyValue = string | number | boolean | null | undefined;
export type AnalyticsProperties = Record<string, AnalyticsPropertyValue>;

export type ConsentPreferences = { analytics: boolean; marketing: boolean };
const consentStorageKey = "cloudsight-consent-v1";
const consentEventName = "cloudsight:consent-changed";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    _fbq?: (...args: unknown[]) => void;
  }
}

function getPreferences(): ConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(consentStorageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.marketing !== "boolean") return null;
    return { analytics: parsed.analytics, marketing: parsed.marketing };
  } catch { return null; }
}

const ga4 = createGa4Tracker(() => import.meta.env?.VITE_GA4_MEASUREMENT_ID ?? '', () => !!consent.get()?.analytics);
const metaPixel = createMetaPixelTracker(() => import.meta.env?.VITE_META_PIXEL_ID ?? '', () => !!consent.get()?.marketing);

function applyConsent(preferences: ConsentPreferences) {
  ga4.applyConsent(preferences.analytics);
  metaPixel.applyConsent(preferences.marketing);
}

export const consent = {
  get: getPreferences,
  set(preferences: ConsentPreferences) {
    window.localStorage.setItem(consentStorageKey, JSON.stringify(preferences));
    applyConsent(preferences);
    window.dispatchEvent(new CustomEvent<ConsentPreferences>(consentEventName, { detail: preferences }));
  },
  subscribe(listener: (preferences: ConsentPreferences) => void) {
    const handler = (event: Event) => listener((event as CustomEvent<ConsentPreferences>).detail);
    window.addEventListener(consentEventName, handler);
    return () => window.removeEventListener(consentEventName, handler);
  },
};

export const analytics = {
  init() { const preferences = consent.get(); if (preferences) applyConsent(preferences); },
  track(eventName: AnalyticsEventName, properties?: AnalyticsProperties) {
    if (!consent.get()?.analytics) return;
    void properties; // Never pass arbitrary application data to GA4.
    ga4.track(eventName, import.meta.env?.PROD ? "production" : "development");
    if (consent.get()?.marketing && (eventName === "website_review_cta_clicked" || eventName === "calendly_outbound_clicked")) {
      window.fbq?.("trackCustom", eventName);
    }
  },
  pageView(pathname: string) { ga4.pageView(pathname); },
  marketingPageView(pathname = location.pathname) { metaPixel.pageView(pathname); },
  identify(userId: string, properties?: AnalyticsProperties) {
    // GA4 and Meta Pixel intentionally not identified with application user data
    void userId; void properties;
  },
  reset() { /* no identity */ },
};
