// Small hand-drawn icons, used instead of emoji so they look the same on every device.

export function Cup({ className = 'icon' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M8 3c-1 1.2 1 1.8 0 3M12 2.5c-1 1.2 1 1.8 0 3M16 3c-1 1.2 1 1.8 0 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5.5 8h13l-2 13h-9z" fill="#d8a23a" stroke="#2a1a10" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="12" cy="8" rx="6.6" ry="1.6" fill="#e9c79a" stroke="#2a1a10" strokeWidth="1.6" />
      <path d="M8 11l1 8" stroke="#f4cf6e" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// The delivery boy's bicycle, with a tiffin carrier on the back.
export function Cycle({ className = 'icon' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} aria-hidden="true">
      <g fill="none" stroke="#2a1a10" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10" cy="23" r="7" />
        <circle cx="38" cy="23" r="7" />
        <path d="M10 23l8-11h14l6 11M18 12l6 11h8M24 23l-4-15h-4M32 12l-2-6h5" />
      </g>
      <rect x="4" y="7" width="11" height="9" rx="2" fill="#c9d1d3" stroke="#2a1a10" strokeWidth="2" />
      <path d="M4 11h11" stroke="#2a1a10" strokeWidth="1.6" />
      <circle cx="24" cy="23" r="1.8" fill="#b42f26" />
    </svg>
  );
}
