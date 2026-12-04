import { Link } from "react-router-dom";

const STEPS = [
  {
    title: "Upload a clear photo",
    text: "Upload one from your device or use your camera. A close-up in daylight works best.",
  },
  {
    title: "AI analyses the image",
    text: "A neural network trained on labelled skin images scores your photo against each condition group.",
  },
  {
    title: "Review your screening result",
    text: "You get the top three matches with confidence scores, care tips, and advice on when to see a doctor.",
  },
];

const CONDITIONS = [
  {
    name: "Acne",
    text: "One of the three image classes in the current screening prototype. A model match is not a diagnosis.",
  },
  {
    name: "Eczema",
    text: "One of the three image classes in the current screening prototype. A clinician can assess symptoms and history in context.",
  },
  {
    name: "Rosacea",
    text: "One of the three image classes in the current screening prototype. Similar-looking conditions may be difficult for an image model to distinguish.",
  },
];

const HOME_FEATURES = [
  {
    id: "scan",
    eyebrow: "AI SKIN SCAN · AVAILABLE NOW",
    title: "Start with a clear photo.",
    emphasis: "Get a useful first look.",
    text: "Upload a JPG or PNG, or use your camera. The current prototype compares the image with its Acne, Eczema and Rosacea classes and returns preliminary screening guidance.",
    bullets: ["Upload a photo or use your camera", "Images are processed for the scan and not retained", "A screening aid, never a diagnosis"],
    action: "Try the AI skin scan",
    to: "/detect",
    screen: "scan",
  },
  {
    id: "results",
    eyebrow: "CLEARER NEXT STEPS",
    title: "See the model’s matches.",
    emphasis: "Know what they mean.",
    text: "A result includes possible matches, model confidence, general care tips and advice on when to speak with a doctor. Confidence describes the model’s preference; it is not the chance you have a condition.",
    bullets: ["Top model matches with confidence", "General care guidance", "A reminder of when to seek professional care"],
    action: "See how scanning works",
    to: "/detect",
    screen: "results",
  },
  {
    id: "assistant",
    eyebrow: "SKIN ASSISTANT",
    title: "Ask a skin question.",
    emphasis: "Get an educational answer.",
    text: "The built-in assistant can explain common skin topics and skincare questions in plain language. It cannot examine your skin or diagnose a condition.",
    bullets: ["Ask about acne, eczema or rosacea", "Explore general skincare questions", "Use the chat button to open the assistant"],
    action: "Open the skin assistant",
    screen: "assistant",
  },
  {
    id: "care",
    eyebrow: "PROFESSIONAL CARE",
    title: "A scan is only a first step.",
    emphasis: "A clinician can assess you in context.",
    text: "If you are worried about a change, contact a qualified clinician. DermaLens does not currently book doctor appointments or accept dermatologist-review requests; the review page is a concept preview.",
    bullets: ["Seek professional advice for concerns", "Do not delay urgent care for an online result", "Appointment booking is not available here yet"],
    action: "View the dermatologist review preview",
    to: "/dermatologist-review",
    screen: "care",
  },
];

function PhonePreview({ screen }) {
  return (
    <div className={`tour-phone tour-phone--${screen}`} aria-hidden="true">
      <div className="tour-phone__screen">
        <div className="tour-phone__status"><span>9:41</span><span>▮▮  ◉  ▰</span></div>
        <span className="tour-phone__island" />
        <div className="tour-phone__appbar"><span><i /> DermaLens</span><span>•••</span></div>

        {screen === "scan" && (
          <div className="tour-phone__content">
            <span className="tour-phone__kicker">AI SKIN SCAN</span>
            <h4>Start with your skin</h4>
            <p>Add a clear photo of the area you want to check.</p>
            <div className="tour-phone__photo"><img src="/images/dermalens-mobile-scan.png" alt="" /><span /></div>
            <div className="tour-phone__actions"><b>Use camera</b><b>Choose photo</b></div>
            <small>JPG or PNG · Your photo is not retained</small>
          </div>
        )}

        {screen === "results" && (
          <div className="tour-phone__content">
            <span className="tour-phone__back">‹ &nbsp; Your result</span>
            <span className="tour-phone__kicker">AI SCREENING · ILLUSTRATIVE VIEW</span>
            <h4>Your screening summary</h4>
            <p>Possible matches depend on the photo you submit.</p>
            <div className="tour-phone__panel"><strong>Model matches</strong><div className="tour-phone__match"><i /> Top match shown after analysis</div><div className="tour-phone__match"><i /> Other possible matches</div><small>Confidence explains the model output, not a diagnosis.</small></div>
            <div className="tour-phone__panel"><strong>Next steps</strong><p>General care tips and advice on when to see a doctor.</p></div>
          </div>
        )}

        {screen === "assistant" && (
          <div className="tour-phone__content">
            <span className="tour-phone__kicker">DERMALENS AI</span>
            <h4>Ask about your skin</h4>
            <p>Educational information, not a diagnosis.</p>
            <div className="tour-phone__bubble tour-phone__bubble--user">When should I see a doctor?</div>
            <div className="tour-phone__bubble">A qualified clinician can assess your skin in context. Seek care if you are concerned.</div>
            <span className="tour-phone__suggestion">What is rosacea?</span>
            <span className="tour-phone__suggestion">How do I care for eczema?</span>
            <div className="tour-phone__input">Ask a question <span>↑</span></div>
          </div>
        )}

        {screen === "care" && (
          <div className="tour-phone__content tour-phone__content--care">
            <span className="tour-phone__kicker">CARE OPTIONS</span>
            <div className="tour-phone__care-icon">＋</div>
            <h4>Need a professional opinion?</h4>
            <p>A clinician can consider your symptoms and examine your skin beyond a photo.</p>
            <div className="tour-phone__status-card"><strong>Appointment booking</strong><span>Not available through DermaLens yet</span></div>
            <div className="tour-phone__status-card"><strong>Dermatologist review</strong><span>Concept preview · requests not open</span></div>
            <small>For urgent concerns, contact local medical services.</small>
          </div>
        )}
        <div className="tour-phone__home-indicator" />
      </div>
    </div>
  );
}

const LIMITS = [
  {
    title: "It does not diagnose",
    text: "Results are a screening aid. Only a dermatologist can confirm a skin condition.",
  },
  {
    title: "It can be wrong",
    text: "Accuracy depends on the images the model learned from. It may be less reliable for rare conditions, poor lighting, and skin tones that were under-represented in the training data.",
  },
  {
    title: "Low confidence means doubt",
    text: "When the model is unsure, the result page says so. Treat those results as unreliable and retake the photo.",
  },
];

const FAQ = [
  {
    q: "Is my photo stored?",
    a: "No. The photo is sent to this app's server, analysed, and discarded. Nothing is saved.",
  },
  {
    q: "What does the confidence number mean?",
    a: "It shows how strongly the model favours one group over the others. It is not the chance that you have the condition.",
  },
  {
    q: "Which conditions can the current model check?",
    a: "The current model has separate image classes for Acne, Eczema, and Rosacea. It does not cover every skin condition, and its matches are not a diagnosis.",
  },
];

const PRICING = [
  {
    id: "free",
    name: "Free Scan",
    price: "$0",
    unit: "",
    detail: "Available now · No card required",
    badge: "START HERE",
    features: [
      "One AI-assisted skin screening",
      "Top model matches and confidence scores",
      "Practical next-step guidance",
    ],
    action: "Start Free Scan",
    to: "/detect",
  },
  {
    id: "one-off",
    name: "One-off Analysis",
    price: "$4.99",
    unit: "one-off",
    detail: "One-time option · planned",
    badge: "PLAN PREVIEW",
    features: [
      "A more detailed screening summary",
      "Personalised AM/PM routine",
      "Downloadable plan",
    ],
    action: "Ask about this plan",
    to: "/contact",
  },
  {
    id: "annual",
    name: "Annual",
    price: "$24.99",
    unit: "/ year",
    detail: "About $2.08/month · Save 74% vs monthly",
    badge: "BEST ANNUAL VALUE",
    featured: true,
    features: [
      "Everything in One-off Analysis",
      "Skin journal and progress tracking",
      "Re-scans and AI follow-up questions",
    ],
    action: "Ask about the annual plan",
    to: "/contact",
  },
  {
    id: "monthly",
    name: "Monthly",
    price: "$7.99",
    unit: "/ month",
    detail: "Monthly billing · planned",
    badge: "PLAN PREVIEW",
    features: [
      "Everything in the Annual plan",
      "Monthly billing option",
      "Cancel anytime once available",
    ],
    action: "Ask about this plan",
    to: "/contact",
  },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <span className="eyebrow">AI-assisted skin screening</span>
            <h1>Get to know your skin better.</h1>
            <p className="lede">
              Upload a clear image to receive preliminary AI-generated skin insights and practical
              guidance on what to do next.
            </p>
            <div className="hero__actions">
              <Link className="btn" to="/detect">Start skin analysis <span aria-hidden="true">→</span></Link>
              <a className="link" href="#how">See how it works</a>
            </div>
            <p className="hero__note">
              Private by design. Your photo is analysed and not saved by this app.
            </p>
            <div className="home-stats" aria-label="About this screening tool">
              <div className="home-stat"><strong>1 photo</strong><span>For each screening</span></div>
              <div className="home-stat"><strong>Top 3</strong><span>Model matches shown</span></div>
              <div className="home-stat"><strong>Private</strong><span>Photos are not retained</span></div>
            </div>
          </div>

          <div className="scope" aria-hidden="true">
            <div className="scope__patch" />
            <span className="scope__corner scope__corner--tl" />
            <span className="scope__corner scope__corner--tr" />
            <span className="scope__corner scope__corner--bl" />
            <span className="scope__corner scope__corner--br" />
            <div className="scope__scan" />
            <p className="scope__hint">Fill the frame with the affected area</p>
          </div>
        </div>
      </section>

      <section className="block" id="how">
        <div className="wrap">
          <div className="block__head">
            <span className="eyebrow">A simple first step</span>
            <h2>How it works</h2>
            <p>Get a preliminary screening insight in three clear steps.</p>
          </div>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-tour" aria-labelledby="home-tour-title">
        <div className="wrap">
          <header className="home-tour__head">
            <span className="eyebrow">Inside DermaLens</span>
            <h2 id="home-tour-title">A clearer first step for your skin.</h2>
            <p>Explore what the current app can do, and where a qualified clinician still matters.</p>
          </header>
          <div className="home-tour__rows">
            {HOME_FEATURES.map((feature, index) => (
              <article className={`home-tour__row${index % 2 ? " home-tour__row--reverse" : ""}`} key={feature.id}>
                <div className="home-tour__copy">
                  <span className="home-tour__eyebrow">{feature.eyebrow}</span>
                  <h3>{feature.title} <em>{feature.emphasis}</em></h3>
                  <p>{feature.text}</p>
                  <ul>{feature.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                  {feature.id === "assistant" ? (
                    <button className="home-tour__link" type="button" onClick={() => window.dispatchEvent(new Event("dermalens:open-chat"))}>
                      {feature.action}<span aria-hidden="true"> →</span>
                    </button>
                  ) : feature.to ? (
                    <Link className="home-tour__link" to={feature.to}>{feature.action}<span aria-hidden="true"> →</span></Link>
                  ) : null}
                </div>
                <div className="home-tour__device">
                  <PhonePreview screen={feature.screen} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pricing" id="pricing">
        <div className="wrap">
          <div className="block__head pricing__head">
            <span className="eyebrow">Simple pricing</span>
            <h2>Your skin insights, unlocked.</h2>
            <p>Start with a free scan. Explore the plans we’re considering for more guidance over time.</p>
          </div>
          <p className="pricing__notice">
            The free scan is available now. Paid plans are a preview; purchases and subscriptions are not enabled yet.
          </p>
          <div className="pricing__grid">
            {PRICING.map((plan) => (
              <article className={`price-card${plan.featured ? " price-card--featured" : ""}${plan.id === "free" ? " price-card--free" : ""}`} key={plan.id}>
                <span className="price-card__badge">{plan.badge}</span>
                <h3>{plan.name}</h3>
                <p className="price-card__price"><strong>{plan.price}</strong>{plan.unit && <span>{plan.unit}</span>}</p>
                <p className="price-card__detail">{plan.detail}</p>
                <ul>
                  {plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}
                </ul>
                <Link className={`price-card__action${plan.id === "free" ? " price-card__action--primary" : ""}`} to={plan.to}>
                  {plan.action}<span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
          <p className="pricing__footnote">AI screening is a starting point, not a diagnosis. A qualified clinician can assess your skin and advise you.</p>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="block__head">
            <span className="eyebrow">Model coverage</span>
            <h2>Skin condition groups</h2>
            <p>The current model has three image classes. It cannot check for every skin condition.</p>
          </div>
          <dl className="conditions">
            {CONDITIONS.map((c) => (
              <div className="conditions__row" key={c.name}>
                <dt>{c.name}</dt>
                <dd>{c.text}</dd>
              </div>
            ))}
          </dl>
          <p className="fineprint">A model match is not a diagnosis. If you are concerned about your skin, speak with a qualified clinician.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>What this tool can't do</h2>
          <div className="band__grid">
            {LIMITS.map((l) => (
              <div key={l.title}>
                <h3>{l.title}</h3>
                <p>{l.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <div className="block__head">
            <span className="eyebrow">Good to know</span>
            <h2>Common questions</h2>
          </div>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
