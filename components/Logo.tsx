export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#476B50" />
      <circle cx="44" cy="20" r="7" fill="#D6A83F" />
      <path d="M32 52 V30" stroke="#F2EEDF" strokeWidth="3" strokeLinecap="round" />
      <path d="M32 36 C 22 36, 16 28, 17 19 C 26 19, 32 25, 32 36 Z" fill="#F2EEDF" />
      <path d="M32 42 C 40 42, 46 37, 46 30 C 38 30, 32 34, 32 42 Z" fill="#B86F83" />
      <path d="M14 52 H50" stroke="#8B83A8" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
