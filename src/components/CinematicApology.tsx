"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  Check,
  ChevronRight,
  Orbit,
  Sparkles,
  Stars,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { CosmicScene } from "./CosmicScene";
import { SoundToggle } from "./SoundToggle";

const openingLines = ["Vanika.", "I was wrong.", "And I finally understand why."];

const hurtStatements = [
  "You felt unheard.",
  "You felt uncared for.",
  "You felt like you had to ask for the apology.",
  "You felt like your pain wasn't being taken seriously.",
  "You deserved better.",
];

const understandingCards = [
  "I understand that saying sorry after being asked isn't the same as making it right.",
  "I understand that effort matters more than explanations.",
  "I understand that when you're hurting, you shouldn't have to convince me to care.",
  "I understand that being tired is not an excuse for making you feel alone.",
  "I understand that love is shown most when things are difficult.",
  "I understand that accountability is quieter than excuses, but it has to be consistent.",
];

const memories = [
  {
    title: "Your Smile",
    body: "The way it changes the entire feeling of a moment, even before you say anything.",
    x: 34,
    y: 28,
  },
  {
    title: "Our Calls",
    body: "The ordinary calls that somehow made the day feel less ordinary.",
    x: 66,
    y: 28,
  },
  {
    title: "Our Inside Jokes",
    body: "The tiny language only we understood, and the comfort inside it.",
    x: 77,
    y: 48,
  },
  {
    title: "The Times You Stayed",
    body: "When you showed patience, even when patience cost you something.",
    x: 61,
    y: 69,
  },
  {
    title: "The Times You Forgave Me",
    body: "Not as something I am owed, but as something I should have protected better.",
    x: 50,
    y: 79,
  },
  {
    title: "Your Softness",
    body: "The part of you that deserved comfort from me, especially when things felt heavy.",
    x: 39,
    y: 69,
  },
  {
    title: "Us",
    body: "Not perfect. Still real. Still worth treating with care.",
    x: 23,
    y: 48,
  },
];

const commitments = [
  "Listen first",
  "Apologize immediately when I hurt you",
  "Show effort instead of explaining",
  "Communicate when tired instead of becoming distant",
  "Make you feel loved even during difficult conversations",
  "Remember that caring is shown through actions",
];

function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) {
    return;
  }

  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY,
    behavior: "smooth",
  });
}

function LoadingScreen({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          className="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: "easeOut" } }}
        >
          <motion.div
            className="loading-orbit"
            animate={{ rotate: 360 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            For Vanika
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function TypewriterSequence() {
  const shouldReduceMotion = useReducedMotion();
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    const currentLine = openingLines[lineIndex];
    let timeout: number | undefined;

    if (visibleText.length < currentLine.length) {
      timeout = window.setTimeout(
        () => setVisibleText(currentLine.slice(0, visibleText.length + 1)),
        lineIndex === 0 ? 105 : 58,
      );
    } else if (lineIndex < openingLines.length - 1) {
      timeout = window.setTimeout(
        () => {
          const nextIndex = lineIndex + 1;
          setLineIndex(nextIndex);
          setVisibleText(openingLines[nextIndex].slice(0, 1));
        },
        lineIndex === 0 ? 920 : 780,
      );
    }

    return () => {
      if (timeout) {
        window.clearTimeout(timeout);
      }
    };
  }, [lineIndex, shouldReduceMotion, visibleText]);

  if (shouldReduceMotion) {
    return <span>{openingLines.join(" ")}</span>;
  }

  return (
    <span aria-live="polite">
      {visibleText}
      <span className="typing-cursor" aria-hidden="true" />
    </span>
  );
}

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 42, filter: "blur(14px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.34 }}
      transition={{ duration: 1.05, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function UnderstandingCard({ text, index }: { text: string; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [12, 0, -12]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [index % 2 ? -8 : 8, 0, index % 2 ? 8 : -8]);

  return (
    <motion.article
      ref={ref}
      className="understanding-card"
      style={shouldReduceMotion ? undefined : { rotateX, rotateY }}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="card-index">0{index + 1}</span>
      <p>{text}</p>
    </motion.article>
  );
}

function MemoryConstellation() {
  const [active, setActive] = useState(0);
  const points = useMemo(() => memories.map((memory) => `${memory.x},${memory.y}`).join(" "), []);
  const currentMemory = memories[active];

  return (
    <div className="memory-shell">
      <div className="memory-galaxy" aria-label="Interactive memory constellation">
        <svg className="memory-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points} fill="none" />
          <line x1="34" y1="28" x2="50" y2="79" />
          <line x1="66" y1="28" x2="50" y2="79" />
          <line x1="23" y1="48" x2="77" y2="48" />
        </svg>

        {memories.map((memory, index) => (
          <button
            key={memory.title}
            className={`memory-star ${active === index ? "active" : ""}`}
            style={{ left: `${memory.x}%`, top: `${memory.y}%` }}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            aria-label={`Open memory: ${memory.title}`}
          >
            <span />
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={currentMemory.title}
          className="memory-card"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.45 }}
        >
          <span>Memory</span>
          <h3>{currentMemory.title}</h3>
          <p>{currentMemory.body}</p>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

function CommitmentTimeline() {
  return (
    <div className="commitment-timeline">
      {commitments.map((commitment, index) => (
        <motion.div
          key={commitment}
          className="commitment-item"
          initial={{ opacity: 0, x: -26 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.48 }}
          transition={{ duration: 0.7, delay: index * 0.08 }}
        >
          <span className="commitment-check" aria-hidden="true">
            <Check size={16} />
          </span>
          <p>{commitment}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function CinematicApology() {
  const shouldReduceMotion = useReducedMotion();
  const [loading, setLoading] = useState(true);
  const [dimmed, setDimmed] = useState(false);
  const [bloom, setBloom] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), shouldReduceMotion ? 120 : 1500);
    return () => window.clearTimeout(timeout);
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.15,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = window.requestAnimationFrame(raf);
    };

    frame = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [shouldReduceMotion]);

  useEffect(() => {
    const target = document.getElementById("universe-without-you");
    if (!target) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setDimmed(entry.isIntersecting && !bloom);
      },
      { threshold: 0.34 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [bloom]);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    let cleanup = () => {};
    let cancelled = false;

    void (async () => {
      const gsapModule = await import("gsap");
      const scrollTriggerModule = await import("gsap/ScrollTrigger");
      const gsap = gsapModule.gsap;
      const ScrollTrigger = scrollTriggerModule.ScrollTrigger;

      if (cancelled) {
        return;
      }

      gsap.registerPlugin(ScrollTrigger);

      const context = gsap.context(() => {
        gsap.to(":root", {
          "--void-opacity": 0.88,
          ease: "none",
          scrollTrigger: {
            trigger: "#universe-without-you",
            start: "top 62%",
            end: "bottom 44%",
            scrub: true,
          },
        });

        gsap.to(".cinematic-parallax", {
          yPercent: -8,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        });
      });

      cleanup = () => context.revert();
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [shouldReduceMotion]);

  const startBloom = () => {
    setBloom(true);
    setDimmed(false);
  };

  return (
    <main className={`experience ${dimmed ? "is-dimmed" : ""} ${bloom ? "is-blooming" : ""}`}>
      <CosmicScene dimmed={dimmed} bloom={bloom} />
      <div className="void-overlay" aria-hidden="true" />
      <LoadingScreen show={loading} />
      <SoundToggle />

      <section className="hero-section section-shell" id="hero">
        <div className="hero-content cinematic-parallax">
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: loading ? 0 : 1, y: loading ? 16 : 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            A letter written slowly enough to mean it
          </motion.p>

          <h1>
            {loading ? <span aria-hidden="true">&nbsp;</span> : <TypewriterSequence />}
          </h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: loading ? 0 : 1, y: loading ? 18 : 0 }}
            transition={{ duration: 0.9, delay: 2.8 }}
          >
            Not to win an argument. Not to make you forget. To finally say it with the care it deserved.
          </motion.p>

          <motion.button
            className="primary-glow-button"
            type="button"
            onClick={() => scrollToId("what-happened")}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: loading ? 0 : 1, y: loading ? 18 : 0 }}
            transition={{ duration: 0.8, delay: 3.35 }}
          >
            Read My Heart
            <ArrowDown size={18} aria-hidden="true" />
          </motion.button>
        </div>
      </section>

      <section className="section-shell narrow-section" id="what-happened">
        <Reveal>
          <p className="eyebrow">What happened</p>
          <h2>I Thought The Problem Was The Mistake.</h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="section-lead">But the mistake wasn&apos;t what hurt you most.</p>
        </Reveal>
        <div className="hurt-list">
          {hurtStatements.map((statement, index) => (
            <Reveal key={statement} delay={index * 0.08}>
              <p>{statement}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-shell understanding-section" id="understanding">
        <Reveal className="section-heading">
          <p className="eyebrow">What I understand now</p>
          <h2>Accountability is not a sentence. It is a change in behavior.</h2>
        </Reveal>

        <div className="understanding-grid">
          {understandingCards.map((card, index) => (
            <UnderstandingCard key={card} text={card} index={index} />
          ))}
        </div>
      </section>

      <section className="section-shell memory-section" id="memories">
        <Reveal className="section-heading">
          <p className="eyebrow">Memories constellation</p>
          <h2>Stars formed out of the things I should never take for granted.</h2>
        </Reveal>
        <MemoryConstellation />
      </section>

      <section className="section-shell letter-section" id="letter">
        <Reveal className="section-heading">
          <p className="eyebrow">The letter</p>
          <h2>Vanika, this is what I should have said sooner.</h2>
        </Reveal>

        <motion.article
          className="letter-card"
          initial={{ opacity: 0, y: 46, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.22 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>Vanika,</p>
          <p>
            I am sorry for how I handled you when you were already hurting. I made the mistake smaller
            than the feeling it caused, and then I made you carry the weight of asking me to understand
            it. That was not fair to you. That was not loving. That was not the kind of person I want to
            be with you.
          </p>
          <p>
            I understand now that the apology itself was not the only issue. It was the delay. It was the
            way you felt like you had to prove your pain before I treated it seriously. It was the feeling
            that I was more focused on explaining myself than comforting you. I hate that I made you feel
            unheard by the person who should have been listening the most.
          </p>
          <p>
            You were on your period, uncomfortable, sensitive, and needing support. You deserved softness
            from me. You deserved patience. You deserved reassurance without having to beg for it. Instead,
            I reacted with annoyance, and that was wrong. Being tired did not give me the right to make you
            feel alone. Having my own mood did not make your feelings less important.
          </p>
          <p>
            I am not writing this to make you forgive me faster. I am writing it because I want to be honest
            about what I understand now. Love is not just saying I care when everything is easy. Love is
            showing care when a conversation is uncomfortable, when someone is emotional, when I am tired,
            and when my first instinct is to defend myself.
          </p>
          <p>
            I cannot promise I will never make a mistake again. That would be an empty promise. What I can
            promise is that I will work on catching myself sooner. I will listen before defending. I will
            apologize before you have to ask for basic care. I will communicate when I am drained instead of
            becoming cold. I will try to make my love visible through actions, especially in the moments
            where it matters most.
          </p>
          <p>
            You matter to me deeply. Your pain matters to me. Your softness matters to me. I am sorry I made
            you question that. I am sorry I made you feel like loving me meant lowering what you deserved.
            You should never have had to feel that way with me.
          </p>
          <p className="letter-signature">I am sorry. I love you. And I am willing to grow.</p>
        </motion.article>
      </section>

      <section className="section-shell commitment-section" id="commitments">
        <Reveal className="section-heading">
          <p className="eyebrow">What I will do differently</p>
          <h2>Growth only counts when it becomes visible.</h2>
        </Reveal>
        <CommitmentTimeline />
      </section>

      <section className="section-shell universe-section" id="universe-without-you">
        <div className="universe-copy">
          <Reveal>
            <Stars className="universe-icon" size={28} aria-hidden="true" />
            <p>Some people change your life.</p>
          </Reveal>
          <Reveal delay={0.12}>
            <p>You changed mine.</p>
          </Reveal>
          <Reveal delay={0.24}>
            <p>I never want you to doubt that.</p>
          </Reveal>
          <Reveal delay={0.36}>
            <p className="quiet-line">I don&apos;t expect forgiveness because I built a website.</p>
          </Reveal>
          <Reveal delay={0.48}>
            <p className="quiet-line">I hope this simply shows how much you matter to me.</p>
          </Reveal>
        </div>
      </section>

      <section className="section-shell final-section" id="final">
        <div className="final-glow" aria-hidden="true" />
        <motion.div
          className="final-copy"
          initial={{ opacity: 0, y: 34 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.36 }}
          transition={{ duration: 0.95 }}
        >
          <Orbit className="final-icon" size={34} aria-hidden="true" />
          <h2>
            <span>Vanika.</span>
            <span>I love you.</span>
            <span>I&apos;m sorry.</span>
            <span>And I&apos;m willing to prove it.</span>
          </h2>

          <button className="chapter-button" type="button" onClick={startBloom}>
            Start A New Chapter
            <ChevronRight size={18} aria-hidden="true" />
          </button>

          <AnimatePresence>
            {bloom ? (
              <motion.p
                className="ending-text"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1, delay: 0.25 }}
              >
                No matter what happens, thank you for being you.
              </motion.p>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </section>

      <button
        className="secret-star"
        type="button"
        aria-label="A hidden note"
        onClick={() => scrollToId("letter")}
      >
        <Sparkles size={13} aria-hidden="true" />
      </button>
    </main>
  );
}
