
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, PhoneMissed } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import {
  captureAttribution,
  createAuditLandingTracker,
  trackAudit
} from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'

const questions = [
  [
    'Is the HVAC website really free?',
    'Website design is offered at $0 upfront when you sign up for a required paid monthly management and automation plan. We will explain the pricing and terms before you commit.'
  ],
  [
    'What does the monthly plan include?',
    'The proposed plan includes website management and agreed lead-handling automation services. Exact features, pricing, and terms will be reviewed during your consultation.'
  ],
  [
    'Can the website help me get more service calls?',
    'The website is designed to make it easier for customers to find your services, contact your business, and request appointments. Results depend on your market, traffic, and follow-up process.'
  ],
  [
    'Will the website automatically text my customers?',
    'Automated messaging can be configured as part of an approved implementation. Messaging requires appropriate consent, provider configuration, and activation. It is not currently operating on this demonstration page.'
  ],
  [
    'Can I keep my existing business phone number?',
    'Possibly. We will review your current phone setup and determine which integrations are supported.'
  ],
  [
    'Do I need to have a website already?',
    'No. We can discuss a new website or options for improving your existing website.'
  ],
  [
    'Do I have to agree to receive SMS messages?',
    'No. SMS consent on this application is optional and is not required to request a consultation.'
  ],
  [
    'What happens after I apply?',
    'You can book a free 30-minute consultation. We will discuss your business, the proposed website, automation options, and the required monthly plan before you make a decision.'
  ]
] as const

const austinQuestions = [
  ['What is included in the free Business Review?', 'We look at how your HVAC business appears on Google, how customers can contact you, and opportunities to improve lead follow-up.'],
  ['Do I need an existing website?', 'No. We can review how customers find and contact your business, even if you do not have a website yet.'],
  ['Do I need to purchase anything?', 'No. The Business Review is free and has no purchase obligation. We can discuss optional website and follow-up solutions separately.'],
  ['Do I have to agree to receive SMS messages?', 'No. SMS consent is optional and is not required to request the review.'],
  ['What happens after I request my review?', 'You can book a free 30-minute consultation to discuss your business and the opportunities identified in the review.']
] as const

const demoSteps = [
  [
    'Customer inquiry',
    'My AC stopped cooling. Can someone help?'
  ],
  [
    'Automatic response',
    'Thanks for reaching out! What seems to be happening with your AC?'
  ],
  [
    'Customer reply',
    'It is running, but the air is warm.'
  ],
  [
    'Automatic follow-up',
    'What is your address and the best time to reach you?'
  ],
  [
    'Service opportunity',
    'Your team can review the request and follow up.'
  ]
] as const

function Cta({
  className = 'hvac-button',
  austin = false
}: {
  className?: string
  austin?: boolean
}) {
  return (
    <a
      className={className}
      href="#audit-form"
      onClick={() => trackAudit('audit_cta_clicked')}
    >
      {austin ? 'Get Your Free Business Review' : 'Claim My Free HVAC Website'}
      <ArrowRight size={18} />
    </a>
  )
}

function OfferDisclosure() {
  return (
    <p className="hvac-disclosure">
      <strong>
        $0 upfront website design. Monthly management and
        automation plan required.
      </strong>
    </p>
  )
}

export default function HvacLanding({ austin = false }: { austin?: boolean }) {
  const go = useNavigate()
  const trackLanding = useRef(createAuditLandingTracker())
  const [demoStep, setDemoStep] = useState(0)
  const demoSequence = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sequence = demoSequence.current
    if (sequence) sequence.scrollTop = sequence.scrollHeight
  }, [demoStep])

  useEffect(() => {
    const capture = () => {
      captureAttribution()

      trackLanding.current()
    }

    capture()
    return consent.subscribe(capture)
  }, [])

  return (
    <div className="pa-page hvac-page">
      <header className="hvac-header hvac-wrap">
        <a href="/" aria-label="CloudSight home">
          <img
            src="/cloudsight-logo-small.png"
            alt="CloudSight"
            width="150"
            height="36"
          />
        </a>
        <Cta className="hvac-header-link" austin={austin} />
      </header>

      <main>
        <section className="hvac-hero">
          <div className="hvac-wrap hvac-hero-grid">
            <div className="hvac-hero-copy">
              <p className="hvac-eyebrow">
                {austin ? 'FOR AUSTIN RESIDENTIAL HVAC CONTRACTORS' : 'EXCLUSIVELY FOR HVAC BUSINESS OWNERS'}
              </p>

              <h1>
                {austin ? "Book More Service Calls Without Chasing Leads All Day." : <>We Help HVAC Owners Book More Service Calls
                With a Website That{' '}
                <em>Follows Up Automatically.</em></>}
              </h1>

              <p>
                {austin ? "Get a free business review to see how your HVAC business shows up on Google, why local customers might be calling your competitors instead, and where you could be missing out on service calls in the Austin area." : "Stop losing potential customers while you're out in the field working hard. We build professional HVAC websites optimized for Google Search that capture leads, follow up automatically, and make it easier for customers to book your services."}
              </p>

              {!austin && <div className="hvac-hero-offer">
                <p>We'll design it for <strong>$0 upfront</strong>. If you like it and decide to move forward, we'll handle your website and automated lead follow-ups through a paid monthly plan.</p>
              </div>}

              <ul className="hvac-trust-row">
                {austin ? <>
                  <li>See how you compare to local HVAC competitors.</li>
                  <li>Find gaps in your Google visibility.</li>
                  <li>Identify where potential service calls are slipping through the cracks.</li>
                  <li>Discover opportunities to improve lead follow-up.</li>
                </> : <>
                  <li>Professional HVAC website</li>
                  <li>Lead capture forms</li>
                  <li>Automated follow-up options</li>
                  <li>Missed-call text-back capability</li>
                  <li>Service call booking integration</li>
                </>}
              </ul>
            </div>

            <div className="hvac-hero-photo">
              <img
                src="/hvac-technician.jpg"
                alt="Illustration of a technician working on residential air conditioning equipment"
                fetchPriority="high"
              />
              <span>BUILT FOR YOUR BUSINESS</span>
            </div>

            <div className="hvac-form-wrap">
              <AuditForm
                go={go}
                campaign="hvac"
                websiteApplication={!austin}
                austin={austin}
                description={austin ? "Tell us a little about your HVAC business. We'll look at how customers in the Austin area find you on Google, how they reach you, and what could be stopping them from booking a service call." : undefined}
                hvacThankYouPath={austin ? '/austin-hvac-lead-recovery/thank-you' : undefined}
              />
            </div>
          </div>
        </section>

        {austin ? (
          <section className="hvac-dark">
            <div className="hvac-section hvac-wrap hvac-split">
              <div>
                <p className="hvac-eyebrow">GET FOUND IN GREATER AUSTIN</p>
                <h2>See How Local Customers Find Your HVAC Business.</h2>
                <p>Your free Business Review looks at your visibility on Google and opportunities to help more local customers reach you. If you decide to move forward, we'll design your website for $0 upfront and provide website management and automated lead follow-up through a paid monthly plan.</p>
                <OfferDisclosure />
                <Cta austin />
              </div>
              <figure className="austin-search-card">
                <div className="austin-search-bar"><span aria-hidden="true">⌕</span> AC repair near me</div>
                <svg className="austin-map" viewBox="0 0 520 340" role="img" aria-label="Illustrative map of Greater Austin showing Austin, Round Rock, Cedar Park, Georgetown, Pflugerville, and Leander">
                  <rect width="520" height="340" fill="#e7eee7" />
                  <path d="M0 260 C85 250 95 188 156 210 S254 282 322 243 S440 200 520 220" fill="none" stroke="#a9cfd8" strokeWidth="15" />
                  <path d="M-20 94 L540 154 M-20 170 L530 255 M54 0 L156 340 M169 -10 L257 350 M299 -10 L372 350 M416 -10 L474 350 M-10 290 L530 68" fill="none" stroke="#fff" strokeWidth="8" />
                  <path d="M270 -10 C278 65 301 151 316 350" fill="none" stroke="#e4b77d" strokeWidth="6" />
                  <path d="M90 15 L220 350" fill="none" stroke="#f4cf99" strokeWidth="5" />
                  <g fill="#314b5b" fontSize="14" fontWeight="700" fontFamily="system-ui, sans-serif">
                    <text x="46" y="62">Leander</text><text x="65" y="134">Cedar Park</text>
                    <text x="282" y="38">Georgetown</text><text x="283" y="105">Round Rock</text>
                    <text x="360" y="158">Pflugerville</text><text x="227" y="273">Austin</text>
                  </g>
                  <g transform="translate(300 204)"><path d="M0 26 C-5 18 -17 7 -17 -3 A17 17 0 1 1 17 -3 C17 7 5 18 0 26Z" fill="#dc692e" stroke="white" strokeWidth="3"/><circle cy="-3" r="5" fill="white"/></g>
                </svg>
                <div className="austin-search-result"><span aria-hidden="true">●</span><strong>Your HVAC Business</strong></div>
                <figcaption>Illustrative local search example. Rankings are not guaranteed.</figcaption>
              </figure>
            </div>
          </section>
        ) : (
        <section className="hvac-dark">
          <div className="hvac-section hvac-wrap hvac-split">
            <div>
              <p className="hvac-eyebrow">
                SEE HOW IT WORKS
              </p>

              <h2>
                What If Your Website Could Follow Up
                While You're on a Job?
              </h2>

              <p>
                While you're out fixing AC units, your website can help respond to new inquiries, collect customer information, and keep potential service calls from slipping through the cracks.
              </p>

              <button
                className="hvac-button"
                type="button"
                onClick={() =>
                  setDemoStep(
                    (current) =>
                      (current + 1) % demoSteps.length
                  )
                }
              >
                {demoStep === demoSteps.length - 1
                  ? 'Start demonstration again'
                  : 'Next step'}
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="hvac-demo">
              <div className="hvac-demo-head">
                AUTOMATED FOLLOW-UP DEMO
              </div>

              <div
                className="hvac-demo-sequence"
                ref={demoSequence}
                aria-live="polite"
              >
                {demoSteps
                  .slice(0, demoStep + 1)
                  .map(([label, text], index) => (
                    <div
                      className={`hvac-message ${index === 1 || index === 3 ? 'hvac-message-automatic' : 'hvac-message-customer'}`}
                      key={label}
                    >
                      <small>{label}</small>
                      {text}
                    </div>
                  ))}
              </div>

              <p>
                Step {demoStep + 1} of {demoSteps.length}
              </p>

              <div className="hvac-missed">
                <PhoneMissed size={19} />
                <span>
                  <strong>
                    Missed-call text-back example
                  </strong>
                  <br />
                  "Sorry we missed your call. How can we help?"
                </span>
              </div>

            </div>
          </div>
        </section>

        )}

        <section className="hvac-section hvac-wrap hvac-seo">
          <h2>Already Have a Website?</h2>
          <h3>{austin ? 'Understand How Local Customers Find You on Google.' : 'Rank Higher on Google So Customers Can Find You When They Need You.'}</h3>
          <div className="hvac-intro">
            <p>When someone's AC stops working, they're going to Google to find someone who can fix it. If your business isn't showing up, they're probably calling your competitors.</p>
            <p>{austin ? 'We help residential HVAC businesses across Austin, Round Rock, Cedar Park, Georgetown, Pflugerville, Leander, and surrounding communities make it easier for local customers to find them and book service.' : 'We help improve your existing website so more local customers can find you, call you, and book a service.'}</p>
          </div>
          <ul className="hvac-seo-benefits">
            <li>Get found by more local customers.</li>
            <li>Get more people calling your business.</li>
            <li>Turn visitors into service calls.</li>
            <li>Rely less on paid leads.</li>
          </ul>
          {austin ? <Cta austin /> : <a className="hvac-button" href="/free-website-audit" onClick={() => trackAudit('audit_cta_clicked')}>
            See How We Can Help
          </a>}
        </section>

        <section className="hvac-section hvac-framework">
          <div className="hvac-wrap">
            <p className="hvac-eyebrow">
              HOW IT WORKS
            </p>

            <h2>Getting Started Is Simple.</h2>

            <ol className="hvac-process hvac-four-steps">
              {[
                [
                  'Tell Us About Your Business',
                  austin ? 'Request your free review and tell us about your HVAC business.' : 'Complete the short application to tell us about your HVAC business.'
                ],
                [
                  'Book Your Consultation',
                  austin ? 'Schedule a free 30-minute call to discuss your business and review.' : 'Schedule a free 30-minute call to discuss your goals and the proposed monthly plan.'
                ],
                [
                  austin ? 'Review Your Opportunities' : 'Build and Configure',
                  austin ? 'Explore where your business could improve visibility and lead follow-up.' : 'After an agreement, we design your website and configure the approved integrations.'
                ],
                [
                  austin ? 'Choose Your Next Step' : 'Launch Your Website',
                  austin ? 'Decide whether you want to discuss optional website and follow-up solutions.' : 'Once approved and tested, your website can begin accepting customer inquiries.'
                ]
              ].map(([title, text]) => (
                <li key={title}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="hvac-section hvac-wrap hvac-split hvac-trust">
          <div>
            <p className="hvac-eyebrow">
              THE PERSON BEHIND THE WORK
            </p>

            <h2>Know Who's Behind the Work.</h2>

            <p>
              CloudSight helps service businesses improve
              how customers find them, understand their
              services, and get in touch.
            </p>
          </div>

          <div className="hvac-proof">
            <span>OUR APPROACH</span>

            <h3>A Partner for Your Business.</h3>

            <p>
              We focus on practical websites, lead capture,
              and follow-up workflows designed around
              how your business operates.
            </p>

            <Cta austin={austin} />
          </div>
        </section>

        <section className="hvac-section hvac-wrap hvac-split hvac-faq">
          <div>
            <p className="hvac-eyebrow">
              GOOD TO KNOW
            </p>

            <h2>Frequently Asked Questions.</h2>
          </div>

          <div>
            {(austin ? austinQuestions : questions).map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="hvac-final">
          <div className="hvac-wrap">
            <p className="hvac-eyebrow">
              YOUR NEXT OPPORTUNITY
            </p>

            <h2>
              {austin ? 'Find Opportunities to Book More Service Calls.' : <>Your Next Service Call Could Start
              With a Better Website.</>}
            </h2>

            <p>
              {austin ? 'Request a free Business Review to explore how your business can capture inquiries and follow up with potential customers.' : <>Apply for a professional HVAC website
              designed to capture inquiries and support
              automated follow-up workflows.</>}
            </p>

            <Cta austin={austin} />
            {!austin && <OfferDisclosure />}
          </div>
        </section>
      </main>

      <footer className="hvac-footer hvac-wrap">
        <img
          src="/cloudsight-logo-small.png"
          alt="CloudSight"
          width="120"
          height="30"
        />

        <span>
          Helping service businesses capture and
          manage customer opportunities.
        </span>

        <a href="/privacy">Privacy policy</a>
      </footer>
    </div>
  )
}

export function HvacThanks({ austin = false }: { austin?: boolean }) {
  const location = useLocation()
  const confirmed =
    location.state?.hvacSubmitted === true
  const viewed = useRef(false)

  useEffect(() => {
    if (confirmed && !viewed.current) {
      viewed.current = true
      trackAudit('audit_thank_you_viewed')
    }
  }, [confirmed])

  return (
    <div className="pa-page hvac-page">
      <header className="hvac-header hvac-wrap">
        <a href="/" aria-label="CloudSight home">
          <img
            src="/cloudsight-logo-small.png"
            alt="CloudSight"
            width="150"
            height="36"
          />
        </a>
      </header>

      <main className="pa-thanks hvac-wrap">
        {confirmed ? (
          <>
            <p className="hvac-eyebrow">
              {austin ? 'REVIEW REQUEST RECEIVED' : 'APPLICATION RECEIVED'}
            </p>

            <h1>
              {austin ? 'Your Austin HVAC Business Review Request Has Been Received.' : <>Your HVAC Website Application
              Has Been Received.</>}
            </h1>

            <p>
              {austin ? 'Book a free 30-minute consultation to discuss your Austin-area HVAC business, lead follow-up, and website needs.' : <>Book a free 30-minute consultation to
              discuss your business, website needs,
              automation options, and the required
              monthly management plan.</>}
            </p>

            <a
              className="hvac-button"
              href="https://calendly.com/nathanlouissaint-cloudsightmail/30min"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAudit('strategy_call_clicked')
              }
            >
              {austin ? 'Schedule My Free Consultation' : 'Schedule My Free Website Consultation'}
              <ArrowRight size={18} />
            </a>
          </>
        ) : (
          <>
            <h1>{austin ? 'Get Your Free Business Review' : 'Apply for Your HVAC Website.'}</h1>

            <p>
              {austin ? 'Tell us about your Austin-area HVAC business to request your review.' : <>Complete the application to request
              your free consultation.</>}
            </p>

            <a
              className="hvac-button"
              href={austin ? '/austin-hvac-lead-recovery#audit-form' : '/hvac-lead-recovery#audit-form'}
            >
              {austin ? 'Go to Review Request' : 'Go to Application'}
            </a>
          </>
        )}
      </main>

      <footer className="hvac-footer hvac-wrap">
        <span>CloudSight</span>
        <a href="/privacy">Privacy policy</a>
      </footer>
    </div>
  )
}
