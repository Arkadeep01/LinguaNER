interface LogoProps {
  inverted?: boolean;
}

export function Logo({ inverted = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={inverted ? '#4F46E5' : '#0F172A'}
        />
        <path
          d="M11 9.5H8.5C7.95 9.5 7.5 9.95 7.5 10.5V21.5C7.5 22.05 7.95 22.5 8.5 22.5H11"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 9.5H23.5C24.05 9.5 24.5 9.95 24.5 10.5V21.5C24.5 22.05 24.05 22.5 23.5 22.5H21"
          stroke="#C4B5FD"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="13.5" cy="16" r="2.2" fill="#FFFFFF" />
        <circle cx="18.5" cy="16" r="2.2" fill="#A5B4FC" />
      </svg>
      <span
        className={`text-lg font-bold tracking-tight whitespace-nowrap ${
          inverted ? 'text-white' : 'text-slate-900'
        }`}
      >
        LinguaNER
      </span>
    </div>
  );
}
