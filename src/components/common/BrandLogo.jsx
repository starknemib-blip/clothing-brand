'use client';

export default function BrandLogo({ variant = 'dark', className = 'h-16 sm:h-20' }) {
  // variant="dark" -> black logo on light/ivory/white backgrounds (mix-blend-multiply removes light bg)
  // variant="light" -> crisp white logo on deep black/obsidian backgrounds (invert + mix-blend-screen)
  const blendClass =
    variant === 'light'
      ? 'invert brightness-110 contrast-125 mix-blend-screen'
      : 'mix-blend-multiply brightness-[1.06] contrast-[1.3]';

  return (
    <img
      src="/mahyam-logo.png"
      alt="MAHYAM Clothing Brand"
      className={`${className} w-auto object-contain select-none ${blendClass}`}
    />
  );
}
