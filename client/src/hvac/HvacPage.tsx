
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, PhoneMissed } from 'lucide-react'
import { AuditForm } from '../paid-audit/PaidAudit'
import {
  captureAttribution,
  trackAudit
} from '../paid-audit/auditAnalytics'
import { consent } from '../lib/analytics'

const features = [
  [
    'Professional HVAC Website',
    'A mobile-friendly website designed around your services, brand, and service area.'
  ],
  [
    'Lead Capture',
    'Make it easier for potential customers to request service or contact your business.'
  ],
  [
    'Automated Text Responses',
    'Set up approved messaging workflows to respond to eligible customer inquiries.'
  ],
  [
    'Missed-Call Follow-Up',
    'Explore a missed-call text-back system that can help your team respond when you are busy.'
  ],
  [
    'Service Call Booking',
    'Connect supported scheduling tools to help customers request appointments.'
  ],
  [
    'Lead Management',
    'Organize customer inquiries and follow-up activity in one workflow.'
  ]
] as const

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

const demoSteps = [
  [
    'Customer inquiry',
    'My AC stopped cooling. Can someone help?'
  ],
  [
    'Illustrative automatic response',
    'Thanks for reaching out! What seems to be happening with your AC?'
  ],
  [
    'Customer reply',
    'It is running, but the air is warm.'
  ],
  [
    'Illustrative follow-up',
    'What is your address and the best time to reach you?'
  ],
  [
    'Service opportunity',
    'Your team can review the request and follow up.'
  ]
] as const

function Cta({
  className = 'hvac-button'
}: {
  className?: string
}) {
  return (
    <a
      className={className}
      href="#audit-form"
      onClick={() => trackAudit('audit_cta_clicked')}
    >
      Claim My Free HVAC Website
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

export default function HvacLanding() {
  const go = useNavigate()
  const viewed = useRef(false)
  const [demoStep, setDemoStep] = useState(0)

  useEffect(() => {
    const capture = () => {
      captureAttribution()

      const preferences = consent.get()

      if (
        !viewed.current &&
        (preferences?.analytics || preferences?.marketing)
      ) {
        viewed.current = true
        trackAudit('audit_landing_view')
      }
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
        <Cta className="hvac-header-link" />
      </header>

      <main>
        <section className="hvac-hero">
          <div className="hvac-wrap hvac-hero-grid">
            <div className="hvac-hero-copy">
              <p className="hvac-eyebrow">
                EXCLUSIVELY FOR HVAC BUSINESS OWNERS
              </p>

              <h1>
                We Help HVAC Owners Book More Service Calls
                With a Website That{' '}
                <em>Follows Up Automatically.</em>
              </h1>

              <p>
                Stop losing potential customers while you're
                busy on service calls. CloudSight builds
                professional HVAC websites designed to capture
                inquiries, support automated follow-ups, and
                make it easier for customers to book your
                services.
              </p>

              <OfferDisclosure />

              <ul className="hvac-trust-row">
                <li>Professional HVAC website</li>
                <li>Lead capture forms</li>
                <li>Automated follow-up options</li>
                <li>Missed-call text-back capability</li>
                <li>Service call booking integration</li>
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
                websiteApplication
              />
            </div>
          </div>
        </section>

        <section className="hvac-section hvac-wrap">
          <p className="hvac-eyebrow">
            ILLUSTRATIVE WEBSITE DEMONSTRATION
          </p>

          <h2>
            See What Your HVAC Website Could Look Like.
          </h2>

          <p className="hvac-intro">
            This example shows a possible website experience.
            It is not an existing client project or a live
            customer website.
          </p>

          <div className="site-demo">
            <div className="site-demo-desktop">
              <div className="site-demo-bar">
                ● ● ●
                <span>YOUR HVAC WEBSITE · EXAMPLE</span>
              </div>

              <div className="site-demo-screen">
                <small>LOCAL HEATING &amp; COOLING</small>
                <h3>Comfort Starts at Home.</h3>
                <p>
                  AC repair · Heating service · Maintenance
                </p>

                <span className="site-demo-button">
                  Request Service
                </span>

                <div className="site-demo-form">
                  <strong>Request service</strong>
                  <span>Name</span>
                  <span>Phone number</span>
                  <span>How can we help?</span>
                </div>
              </div>
            </div>

            <div className="site-demo-mobile">
              <small>MOBILE EXAMPLE</small>
              <strong>Heating &amp; Cooling</strong>

              <p>
                AC repair
                <br />
                Heating service
                <br />
                Maintenance
              </p>

              <span className="site-demo-button">
                Request Service
              </span>

              <div className="site-demo-text">
                ILLUSTRATIVE TEXT
                <br />
                Thanks for reaching out. How can we help?
              </div>
            </div>
          </div>
        </section>

        <section className="hvac-dark">
          <div className="hvac-section hvac-wrap hvac-split">
            <div>
              <p className="hvac-eyebrow">
                ILLUSTRATIVE DEMONSTRATION
              </p>

              <h2>
                What If Your Website Could Follow Up
                While You're on a Job?
              </h2>

              <p>
                An approved automated follow-up system could
                help your business respond to eligible
                inquiries, collect customer details, and
                organize service requests.
              </p>

              <p>
                This is a simulation. No real text messages
                are sent, and these integrations are not
                operating on this page.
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
                SERVICE INQUIRY
                <strong>ILLUSTRATIVE ONLY</strong>
              </div>

              <div
                className="hvac-demo-sequence"
                aria-live="polite"
              >
                {demoSteps
                  .slice(0, demoStep + 1)
                  .map(([label, text]) => (
                    <div
                      className="hvac-message"
                      key={label}
                    >
                      <small>{label}</small>
                      {text}
                    </div>
                  ))}
              </div>

              <p>
                Step {demoStep + 1} of {demoSteps.length}.
                No real messages are sent.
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

              <p>
                Illustrative example; a missed call does
                not trigger a message on this page.
              </p>
            </div>
          </div>
        </section>

        <section className="hvac-section hvac-wrap">
          <p className="hvac-eyebrow">
            THE PROPOSED WEBSITE PACKAGE
          </p>

          <h2>
            More Than a Website. A Better Way to
            Handle Your Leads.
          </h2>

          <p>
            The proposed website and automation package
            is designed to help your business capture
            inquiries and improve follow-up. Specific
            features depend on the agreed plan, supported
            integrations, and implementation.
          </p>

          <div className="hvac-feature-grid">
            {features.map(([title, text]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <Cta />
          <OfferDisclosure />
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
                  'Complete the short application to tell us about your HVAC business.'
                ],
                [
                  'Book Your Consultation',
                  'Schedule a free 30-minute call to discuss your goals and the proposed monthly plan.'
                ],
                [
                  'Build and Configure',
                  'After an agreement, we design your website and configure the approved integrations.'
                ],
                [
                  'Launch Your Website',
                  'Once approved and tested, your website can begin accepting customer inquiries.'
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

            <Cta />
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
            {questions.map(([question, answer]) => (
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
              Your Next Service Call Could Start
              With a Better Website.
            </h2>

            <p>
              Apply for a professional HVAC website
              designed to capture inquiries and support
              automated follow-up workflows.
            </p>

            <Cta />
            <OfferDisclosure />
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

export function HvacThanks() {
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
              APPLICATION RECEIVED
            </p>

            <h1>
              Your HVAC Website Application
              Has Been Received.
            </h1>

            <p>
              Book a free 30-minute consultation to
              discuss your business, website needs,
              automation options, and the required
              monthly management plan.
            </p>

            <a
              className="hvac-button"
              href="https://calendly.com/nathan-louissaint-work/30min"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAudit('strategy_call_clicked')
              }
            >
              Schedule My Free Website Consultation
              <ArrowRight size={18} />
            </a>
          </>
        ) : (
          <>
            <h1>Apply for Your HVAC Website.</h1>

            <p>
              Complete the application to request
              your free consultation.
            </p>

            <a
              className="hvac-button"
              href="/hvac-lead-recovery#audit-form"
            >
              Go to Application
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
