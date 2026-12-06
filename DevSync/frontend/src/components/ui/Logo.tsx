interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = '', size = 32 }: LogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center flex-shrink-0 select-none ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-label="DevSync Logo"
      >
        <rect width="40" height="40" rx="9" fill="#09090B" />
        <rect
          x="0.5"
          y="0.5"
          width="39"
          height="39"
          rx="8.5"
          stroke="#27272A"
          strokeWidth="1"
        />
        {/* Left & right synchronized brackets */}
        <path
          d="M15.5 13.5L9.5 20L15.5 26.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 13.5L30.5 20L24.5 26.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Central sync node */}
        <circle cx="20" cy="20" r="2.5" fill="#3B82F6" />
      </svg>
    </div>
  );
}
