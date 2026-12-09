import { useState } from 'react';
import { GiftProvider } from '../types/invitation';

export function BriLogo() {
  const [imgError, setImgError] = useState(false);
  const src = `${import.meta.env.BASE_URL}assets/aistudio/Bank_BRI_2000.svg_a02fdbd3.webp`;

  if (imgError) {
    return (
      <div className="h-12 flex items-center">
        <span className="text-base font-bold tracking-wide text-[#00529C]">BANK BRI</span>
      </div>
    );
  }

  return (
    <div className="h-12 flex items-center">
      <img
        src={src}
        alt="Logo Bank BRI"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-11 w-auto max-w-[160px] object-contain"
      />
    </div>
  );
}

export function SulselbarLogo() {
  const [imgError, setImgError] = useState(false);
  const src = `${import.meta.env.BASE_URL}assets/aistudio/330px-Logo_Bank_Sulselbar_b5f82d98.png`;

  if (imgError) {
    return (
      <div className="h-12 flex items-center">
        <span className="text-base font-bold tracking-wide text-[#006847]">Bank Sulselbar</span>
      </div>
    );
  }

  return (
    <div className="h-12 flex items-center">
      <img
        src={src}
        alt="Logo Bank Sulselbar"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-11 w-auto max-w-[180px] object-contain"
      />
    </div>
  );
}

export function DanaLogo() {
  return (
    <div className="h-12 inline-flex items-center gap-2.5" aria-label="Logo DANA">
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="8" fill="#118EEA" />
        <path
          d="M8.5 17.2C12.2 14.8 16 14.8 19.7 16.5C23.5 18.2 27.3 18.2 31.5 15.8V23.2C27.3 25.6 23.5 25.6 19.7 23.9C16 22.2 12.2 22.2 8.5 24.6V17.2Z"
          fill="#FFFFFF"
        />
      </svg>
      <div className="text-left leading-tight">
        <p className="text-sm font-bold tracking-wide text-[#118EEA]">DANA</p>
        <p className="text-[11px] text-[#4A5D4E]">Dompet Digital Indonesia</p>
      </div>
    </div>
  );
}

export function GiftProviderLogo({ provider }: { provider: GiftProvider }) {
  switch (provider) {
    case 'bri':
      return <BriLogo />;
    case 'sulselbar':
      return <SulselbarLogo />;
    case 'dana':
      return <DanaLogo />;
  }
}
