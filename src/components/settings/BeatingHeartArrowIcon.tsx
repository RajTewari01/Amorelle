export function BeatingHeartArrowIcon({ className = "" }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`heart-arrow-svg ${className}`.trim()}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="crimsonHeartFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="55%" stopColor="#be123c" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
      </defs>

      {/* Beating Heart Core */}
      <path
        className="beating-heart-path"
        d="M24 39.5c-1.1 0-14-9.1-14-18.7 0-4.9 3.7-8.8 8.4-8.8 2.7 0 4.8 1.3 5.6 3 0.8-1.7 2.9-3 5.6-3 4.7 0 8.4 3.9 8.4 8.8 0 9.6-12.9 18.7-14 18.7z"
        fill="url(#crimsonHeartFill)"
      />

      {/* Cupid Arrow Spearing Diagonally Through the Heart */}
      <g className="cupid-arrow-group" stroke="#1e1217" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        {/* Tail shaft */}
        <line x1="6" y1="40" x2="15.5" y2="30.5" />
        {/* Feather fletching */}
        <path d="M5.5 35.5L9.5 36.5M8.5 42.5L9.5 38.5M7.5 33.5L11.5 34.5M10.5 40.5L11.5 36.5" strokeWidth="1.6" />
        {/* Emerging tip shaft & sharp arrowhead */}
        <line x1="31.5" y1="14.5" x2="41.5" y2="4.5" />
        <polygon points="43,3 35.5,5.2 40.8,10.5" fill="#1e1217" stroke="none" />
      </g>
    </svg>
  );
}
