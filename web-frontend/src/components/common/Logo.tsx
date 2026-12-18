export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="18" fill={dark ? '#C7F36B' : '#173D32'} />
        <path d="M32 32L15 20M32 32l17-10M32 32l12 16" stroke={dark ? '#173D32' : '#A8B9A0'} strokeWidth="2.5" />
        <circle cx="32" cy="32" r="9" fill={dark ? '#173D32' : '#C7F36B'} /><circle cx="15" cy="20" r="4.5" fill="#FF795D" />
        <circle cx="49" cy="22" r="4.5" fill="#F2C66D" /><circle cx="44" cy="48" r="4.5" fill={dark ? '#173D32' : '#A8B9A0'} />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">Wonderfield</span>
    </span>
  );
}
