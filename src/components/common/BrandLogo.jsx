'use client';

export function MonogramMark({ className = 'w-8 h-6', color = 'currentColor' }) {
  return (
    <svg
      viewBox="0 0 120 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left stem + diagonal V */}
      <path d="M16 78V10L60 50L104 10V78H91V32L60 61L29 32V78H16Z" fill={color} />
      {/* Serif feet */}
      <path d="M9 78H36V81.5H9V78ZM84 78H111V81.5H84V78Z" fill={color} />
      {/* Signature parallel luxury slash */}
      <path d="M54 34L99 2L104 9L60 41L54 34Z" fill={color} />
      <path d="M35 67L47 57L52 62L38 74L35 67Z" fill={color} />
    </svg>
  );
}

export default function BrandLogo({ variant = 'dark', className = 'h-12 sm:h-14' }) {
  const blendClass =
    variant === 'light'
      ? 'invert brightness-110 contrast-125 mix-blend-screen'
      : 'mix-blend-multiply brightness-[1.06] contrast-[1.3]';

  return (
    <img
      src="/mahyam-logo.png"
      alt="MAHYAM"
      className={`${className} w-auto object-contain select-none ${blendClass}`}
    />
  );
}
