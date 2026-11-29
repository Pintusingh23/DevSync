interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = '', size = 36 }: LogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center flex-shrink-0 select-none ${className}`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm"
      >
        <defs>
          <linearGradient id="logo_bg_grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="60%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>

        {/* Squircle base container */}
        <rect width="48" height="48" rx="14" fill="url(#logo_bg_grad)" />
        <rect
          x="0.75"
          y="0.75"
          width="46.5"
          height="46.5"
          rx="13.25"
          stroke="white"
          strokeOpacity="0.25"
          strokeWidth="1.5"
        />

        {/* Left Developer Bracket */}
        <path
          d="M18 15L10 24L18 33"
          stroke="white"
          strokeWidth="3.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Right Developer Bracket */}
        <path
          d="M30 15L38 24L30 33"
          stroke="white"
          strokeWidth="3.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Core Node Sync Signal */}
        <path
          d="M20.5 24H27.5"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="2.5" fill="white" />
      </svg>
    </div>
  );
}
