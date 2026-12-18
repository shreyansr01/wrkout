interface BrandLogoProps {
  className?: string;
}

/** Concentric Push/Pull/Legs progress-ring mark for wrkout. */
export function BrandLogo({ className = "h-6 w-6" }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="26.5" stroke="#e04242" strokeOpacity="0.2" strokeWidth="5.2" />
      <circle cx="32" cy="32" r="17.5" stroke="#f2ac24" strokeOpacity="0.2" strokeWidth="5.2" />
      <circle cx="32" cy="32" r="8.5" stroke="#31c473" strokeOpacity="0.2" strokeWidth="5.2" />
      <path d="M 32.00 5.50 A 26.5 26.5 0 1 1 7.43 22.07" stroke="#e04242" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M 32.00 14.50 A 17.5 17.5 0 1 1 15.02 36.23" stroke="#f2ac24" strokeWidth="5.2" strokeLinecap="round" />
      <path d="M 32.00 23.50 A 8.5 8.5 0 1 1 26.54 38.51" stroke="#31c473" strokeWidth="5.2" strokeLinecap="round" />
    </svg>
  );
}
