import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger } from 'gsap/all';
import { scrollToSection } from '../../../utils/scrollUtils';
import './hero.css';

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (titleRef.current) {
        tl.from(titleRef.current, { opacity: 0, y: 36, duration: 0.85 }, 0);
      }
      if (subtitleRef.current) {
        tl.from(subtitleRef.current, { opacity: 0, y: 28, duration: 0.75 }, 0.15);
      }
      if (buttonsRef.current) {
        tl.from(buttonsRef.current, { opacity: 0, y: 24, duration: 0.7 }, 0.3);
      }
      if (coreRef.current) {
        tl.from(coreRef.current, { opacity: 0, scale: 0.92, duration: 0.9 }, 0.2);
      }
      if (card1Ref.current) {
        tl.from(card1Ref.current, { opacity: 0, x: -36, duration: 0.7 }, 0.5);
      }
      if (card2Ref.current) {
        tl.from(card2Ref.current, { opacity: 0, x: 36, duration: 0.7 }, 0.65);
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="hero-container" id="hero" ref={containerRef}>
      <div className="hero-wrapper">
        {/* Left Content */}
        <div className="hero-text-section">
          <div className="hero-eyebrow">
            <span className="hero-status-dot" aria-hidden="true"></span>
            <span>NEURAL CODING &amp; BATTLE MATRIX</span>
          </div>

          <h1 className="hero-title" ref={titleRef}>
            Engineered to <br />
            Amplify your{' '}
            <span className="highlight-text">
              Intelligence
              <svg
                className="highlight-curve"
                viewBox="0 0 220 18"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4 13 Q 110 3 216 13"
                  fill="none"
                  stroke="#09090b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="hero-subtitle" ref={subtitleRef}>
            Master algorithms, race peers in real-time code battles, and climb the global
            leaderboard inside a distraction-free futuristic workspace.
          </p>

          <div className="hero-buttons" ref={buttonsRef}>
            <button
              className="hero-btn primary"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
            >
              Explore Matrix
            </button>
            <button className="hero-btn secondary" onClick={() => navigate('/login')}>
              <span>JOIN NOW</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        {/* Right Animated AI Vector Core */}
        <div className="hero-image-section">
          <div className="ai-vector-stage" ref={coreRef} aria-hidden="true">
            <svg
              className="ai-core-svg"
              viewBox="0 0 460 460"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#09090b" stopOpacity="0.14" />
                  <stop offset="70%" stopColor="#09090b" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft Monochrome Aura */}
              <circle cx="230" cy="230" r="210" fill="url(#coreGlow)" />

              {/* Outer Telemetry Ring */}
              <g className="core-ring core-ring--outer">
                <circle
                  cx="230"
                  cy="230"
                  r="195"
                  fill="none"
                  stroke="#09090b"
                  strokeOpacity="0.22"
                  strokeWidth="1.2"
                  strokeDasharray="4 10"
                />
                <circle
                  cx="230"
                  cy="35"
                  r="4"
                  fill="#09090b"
                />
                <circle
                  cx="230"
                  cy="425"
                  r="4"
                  fill="#09090b"
                />
              </g>

              {/* Counter-Rotating Segmented Ring */}
              <g className="core-ring core-ring--mid">
                <circle
                  cx="230"
                  cy="230"
                  r="152"
                  fill="none"
                  stroke="#09090b"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  strokeDasharray="68 28 12 28"
                />
                <polygon
                  points="230,96 346,163 346,297 230,364 114,297 114,163"
                  fill="none"
                  stroke="#09090b"
                  strokeOpacity="0.2"
                  strokeWidth="1.2"
                />
              </g>

              {/* Inner Geometric Neural Lattice */}
              <g className="core-ring core-ring--inner">
                <rect
                  x="156"
                  y="156"
                  width="148"
                  height="148"
                  fill="none"
                  stroke="#09090b"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                  transform="rotate(45 230 230)"
                />
                <rect
                  x="156"
                  y="156"
                  width="148"
                  height="148"
                  fill="none"
                  stroke="#09090b"
                  strokeOpacity="0.2"
                  strokeWidth="1.2"
                />
              </g>

              {/* Animated Neural Synapses */}
              <g fill="none" stroke="#09090b" strokeWidth="1.6">
                <path
                  className="core-synapse"
                  d="M 114 163 L 230 230 L 346 163 M 114 297 L 230 230 L 346 297 M 230 96 L 230 364"
                  strokeOpacity="0.65"
                />
              </g>

              {/* Center Obsidian Core */}
              <circle cx="230" cy="230" r="38" fill="#09090b" />
              <circle
                cx="230"
                cy="230"
                r="48"
                fill="none"
                stroke="#09090b"
                strokeWidth="1.5"
                className="core-pulse-ring"
              />
              <text
                x="230"
                y="235"
                textAnchor="middle"
                fill="#ffffff"
                fontFamily="JetBrains Mono, monospace"
                fontSize="14"
                fontWeight="700"
              >
                &lt;/&gt;
              </text>

              {/* Corner HUD Brackets */}
              <path
                d="M 42 74 V 42 H 74 M 386 42 H 418 V 74 M 418 386 V 418 H 386 M 74 418 H 42 V 386"
                fill="none"
                stroke="#09090b"
                strokeOpacity="0.45"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          {/* Floating Monochrome Telemetry Cards */}
          <div className="floating-card card-1" ref={card1Ref}>
            <div className="card-icon">
              <i className="fa-solid fa-terminal" aria-hidden="true"></i>
            </div>
            <div className="card-text">
              <span className="card-label">JUDGE ENGINE</span>
              <span className="card-value">ONLINE · 12ms</span>
            </div>
          </div>

          <div className="floating-card card-2" ref={card2Ref}>
            <div className="card-icon">
              <i className="fa-solid fa-bolt" aria-hidden="true"></i>
            </div>
            <div className="card-text">
              <span className="card-label">BATTLE ARENA</span>
              <span className="card-value">RANKED SCORE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
