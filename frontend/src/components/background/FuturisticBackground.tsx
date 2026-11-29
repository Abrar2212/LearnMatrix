import React from 'react';
import './FuturisticBackground.css';

/**
 * Balanced AI-futuristic monochrome vector background:
 * - Crisp 32px micro-dot field (no boxy grid lines)
 * - Layered harmonic neural contours with staggered gliding signal pulses
 * - Precision 45° circuit branches with hollow monochrome ring-nodes
 * - Dual-ring counter-rotating geometric dials in opposite corners
 */
const FuturisticBackground: React.FC = () => {
  return (
    <div className="futuristic-vector-bg" aria-hidden="true">
      {/* Crisp micro-dot field */}
      <svg className="futuristic-grid-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="lm-dot-field" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="16" cy="16" r="0.95" fill="#09090b" fillOpacity="0.14" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lm-dot-field)" />
      </svg>

      {/* Balanced center veil so cards read cleanly while periphery stays vivid */}
      <div className="futuristic-center-veil" />

      {/* Crisp Monochrome AI Vector Layer */}
      <svg
        className="futuristic-vector-svg"
        viewBox="0 0 1600 960"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="geometricPrecision"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g fill="none" stroke="#09090b">
          {/* Upper-right layered harmonic AI signal contours */}
          <path
            d="M 760 -30 C 960 190, 1270 280, 1640 210"
            strokeOpacity="0.13"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 830 -30 C 1020 155, 1300 235, 1640 165"
            strokeOpacity="0.09"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 900 -30 C 1080 120, 1330 190, 1640 120"
            strokeOpacity="0.06"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="signal-glide signal-glide--1"
            d="M 760 -30 C 960 190, 1270 280, 1640 210"
            strokeOpacity="0.52"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />

          {/* Lower-left layered harmonic AI signal contours */}
          <path
            d="M -40 740 C 310 675, 620 770, 840 990"
            strokeOpacity="0.13"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M -40 785 C 290 725, 580 815, 780 990"
            strokeOpacity="0.09"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M -40 830 C 270 775, 540 860, 720 990"
            strokeOpacity="0.06"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="signal-glide signal-glide--2"
            d="M 840 990 C 620 770, 310 675, -40 740"
            strokeOpacity="0.52"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />

          {/* Precision 45° neural circuit branches (left & right margins) */}
          <path
            d="M -20 210 H 165 L 235 280 H 390"
            strokeOpacity="0.14"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 165 210 L 215 160 H 325"
            strokeOpacity="0.1"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="signal-glide signal-glide--3"
            d="M -20 210 H 165 L 235 280 H 390"
            strokeOpacity="0.55"
            strokeWidth="1.45"
            vectorEffect="non-scaling-stroke"
          />

          <path
            d="M 1620 720 H 1425 L 1355 650 H 1195"
            strokeOpacity="0.14"
            strokeWidth="1.1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 1425 720 L 1375 770 H 1265"
            strokeOpacity="0.1"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="signal-glide signal-glide--4"
            d="M 1620 720 H 1425 L 1355 650 H 1195"
            strokeOpacity="0.55"
            strokeWidth="1.45"
            vectorEffect="non-scaling-stroke"
          />

          {/* Top-Right Dual-Ring Geometric Dial */}
          <g transform="translate(1455, 155)">
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="68s"
                repeatCount="indefinite"
              />
              <circle
                r="148"
                strokeOpacity="0.16"
                strokeWidth="1.15"
                strokeDasharray="58 22 10 22"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx="0" cy="-148" r="2.6" fill="#09090b" stroke="none" fillOpacity="0.5" />
              <circle cx="0" cy="148" r="2.6" fill="#09090b" stroke="none" fillOpacity="0.5" />
            </g>
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="360"
                to="0"
                dur="46s"
                repeatCount="indefinite"
              />
              <circle
                r="102"
                strokeOpacity="0.12"
                strokeWidth="1"
                strokeDasharray="4 9"
                vectorEffect="non-scaling-stroke"
              />
              <polygon
                points="0,-64 64,0 0,64 -64,0"
                strokeOpacity="0.1"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </g>

          {/* Bottom-Left Dual-Ring Geometric Dial */}
          <g transform="translate(145, 805)">
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="360"
                to="0"
                dur="72s"
                repeatCount="indefinite"
              />
              <circle
                r="140"
                strokeOpacity="0.16"
                strokeWidth="1.15"
                strokeDasharray="52 20 8 20"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx="140" cy="0" r="2.6" fill="#09090b" stroke="none" fillOpacity="0.5" />
              <circle cx="-140" cy="0" r="2.6" fill="#09090b" stroke="none" fillOpacity="0.5" />
            </g>
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="48s"
                repeatCount="indefinite"
              />
              <circle
                r="94"
                strokeOpacity="0.12"
                strokeWidth="1"
                strokeDasharray="4 9"
                vectorEffect="non-scaling-stroke"
              />
              <polygon
                points="0,-58 50,-29 50,29 0,58 -50,29 -50,-29"
                strokeOpacity="0.1"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </g>
        </g>

        {/* Crisp Hollow Monochrome Junction Nodes */}
        <g className="junction-nodes">
          <circle cx="165" cy="210" r="3.2" fill="#fafafa" stroke="#09090b" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="235" cy="280" r="3.2" fill="#fafafa" stroke="#09090b" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="390" cy="280" r="2.6" fill="#09090b" fillOpacity="0.45" />
          <circle cx="325" cy="160" r="2.4" fill="#09090b" fillOpacity="0.35" />

          <circle cx="1425" cy="720" r="3.2" fill="#fafafa" stroke="#09090b" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="1355" cy="650" r="3.2" fill="#fafafa" stroke="#09090b" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="1195" cy="650" r="2.6" fill="#09090b" fillOpacity="0.45" />
          <circle cx="1265" cy="770" r="2.4" fill="#09090b" fillOpacity="0.35" />
        </g>
      </svg>
    </div>
  );
};

export default FuturisticBackground;
