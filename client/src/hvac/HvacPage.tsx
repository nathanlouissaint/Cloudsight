import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, PhoneMissed } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import { captureAttribution, trackAudit } from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'

const features = [
  ['Missed Inquiries', 'Review where potential customers may be unable to reach your business.'],
  ['Response Times', 'Identify opportunities to respond to new inquiries faster.'],
  ['Website Conversion', 'Review how easily visitors can contact your business.'],
  ['Follow-Up Process', 'Look for gaps between the first inquiry and your next response.'],
  ['Booking Experience', 'Review how customers request and schedule service calls.'],
  ['Lead Tracking', 'Discuss ways to track inquiries and follow-up activity.'],
]
const questions = [
  ['Is the Lead Flow Review free?', 'Yes. The initial 30-minute review is free, with no payment or commitment required.'],
  ['What will you review?', 'We will discuss how customers find your business, contact you, and receive follow-up.'],
  ['Do I need an existing website?', 'No. We can review your current lead-handling process even if you do not have a website.'],
  ['Will you automatically contact my customers?', 'No. This review does not activate automated messaging or customer follow-ups.'],
  ['Do I need to agree to SMS messages?', 'No. SMS consent is optional and is not required to request the review.'],
  ['What happens after I submit?', 'You can book a free 30-minute call to discuss your business and potential improvements.'],
]
const demoSteps = [
  ['Customer inquiry','My AC stopped cooling. Can someone help?'],
  ['Illustrative automatic response','Thanks for reaching out! What seems to be happening with your AC?'],
  ['Customer reply','It is running, but the air is warm.'],
  ['Illustrative follow-up','What is your address and the best time to reach you?'],
  ['Service opportunity','Your team can review the request and follow up.'],
]
function Cta({className='hvac-button'}:{className?:string}) { return <a className={className} href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>Get My Free Lead Flow Review <ArrowRight size={18}/></a> }
export default function HvacLanding() {
  const go=useNavigate(); const viewed=useRef(false);
  const [demoStep,setDemoStep]=useState(0)
  useEffect(()=>{const capture=()=>{captureAttribution();const p=consent.get();if(!viewed.current&&(p?.analytics||p?.marketing)){viewed.current=true;trackAudit('audit_landing_view')}};capture();return consent.subscribe(capture)},[])
  return <div className="pa-page hvac-page">
    <header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36"/></a><Cta className="hvac-header-link"/></header>
    <main>
      <section className="hvac-hero"><div className="hvac-wrap hvac-hero-grid"><div className="hvac-hero-copy"><p className="hvac-eyebrow">EXCLUSIVELY FOR HVAC BUSINESS OWNERS</p><h1>More Leads Won't Fix <em>Slow Follow-Ups.</em></h1><p>Your HVAC business could be missing service calls when customer inquiries go unanswered. Get a free Lead Flow Review to identify where your follow-up process could improve.</p><p className="hvac-disclosure"><strong>Free 30-minute review. No payment. No commitment.</strong></p><ul className="hvac-trust-row"><li>Missed inquiry review</li><li>Response-time opportunities</li><li>Website contact experience</li><li>Follow-up process review</li><li>Service call booking gaps</li></ul></div><div className="hvac-hero-photo"><img src="/hvac-technician.jpg" alt="Illustration of a technician working on residential air conditioning equipment" fetchPriority="high"/><span>BUILT FOR YOUR BUSINESS</span></div><div className="hvac-form-wrap"><AuditForm go={go} campaign="hvac"/></div></div></section>
      <section className="hvac-section hvac-wrap"><p className="hvac-eyebrow">ILLUSTRATIVE DEMONSTRATION</p><h2>Make It Easier for Customers to Reach You.</h2><p className="hvac-intro">This example is a demonstration, not an existing client project or live website.</p><div className="site-demo"><div className="site-demo-desktop"><div className="site-demo-bar">● ● ● <span>YOUR HVAC WEBSITE · EXAMPLE</span></div><div className="site-demo-screen"><small>LOCAL HEATING &amp; COOLING</small><h3>Comfort Starts at Home.</h3><p>AC repair · Heating service · Maintenance</p><span className="site-demo-button">Request Service</span><div className="site-demo-form"><strong>Request service</strong><span>Name</span><span>Phone number</span><span>How can we help?</span></div></div></div><div className="site-demo-mobile"><small>MOBILE EXAMPLE</small><strong>Heating &amp; Cooling</strong><p>AC repair<br/>Heating service<br/>Maintenance</p><span className="site-demo-button">Request Service</span><div className="site-demo-text">ILLUSTRATIVE TEXT<br/>Thanks for reaching out. How can we help?</div></div></div></section>
      <section className="hvac-dark"><div className="hvac-section hvac-wrap hvac-split"><div><p className="hvac-eyebrow">ILLUSTRATIVE DEMONSTRATION</p><h2>What Could Faster Follow-Ups Look Like?</h2><p>Explore how an approved follow-up setup could help your team respond to eligible inquiries. This is a demonstration; no messages are sent and the integrations are not currently operating here.</p><button className="hvac-button" type="button" onClick={()=>setDemoStep((demoStep+1)%demoSteps.length)}>{demoStep===demoSteps.length-1?'Start demonstration again':'Next step'} <ArrowRight size={18}/></button></div><div className="hvac-demo"><div className="hvac-demo-head">SERVICE INQUIRY <strong>ILLUSTRATIVE ONLY</strong></div><div className="hvac-demo-sequence" aria-live="polite">{demoSteps.slice(0,demoStep+1).map(([label,text])=><div className="hvac-message" key={label}><small>{label}</small>{text}</div>)}</div><p>Step {demoStep+1} of {demoSteps.length}. No real messages are sent.</p><div className="hvac-missed"><PhoneMissed size={19}/><span><strong>Missed-call text-back example</strong><br/>“Sorry we missed your call. How can we help?”</span></div><p>Illustrative example; a missed call does not trigger a message on this page.</p></div></div></section>
      <section className="hvac-section hvac-wrap"><p className="hvac-eyebrow">WHAT WE REVIEW</p><h2>Find the Gaps That Could Be Costing You Service Calls.</h2><p>We look at your current process and identify practical opportunities for improvement.</p><div className="hvac-feature-grid">{features.map(([title,text])=><article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div><Cta/><p className="hvac-disclosure"><strong>Free 30-minute review. No payment. No commitment.</strong></p></section>
      <section className="hvac-section hvac-framework"><div className="hvac-wrap"><p className="hvac-eyebrow">HOW IT WORKS</p><h2>Getting Started Is Simple.</h2><ol className="hvac-process hvac-four-steps">{[['Submit Your Information','Tell us about your HVAC business and how customers reach you.'],['Book Your Review','Choose a time for a free 30-minute conversation.'],['Identify the Gaps','Discuss missed inquiries, response times, and follow-up opportunities.'],['Review Next Steps','Get recommendations for improving how your business handles new inquiries.']].map(([title,text])=><li key={title}><strong>{title}</strong><span>{text}</span></li>)}</ol></div></section>

      <section className="hvac-section hvac-wrap hvac-split hvac-trust"><div><p className="hvac-eyebrow">THE PERSON BEHIND THE WORK</p><h2>Know Who's Behind the Work.</h2><p>Nate, the founder of CloudSight, helps businesses improve how customers find them, understand their services, and reach out.</p></div><div className="hvac-proof"><span>OUR APPROACH</span><h3>A partner for your business.</h3><p>CloudSight works with businesses on websites and practical ways to capture and manage service opportunities.</p><Cta/></div></section>
      
      <section className="hvac-section hvac-wrap hvac-split hvac-faq"><div><p className="hvac-eyebrow">GOOD TO KNOW</p><h2>Questions? We're here to help.</h2></div><div>{questions.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="hvac-final"><div className="hvac-wrap"><p className="hvac-eyebrow">YOUR NEXT OPPORTUNITY</p><h2>Stop Letting Potential Service Calls Slip Away.</h2><p>Request your free review and find out where your business could improve its lead follow-up process.</p><Cta/><p className="hvac-disclosure"><strong>Free 30-minute review. No payment. No commitment.</strong></p></div></section>
    </main><footer className="hvac-footer hvac-wrap"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="120" height="30"/><span>Helping you get more from the customers who reach out.</span><a href="/privacy">Privacy policy</a></footer>
  </div>
}
export function HvacThanks() {
  const location=useLocation(); const confirmed=location.state?.hvacSubmitted === true; const viewed=useRef(false)
  useEffect(()=>{if(confirmed&&!viewed.current){viewed.current=true;trackAudit('audit_thank_you_viewed')}},[confirmed])
  return <div className="pa-page hvac-page"><header className="hvac-header hvac-wrap"><a href="/" aria-label="CloudSight home"><img src="/cloudsight-logo-small.png" alt="CloudSight" width="150" height="36"/></a></header><main className="pa-thanks hvac-wrap">{confirmed?<><p className="hvac-eyebrow">APPLICATION RECEIVED</p><h1>Your HVAC Lead Flow Review Request Has Been Received.</h1><p>Book a free 30-minute call to review how your business handles inquiries and identify opportunities to improve follow-up.</p><a className="hvac-button" href="https://calendly.com/nathan-louissaint-work/30min" target="_blank" rel="noopener noreferrer" onClick={()=>trackAudit('strategy_call_clicked')}>Book My Free Lead Flow Review <ArrowRight size={18}/></a></>:<><h1>Get Your Free HVAC Lead Flow Review.</h1><p>Complete the form to request your free Lead Flow Review.</p><a className="hvac-button" href="/hvac-lead-recovery#audit-form">Go to Review Form</a></>}</main><footer className="hvac-footer hvac-wrap"><span>CloudSight</span><a href="/privacy">Privacy policy</a></footer></div>
}
