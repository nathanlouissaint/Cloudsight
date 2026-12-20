import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Check, Clock3, PhoneMissed, Wrench } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import { captureAttribution, trackAudit } from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'

const problems = [
  { icon: Wrench, title: "You're on a service call.", text: "Your phone rings while you're working, and you can't pick up." },
  { icon: Clock3, title: 'A request comes in online.', text: 'A customer fills out your website form while your team is busy.' },
  { icon: PhoneMissed, title: 'The customer books elsewhere.', text: 'By the time you reply, they may have booked with another company.' },
]
const benefits = ['Get back to customers faster.', 'Follow up on missed calls.', 'Make it easier to book service.', 'Get more from the leads you already pay for.', 'Keep your technicians busy.']
const questions = [
  ['Will I need a new website?', 'Not always. We will look at your current site and discuss what could help.'],
  ['Can this work with my current phone number?', 'It may. We will check your phone setup before suggesting a solution.'],
  ['Can this work with my existing software?', 'It may. We will look at the tools you use and check what can connect.'],
  ['Will this create more work for my team?', 'The goal is to make follow-up easier. We will discuss your workflow before suggesting changes.'],
  ['Is the review really free?', 'Yes. There is no payment and no commitment to buy anything.'],
  ['What happens after I submit my information?', 'We will review your website and reach out to talk about how you handle new customers.'],
]
const fields = [
  { key:'inquiries', label:'New customer inquiries per month', suffix:'inquiries', min:0, max:100000, step:1 },
  { key:'missed', label:'Inquiries you think you miss', suffix:'%', min:0, max:100, step:1 },
  { key:'recovery', label:'Missed inquiries you might recover', suffix:'%', min:0, max:100, step:1 },
  { key:'value', label:'Average service call value', suffix:'USD', min:0, max:1000000, step:25 },
] as const
type CalculatorKey = typeof fields[number]['key']
export default function HvacLanding() {
  const go = useNavigate()
  const viewed = useRef(false)
  const [values, setValues] = useState<Record<CalculatorKey, string>>({ inquiries:'100', missed:'20', recovery:'25', value:'500' })
  useEffect(() => {
    const capture = () => { captureAttribution(); const p=consent.get(); if (!viewed.current && (p?.analytics || p?.marketing)) { viewed.current=true; trackAudit('audit_landing_view') } }
    capture(); return consent.subscribe(capture)
  }, [])
  const parsed = Object.fromEntries(fields.map(f => [f.key, Number(values[f.key])])) as Record<CalculatorKey, number>
  const valid = fields.every(f => values[f.key].trim() !== '' && Number.isFinite(parsed[f.key]) && parsed[f.key] >= f.min && parsed[f.key] <= f.max)
  const estimate = valid ? parsed.inquiries * parsed.missed / 100 * parsed.recovery / 100 * parsed.value : null
  return <div className="pa-page hvac-page">
    <header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36" /></a><a href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>Get a free review <ArrowRight size={15}/></a></header>
    <main>
      <section className="hvac-hero"><div className="hvac-hero-image" role="img" aria-label="Illustrative image of a technician working on home air conditioning equipment"/><div className="hvac-wrap hvac-hero-grid"><div className="hvac-hero-copy"><p className="hvac-eyebrow"><span/> BUILT FOR HVAC BUSINESS OWNERS</p><h1>Stop Losing Service Calls to <em>Slow Responses.</em></h1><p className="hvac-hero-sub">Every missed call or late reply could send a paying customer to your competitor. We help your business respond faster, follow up automatically, and book more service calls while you're working.</p><div className="hvac-hero-note"><span className="hvac-icon"><Wrench size={18}/></span><span>Keep your trucks on the road.<br/><strong>Not your customers on hold.</strong></span></div></div><div className="hvac-form-wrap"><AuditForm go={go} campaign="hvac"/></div></div></section>
      <section className="hvac-section hvac-wrap"><div className="hvac-section-heading"><p className="hvac-eyebrow"><span/> THE MISSED OPPORTUNITY</p><h2>Your Customers Aren't Waiting for You to Call Back.</h2><p>When a customer needs help, they may call someone else if they don't hear back. A missed reply could mean a lost service call—and lost revenue.</p></div><div className="hvac-problems">{problems.map(({icon:Icon,title,text},i)=><article key={title}><div className="hvac-card-top"><Icon size={22}/><span>0{i+1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="hvac-section hvac-wrap hvac-lightbulb"><p className="hvac-eyebrow"><span/> BEFORE YOU BUY MORE LEADS</p><h2>More Leads Won't Fix Slow Follow-Ups.</h2><p className="hvac-body">Before spending more money on leads, find out how many customers you could be losing because you're not getting back to them fast enough.</p></section>
      <section className="hvac-demo-section"><div className="hvac-wrap hvac-demo-grid"><div><p className="hvac-eyebrow"><span/> A BETTER WAY TO FOLLOW UP</p><h2>What If You Could Respond Without Picking Up Your Phone?</h2><p className="hvac-body">An automatic reply could let customers know you got their call. Follow-ups and booking tools could help your team handle the request. We can review what may work for your business.</p><a className="hvac-text-link" href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>See what's possible for your business <ArrowRight size={17}/></a></div><div className="hvac-demo" aria-label="Illustrative demonstration of a missed call follow-up"><div className="hvac-demo-head"><div><span className="hvac-dot"/> EXAMPLE CONVERSATION</div><span>DEMONSTRATION</span></div><div className="hvac-missed"><PhoneMissed size={17}/><span><strong>Missed call</strong><br/>New customer inquiry</span><time>10:24 AM</time></div><div className="hvac-message hvac-message-business"><small>AUTOMATIC RESPONSE · EXAMPLE</small>Hi! Sorry we missed your call. How can we help with your heating or cooling?</div><div className="hvac-message hvac-message-customer"><small>CUSTOMER · EXAMPLE</small>Our AC stopped cooling this morning. Do you have availability today?</div><div className="hvac-notice"><CalendarCheck size={19}/><span><strong>Request ready for your team</strong><br/>Your team can follow up and arrange a service call.</span></div><p className="hvac-demo-disclaimer">Illustration only. No messages are sent from this page.</p></div></div></section>
      <section className="hvac-section hvac-wrap hvac-benefit-layout"><div><p className="hvac-eyebrow"><span/> BUILT FOR THE WAY YOU WORK</p><h2>More Service Calls. Less Time Chasing Customers.</h2><p className="hvac-body">Help customers hear back sooner, so your team can spend more time on service calls.</p></div><div className="hvac-benefits">{benefits.map((benefit,i)=><div key={benefit}><span className="hvac-benefit-number">0{i+1}</span><strong>{benefit}</strong><Check size={20}/></div>)}</div></section>
      <section className="hvac-calc-section"><div className="hvac-wrap hvac-calc-grid"><div><p className="hvac-eyebrow"><span/> THE OPPORTUNITY</p><h2>What's a Missed Service Call Worth to Your Business?</h2><p className="hvac-body">Use your own numbers to see what answering more missed inquiries could mean for your business.</p></div><div className="hvac-calculator"><h3>Missed revenue calculator</h3><p>Enter your best estimates below.</p><div className="hvac-calc-fields">{fields.map(f=><label key={f.key} htmlFor={`hvac-${f.key}`}>{f.label}<span><input id={`hvac-${f.key}`} type="number" inputMode="decimal" min={f.min} max={f.max} step={f.step} value={values[f.key]} onChange={e=>setValues({...values,[f.key]:e.target.value})}/><b>{f.suffix}</b></span></label>)}</div><div className="hvac-calc-result" aria-live="polite"><span>POSSIBLE EXTRA REVENUE PER MONTH</span><strong>{estimate===null ? '—' : new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(estimate)}</strong><small>This is an estimate, not actual or guaranteed revenue. Your results may be different.</small>{!valid && <small>Enter values within the allowed ranges.</small>}</div></div></div></section>
      <section className="hvac-section hvac-wrap"><div className="hvac-section-heading"><p className="hvac-eyebrow"><span/> SIMPLE FROM THE START</p><h2>Let's Find Out Where You're Losing Customers.</h2><p>A free review can help you find a better way to follow up.</p></div><div className="hvac-steps">{[['Tell us about your business.','Share a few details and your website.'],['We review your website.','We review your website and discuss how you handle new customers.'],['See what you can improve.','We show you what you can improve to book more service calls.']].map(([title,text],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="hvac-trust hvac-wrap"><div><p className="hvac-eyebrow"><span/> THE PEOPLE BEHIND THE WORK</p><h2>A Clear Way to Move Forward.</h2><p className="hvac-body">CloudSight builds websites that help people understand your business and know how to reach you. We start by listening to what you need.</p></div><div className="hvac-proof"><span>SELECTED WORK · CONCEPT PROJECT</span><h3>See an example of our work.</h3><p>Explore Forma, a website and product concept created by CloudSight. It is not an HVAC client project.</p><a href="/work/saas-growth-system">Explore the Forma project <ArrowRight size={17}/></a></div></section>
      <section className="hvac-section hvac-wrap hvac-faq"><div><p className="hvac-eyebrow"><span/> GOOD TO KNOW</p><h2>Questions?<br/>We're here to help.</h2></div><div>{questions.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="hvac-final"><div className="hvac-wrap"><p className="hvac-eyebrow"><span/> YOUR NEXT OPPORTUNITY</p><h2>Stop Letting Potential Service Calls Slip Away.</h2><p>Find out where you could be losing customers before spending another dollar on leads.</p><a className="hvac-final-button" href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>Get My Free Review <ArrowRight size={18}/></a><small>No payment. No commitment.</small></div></section>
    </main><footer className="hvac-footer hvac-wrap"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="120" height="30"/><span>Helping you get more from the customers who reach out.</span><a href="/privacy">Privacy policy</a></footer>
  </div>
}

export function HvacThanks() {
  const viewed = useRef(false)
  useEffect(() => { if (!viewed.current) { viewed.current=true; trackAudit('audit_thank_you_viewed') } }, [])
  return <div className="pa-page hvac-page"><header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36" /></a></header><main className="pa-thanks hvac-wrap"><p className="hvac-eyebrow"><span/> REQUEST RECEIVED</p><h1>Thanks. Your request is in.</h1><p>We will review your website and reach out to discuss how you handle new customers.</p><div><h2>Want to talk sooner?</h2><p>Book a free 30-minute call. There is no obligation.</p><a className="pa-button" href="https://calendly.com/nathan-louissaint-work/30min" target="_blank" rel="noopener noreferrer" onClick={()=>trackAudit('strategy_call_clicked')}>Book a free call <ArrowRight size={18}/></a></div></main><footer className="hvac-footer hvac-wrap"><span>CloudSight</span><a href="/privacy">Privacy policy</a></footer></div>
}
