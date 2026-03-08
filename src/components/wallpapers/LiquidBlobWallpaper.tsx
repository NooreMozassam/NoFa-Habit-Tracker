const LiquidBlobWallpaper = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[hsl(220,20%,6%)]">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id="blob-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="blur" />
            <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -12" />
          </filter>
          <linearGradient id="blob-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(280, 70%, 50%)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(200, 80%, 50%)" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="blob-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(185, 70%, 45%)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="hsl(330, 60%, 55%)" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="blob-grad-3" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="hsl(260, 60%, 55%)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="hsl(160, 70%, 40%)" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <g filter="url(#blob-goo)">
          <circle cx="350" cy="350" r="180" fill="url(#blob-grad-1)">
            <animate attributeName="cx" values="350;450;300;350" dur="20s" repeatCount="indefinite" />
            <animate attributeName="cy" values="350;500;400;350" dur="18s" repeatCount="indefinite" />
            <animate attributeName="r" values="180;220;160;180" dur="15s" repeatCount="indefinite" />
          </circle>
          <circle cx="650" cy="400" r="200" fill="url(#blob-grad-2)">
            <animate attributeName="cx" values="650;550;700;650" dur="22s" repeatCount="indefinite" />
            <animate attributeName="cy" values="400;300;500;400" dur="19s" repeatCount="indefinite" />
            <animate attributeName="r" values="200;170;230;200" dur="17s" repeatCount="indefinite" />
          </circle>
          <circle cx="500" cy="650" r="160" fill="url(#blob-grad-3)">
            <animate attributeName="cx" values="500;600;400;500" dur="24s" repeatCount="indefinite" />
            <animate attributeName="cy" values="650;550;700;650" dur="21s" repeatCount="indefinite" />
            <animate attributeName="r" values="160;200;140;160" dur="16s" repeatCount="indefinite" />
          </circle>
        </g>
      </svg>
      <div className="absolute inset-0 bg-background/65" />
    </div>
  );
};

export default LiquidBlobWallpaper;
