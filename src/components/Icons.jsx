const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true
};

export function SlidersIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...base}>
      <path d="M3 5.5h8" />
      <path d="M15 5.5h2" />
      <circle cx="13" cy="5.5" r="2" />
      <path d="M3 14.5h2" />
      <path d="M9 14.5h8" />
      <circle cx="7" cy="14.5" r="2" />
    </svg>
  );
}

export function CloseIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" {...base}>
      <path d="M5 5l10 10" />
      <path d="M15 5L5 15" />
    </svg>
  );
}

export function CheckIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  );
}

export function WarnIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <path d="M8 2.5l6 10.5H2z" />
      <path d="M8 6.5v3" />
      <path d="M8 11.4v.1" />
    </svg>
  );
}

export function AlertIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" {...base}>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8v4" />
      <path d="M8 11.2v.1" />
    </svg>
  );
}
