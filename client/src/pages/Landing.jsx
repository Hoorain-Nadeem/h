import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TypeAnimation } from 'react-type-animation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ShieldCheck, ScanLine, ChevronsDown, Sparkles, Pencil, Siren } from 'lucide-react';
import { Logo } from '../components/ui';
import { useAuth } from '../context/Auth';
import { useReducedMotion } from '../lib/motion';
import { SCENES, PALETTE_HEX } from '../components/DiveScene';

gsap.registerPlugin(ScrollTrigger);
const DiveScene = lazy(() => import('../components/DiveScene'));
const CHAPTERS = ['Arrive', 'Scan', 'Triage', 'Workflow', 'Begin'];

function useNarrow() {
  const q = '(max-width: 767px)';
  const [n, setN] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setN(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return n;
}

/* ---------- scene content (shared by the cinematic and the static versions) ---------- */
const Glass = ({ className = '', children }) => <div className={`rounded-2xl border border-line/70 bg-paper/75 p-5 sm:p-7 md:backdrop-blur-sm ${className}`}>{children}</div>;

function Hero({ reduced }) {
  const { user } = useAuth();
  return (
    <Glass className="md:max-w-[34rem]">
      <h1 className="min-h-[2.1em] text-4xl font-extrabold leading-[1.02] sm:text-6xl">
        {reduced ? 'Scan it. Report it. Diagnose it. Fix it for good.' : <TypeAnimation sequence={['Scan it.', 1400, 'Report it.', 1400, 'Diagnose it.', 1400, 'Fix it for good.', 2600]} repeat={Infinity} cursor speed={45} />}
      </h1>
      <p className="mt-4 text-base text-muted sm:text-lg">Every asset gets a QR code, a public page for reporting problems, and a permanent service history. AI turns a rough complaint into a clear ticket your technicians can act on.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={user ? '/app' : '/signup'} className="btn btn-primary !px-6 !py-3">Start managing assets</Link>
        <Link to="/track" className="btn btn-ghost !px-6 !py-3">Track a report</Link>
      </div>
    </Glass>
  );
}

function Scan() {
  return (
    <div className="md:flex md:items-center md:justify-between">
      <Glass className="md:max-w-[26rem]">
        <ScanLine className="mb-3 text-brand" size={28} />
        <h2 className="text-3xl font-extrabold sm:text-4xl">One scan opens the right asset</h2>
        <p className="mt-3 text-muted">The QR code holds only a safe public link. Rename the asset or move it to another room and the same sticker keeps working. Nobody has to log in to report a fault.</p>
      </Glass>
      <Glass className="mt-4 hidden overflow-hidden md:mt-0 md:block md:w-[22rem]">
        <div className="relative">
          <div className="scan-line pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-brand/40 to-transparent" />
          <p className="font-mono text-xs text-muted">PROJ-001</p>
          <p className="font-display text-2xl font-bold">Classroom Projector 01</p>
          <p className="text-sm text-muted">Block A, Room 12</p>
          <div className="mt-3 flex gap-2"><span className="chip tone-ok">Operational</span><span className="chip tone-info">Next service 3 Dec</span></div>
          <div className="btn btn-primary mt-4 w-full">Report an issue</div>
        </div>
      </Glass>
    </div>
  );
}

function Triage() {
  return (
    <div className="md:flex md:items-center md:justify-between">
      <Glass className="md:max-w-[26rem]">
        <Sparkles className="mb-3 text-brand" size={28} />
        <h2 className="text-3xl font-extrabold sm:text-4xl">AI drafts the ticket. You decide what is saved.</h2>
        <p className="mt-3 text-muted">Suggestions are advisory. Every field can be edited or rejected, and MaintainIQ records what the AI suggested and what was changed.</p>
      </Glass>
      <div className="mt-4 space-y-3 md:mt-0 md:w-[24rem]" style={{ perspective: 1000 }}>
        <div className="fly-card hidden rounded-xl border border-line/70 bg-paper/85 p-4 text-sm md:block"><p className="text-xs text-muted">You write</p><p>The projector display is flickering and sometimes does not detect HDMI.</p></div>
        <div className="fly-card rounded-xl border border-brand/60 bg-paper/85 p-4 text-sm"><p className="flex items-center gap-1.5 text-xs text-muted"><Sparkles size={12} /> AI suggests</p><p className="font-semibold">Display flicker and intermittent HDMI detection</p><div className="mt-2 flex gap-2"><span className="chip tone-warn">High</span><span className="chip tone-info">Display / Signal</span></div></div>
        <div className="fly-card hidden rounded-xl border border-line/70 bg-paper/85 p-4 text-sm md:block"><p className="flex items-center gap-1.5 text-xs text-muted"><Pencil size={12} /> You decide</p><p>Edit or reject any field. Hazards always point to a qualified technician.</p></div>
      </div>
    </div>
  );
}

const STEPS = [['Scan', 'Open the asset page from its QR code.'], ['Report', 'Describe the problem. AI drafts the ticket, you review it.'], ['Assign', 'An admin picks the technician.'], ['Repair', 'Inspect, then record parts, cost and evidence.'], ['Resolve', 'The asset returns to Operational and history is updated.']];
function Workflow({ lit }) {
  return (
    <div className="md:flex md:items-center md:justify-between">
      <Glass className="md:max-w-[24rem]">
        <ShieldCheck className="mb-3 text-brand" size={28} />
        <h2 className="text-3xl font-extrabold sm:text-4xl">A workflow that cannot be skipped</h2>
        <p className="mt-3 hidden text-muted md:block">Issues move only through valid steps. Resolving needs a maintenance note, and the history can never be quietly rewritten.</p>
      </Glass>
      <Glass className="mt-4 md:mt-0 md:w-[24rem]">
        <ol className="relative space-y-3.5">
          <span className="absolute bottom-2 left-[9px] top-2 w-px bg-line" />
          <span className="step-line absolute bottom-2 left-[9px] top-2 w-px origin-top bg-brand" />
          {STEPS.map(([t, d], i) => (
            <li key={t} className="step relative flex gap-3">
              <span className="step-dot relative mt-1 h-[19px] w-[19px] shrink-0 rounded-full border-2 border-brand" style={{ background: lit ? '#2dbeaf' : undefined }} />
              <div><p className="font-semibold leading-tight">{i + 1}. {t}</p><p className="text-sm text-muted">{d}</p></div>
            </li>
          ))}
        </ol>
      </Glass>
    </div>
  );
}

function Final() {
  const { user } = useAuth();
  return (
    <Glass className="mx-auto text-center md:max-w-[38rem]">
      <Siren className="mx-auto mb-3 text-brand" size={28} />
      <h2 className="text-3xl font-extrabold sm:text-5xl">Give every asset a memory</h2>
      <p className="mx-auto mt-3 max-w-md text-muted">Register your first asset, print its label, and the next problem gets reported to the right place with the full story attached.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to={user ? '/app' : '/signup'} className="btn btn-primary !px-6 !py-3">{user ? 'Open dashboard' : 'Create your workspace'}</Link>
        {!user && <Link to="/login" className="btn btn-ghost !px-6 !py-3">Log in</Link>}
      </div>
    </Glass>
  );
}

function Header() {
  const { user } = useAuth();
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3 sm:px-8">
      <Link to="/"><Logo className="text-ink" /></Link>
      <div className="flex items-center gap-2">
        <Link to="/track" className="btn btn-ghost hidden sm:inline-flex">Track a report</Link>
        {user ? <Link to="/app" className="btn btn-primary">Dashboard</Link> : <><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/signup" className="btn btn-primary hidden sm:inline-flex">Sign up</Link></>}
      </div>
    </header>
  );
}

const Footer = () => (
  <footer className="border-t border-line px-4 py-8 text-center text-sm text-muted">
    <Logo className="text-ink" /><p className="mt-2">Scan. Report. Diagnose. Maintain.</p>
    <p className="mt-2"><Link className="underline" to="/track">Track a report</Link> · <Link className="underline" to="/login">Log in</Link></p>
  </footer>
);

/* ---------- reduced-motion: an ordinary, readable page. No pinning, no 3D, no scroll hijack ---------- */
function StaticLanding() {
  const items = [<Hero reduced />, <Scan />, <Triage />, <Workflow lit />, <Final />];
  return (
    <div className="dark bg-paper text-ink">
      <Header />
      {items.map((el, i) => (
        <section key={i} aria-label={CHAPTERS[i]} className="mx-auto flex min-h-[80vh] max-w-6xl items-center px-4 py-24"><div className="w-full">{el}</div></section>
      ))}
      <style>{`.scan-line{display:none}`}</style>
      <Footer />
    </div>
  );
}

/* ---------- the cinematic dive ---------- */
function Dive({ lite }) {
  const root = useRef(); const stage = useRef(); const bar = useRef();
  const master = useRef(null); const lenisRef = useRef(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const lenis = new Lenis({ duration: 1.15 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    let last = 0;

    const ctx = gsap.context(() => {
      const sc = gsap.utils.toArray('.scene');
      const gl = gsap.utils.toArray('.glow');
      const blur = !lite; // blur filters are expensive on phones, so skip them there
      gsap.set(sc.slice(1), { autoAlpha: 0 });
      gsap.set(gl.slice(1), { opacity: 0 });
      gsap.set('.ring', { autoAlpha: 0, scale: 0.05 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: stage.current, start: 'top top', end: () => `+=${window.innerHeight * (SCENES - 1) * (lite ? 1.05 : 1.3)}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
        onUpdate: () => {
          const p = tl.progress();
          gsap.set(bar.current, { scaleX: p });
          const idx = Math.round(p * (SCENES - 1));
          if (idx !== last) { last = idx; setActive(idx); }
        },
      });
      master.current = tl;

      // Scene i: enters [i-.6, i-.25] from the centre, holds [i-.25, i+.25], exits [i+.25, i+.6] by rushing past the camera.
      sc.forEach((el, i) => {
        if (i > 0) tl.fromTo(el, { scale: 0.2, rotation: -5, autoAlpha: 0, ...(blur && { filter: 'blur(16px)' }) }, { scale: 1, rotation: 0, autoAlpha: 1, ...(blur && { filter: 'blur(0px)' }), duration: 0.35, ease: 'power2.out' }, i - 0.6);
        if (i < SCENES - 1) tl.to(el, { scale: 3.4, rotation: 4, autoAlpha: 0, ...(blur && { filter: 'blur(14px)' }), duration: 0.35, ease: 'power2.in' }, i + 0.25);
        if (i > 0) tl.fromTo(gl[i], { opacity: 0 }, { opacity: 1, duration: 0.35 }, i - 0.6);
        if (i < SCENES - 1) tl.to(gl[i], { opacity: 0, duration: 0.35 }, i + 0.25);
      });

      // Portals: concentric rings expand from the centre at every transition.
      for (let k = 0; k < SCENES - 1; k++) {
        const rings = gsap.utils.toArray(`.portal[data-k="${k}"] .ring`);
        tl.to(rings, { scale: 7, duration: 0.5, stagger: 0.07, ease: 'power2.in' }, k + 0.3);
        tl.to(rings, { autoAlpha: 0.85, duration: 0.15, stagger: 0.07 }, k + 0.3);
        tl.to(rings, { autoAlpha: 0, duration: 0.25, stagger: 0.07 }, k + 0.45);
      }

      // Per-scene choreography
      tl.to('.scroll-cue', { autoAlpha: 0, duration: 0.12 }, 0);
      tl.fromTo('.scan-line', { y: '-30%' }, { y: '900%', duration: 0.5 }, 0.75);
      tl.fromTo('.fly-card', { z: -1400, rotationY: -35, x: 140, autoAlpha: 0 }, { z: 0, rotationY: 0, x: 0, autoAlpha: 1, duration: 0.3, stagger: 0.08, ease: 'power3.out' }, 2 - 0.6);
      tl.fromTo('.step-line', { scaleY: 0 }, { scaleY: 1, duration: 0.45 }, 3 - 0.3);
      tl.fromTo('.step-dot', { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: '#2dbeaf', duration: 0.08, stagger: 0.085 }, 3 - 0.3);
      tl.set({}, {}, SCENES - 1); // pad the timeline to exactly SCENES-1 so scene i is centred at t=i
    }, root);

    const refresh = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => { clearTimeout(refresh); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); master.current = null; };
  }, [lite]);

  // Chapter jump: map a chapter index onto the pinned scroll range.
  const go = (i) => {
    const st = master.current?.scrollTrigger;
    if (!st) return;
    const y = st.start + (i / (SCENES - 1)) * (st.end - st.start);
    lenisRef.current ? lenisRef.current.scrollTo(y, { duration: 1.8 }) : window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const content = [<Hero />, <Scan />, <Triage />, <Workflow />, <Final />];
  return (
    <div ref={root} className="dark bg-paper text-ink">
      <Header />
      <div ref={bar} className="fixed left-0 top-0 z-50 h-[3px] w-full origin-left scale-x-0 bg-brand" role="presentation" />
      <nav aria-label="Chapters" className="fixed right-3 top-1/2 z-40 flex -translate-y-1/2 flex-col items-end gap-3 sm:right-5">
        {CHAPTERS.map((c, i) => (
          <button key={c} onClick={() => go(i)} aria-label={`Go to chapter ${i + 1}: ${c}`} aria-current={active === i ? 'step' : undefined} className="group flex items-center gap-2">
            <span className={`rounded-md bg-paper/80 px-2 py-0.5 text-xs font-semibold transition ${active === i ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'} hidden sm:block`}>{c}</span>
            <span className={`block rounded-full border-2 border-brand transition-all ${active === i ? 'h-3.5 w-3.5 bg-brand' : 'h-2.5 w-2.5 bg-transparent group-hover:bg-brand/60'}`} />
          </button>
        ))}
      </nav>

      <div ref={stage} className="relative w-full overflow-hidden" style={{ height: '100svh', background: '#070d12', perspective: '1400px' }}>
        {PALETTE_HEX.map((c, i) => <div key={i} className="glow pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse 70% 60% at 50% 52%, ${c}2e 0%, transparent 70%)` }} />)}
        <Suspense fallback={null}><DiveScene master={master} lite={lite} /></Suspense>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} className="portal pointer-events-none absolute inset-0 flex items-center justify-center" data-k={k} aria-hidden="true">
            {[0, 1, 2].map((j) => <span key={j} className="ring absolute h-[40vmin] w-[40vmin] rounded-full border-2" style={{ borderColor: PALETTE_HEX[k + 1], boxShadow: `0 0 40px ${PALETTE_HEX[k + 1]}88, inset 0 0 40px ${PALETTE_HEX[k + 1]}44` }} />)}
          </div>
        ))}
        {content.map((el, i) => (
          <section key={i} aria-label={CHAPTERS[i]} className="scene absolute inset-0 flex items-end justify-center px-4 pb-20 will-change-transform md:items-center md:pb-0" style={{ pointerEvents: active === i ? 'auto' : 'none' }} aria-hidden={active !== i} {...(active !== i && { inert: '' })}>
            <div className="w-full max-w-6xl">{el}</div>
          </section>
        ))}
        <div className="scroll-cue pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-center text-xs text-muted" aria-hidden="true"><ChevronsDown className="mx-auto animate-bounce" size={20} />Scroll to dive</div>
      </div>
      <Footer />
    </div>
  );
}

export default function Landing() {
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  return reduced ? <StaticLanding /> : <Dive lite={narrow} />;
}
