import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, PhoneMissed } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import { captureAttribution, trackAudit } from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'

const fields = [
  { key: 'missedCalls', label: 'Monthly missed calls', suffix: 'calls', max: 100000, step: 1 },
  { key: 'serviceRevenue', label: 'Average service call revenue', suffix: 'USD', max: 1000000, step: 'any' },
  { key: 'bookingRate', label: 'Estimated booking conversion rate', suffix: '%', max: 100, step: 'any' },
  { key: 'recoveryRate', label: 'Estimated missed-call recovery rate', suffix: '%', max: 100, step: 'any' },
] as const
type CalculatorKey = typeof fields[number]['key']
export type CalculatorValues = Record<CalculatorKey, string>
export function calculateEstimate(values: CalculatorValues) {
  const numbers = Object.fromEntries(fields.map(f => [f.key, Number(values[f.key])])) as Record<CalculatorKey, number>
  if (!fields.every(f => values[f.key].trim() !== '' && Number.isFinite(numbers[f.key]) && numbers[f.key] >= 0 && numbers[f.key] <= f.max && (f.key !== 'missedCalls' || Number.isInteger(numbers[f.key])))) return null
  const monthlyMissed = numbers.missedCalls * numbers.serviceRevenue * numbers.bookingRate / 100
  const monthlyRecovered = monthlyMissed * numbers.recoveryRate / 100
  return { monthlyMissed, annualMissed: monthlyMissed * 12, monthlyRecovered, annualRecovered: monthlyRecovered * 12 }
}
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)
const questions = [
  ['How do you calculate missed revenue?', 'We multiply your monthly missed calls by your estimated booking conversion rate and average service call revenue. Annual estimates multiply the monthly amount by 12.'],
  ['How do you calculate recovered revenue?', 'We multiply estimated missed revenue by the recovery rate you enter. These figures are estimates, not guaranteed revenue or profit.'],
  ['Do I need to share my contact information?', 'No. You can use the calculator without submitting your information.'],
  ['Will I receive a personalized report?', 'Report generation and delivery are not yet available. You can request a free review and we will contact you about next steps.'],
  ['Can missed-call follow-up work with my current phone number?', 'It may. We can discuss your current phone setup during the review.'],
  ['Is the review free?', 'Yes. There is no payment and no commitment to purchase.'],
]
function Cta({className='hvac-button'}:{className?:string}) { return <a className={className} href="#calculator" onClick={()=>trackAudit('audit_cta_clicked')}>Calculate My Lost Revenue <ArrowRight size={18}/></a> }
export default function HvacLanding() {
  const go = useNavigate()
  const viewed = useRef(false)
  const [values, setValues] = useState<CalculatorValues>({ missedCalls:'20', serviceRevenue:'500', bookingRate:'50', recoveryRate:'25' })
  useEffect(() => {
    const capture = () => { captureAttribution(); const p=consent.get(); if (!viewed.current && (p?.analytics || p?.marketing)) { viewed.current=true; trackAudit('audit_landing_view') } }
    capture(); return consent.subscribe(capture)
  }, [])
  const estimate = calculateEstimate(values)
  const results = estimate && [
    ['Potential monthly missed revenue', estimate.monthlyMissed],
    ['Potential annual missed revenue', estimate.annualMissed],
    ['Potential monthly recovered revenue', estimate.monthlyRecovered],
    ['Potential annual recovered revenue', estimate.annualRecovered],
  ] as const
  return <div className="pa-page hvac-page">
    <header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36" /></a><Cta className="hvac-header-link"/></header>
    <main>
      <section className="hvac-hero"><div className="hvac-wrap hvac-hero-grid"><div className="hvac-hero-copy"><p className="hvac-eyebrow">FREE HVAC MISSED CALL RECOVERY CALCULATOR</p><h1>How Much Money Are Your <em>Missed Calls Costing You?</em></h1><p>Every unanswered call could be a service call going to your competitor. Find out how much potential revenue your HVAC business is missing in less than 60 seconds.</p><Cta/><ul className="hvac-trust-row"><li>Built for HVAC business owners.</li><li>Use your own numbers.</li><li>No contact information required.</li></ul></div><div className="hvac-hero-photo"><img src="/hvac-technician.jpg" alt="Illustration of a technician working on residential air conditioning equipment" fetchPriority="high"/><span>BUILT FOR YOUR BUSINESS</span></div><div className="hvac-hero-aside"><p className="hvac-eyebrow">YOUR MISSED CALLS</p><h2>See what could be slipping through.</h2><p>Use four estimates to explore the revenue missed calls could represent and what faster follow-up might recover.</p><Cta/></div></div></section>
      <section className="hvac-calc-section" id="calculator"><div className="hvac-section hvac-wrap hvac-split"><div><p className="hvac-eyebrow">THE OPPORTUNITY</p><h2>What Could Your Missed Calls Be Worth?</h2><p>Enter your best estimates. Adjust the numbers to see how your opportunity changes.</p><p>You can use the calculator without sharing your contact information.</p></div><div className="hvac-calculator"><h3>Missed Call Recovery Calculator</h3><div className="hvac-calc-fields">{fields.map(f=><label key={f.key} htmlFor={`hvac-${f.key}`}>{f.label}<span><input id={`hvac-${f.key}`} type="number" inputMode={f.key === 'missedCalls' ? 'numeric' : 'decimal'} min={0} max={f.max} step={f.step} value={values[f.key]} aria-invalid={values[f.key].trim() !== '' && (Number(values[f.key]) < 0 || Number(values[f.key]) > f.max || (f.key === 'missedCalls' && !Number.isInteger(Number(values[f.key]))))} aria-describedby="calculator-help" onChange={e=>setValues({...values,[f.key]:e.target.value})}/><b>{f.suffix}</b></span></label>)}</div><div className="hvac-results" aria-live="polite">{results ? results.map(([label,value])=><div className="hvac-calc-result" key={label}><span>{label}</span><strong>{money(value)}</strong></div>) : <p role="status">Enter a whole number of calls and values within the allowed ranges. Rates must be between 0 and 100%.</p>}</div><small id="calculator-help" className="hvac-calc-disclaimer">These are hypothetical revenue estimates, not profit or guaranteed results. Actual results will vary. Annual figures assume the same inputs each month.</small></div></div></section>
      <section className="hvac-section hvac-wrap hvac-split hvac-lead-section"><div><p className="hvac-eyebrow">YOUR NEXT STEP</p><h2>Get a Personalized Missed-Call Recovery Report.</h2><p>Want help understanding how missed-call follow-up could fit your business? Request a free review with CloudSight.</p><p><strong>Report generation and delivery are not yet available.</strong> Submitting the form requests a review; no report will be sent automatically. Calculator values stay on this page and are not included in the request.</p><button className="hvac-button hvac-report-disabled" type="button" disabled>Send My Free Recovery Report</button></div><div className="hvac-form-wrap"><AuditForm go={go} campaign="hvac" recoveryReport/></div></section>
      <section className="hvac-section hvac-wrap hvac-split hvac-demo-grid"><div><p className="hvac-eyebrow">ILLUSTRATIVE EXAMPLE</p><h2>What Happens When You're on a Service Call and the Phone Rings?</h2><p>An automatic reply could let a customer explain what they need while you're working. We'll discuss what may be possible with your setup.</p></div><div className="hvac-demo" aria-label="Illustrative demonstration of a missed call follow-up"><div className="hvac-demo-head">EXAMPLE CONVERSATION <strong>DEMONSTRATION</strong></div><div className="hvac-missed"><PhoneMissed size={19}/><span><strong>Missed call</strong><br/>New customer inquiry</span></div><div className="hvac-message"><small>AUTOMATIC RESPONSE · EXAMPLE</small>Hi! Sorry we missed your call. How can we help with your heating or cooling?</div><div className="hvac-message hvac-message-customer"><small>CUSTOMER · EXAMPLE</small>Our AC stopped cooling this morning. Do you have availability today?</div><div className="hvac-notice"><CalendarCheck size={20}/><span><strong>Request ready for your team</strong><br/>Your team can follow up and arrange a service call.</span></div><p>Illustration only. No messages are sent from this page.</p></div></section>
      <section className="hvac-section hvac-framework"><div className="hvac-wrap"><p className="hvac-eyebrow">HOW IT WORKS</p><h2>Turn Missed Calls Into a Chance to Follow Up.</h2><p className="hvac-intro">A missed-call recovery process can help your team respond when you cannot answer. The right setup depends on your business and phone system.</p><ol className="hvac-process hvac-three-steps"><li><strong>A call is missed</strong><span>A customer calls while your team is busy.</span></li><li><strong>Follow up promptly</strong><span>An automatic response could acknowledge the call and ask how to help.</span></li><li><strong>Arrange service</strong><span>Your team can review the request and contact the customer about booking.</span></li></ol><p>These steps are illustrative; this page does not send messages or operate a follow-up service.</p></div></section>
      <section className="hvac-section hvac-wrap hvac-split hvac-trust"><div><p className="hvac-eyebrow">THE PERSON BEHIND THE WORK</p><h2>Know Who's Behind the Work.</h2><p>Nate, the founder of CloudSight, helps businesses improve how customers find them, understand their services, and reach out.</p></div><div className="hvac-proof"><span>OUR APPROACH</span><h3>Start with your business.</h3><p>We listen to your goals, review how homeowners reach you, and discuss practical next steps.</p><Cta/></div></section>
      <section className="hvac-section hvac-wrap hvac-split hvac-faq"><div><p className="hvac-eyebrow">GOOD TO KNOW</p><h2>Questions? We're here to help.</h2></div><div>{questions.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="hvac-final"><div className="hvac-wrap"><p className="hvac-eyebrow">YOUR NEXT OPPORTUNITY</p><h2>Find Out What Your Missed Calls Could Be Costing You.</h2><p>Use your own numbers to explore your potential missed revenue.</p><Cta/><small>No payment. No contact information required.</small></div></section>
    </main><footer className="hvac-footer hvac-wrap"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="120" height="30"/><span>Helping you get more from the customers who reach out.</span><a href="/privacy">Privacy policy</a></footer>
  </div>
}
export function HvacThanks() {
  const viewed = useRef(false)
  useEffect(() => { if (!viewed.current) { viewed.current=true; trackAudit('audit_thank_you_viewed') } }, [])
  return <div className="pa-page hvac-page"><header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36" /></a></header><main className="pa-thanks hvac-wrap"><p className="hvac-eyebrow">REQUEST RECEIVED</p><h1>Now That You Know What You Could Be Losing, Let's Help You Recover It.</h1><p>Your review request is in. Personalized report generation and delivery are not yet available.</p><div><h2>Take the next step.</h2><p>Book a free 30-minute HVAC Lead Recovery Review to discuss your missed calls and possible next steps. There is no obligation.</p><a className="hvac-button" href="https://calendly.com/nathan-louissaint-work/30min" target="_blank" rel="noopener noreferrer" onClick={()=>trackAudit('strategy_call_clicked')}>Book My Free Recovery Review <ArrowRight size={18}/></a></div></main><footer className="hvac-footer hvac-wrap"><span>CloudSight</span><a href="/privacy">Privacy policy</a></footer></div>
}
