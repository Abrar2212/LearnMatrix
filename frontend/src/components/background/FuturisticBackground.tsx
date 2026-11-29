import React from 'react';
import './FuturisticBackground.css';

/**
 * Global ambient AI-futuristic monochrome SVG vector background.
 * Uses pure GPU-friendly SVG patterns, animated stroke-dashoffset neural circuits,
 * and slowly rotating geometric orbital rings behind the application.
 */
const FuturisticBackground: React.FC = () => {
  return (
    <div className="futuristic-vector-bg" aria-hidden="true">
      <svg
        className="futuristic-vector-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Architectural micro-grid */}
          <pattern id="lm-micro-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
            <circle cx="0" cy="0" r="1" fill="currentColor" fillOpacity="0.16" />
          </pattern>

          {/* Macro sector grid with coordinate crosshairs */}
          <pattern id="lm-sector-grid" width="240" height="240" patternUnits="userSpaceOnUse">
            <rect width="240" height="240" fill="url(#lm-micro-grid)" />
            <path
              d="M 240 0 L 0 0 0 240"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.11"
              strokeWidth="1"
            />
            <path
              d="M -5 0 L 5 0 M 0 -5 L 0 5"
              stroke="currentColor"
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
          </pattern>

          {/* Soft vignette mask so center content stays crisp and legible */}
          <radialGradient id="lm-vignette" cx="50%" cy="45%" r="68%">
            <stop offset="0%" stopColor="white" stopOpacity="0.45" />
            <stop offset="60%" stopColor="white" stopOpacity="0.92" />
            <stop offset="100%" stopColor="white" stopOpacity="0.3" />
          </radialGradient>

          <mask id="lm-grid-mask">
            <rect width="1440" height="900" fill="url(#lm-vignette)" />
          </mask>
        </defs>

        {/* Coordinate Grid Base */}
        <rect
          width="1440"
          height="900"
          fill="url(#lm-sector-grid)"
          mask="url(#lm-grid-mask)"
        />

        {/* Left Orbital Telemetry Ring */}
        <g className="vector-orbit vector-orbit--slow" transform="translate(170, 210)">
          <circle
            r="190"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.09"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle
            r="138"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="48 24 8 24"
          />
          <polygon
            points="0,-95 82,-47 82,47 0,95 -82,47 -82,-47"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        </g>

        {/* Right Counter-Rotating AI Geometry */}
        <g className="vector-orbit vector-orbit--reverse" transform="translate(1280, 680)">
          <circle
            r="240"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.09"
            strokeWidth="1"
            strokeDasharray="4 12"
          />
          <circle
            r="175"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.13"
            strokeWidth="1.2"
            strokeDasharray="80 30 12 30"
          />
          <rect
            x="-96"
            y="-96"
            width="192"
            height="192"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
            transform="rotate(45)"
          />
        </g>

        {/* Animated AI Neural / Circuit Traces */}
        <g className="vector-circuits" fill="none" stroke="currentColor">
          {/* Static subtle guide tracks */}
          <path
            d="M -40 160 H 320 L 400 240 H 760 L 840 160 H 1480"
            strokeOpacity="0.07"
            strokeWidth="1"
          />
          <path
            d="M -40 740 H 280 L 360 660 H 920 L 1000 740 H 1480"
            strokeOpacity="0.07"
            strokeWidth="1"
          />
          <path
            d="M 240 -20 V 260 L 320 340 V 620 L 240 700 V 920"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
          <path
            d="M 1200 -20 V 220 L 1120 300 V 580 L 1200 660 V 920"
            strokeOpacity="0.06"
            strokeWidth="1"
          />

          {/* Flowing data-pulse beams along the vector paths */}
          <path
            className="vector-pulse vector-pulse--1"
            d="M -40 160 H 320 L 400 240 H 760 L 840 160 H 1480"
            strokeOpacity="0.38"
            strokeWidth="1.5"
          />
          <path
            className="vector-pulse vector-pulse--2"
            d="M 1480 740 H 1000 L 920 660 H 360 L 280 740 H -40"
            strokeOpacity="0.34"
            strokeWidth="1.5"
          />
          <path
            className="vector-pulse vector-pulse--3"
            d="M 240 -20 V 260 L 320 340 V 620 L 240 700 V 920"
            strokeOpacity="0.3"
            strokeWidth="1.4"
          />
          <path
            className="vector-pulse vector-pulse--4"
            d="M 1200 920 V 660 L 1120 580 V 300 L 1200 220 V -20"
            strokeOpacity="0.3"
            strokeWidth="1.4"
          />
        </g>

        {/* Pulsing Neural Intersection Nodes */}
        <g className="vector-nodes" fill="currentColor">
          <circle className="vector-node node-a" cx="320" cy="160" r="3" fillOpacity="0.35" />
          <circle className="vector-node node-b" cx="400" cy="240" r="3.5" fillOpacity="0.4" />
          <circle className="vector-node node-c" cx="840" cy="160" r="3" fillOpacity="0.35" />
          <circle className="vector-node node-d" cx="360" cy="660" r="3.5" fillOpacity="0.4" />
          <circle className="vector-node node-e" cx="920" cy="660" r="3" fillOpacity="0.35" />
          <circle className="vector-node node-f" cx="1120" cy="300" r="3.5" fillOpacity="0.4" />
        </g>
      </svg>
    </div>
  );
};

export default FuturisticBackground;
