// Placeholder monogram — NOT the official MASTER IELTS logo. Replace with the official asset once provided.
export default function Logo({ light }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <rect width="40" height="40" rx="11" fill={light ? '#fff' : '#0A1A3F'} />
        <path d="M10 28V12l10 11 10-11v16" fill="none" stroke={light ? '#0A1A3F' : '#fff'} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="31" cy="10" r="2.4" fill="#F4C25B" />
      </svg>
      <span className={`font-display text-[15px] font-extrabold leading-none tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>MASTER IELTS</span>
    </span>
  );
}
