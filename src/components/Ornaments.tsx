export function GoldArchDivider() {
  return (
    <div className="flex items-center justify-center gap-4 my-6" aria-hidden="true">
      <div className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#C99E52]" />
      <svg
        width="36"
        height="18"
        viewBox="0 0 36 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#C99E52] shrink-0"
      >
        <path
          d="M18 1L22.2 9L18 17L13.8 9L18 1Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#C99E52"
          fillOpacity="0.18"
        />
        <circle cx="6" cy="9" r="2" fill="currentColor" fillOpacity="0.7" />
        <circle cx="30" cy="9" r="2" fill="currentColor" fillOpacity="0.7" />
      </svg>
      <div className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#C99E52]" />
    </div>
  );
}

export function OliveSprigAccent({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 38C28 32 54 22 108 10"
        stroke="#5F7363"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M28 31C22 21 24 14 33 11C36 20 34 27 28 31Z"
        fill="#4A5D4E"
        fillOpacity="0.82"
      />
      <path
        d="M52 24C48 13 52 7 62 6C63 15 59 21 52 24Z"
        fill="#5F7363"
        fillOpacity="0.82"
      />
      <path
        d="M78 17C76 8 81 3 90 3C90 11 85 16 78 17Z"
        fill="#4A5D4E"
        fillOpacity="0.85"
      />
      <path
        d="M44 26C52 34 59 35 64 29C58 23 51 22 44 26Z"
        fill="#5F7363"
        fillOpacity="0.72"
      />
      <path
        d="M72 19C80 27 87 27 92 21C86 15 79 15 72 19Z"
        fill="#4A5D4E"
        fillOpacity="0.78"
      />
      <circle cx="96" cy="24" r="2.4" fill="#C99E52" />
      <circle cx="104" cy="18" r="2" fill="#DFBE7A" />
      <circle cx="66" cy="36" r="2.2" fill="#C99E52" />
    </svg>
  );
}

export function IslamicLanternIcon({ className = 'w-6 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="0" x2="18" y2="10" stroke="#C99E52" strokeWidth="1.4" />
      <circle cx="18" cy="12" r="2.5" stroke="#C99E52" strokeWidth="1.2" />
      <path
        d="M11 22C11 17 18 14 18 14C18 14 25 17 25 22H11Z"
        fill="#C99E52"
        fillOpacity="0.28"
        stroke="#C99E52"
        strokeWidth="1.3"
      />
      <path
        d="M9 22H27L25 46H11L9 22Z"
        fill="#FAF5EA"
        fillOpacity="0.85"
        stroke="#C99E52"
        strokeWidth="1.4"
      />
      <path
        d="M14 44V29C14 26.5 18 24.5 18 24.5C18 24.5 22 26.5 22 29V44"
        fill="#DFBE7A"
        fillOpacity="0.45"
        stroke="#B4843E"
        strokeWidth="1.1"
      />
      <path
        d="M11 46H25L18 55L11 46Z"
        fill="#C99E52"
        fillOpacity="0.35"
        stroke="#C99E52"
        strokeWidth="1.3"
      />
      <circle cx="18" cy="58" r="1.8" fill="#C99E52" />
    </svg>
  );
}

export function MosqueWaveFooter() {
  return (
    <div className="relative w-full overflow-hidden select-none pointer-events-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
        preserveAspectRatio="none"
      >
        {/* Soft misty mosque silhouette echoing the attached artwork */}
        <g opacity="0.28" fill="#6F808B">
          {/* Center main dome */}
          <path d="M645 148C645 96 680 65 720 65C760 65 795 96 795 148H645Z" />
          <rect x="718" y="47" width="4" height="20" />
          <circle cx="720" cy="44" r="4" />
          {/* Side domes */}
          <path d="M555 154C555 118 580 96 608 96C636 96 661 118 661 154H555Z" />
          <path d="M779 154C779 118 804 96 832 96C860 96 885 118 885 154H779Z" />
          {/* Minarets */}
          <rect x="520" y="72" width="14" height="86" />
          <path d="M518 72C518 62 527 54 527 54C527 54 536 62 536 72H518Z" />
          <rect x="906" y="72" width="14" height="86" />
          <path d="M904 72C904 62 913 54 913 54C913 54 922 62 922 72H904Z" />
          {/* Distant smaller domes */}
          <path d="M420 162C420 135 442 118 468 118C494 118 516 135 516 162H420Z" />
          <path d="M924 162C924 135 946 118 972 118C998 118 1020 135 1020 162H924Z" />
        </g>

        {/* Gold wave line */}
        <path
          d="M0 156C220 112 420 190 720 154C1020 118 1220 184 1440 144"
          stroke="#C99E52"
          strokeWidth="3"
        />
        {/* Deep Midnight Navy wave */}
        <path
          d="M0 164C220 120 420 198 720 162C1020 126 1220 192 1440 152V210H0V164Z"
          fill="#0F273B"
        />
        <path
          d="M0 176C260 142 460 206 740 174C1020 142 1240 202 1440 168"
          stroke="#DFBE7A"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
