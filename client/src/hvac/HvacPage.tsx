import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, PhoneMissed } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import { captureAttribution, trackAudit } from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'
import WebsiteDemo from './WebsiteDemo'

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
const features = [
  ['Professional HVAC Website','A mobile-friendly website designed to turn visitors into service inquiries.'],
  ['Automatic Text Responses',"Respond to eligible customer inquiries even when you're busy."],
  ['Missed-Call Text Back','Help reconnect with potential customers whose calls go unanswered.'],
  ['Automated Lead Follow-Up','Follow up with eligible leads instead of letting opportunities go cold.'],
  ['Service Call Booking','Make it easier for customers to request or schedule service.'],
  ['Lead Tracking','Keep track of incoming inquiries and follow-up activity.'],
]
const questions = [
  ['Is the website really free?', '$0 upfront website design is offered with a required paid monthly management and automation plan.'],
  ['What does the monthly plan include?', 'We will explain the proposed website management and automation services and their terms during your consultation.'],
  ['Do I need an existing website?', 'No. The current application requires a website URL; please contact CloudSight if you do not have one.'],
  ['How does automated text messaging work?', 'With an approved setup, eligible inquiries could receive an automatic text. Messaging depends on consent, configuration, and service terms.'],
  ['Can the system follow up with missed calls?', 'A missed-call text-back may be possible with an approved setup. We will discuss your phone system and available integrations.'],
  ['Can I keep my existing business phone number?', 'It depends on your phone setup and the integrations available. We will review it with you.'],
  ['How do I get started?', 'Complete the application and book a consultation to discuss your business and the proposed plan.'],
]
const demoSteps = [
  ['Customer inquiry','My AC stopped cooling. Can someone help?'],
  ['Illustrative automatic response','Thanks for reaching out! What seems to be happening with your AC?'],
  ['Customer reply','It is running, but the air is warm.'],
  ['Illustrative follow-up','What is your address and the best time to reach you?'],
  ['Service opportunity','Your team can review the request and follow up.'],
]
function Cta({className='hvac-button'}:{className?:string}) { return <a className={className} href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>Claim My Free HVAC Website <ArrowRight size={18}/></a> }
export default function HvacLanding() {
  const go=useNavigate(); const viewed=useRef(false); const calculatorTouched=useRef(false)
  const [values,setValues]=useState<CalculatorValues>({missedCalls:'20',serviceRevenue:'500',bookingRate:'50',recoveryRate:'25'})
  const [demoStep,setDemoStep]=useState(0)
  useEffect(()=>{const capture=()=>{captureAttribution();const p=consent.get();if(!viewed.current&&(p?.analytics||p?.marketing)){viewed.current=true;trackAudit('audit_landing_view')}};capture();return consent.subscribe(capture)},[])
  const estimate=calculateEstimate(values)
  const results=estimate && [['Potential monthly missed revenue',estimate.monthlyMissed],['Potential annual missed revenue',estimate.annualMissed],['Potential monthly recovered revenue',estimate.monthlyRecovered],['Potential annual recovered revenue',estimate.annualRecovered]] as const
  return <div className="pa-page hvac-page">
    <header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36"/></a><Cta className="hvac-header-link"/></header>
    <main>
      <section className="hvac-hero"><div className="hvac-wrap hvac-hero-grid"><div className="hvac-hero-copy"><p className="hvac-eyebrow">EXCLUSIVELY FOR HVAC BUSINESS OWNERS</p><h1>Get a Free HVAC Website That <em>Follows Up With Your Leads Automatically.</em></h1><p>Stop losing service calls because you're too busy to answer the phone. We'll build you a professional website designed to capture leads, send text messages, and follow up with potential customers while you're out working.</p><p className="hvac-disclosure"><strong>$0 upfront website design. Monthly management and automation plan required.</strong></p><ul className="hvac-trust-row"><li>Professional HVAC website</li><li>Automatic text responses</li><li>Missed-call text-back capability</li><li>Automated lead follow-ups</li><li>Service call booking integration</li></ul></div><div className="hvac-hero-photo"><img src="/hvac-technician.jpg" alt="Illustration of a technician working on residential air conditioning equipment" fetchPriority="high"/><span>BUILT FOR YOUR BUSINESS</span></div><div className="hvac-form-wrap"><AuditForm go={go} campaign="hvac" websiteApplication/></div></div></section>
      <section className="hvac-section hvac-wrap"><p className="hvac-eyebrow">ILLUSTRATIVE DEMONSTRATION</p><h2>See What Your HVAC Website Could Look Like.</h2><p className="hvac-intro">This example is a demonstration, not an existing client project or live website.</p><div className="site-demo"><div className="site-demo-desktop"><div className="site-demo-bar">● ● ● <span>YOUR HVAC WEBSITE · EXAMPLE</span></div><div className="site-demo-screen"><small>LOCAL HEATING &amp; COOLING</small><h3>Comfort Starts at Home.</h3><p>AC repair · Heating service · Maintenance</p><span className="site-demo-button">Request Service</span><div className="site-demo-form"><strong>Request service</strong><span>Name</span><span>Phone number</span><span>How can we help?</span></div></div></div><div className="site-demo-mobile"><small>MOBILE EXAMPLE</small><strong>Heating &amp; Cooling</strong><p>AC repair<br/>Heating service<br/>Maintenance</p><span className="site-demo-button">Request Service</span><div className="site-demo-text">ILLUSTRATIVE TEXT<br/>Thanks for reaching out. How can we help?</div></div></div></section>
      <section className="hvac-dark"><div className="hvac-section hvac-wrap hvac-split"><div><p className="hvac-eyebrow">ILLUSTRATIVE DEMONSTRATION</p><h2>You Fix the AC. Your Website Handles the Follow-Up.</h2><p>Explore how an approved follow-up setup could help your team respond to eligible inquiries. This is a demonstration; no messages are sent and the integrations are not currently operating here.</p><button className="hvac-button" type="button" onClick={()=>setDemoStep((demoStep+1)%demoSteps.length)}>{demoStep===demoSteps.length-1?'Start demonstration again':'Next step'} <ArrowRight size={18}/></button></div><div className="hvac-demo"><div className="hvac-demo-head">SERVICE INQUIRY <strong>ILLUSTRATIVE ONLY</strong></div><div className="hvac-demo-sequence" aria-live="polite">{demoSteps.slice(0,demoStep+1).map(([label,text])=><div className="hvac-message" key={label}><small>{label}</small>{text}</div>)}</div><p>Step {demoStep+1} of {demoSteps.length}. No real messages are sent.</p><div className="hvac-missed"><PhoneMissed size={19}/><span><strong>Missed-call text-back example</strong><br/>“Sorry we missed your call. How can we help?”</span></div><p>Illustrative example; a missed call does not trigger a message on this page.</p></div></div></section>
      <section className="hvac-section hvac-wrap"><p className="hvac-eyebrow">PROPOSED PACKAGE</p><h2>More Than a Website. A Better Way to Manage Your Leads.</h2><p>These proposed capabilities depend on implementation, approved integrations, and service terms.</p><div className="hvac-feature-grid">{features.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><Cta/><p className="hvac-disclosure"><strong>$0 upfront website design. Monthly management and automation plan required.</strong></p></section>
      <section className="hvac-section hvac-framework"><div className="hvac-wrap"><p className="hvac-eyebrow">HOW IT WORKS</p><h2>Getting Started Is Simple.</h2><ol className="hvac-process hvac-four-steps">{[['Tell Us About Your Business','Complete a short application so we can understand your HVAC business.'],['We Build Your Website','We design a professional website around your services, brand, and service area.'],['Connect Your Lead Follow-Up System','Configure the approved messaging, booking, and lead management integrations.'],['Start Capturing Service Opportunities','Give potential customers a simpler way to contact your business.']].map(([title,text])=><li key={title}><strong>{title}</strong><span>{text}</span></li>)}</ol></div></section>
      <section className="hvac-calc-section" id="calculator"><div className="hvac-section hvac-wrap hvac-split"><div><p className="hvac-eyebrow">THE OPPORTUNITY</p><h2>How Much Could Missed Calls Be Costing Your Business?</h2><p>Enter your own estimates. You can use this calculator without sharing your contact information.</p></div><div className="hvac-calculator"><h3>Missed Call Recovery Calculator</h3><div className="hvac-calc-fields">{fields.map(f=><label key={f.key} htmlFor={`hvac-${f.key}`}>{f.label}<span><input id={`hvac-${f.key}`} type="number" inputMode={f.key==='missedCalls'?'numeric':'decimal'} min={0} max={f.max} step={f.step} value={values[f.key]} aria-invalid={values[f.key].trim()!==''&&(Number(values[f.key])<0||Number(values[f.key])>f.max||(f.key==='missedCalls'&&!Number.isInteger(Number(values[f.key]))))} aria-describedby="calculator-help" onChange={e=>{setValues({...values,[f.key]:e.target.value});if(!calculatorTouched.current){calculatorTouched.current=true;trackAudit('hvac_calculator_changed')}}}/><b>{f.suffix}</b></span></label>)}</div><div className="hvac-results" aria-live="polite">{results?results.map(([label,value])=><div className="hvac-calc-result" key={label}><span>{label}</span><strong>{money(value)}</strong></div>):<p role="status">Enter a whole number of calls and values within the allowed ranges. Rates must be between 0 and 100%.</p>}</div><small id="calculator-help" className="hvac-calc-disclaimer">These are hypothetical revenue estimates, not profit or guaranteed results. Actual results will vary. Annual figures assume the same inputs each month.</small><Cta/><p className="hvac-disclosure"><strong>$0 upfront website design. Monthly plan required.</strong></p></div></div></section>

      <section className="hvac-section hvac-wrap hvac-split hvac-trust"><div><p className="hvac-eyebrow">THE PERSON BEHIND THE WORK</p><h2>Know Who's Behind the Work.</h2><p>Nate, the founder of CloudSight, helps businesses improve how customers find them, understand their services, and reach out.</p></div><div className="hvac-proof"><span>OUR APPROACH</span><h3>A partner for your business.</h3><p>CloudSight works with businesses on websites and practical ways to capture and manage service opportunities.</p><Cta/></div></section>
      <WebsiteDemo/>
      <section className="hvac-section hvac-wrap hvac-split hvac-faq"><div><p className="hvac-eyebrow">GOOD TO KNOW</p><h2>Questions? We're here to help.</h2></div><div>{questions.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="hvac-final"><div className="hvac-wrap"><p className="hvac-eyebrow">YOUR NEXT OPPORTUNITY</p><h2>Stop Letting Potential Service Calls Slip Away.</h2><p>Get a professional HVAC website designed to capture leads and help your business follow up automatically.</p><Cta/><p className="hvac-disclosure"><strong>$0 upfront website design. Monthly management and automation plan required.</strong></p></div></section>
    </main><footer className="hvac-footer hvac-wrap"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="120" height="30"/><span>Helping you get more from the customers who reach out.</span><a href="/privacy">Privacy policy</a></footer>
  </div>
}
export function HvacThanks() {
  const location=useLocation(); const confirmed=location.state?.hvacSubmitted === true; const viewed=useRef(false)
  useEffect(()=>{if(confirmed&&!viewed.current){viewed.current=true;trackAudit('audit_thank_you_viewed')}},[confirmed])
  return <div className="pa-page hvac-page"><header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36"/></a></header><main className="pa-thanks hvac-wrap">{confirmed?<><p className="hvac-eyebrow">APPLICATION RECEIVED</p><h1>Your HVAC Website Application Has Been Received.</h1><p>Book a free 30-minute call so we can learn about your business, discuss your website, and explain how our lead follow-up system could work for you.</p><a className="hvac-button" href="https://calendly.com/nathan-louissaint-work/30min" target="_blank" rel="noopener noreferrer" onClick={()=>trackAudit('strategy_call_clicked')}>Schedule My Free Website Consultation <ArrowRight size={18}/></a></>:<><h1>Apply for Your HVAC Website.</h1><p>Complete the application to request a consultation.</p><a className="hvac-button" href="/hvac-lead-recovery#audit-form">Go to Application</a></>}</main><footer className="hvac-footer hvac-wrap"><span>CloudSight</span><a href="/privacy">Privacy policy</a></footer></div>
}
