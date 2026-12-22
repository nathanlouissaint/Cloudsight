import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Menu, ThermometerSun, Wrench, Wind, CalendarDays } from 'lucide-react'
import { trackAudit } from '../paid-audit/auditAnalytics'

const services = [
  { title: 'Air Conditioning Repair', text: 'Get help when your AC is not keeping up.', icon: Wind },
  { title: 'Heating Repair', text: 'Find a solution when your heat stops working.', icon: ThermometerSun },
  { title: 'HVAC Installation', text: 'Explore options for your home comfort system.', icon: Wrench },
  { title: 'Preventive Maintenance', text: 'Plan routine care for your heating and cooling.', icon: CalendarDays },
]
const conversation = [
  { label: 'SERVICE REQUEST', text: 'A customer submits a sample service request.' },
  { label: 'AUTOMATED TEXT · EXAMPLE', text: 'Thanks for reaching out! How can we help with your heating or cooling?' },
  { label: 'CUSTOMER · EXAMPLE', text: 'My AC is running, but the air is warm.' },
  { label: 'AUTOMATED TEXT · EXAMPLE', text: 'What is your service area and the best time for our team to contact you?' },
  { label: 'SERVICE OPPORTUNITY', text: 'Your team receives the sample request and can follow up.' },
]
export default function WebsiteDemo() {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop')
  const [service, setService] = useState('Air conditioning repair')
  const [step, setStep] = useState(-1)
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (step < 0 || step >= conversation.length - 1) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setStep(current => current + 1), reduced ? 0 : 850)
    return () => window.clearTimeout(timer)
  }, [step, run])
  function simulate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStep(0)
    setRun(value => value + 1)
  }
  return <section className="hvac-section hvac-wrap interactive-demo" aria-labelledby="interactive-demo-title">
    <p className="hvac-eyebrow">SEE WHAT YOUR NEW WEBSITE COULD LOOK LIKE</p>
    <h2 id="interactive-demo-title">Imagine This Was Your HVAC Website.</h2>
    <p className="hvac-intro">A professional website that helps customers find your services, request appointments, and get a quick response — even when you're busy.</p>
    <p className="interactive-demo-notice"><strong>Interactive demonstration.</strong> This fictional website is not a client project. No personal information is collected and no request or message is sent.</p>
    <div className="interactive-demo-toolbar" role="group" aria-label="Website preview size"><span>PREVIEW</span><button type="button" aria-pressed={viewport==='desktop'} onClick={()=>setViewport('desktop')}>Desktop</button><button type="button" aria-pressed={viewport==='mobile'} onClick={()=>setViewport('mobile')}>Mobile</button></div>
    <div className={`interactive-demo-stage is-${viewport}`}><div className="interactive-browser"><div className="interactive-browser-bar"><span aria-hidden="true">● ● ●</span><span>EXAMPLE HVAC WEBSITE</span></div><div className="example-site">
      <div className="example-nav"><a className="example-brand" href="#example-home"><span className="example-brand-icon">✳</span><span>SUMMIT <small>HEATING &amp; AIR</small></span></a><div className="example-nav-links"><a href="#example-services">Services</a><a href="#example-area">Service area</a><a href="#example-request">Contact</a></div><a className="example-nav-button" href="#example-request">Request Service</a><Menu className="example-menu" size={20} aria-hidden="true"/></div>
      <div className="example-hero" id="example-home"><div className="example-hero-copy"><span className="example-kicker">HEATING &amp; COOLING FOR YOUR HOME</span><h3>Comfort You Can Count On.</h3><p>From a warm AC to a cold winter morning, get help with your home's heating and cooling.</p><a href="#example-request" className="example-button">Request Service <ArrowRight size={16}/></a></div></div>
      <div className="example-services" id="example-services"><span className="example-kicker">HOW WE CAN HELP</span><h3>Comfort for Every Season.</h3><p>Explore heating and cooling services for your home.</p><div className="example-services-grid">{services.map(({title,text,icon:Icon})=><article key={title}><Icon size={21} aria-hidden="true"/><h4>{title}</h4><p>{text}</p></article>)}</div></div>
      <div className="example-area" id="example-area"><span className="example-kicker">SERVICE AREA</span><h3>Here for Your Neighborhood.</h3><p>Serving homes in the local community and surrounding areas. This is a fictional example.</p></div>
      <div className="example-request" id="example-request"><div><span className="example-kicker">LET'S GET STARTED</span><h3>Tell Us What You Need.</h3><p>Try a sample request to see how a follow-up conversation could work.</p></div><form onSubmit={simulate}><label htmlFor="example-service">Service needed</label><select id="example-service" value={service} onChange={event=>setService(event.target.value)}><option>Air conditioning repair</option><option>Heating repair</option><option>HVAC installation</option><option>Preventive maintenance</option></select><label htmlFor="example-time">Preferred time</label><select id="example-time" defaultValue="Morning"><option>Morning</option><option>Afternoon</option><option>Evening</option></select><button type="submit" className="example-button">Simulate Service Request <ArrowRight size={16}/></button><small>Sample choices only. No contact details needed.</small></form></div>
    </div></div></div>
    {step >= 0 && <div className="example-conversation" aria-live="polite" aria-label="Simulated text follow-up"><div className="example-conversation-heading"><CheckCircle2 size={20} aria-hidden="true"/><div><strong>Sample request submitted</strong><span>Illustrative follow-up · No messages sent</span></div></div><div className="example-messages">{conversation.slice(0,step+1).map((item,index)=><div key={item.label} className={`example-message example-message-${index}`}><small>{item.label}</small><p>{item.text}</p></div>)}</div></div>}
    <div className="interactive-demo-cta"><p><a href="/hvac-demo">Explore the Full Demo Website <ArrowRight size={16}/></a></p><h3>Want a Website Like This for Your HVAC Business?</h3><a className="hvac-button" href="#audit-form" onClick={()=>trackAudit('audit_cta_clicked')}>Claim My Free HVAC Website <ArrowRight size={18}/></a><p>$0 upfront website design. Monthly management and automation plan required.</p></div>
  </section>
}
