import React, { useId } from 'react';

interface KwasiLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Hand-brushed "Kwasi" wordmark rendered in Google Fonts Lobster with a subtle
 * SVG ink-texture filter, optical weight, and tapered dry-brush underline swash
 * so it looks like bespoke lettering against the warm cream canvas.
 */
export const KwasiLogo: React.FC<KwasiLogoProps> = ({ size = 'md', className = '' }) => {
  const filterId = useId().replace(/:/g, '');

  const dims =
    size === 'sm'
      ? { width: 108, height: 42, fontSize: 33 }
      : size === 'lg'
      ? { width: 184, height: 68, fontSize: 54 }
      : { width: 136, height: 48, fontSize: 40 };

  return (
    <span className={`inline-flex items-center select-none shrink-0 ${className}`}>
      <svg
        width={dims.width}
        height={dims.height}
        viewBox="0 0 160 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Kwasi"
        className="overflow-visible"
      >
        <defs>
          {/* Subtle organic brush-ink edge texture so lettering never looks flat/digital */}
          <filter id={`ink-${filterId}`} x="-6%" y="-10%" width="112%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.95 0.35"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="0.75"
              xChannelSelector="R"
              yChannelSelector="G"
              result="roughened"
            />
            <feDropShadow
              dx="0.6"
              dy="1"
              stdDeviation="0.4"
              floodColor="#141210"
              floodOpacity="0.14"
            />
          </filter>
        </defs>

        {/* Primary calligraphic brush wordmark in deep ink black */}
        <g transform="rotate(-2.2 80 30)" filter={`url(#ink-${filterId})`}>
          <text
            x="4"
            y="40"
            fill="#12100E"
            stroke="#12100E"
            strokeWidth="0.6"
            strokeLinejoin="round"
            style={{
              fontFamily: "'Lobster', cursive",
              fontSize: '46px',
              letterSpacing: '-0.015em',
            }}
          >
            Kwasi
          </text>

          {/* Expressive tapered brush-stroke underline flourish */}
          <path
            d="M12 46.8C39 43.2 79 42.1 124 44.4C131.5 44.8 136.5 45.6 139 46.3C133 47.4 114 46.9 91 46.6C60 46.2 31 47.5 14 49.6C10.5 50 9.4 47.2 12 46.8Z"
            fill="#12100E"
            opacity="0.92"
          />
          {/* Subtle fine dry-brush accent flick */}
          <path
            d="M122 48.2C127 48.1 131.5 48.3 134.5 48.7"
            stroke="#12100E"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* Subtle invisible accessible sizing anchor for consistent font metrics */}
        <title>Kwasi</title>
      </svg>
    </span>
  );
};
