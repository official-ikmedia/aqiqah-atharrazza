import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { InvitationData } from '../types/invitation';
import { getCountdownState } from './CountdownWidget';
import { IslamicLanternIcon } from './Ornaments';

interface OpeningCoverProps {
  data: InvitationData;
  guestName: string;
  onOpen: (targetId?: string) => void;
}

export function OpeningCover({ data, guestName, onOpen }: OpeningCoverProps) {
  const [imgError, setImgError] = useState(false);
  const [countdown, setCountdown] = useState(() => getCountdownState(data.eventDateISO));
  const artworkSrc = `${import.meta.env.BASE_URL}assets/aistudio/Gemini_Generated_Image_cks3srcks3srcks3_0ce57caa.jpeg`;

  useEffect(() => {
    setCountdown(getCountdownState(data.eventDateISO));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownState(data.eventDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.eventDateISO]);

  const countdownUnits = [
    { label: 'Hari', value: countdown.days },
    { label: 'Jam', value: countdown.hours },
    { label: 'Menit', value: countdown.minutes },
    { label: 'Detik', value: countdown.seconds },
  ];

  return (
    <section
      aria-label="Sampul Pembuka Undangan"
      className="relative min-h-[100dvh] w-full flex items-center justify-center overflow-hidden bg-[#FAF5EA]"
    >
      {/* Full-bleed edge-to-edge background artwork without left/right borders */}
      {!imgError ? (
        <img
          src={artworkSrc}
          alt="Ilustrasi bingkai Islami dengan dedaunan zaitun, lentera emas, dan siluet masjid di atas awan"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      ) : (
        <div
          className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#FAF5EA] via-[#F2E8D5] to-[#0F273B]/20"
          aria-hidden="true"
        />
      )}

      {/* Soft radial parchment veil so foreground card and typography remain crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at center, rgba(250, 245, 234, 0.88) 0%, rgba(250, 245, 234, 0.68) 48%, rgba(250, 245, 234, 0.28) 100%)',
        }}
      />

      {/* Foreground Cover Content: Guest Greeting, Large Countdown & Buka Undangan CTA */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-xl mx-auto px-5 py-10 text-center"
      >
        <div className="flex justify-center mb-3">
          <IslamicLanternIcon className="w-6 h-10" />
        </div>

        <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#4A5D4E] font-semibold mb-2">
          Undangan Tasyakuran Aqiqah
        </p>

        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#0F273B] leading-[1.1] tracking-tight mb-6">
          {data.babyFullName}
        </h1>

        {/* Guest Card Front & Center */}
        <div className="bg-[#FDFBF6]/95 backdrop-blur-xs border border-[#C99E52]/50 rounded-2xl p-6 sm:p-7 shadow-[0_18px_45px_-18px_rgba(15,39,59,0.22)] text-center mb-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#936829] font-semibold mb-1.5">
            Kepada Yang Terhormat
          </p>
          <p className="font-serif text-2xl sm:text-[1.85rem] font-semibold text-[#0F273B] leading-snug">
            {guestName}
          </p>
        </div>

        {/* Large Prominent Countdown on Opening Cover */}
        {countdown.status === 'upcoming' && (
          <div className="bg-[#0F273B] text-[#FAF5EA] border border-[#C99E52]/55 rounded-2xl p-4 sm:p-5 mb-6 shadow-[0_18px_40px_-18px_rgba(15,39,59,0.45)]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#DFBE7A] font-medium mb-3">
              Menuju Hari H Tasyakuran
            </p>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="bg-[#173752]/85 border border-[#C99E52]/35 rounded-xl py-3 px-1.5 sm:py-4 sm:px-2"
                >
                  <p className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF5EA] tabular-nums leading-none">
                    {String(unit.value).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#DFBE7A] font-medium mt-2">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:items-center sm:justify-center sm:gap-3">
          <button
            type="button"
            onClick={() => onOpen('sampul')}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 px-3 sm:px-7 py-3.5 text-xs sm:text-sm font-semibold text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] active:scale-[0.98] border border-[#C99E52]/55 rounded-xl transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
          >
            <span>Buka Undangan</span>
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpen('rsvp')}
            className="inline-flex items-center justify-center px-3 sm:px-6 py-3.5 text-xs sm:text-sm font-semibold text-[#0F273B] bg-[#FDFBF6]/90 hover:bg-[#F2E8D5] active:scale-[0.98] border border-[#C99E52]/55 rounded-xl transition-all duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
          >
            Kirim Doa &amp; RSVP
          </button>
        </div>
      </motion.div>
    </section>
  );
}
