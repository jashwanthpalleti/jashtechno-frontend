"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const PotCanvas = dynamic(() => import("./components/PotCanvas"), { ssr: false });

const PROPFLOW_VIDEO_ID = "8PYxVx3SHuQ";

type WorldKey = "property" | "health" | "sales" | "ops" | "custom";

const WORLDS: Record<
  WorldKey,
  { tab: string; problem: string; build: string; proof: string; tags: string[] }
> = {
  property: {
    tab: "Property management",
    problem:
      "Hundreds of properties, and a flood of utility bills, HOA notices, and tax docs landing every week. Someone has to read, key in, and file all of it by hand.",
    build:
      "A tool that reads each document, pulls the amount, due date, and account, flags anything it isn't sure about for a quick human review, and files it in the right place automatically.",
    proof:
      "This is PropFlow, in daily production at ValueRem for over a year, across a New Jersey portfolio of 300+ properties, shipped solo across 70+ versions.",
    tags: ["OCR + AI", "Confidence review", "Audit trail", "Built solo"],
  },
  health: {
    tab: "Healthcare",
    problem:
      "Staff and patients lose time hunting for the right information, and the answers they need are buried across documents no one can search well.",
    build:
      "An assistant that searches your own knowledge and returns the correct answer with its sources, so people trust it, instead of a chatbot that makes things up.",
    proof:
      "This is the approach behind CareAccess IQ: retrieval over your real documents, built carefully for a regulated space.",
    tags: ["RAG", "Embeddings", "Source-cited", "React / FastAPI"],
  },
  sales: {
    tab: "Sales & booking",
    problem:
      "Leads come in at all hours and go cold fast, because no one can call every one of them back in the first few minutes that decide the deal.",
    build:
      "A voice agent that reads each inbound lead, checks your calendar for an open slot, places a real phone call, and books the appointment, without anyone lifting a finger.",
    proof:
      "This is Friday Rent: a 9-stage live pipeline from email to a real outbound call, using Vapi and Twilio.",
    tags: ["Voice AI", "Twilio", "Calendar sync", "Auto-booking"],
  },
  ops: {
    tab: "Operations & admin",
    problem:
      "Your numbers, tasks, and status updates live in ten different tabs and spreadsheets, so no one ever sees the whole picture at once.",
    build:
      "A custom dashboard and internal tools that pull everything into one live view your team can act on, with the busywork automated underneath.",
    proof:
      "Insight360 is one example: real-time data over WebSockets, in a single dashboard built on Vue, React, and Node.",
    tags: ["Realtime", "Dashboards", "Automation", "Integrations"],
  },
  custom: {
    tab: "Something else",
    problem:
      "Your problem doesn't fit a template, and every off-the-shelf tool gets you 70% of the way and then stops exactly where it matters most.",
    build:
      "We research your domain from the ground up and build the software it needs, picking the right stack for the job instead of forcing the job into ours.",
    proof:
      "That is the whole point of JashTechno. Every product above started as someone's 'too niche to build' problem.",
    tags: ["Research-first", "Any stack", "Web · Mobile · AI", "Yours alone"],
  },
};

const STEPS = [
  { name: "The dish", phrase: "First, what are we even making?", meaning: "We pin down the end goal: what the finished product does, who it's for, and what winning actually looks like for your business." },
  { name: "The ingredients", phrase: "Then, what goes in it?", meaning: "We list everything the build needs. The data, the tools, the integrations, with the must-haves kept separate from the nice-to-haves." },
  { name: "Prep, together", phrase: "We prep side by side.", meaning: "We sit with you and shape the plan step by step, so the recipe fits your kitchen instead of a generic one off the shelf." },
  { name: "What's cooking", phrase: "Then we cook.", meaning: "We build in versions. You see it bubbling away early, check in as it comes together, and tell us where to adjust the seasoning." },
  { name: "The taste test", phrase: "We taste before you do.", meaning: "Everything gets tested and tightened. The edge cases, the load, the what-ifs, until it holds up in a real, busy kitchen." },
  { name: "Served", phrase: "Then we plate it up.", meaning: "We ship the finished product, get it running in your hands, and stay on to keep it fresh as your business grows." },
];

const NAV = [
  { id: "menu", label: "What we build" },
  { id: "worlds", label: "For your world" },
  { id: "kitchen", label: "Process" },
  { id: "work", label: "Work" },
];

const PASS: { name: string; kind: string; desc: string; href?: string }[] = [
  { name: "CareAccess IQ", kind: "Healthcare AI", desc: "Source-cited answers searched over your own documents, not guesses." },
  { name: "Insight360", kind: "Realtime ops", desc: "A live dashboard pulling scattered numbers into one view, over WebSockets." },
  { name: "CalorieLoop", kind: "Mobile", desc: "A consumer app that turns tracking into a few taps. React Native and FastAPI." },
  { name: "3D Coffee Shop", kind: "3D web", desc: "A navigable 3D storefront in Three.js and Blender. A brand as an experience.", href: "/coffee-shop" },
];

export default function HomePage() {
  const [activeWorld, setActiveWorld] = useState<WorldKey>("property");
  const [activeStep, setActiveStep] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const year = useRef(new Date().getFullYear());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const copyEmail = () => {
    const text = "jash@jashtechno.com";
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
    else done();
  };

  const w = WORLDS[activeWorld];
  const step = STEPS[activeStep];

  return (
    <div className="jt">
      {/* NAV */}
      <nav className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="nav-inner">
          <button className="wordmark" onClick={() => go("top")}>
            <b>JashTechno</b>
            <span>software studio</span>
          </button>
          <div className={`nav-menu${menuOpen ? " open" : ""}`}>
            {NAV.map((n) => (
              <button key={n.id} className="navlink" onClick={() => go(n.id)}>
                {n.label}
              </button>
            ))}
            <Link className="navlink" href="/coffee-shop" onClick={() => setMenuOpen(false)}>
              3D demo
            </Link>
            <button className="nav-btn" onClick={() => go("contact")}>
              Start a project
            </button>
          </div>
          <button
            className={`nav-toggle${menuOpen ? " open" : ""}`}
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero" id="top">
        <div className="wrap">
          <span className="label">
            <span className="pin" />Independent software studio · New Jersey
          </span>
          <h1>
            Most studios stop at a website. We build the{" "}
            <span className="hl">software your business runs on.</span>
          </h1>
          <p className="lede">
            From AI tools that read your invoices to voice agents that call your leads, we research how
            your business works, then build and ship the exact system it needs. Web, mobile, AI,
            automation, whatever the job takes.
          </p>
          <div className="hero-cta">
            <button className="btn-ink" onClick={() => go("contact")}>
              Start a project <span className="arr">&rarr;</span>
            </button>
            <button className="link-quiet" onClick={() => go("work")}>
              See our work
            </button>
          </div>
          <div className="ops">
            <div className="ops-row">
              <div className="cell"><div className="k">Status</div><div className="v"><em>In production</em> today</div></div>
              <div className="cell"><div className="k">Shipped solo</div><div className="v">70+ releases</div></div>
              <div className="cell"><div className="k">Running daily</div><div className="v">12+ months</div></div>
              <div className="cell"><div className="k">Built for</div><div className="v">Property · Health · Ops</div></div>
            </div>
          </div>
          <p className="proof-line">
            In daily production at <b>ValueRem</b>, a New Jersey property management company running 300+ properties.
          </p>
        </div>
      </header>

      {/* WHAT WE BUILD */}
      <section id="menu">
        <div className="wrap">
          <div className="sec-top">
            <span className="label">What we build</span>
            <h2>One studio. The whole stack of your business.</h2>
            <p>From the front desk to the back office, here's everything we can make for your business.</p>
          </div>
          <div className="menu">
            {[
              ["SaaS platforms", "in production / Insight360", "Web apps your team and customers live in every day. Accounts, dashboards, billing, the whole product."],
              ["AI document & billing automation", "in production / PropFlow", "Software that reads, sorts, and files your paperwork, with a human check where the money matters."],
              ["Voice AI calling agents", "in production / Friday Rent", "Agents that place real phone calls, qualify leads, and book the slot straight onto your calendar."],
              ["Internal tools, wikis & knowledge bases", "built to order", "Scattered documents and tribal knowledge, turned into one searchable place your team trusts."],
              ["Mobile apps", "in production / CalorieLoop", "iOS and Android apps that ship. From the first idea to the store, built to feel fast and native."],
              ["Websites & 3D experiences", "the floor, not the ceiling", "Fast, modern sites, plus immersive 3D when you want to stand out."],
            ].map(([name, tag, desc]) => (
              <div className="mitem" key={name}>
                <div className="mhead">
                  <span className="mn">{name}</span>
                  <span className="dots" />
                  <span className="mtag">{tag}</span>
                </div>
                <p className="mdesc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOR YOUR WORLD */}
      <section id="worlds" className="alt">
        <div className="wrap">
          <div className="sec-top">
            <span className="label">Built for your world</span>
            <h2>Tell us your industry. See what we'd build.</h2>
            <p>
              Every business thinks its problem is too specific to automate. It usually is, right up
              until someone researches it properly. Here is what that looks like in a few worlds we know.
            </p>
          </div>
          <div className="worlds">
            <div className="wtabs">
              {(Object.keys(WORLDS) as WorldKey[]).map((k) => (
                <button
                  key={k}
                  className={`wtab${activeWorld === k ? " active" : ""}`}
                  onClick={() => setActiveWorld(k)}
                >
                  {WORLDS[k].tab}
                </button>
              ))}
            </div>
            <div className="wpanel" key={activeWorld}>
              <span className="ql">The problem</span>
              <h3>{w.problem}</h3>
              <span className="ql">What we'd build</span>
              <p className="bl">{w.build}</p>
              <p className="pr">{w.proof}</p>
              <div className="wtags">
                {w.tags.map((tg) => (
                  <span key={tg}>{tg}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS (the one cooking touch) */}
      <section id="kitchen">
        <div className="wrap">
          <div className="sec-top">
            <span className="label">How we cook</span>
            <h2>Shipping software is a lot like cooking.</h2>
            <p>
              You don't start by turning on the stove. You decide the dish, gather the right
              ingredients, and prep it together. Tap through how a project moves from idea to served.
            </p>
          </div>
          <div className="kit">
            <div className="kit-steps">
              {STEPS.map((s, i) => (
                <button
                  key={s.name}
                  className={`kit-step${activeStep === i ? " active" : ""}`}
                  onClick={() => setActiveStep(i)}
                >
                  <span className="ks-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ks-t">{s.name}</span>
                </button>
              ))}
            </div>
            <div className="kit-panel">
              <div className="kit-visual">
                <PotCanvas step={activeStep} />
              </div>
              <div className="kit-text">
                <div className="kit-meta">
                  <span>{`Step ${activeStep + 1} of 6`}</span>
                  <span className="kit-bar">
                    <i style={{ width: `${(((activeStep + 1) / 6) * 100).toFixed(1)}%` }} />
                  </span>
                </div>
                <h3>{step.phrase}</h3>
                <p>{step.meaning}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED WORK */}
      <section id="work" className="alt">
        <div className="wrap">
          <div className="sec-top">
            <span className="label">Selected work</span>
            <h2>Software running in the real world.</h2>
            <p>Not mockups. Software that businesses depend on to get through the day. Two we can talk about in detail, and a few more below.</p>
          </div>
          <div className="cases">
            <div className="case">
              <div>
                <span className="ctag">AI document automation</span>
                <h3>PropFlow</h3>
                <p>
                  ValueRem, a New Jersey property management company, was drowning in utility bills, HOA
                  notices, and tax docs across 300+ properties, all keyed in by hand. PropFlow reads each
                  document, pulls the amount, date, and account, flags anything it isn't sure about for a
                  quick human review, and files it. Built solo, shipped in versions, running every day.
                </p>
                <div className="log"><span>v1</span><span className="seg" /><span>v70+ · 12+ months in daily production</span></div>

                <div className="case-video">
                  {videoOn ? (
                    <iframe
                      className="cv-frame"
                      src={`https://www.youtube-nocookie.com/embed/${PROPFLOW_VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`}
                      title="PropFlow demo"
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button className="cv-facade" onClick={() => setVideoOn(true)} aria-label="Play the PropFlow demo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://img.youtube.com/vi/${PROPFLOW_VIDEO_ID}/hqdefault.jpg`}
                        alt="PropFlow demo preview"
                        loading="lazy"
                      />
                      <span className="cv-play" aria-hidden="true">▶</span>
                      <span className="cv-label">Watch the 90-second PropFlow demo</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="spec">
                <div className="scap">Spec</div>
                <div className="sr"><div className="sk">Scale</div><div className="sv"><b>300+</b>&nbsp;properties</div></div>
                <div className="sr"><div className="sk">Stack</div><div className="sv">Python · FastAPI · pgvector</div></div>
                <div className="sr"><div className="sk">Reads</div><div className="sv">OCR + AI extraction</div></div>
                <div className="sr"><div className="sk">Safety</div><div className="sv">Confidence-gated review</div></div>
              </div>
            </div>
            <div className="case">
              <div>
                <span className="ctag">Voice AI</span>
                <h3>Friday Rent</h3>
                <p>
                  Leads go cold when no one calls back in the first few minutes. Friday Rent is an
                  agentic pipeline: it reads an inbound lead from email, finds an open slot on the
                  calendar, then places a real outbound phone call and books the appointment on its own.
                  Nine stages, two AI passes, one phone number that answers.
                </p>
                <div className="log"><span>email in</span><span className="seg" /><span>booked call out</span></div>
              </div>
              <div className="spec">
                <div className="scap">Spec</div>
                <div className="sr"><div className="sk">Pipeline</div><div className="sv"><b>9</b>&nbsp;live stages</div></div>
                <div className="sr"><div className="sk">Voice</div><div className="sv">Vapi + Twilio</div></div>
                <div className="sr"><div className="sk">Brain</div><div className="sv">2x LLM extraction</div></div>
                <div className="sr"><div className="sk">Books</div><div className="sv">Google Calendar</div></div>
              </div>
            </div>
          </div>
          <div className="pass">
            <div className="pass-cap">Also shipped</div>
            <div className="pass-grid">
              {PASS.map((item) => (
                <div className="prow" key={item.name}>
                  <div className="pn">{item.name}</div>
                  <div>
                    <div className="pk">{item.kind}</div>
                    <div className="pd">{item.desc}</div>
                    {item.href ? (
                      <Link className="plink" href={item.href}>
                        Open the live 3D demo &rarr;
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WAYS TO WORK */}
      <section id="ways">
        <div className="wrap">
          <div className="sec-top">
            <span className="label">Ways to work</span>
            <h2>Three ways to start.</h2>
            <p>Pick the one that fits where you are. We'll tell you honestly if a smaller first step makes more sense.</p>
          </div>
          <div className="ways">
            {[
              ["Build a product", "New, from scratch", "You have an idea for a platform, app, or tool that doesn't exist yet. We research it, scope it, and build it into something real and shippable."],
              ["Automate a workflow", "On top of what you have", "One painful process eats your team's hours: documents, calls, data entry, reporting. We build the piece that takes it off their plate."],
              ["Ongoing build partner", "Your product team", "You need steady building over months, not a one-off. We act as your product and engineering team, shipping and supporting as you grow."],
            ].map(([n, f, d]) => (
              <div className="way" key={n}>
                <div className="wn">{n}</div>
                <div className="wf">{f}</div>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact">
        <div className="wrap">
          <span className="label">Start here</span>
          <h2>Tell us what your business needs.</h2>
          <p>
            Whatever it is, a platform, an app, a tool no one else will build, we'll research it and
            figure out how. Start with one short conversation.
          </p>
          <div className="mailbox">
            <span className="addr">jash@jashtechno.com</span>
            <button className="btn-paper" onClick={copyEmail}>
              {copied ? "Copied" : "Copy email"}
            </button>
          </div>
          <p className="alt-mail">
            Prefer Gmail? Reach Jash directly at <span>jashp2k@gmail.com</span>.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="wrap foot">
          <div>
            <button className="wordmark" onClick={() => go("top")}>
              <b>JashTechno</b>
              <span>software studio</span>
            </button>
            <p className="ftag">Software for businesses told their problem was too niche to build.</p>
          </div>
          <div className="foot-links">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => go(n.id)}>{n.label}</button>
            ))}
            <Link href="/coffee-shop">3D demo</Link>
            <button onClick={() => go("contact")}>Contact</button>
          </div>
          <small>
            <span>{`© ${year.current} JashTechno`}</span>
            <span>New Jersey, USA</span>
          </small>
        </div>
      </footer>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap");

        @keyframes jt-hl-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }

        .jt {
          --paper:#F4F7FB; --panel:#E9F0F9; --card:#FFFFFF;
          --ink:#13243B; --ink-soft:#33445C; --muted:#5E6E86;
          --cobalt:#1E50A0; --cobalt-deep:#143A78; --cobalt-bright:#2E6FD6;
          --tint:#DCE8F7; --line:#D5E0EF; --line-strong:#BCCDE6;
          --spice:#DD8A1B; --mark:#FBD24B;
          --display:'Bricolage Grotesque',system-ui,sans-serif;
          --body:'IBM Plex Sans',system-ui,sans-serif;
          --mono:'IBM Plex Mono',ui-monospace,monospace;
          font-family: var(--body); color: var(--ink); background: var(--paper);
          line-height: 1.55; font-size: clamp(15.5px,1.5vw,17px);
          -webkit-font-smoothing: antialiased; position: relative; overflow-x: hidden;
        }
        .jt * { box-sizing: border-box; margin: 0; padding: 0; }
        .jt button { font-family: inherit; color: inherit; background: none; border: none; cursor: pointer; }
        .jt ::selection { background: var(--mark); color: var(--ink); }
        .jt .wrap { max-width: 1140px; margin: 0 auto; padding: 0 clamp(18px,4vw,28px); }
        .jt .label { font-family: var(--mono); font-size: clamp(11px,1.3vw,12.5px); letter-spacing: .12em; text-transform: uppercase; color: var(--cobalt); display: inline-flex; align-items: center; gap: 9px; }

        .jt .nav { position: fixed; top: 0; left: 0; right: 0; z-index: 80; background: rgba(244,247,251,.86); backdrop-filter: blur(9px); border-bottom: 1px solid transparent; transition: border-color .3s, box-shadow .3s; }
        .jt .nav.scrolled { border-color: var(--line); box-shadow: 0 1px 0 var(--line); }
        .jt .nav-inner { max-width: 1140px; margin: 0 auto; padding: 14px clamp(18px,4vw,28px); display: flex; align-items: center; justify-content: space-between; gap: 14px; }
        .jt .wordmark { display: flex; align-items: baseline; gap: 9px; flex-shrink: 0; }
        .jt .wordmark b { font-family: var(--display); font-weight: 800; font-size: clamp(19px,2.4vw,21px); letter-spacing: -.02em; color: var(--ink); }
        .jt .wordmark span { font-family: var(--mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
        .jt .nav-menu { display: flex; align-items: center; gap: clamp(18px,2.4vw,28px); }
        .jt .navlink { font-size: 14.5px; color: var(--ink-soft); position: relative; padding: 4px 0; }
        .jt .navlink::after { content: ""; position: absolute; left: 0; right: 100%; bottom: 0; height: 2px; background: var(--cobalt); transition: right .25s ease; }
        .jt .navlink:hover::after { right: 0; }
        .jt .nav-btn { font-weight: 600; font-size: 14.5px; background: var(--cobalt); color: #fff; padding: 10px 18px; border-radius: 3px; transition: background .2s, transform .15s; white-space: nowrap; }
        .jt .nav-btn:hover { background: var(--cobalt-deep); transform: translateY(-1px); }
        .jt .nav-toggle { display: none; width: 42px; height: 42px; border: 1px solid var(--line-strong); border-radius: 4px; background: var(--card); flex-direction: column; align-items: center; justify-content: center; gap: 5px; }
        .jt .nav-toggle span { display: block; width: 18px; height: 2px; background: var(--ink); transition: transform .25s, opacity .2s; }
        .jt .nav-toggle.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .jt .nav-toggle.open span:nth-child(2) { opacity: 0; }
        .jt .nav-toggle.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        .jt .hero { padding: clamp(112px,16vw,150px) 0 clamp(40px,7vw,56px); }
        .jt .hero .pin { width: 7px; height: 7px; border-radius: 50%; background: var(--spice); box-shadow: 0 0 0 3px rgba(221,138,27,.18); }
        .jt .hero h1 { font-family: var(--display); font-weight: 700; font-size: clamp(2.3rem,6.6vw,4.6rem); line-height: 1.03; letter-spacing: -.03em; margin: 22px 0 0; max-width: 17ch; }
        .jt .hero h1 .hl { position: relative; display: inline; }
        .jt .hero h1 .hl::before { content: ""; position: absolute; left: -3px; right: -3px; bottom: .07em; height: .4em; background: var(--mark); z-index: -1; transform-origin: left; transform: scaleX(1); border-radius: 1px; animation: jt-hl-draw .75s cubic-bezier(.22,1,.36,1) .25s both; }
        .jt .hero p.lede { font-size: clamp(1.05rem,1.9vw,1.32rem); color: var(--ink-soft); max-width: 54ch; margin-top: clamp(20px,3vw,28px); }
        .jt .hero-cta { display: flex; flex-wrap: wrap; align-items: center; gap: clamp(14px,2.5vw,20px); margin-top: clamp(26px,4vw,34px); }
        .jt .btn-ink { font-weight: 600; font-size: 16px; background: var(--cobalt); color: #fff; padding: 15px 28px; border-radius: 3px; display: inline-flex; align-items: center; gap: 10px; transition: background .2s, transform .15s; min-height: 48px; }
        .jt .btn-ink:hover { background: var(--cobalt-deep); transform: translateY(-2px); }
        .jt .btn-ink .arr { transition: transform .2s; }
        .jt .btn-ink:hover .arr { transform: translateX(3px); }
        .jt .link-quiet { font-weight: 600; font-size: 15.5px; color: var(--ink); border-bottom: 2px solid var(--line-strong); padding-bottom: 2px; transition: border-color .2s; }
        .jt .link-quiet:hover { border-color: var(--cobalt); }

        .jt .ops { margin-top: clamp(44px,7vw,64px); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
        .jt .ops-row { display: grid; grid-template-columns: repeat(4,1fr); }
        .jt .ops-row .cell { padding: 20px; border-left: 1px solid var(--line); }
        .jt .ops-row .cell:first-child { border-left: none; padding-left: 0; }
        .jt .ops-row .cell .k { font-family: var(--mono); font-size: 11px; letter-spacing: .07em; text-transform: uppercase; color: var(--muted); }
        .jt .ops-row .cell .v { font-family: var(--display); font-weight: 600; font-size: clamp(1.15rem,2.2vw,1.45rem); margin-top: 7px; letter-spacing: -.01em; }
        .jt .ops-row .cell .v em { font-style: normal; color: var(--cobalt); }
        .jt .proof-line { margin-top: 22px; font-family: var(--mono); font-size: 12.5px; letter-spacing: .02em; color: var(--muted); max-width: 60ch; line-height: 1.7; }
        .jt .proof-line b { color: var(--cobalt); font-weight: 600; }

        .jt section { padding: clamp(64px,10vw,96px) 0; position: relative; }
        .jt .sec-top { max-width: 680px; margin-bottom: clamp(34px,5vw,46px); }
        .jt .sec-top h2 { font-family: var(--display); font-weight: 700; font-size: clamp(1.75rem,4.4vw,2.8rem); line-height: 1.08; letter-spacing: -.025em; margin-top: 14px; }
        .jt .sec-top p { color: var(--muted); font-size: clamp(1rem,1.6vw,1.06rem); margin-top: 14px; max-width: 54ch; }
        .jt .alt { background: var(--panel); }

        .jt .menu { border-top: 2px solid var(--cobalt); }
        .jt .mitem { padding: clamp(20px,3vw,26px) 4px; border-bottom: 1px solid var(--line); position: relative; transition: background .2s; }
        .jt .mitem::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--cobalt); transform: scaleY(0); transform-origin: top; transition: transform .22s; }
        .jt .mitem:hover { background: var(--card); }
        .jt .mitem:hover::before { transform: scaleY(1); }
        .jt .mhead { display: flex; align-items: baseline; gap: 14px; }
        .jt .mhead .mn { font-family: var(--display); font-weight: 600; font-size: clamp(1.15rem,2.4vw,1.4rem); letter-spacing: -.01em; flex-shrink: 0; }
        .jt .mhead .dots { flex: 1; border-bottom: 2px dotted var(--line-strong); transform: translateY(-5px); min-width: 18px; }
        .jt .mhead .mtag { font-family: var(--mono); font-size: clamp(11px,1.5vw,12.5px); color: var(--cobalt); white-space: nowrap; flex-shrink: 0; }
        .jt .mdesc { color: var(--ink-soft); font-size: clamp(.96rem,1.6vw,1rem); margin-top: 8px; max-width: 62ch; }

        .jt .worlds { display: grid; grid-template-columns: 230px 1fr; gap: clamp(24px,4vw,40px); align-items: start; }
        .jt .wtabs { display: flex; flex-direction: column; gap: 2px; border-left: 2px solid var(--line); }
        .jt .wtab { font-family: var(--body); font-weight: 600; font-size: 16px; text-align: left; color: var(--muted); padding: 13px 18px; margin-left: -2px; border-left: 2px solid transparent; transition: color .18s, border-color .18s; min-height: 46px; }
        .jt .wtab:hover { color: var(--ink); }
        .jt .wtab.active { color: var(--ink); border-left-color: var(--cobalt); }
        .jt .wpanel { background: var(--card); border: 1px solid var(--line-strong); padding: clamp(24px,3.5vw,36px); min-height: 280px; border-radius: 4px; animation: jt-fade .3s ease; }
        @keyframes jt-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .jt .wpanel .ql { font-family: var(--mono); font-size: 11.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
        .jt .wpanel h3 { font-family: var(--display); font-weight: 600; font-size: clamp(1.25rem,2.6vw,1.5rem); line-height: 1.22; letter-spacing: -.015em; margin: 10px 0 24px; max-width: 30ch; }
        .jt .wpanel .bl { font-size: clamp(1rem,1.7vw,1.05rem); color: var(--ink-soft); max-width: 52ch; }
        .jt .wpanel .pr { margin-top: 16px; font-size: .96rem; color: var(--muted); max-width: 52ch; }
        .jt .wtags { margin-top: 22px; display: flex; flex-wrap: wrap; gap: 8px; }
        .jt .wtags span { font-family: var(--mono); font-size: 11.5px; color: var(--ink-soft); border: 1px solid var(--line-strong); padding: 5px 10px; border-radius: 3px; }

        .jt .kit { display: grid; grid-template-columns: 280px 1fr; gap: clamp(18px,3vw,26px); align-items: stretch; }
        .jt .kit-steps { display: flex; flex-direction: column; gap: 8px; }
        .jt .kit-step { display: flex; align-items: center; gap: 14px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 3px; padding: 14px 16px; transition: border-color .18s, background .18s, transform .15s; min-height: 52px; }
        .jt .kit-step:hover { transform: translateX(2px); border-color: var(--cobalt-bright); }
        .jt .kit-step .ks-n { font-family: var(--mono); font-size: 12px; color: var(--cobalt); font-weight: 600; }
        .jt .kit-step .ks-t { font-family: var(--display); font-weight: 600; font-size: 1.02rem; color: var(--ink); }
        .jt .kit-step.active { background: var(--cobalt); border-color: var(--cobalt); }
        .jt .kit-step.active .ks-n { color: #BFD4F2; }
        .jt .kit-step.active .ks-t { color: #fff; }
        .jt .kit-panel { display: grid; grid-template-columns: 280px 1fr; gap: clamp(20px,3.5vw,30px); align-items: center; background: var(--card); border: 1px solid var(--line-strong); border-radius: 4px; padding: clamp(26px,4vw,38px); position: relative; overflow: hidden; }
        .jt .kit-visual { position: relative; height: 250px; }
        .jt .kit-text .kit-meta { display: flex; align-items: center; gap: 16px; margin-bottom: 14px; }
        .jt .kit-text .kit-meta span:first-child { font-family: var(--mono); font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--cobalt); white-space: nowrap; }
        .jt .kit-bar { flex: 1; height: 4px; background: var(--tint); border-radius: 3px; overflow: hidden; min-width: 60px; }
        .jt .kit-bar i { display: block; height: 100%; background: var(--cobalt-bright); border-radius: 3px; transition: width .35s cubic-bezier(.22,1,.36,1); }
        .jt .kit-text h3 { font-family: var(--display); font-weight: 700; font-size: clamp(1.4rem,2.8vw,1.7rem); letter-spacing: -.02em; color: var(--cobalt-deep); margin-bottom: 12px; }
        .jt .kit-text p { color: var(--ink-soft); font-size: clamp(1rem,1.7vw,1.06rem); max-width: 46ch; }

        .jt .cases { display: flex; flex-direction: column; }
        .jt .case { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(28px,4vw,48px); padding: clamp(32px,5vw,44px) 0; border-top: 1px solid var(--line); }
        .jt .case:first-child { border-top: 2px solid var(--cobalt); }
        .jt .case .ctag { font-family: var(--mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--cobalt); }
        .jt .case h3 { font-family: var(--display); font-weight: 700; font-size: clamp(1.5rem,3.4vw,1.9rem); letter-spacing: -.02em; margin: 10px 0 12px; }
        .jt .case p { color: var(--ink-soft); font-size: clamp(1rem,1.7vw,1.05rem); max-width: 46ch; }
        .jt .spec { border: 1px solid var(--line-strong); background: var(--card); align-self: start; border-radius: 4px; overflow: hidden; }
        .jt .spec .scap { font-family: var(--mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: #fff; background: var(--cobalt); padding: 9px 14px; }
        .jt .spec .sr { display: grid; grid-template-columns: 92px 1fr; border-bottom: 1px solid var(--line); }
        .jt .spec .sr:last-child { border-bottom: none; }
        .jt .spec .sk { font-family: var(--mono); font-size: 11px; letter-spacing: .05em; text-transform: uppercase; color: var(--muted); padding: 12px 14px; border-right: 1px solid var(--line); }
        .jt .spec .sv { font-family: var(--mono); font-size: 12.5px; color: var(--ink); padding: 12px 14px; display: flex; align-items: center; }
        .jt .spec .sv b { color: var(--cobalt); font-weight: 600; }
        .jt .log { margin-top: 18px; font-family: var(--mono); font-size: 12.5px; color: var(--muted); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .jt .log .seg { flex: 1; min-width: 70px; height: 6px; background: linear-gradient(90deg,var(--line-strong),var(--cobalt-bright)); border-radius: 3px; }

        .jt .case-video { margin-top: 22px; position: relative; width: 100%; aspect-ratio: 16 / 9; border: 1px solid var(--line-strong); border-radius: 6px; overflow: hidden; background: #0b1b34; }
        .jt .cv-frame { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
        .jt .cv-facade { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; cursor: pointer; display: block; }
        .jt .cv-facade img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .jt .cv-play { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 62px; height: 62px; border-radius: 50%; background: rgba(30,80,160,.92); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 20px; padding-left: 4px; box-shadow: 0 8px 24px rgba(0,0,0,.35); transition: transform .15s, background .2s; }
        .jt .cv-facade:hover .cv-play { transform: translate(-50%,-50%) scale(1.06); background: var(--cobalt); }
        .jt .cv-label { position: absolute; bottom: 12px; left: 14px; font-family: var(--mono); font-size: 12px; letter-spacing: .03em; color: #fff; background: rgba(11,27,52,.72); padding: 6px 10px; border-radius: 4px; }

        .jt .pass { margin-top: 30px; border-top: 2px solid var(--cobalt); }
        .jt .pass-cap { font-family: var(--mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); padding: 14px 0 4px; }
        .jt .pass-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 0 clamp(24px,4vw,48px); }
        .jt .prow { display: grid; grid-template-columns: auto 1fr; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); align-items: baseline; }
        .jt .prow .pn { font-family: var(--display); font-weight: 600; font-size: 1.08rem; }
        .jt .prow .pk { font-family: var(--mono); font-size: 10.5px; color: var(--cobalt); text-transform: uppercase; letter-spacing: .06em; }
        .jt .prow .pd { color: var(--muted); font-size: .93rem; margin-top: 2px; }
        .jt .plink { display: inline-block; margin-top: 8px; font-family: var(--mono); font-size: 12px; color: var(--cobalt); text-transform: uppercase; letter-spacing: .04em; border-bottom: 1px solid transparent; transition: border-color .2s; }
        .jt .plink:hover { border-color: var(--cobalt); }

        .jt .ways { display: grid; grid-template-columns: repeat(3,1fr); gap: 18px; }
        .jt .way { background: var(--card); border: 1px solid var(--line-strong); padding: clamp(24px,3vw,28px); display: flex; flex-direction: column; border-radius: 4px; transition: transform .18s, border-color .18s; }
        .jt .way:hover { transform: translateY(-3px); border-color: var(--cobalt); }
        .jt .way .wn { font-family: var(--display); font-weight: 700; font-size: clamp(1.2rem,2.4vw,1.3rem); letter-spacing: -.01em; }
        .jt .way .wf { font-family: var(--mono); font-size: 12px; color: var(--cobalt); margin-top: 6px; text-transform: uppercase; letter-spacing: .06em; }
        .jt .way p { color: var(--ink-soft); font-size: .98rem; margin-top: 16px; }

        .jt .contact { background: var(--cobalt-deep); color: #fff; }
        .jt .contact .label { color: var(--mark); }
        .jt .contact h2 { font-family: var(--display); font-weight: 700; font-size: clamp(1.9rem,5vw,3.2rem); letter-spacing: -.025em; line-height: 1.05; margin-top: 14px; max-width: 18ch; }
        .jt .contact p { color: rgba(255,255,255,.78); font-size: clamp(1.04rem,1.8vw,1.12rem); margin-top: 18px; max-width: 50ch; }
        .jt .mailbox { margin-top: clamp(26px,4vw,34px); display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
        .jt .mailbox .addr { font-family: var(--mono); font-size: clamp(.95rem,2vw,1.05rem); background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.22); padding: 14px 18px; border-radius: 3px; word-break: break-all; }
        .jt .btn-paper { font-weight: 600; font-size: 16px; background: var(--mark); color: var(--ink); padding: 15px 26px; border-radius: 3px; transition: transform .15s, background .2s; min-height: 48px; }
        .jt .btn-paper:hover { transform: translateY(-2px); background: #FFDE6B; }
        .jt .alt-mail { margin-top: 18px; color: rgba(255,255,255,.62); font-size: .95rem; }
        .jt .alt-mail span { font-family: var(--mono); color: var(--mark); word-break: break-all; }

        .jt footer { background: var(--cobalt-deep); color: rgba(255,255,255,.6); padding: 42px 0; border-top: 1px solid rgba(255,255,255,.12); }
        .jt .foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 20px; align-items: flex-start; }
        .jt .foot .wordmark b { color: #fff; }
        .jt .foot .wordmark span { color: rgba(255,255,255,.5); }
        .jt .foot .ftag { font-size: 14px; max-width: 34ch; margin-top: 12px; }
        .jt .foot-links { display: flex; flex-wrap: wrap; gap: 18px; font-size: 14px; align-items: center; }
        .jt .foot-links button, .jt .foot-links a { color: rgba(255,255,255,.6); }
        .jt .foot-links button:hover, .jt .foot-links a:hover { color: #fff; }
        .jt .foot small { font-family: var(--mono); font-size: 12px; width: 100%; border-top: 1px solid rgba(255,255,255,.12); padding-top: 16px; margin-top: 10px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; color: rgba(255,255,255,.5); }

        @media (max-width: 1024px) {
          .jt .worlds { grid-template-columns: 200px 1fr; }
          .jt .kit { grid-template-columns: 230px 1fr; }
        }
        @media (max-width: 900px) {
          .jt .nav-toggle { display: flex; }
          .jt .nav-menu { position: absolute; top: 100%; right: clamp(18px,4vw,28px); left: clamp(18px,4vw,28px); flex-direction: column; align-items: stretch; gap: 0; background: var(--card); border: 1px solid var(--line-strong); border-radius: 6px; box-shadow: 0 18px 44px rgba(19,36,59,.16); padding: 8px; opacity: 0; visibility: hidden; transform: translateY(-8px); transition: opacity .22s, transform .22s, visibility .22s; }
          .jt .nav-menu.open { opacity: 1; visibility: visible; transform: none; }
          .jt .navlink { padding: 14px; border-radius: 4px; }
          .jt .navlink::after { display: none; }
          .jt .navlink:hover { background: var(--panel); }
          .jt .nav-menu .nav-btn { margin: 6px; text-align: center; }
          .jt .worlds { grid-template-columns: 1fr; gap: 22px; }
          .jt .wtabs { flex-direction: row; flex-wrap: wrap; border-left: none; gap: 8px; }
          .jt .wtab { margin-left: 0; border: 1px solid var(--line-strong); border-radius: 3px; padding: 10px 14px; }
          .jt .wtab.active { border-color: var(--cobalt); color: var(--ink); }
          .jt .kit { grid-template-columns: 1fr; }
          .jt .kit-steps { flex-direction: row; flex-wrap: wrap; }
          .jt .kit-step { flex: 1 1 30%; min-width: 128px; }
          .jt .kit-panel { grid-template-columns: 1fr; gap: 18px; padding: 28px; text-align: center; }
          .jt .kit-visual { height: 260px; }
          .jt .kit-text p { margin-left: auto; margin-right: auto; }
          .jt .kit-text .kit-meta { justify-content: center; }
          .jt .case { grid-template-columns: 1fr; gap: 22px; }
          .jt .pass-grid { grid-template-columns: 1fr; }
          .jt .ways { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .jt .ops-row { grid-template-columns: repeat(2,1fr); }
          .jt .ops-row .cell { border-left: 1px solid var(--line); padding: 18px; }
          .jt .ops-row .cell:first-child, .jt .ops-row .cell:nth-child(3) { border-left: none; padding-left: 0; }
          .jt .ops-row .cell:nth-child(3), .jt .ops-row .cell:nth-child(4) { border-top: 1px solid var(--line); }
          .jt .mhead { flex-wrap: wrap; gap: 6px 12px; }
          .jt .mhead .dots { display: none; }
          .jt .kit-step { flex: 1 1 44%; }
        }
        @media (max-width: 380px) {
          .jt .ops-row { grid-template-columns: 1fr; }
          .jt .ops-row .cell { border-left: none; padding-left: 0; border-top: 1px solid var(--line); }
          .jt .ops-row .cell:first-child { border-top: none; }
          .jt .kit-step { flex: 1 1 100%; }
          .jt .hero-cta { gap: 14px; }
          .jt .btn-ink, .jt .link-quiet { width: 100%; justify-content: center; text-align: center; }
        }
        @media (max-height: 520px) and (orientation: landscape) {
          .jt .hero { padding-top: 96px; }
          .jt .kit-visual { height: 190px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .jt *, .jt *::before { animation: none !important; transition: none !important; }
          .jt .hero h1 .hl::before { transform: scaleX(1) !important; }
        }
      `}</style>
    </div>
  );
}
