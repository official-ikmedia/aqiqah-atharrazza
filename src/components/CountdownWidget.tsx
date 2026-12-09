import { useEffect, useState } from 'react';
import { CalendarPlus, Clock } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { downloadInvitationICS } from '../utils/calendar';

interface CountdownWidgetProps {
  data: InvitationData;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'ongoing' | 'finished';
}

export function getCountdownState(targetISO: string): CountdownState {
  const targetMs = new Date(targetISO).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'upcoming' };
  }

  const diff = targetMs - Date.now();
  const fourHoursMs = 4 * 60 * 60 * 1000;

  if (diff <= -fourHoursMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'finished' };
  }
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'ongoing' };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, status: 'upcoming' };
}

export function CountdownWidget({ data }: CountdownWidgetProps) {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    getCountdownState(data.eventDateISO)
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setCountdown(getCountdownState(data.eventDateISO));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownState(data.eventDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.eventDateISO]);

  const handleSaveReminder = () => {
    downloadInvitationICS(data);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const units = [
    { label: 'Hari', value: countdown.days },
    { label: 'Jam', value: countdown.hours },
    { label: 'Menit', value: countdown.minutes },
    { label: 'Detik', value: countdown.seconds },
  ];

  return (
    <div className="relative bg-[#0F273B] text-[#FAF5EA] rounded-2xl border border-[#C99E52]/55 shadow-[0_22px_50px_-24px_rgba(15,39,59,0.45)] p-6 sm:p-9 overflow-hidden">
      {/* Subtle inner gold hairline frame */}
      <div
        className="pointer-events-none absolute inset-3 rounded-xl border border-[#C99E52]/25"
        aria-hidden="true"
      />

      {/* Ornamental corner diamonds */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute top-4 left-4 text-[#DFBE7A]/55"
        aria-hidden="true"
      >
        <path d="M2 10L10 2L18 10L10 18L2 10Z" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute top-4 right-4 text-[#DFBE7A]/55"
        aria-hidden="true"
      >
        <path d="M2 10L10 2L18 10L10 18L2 10Z" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center gap-2 text-xs uppercase tracking-[0.22em] text-[#DFBE7A] font-medium mb-2">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Hitung Mundur Menuju Hari H</span>
        </div>

        <p className="font-serif text-lg sm:text-xl text-[#F2E8D5] mb-6">
          {data.eventDateDisplay} · {data.eventTimeDisplay}
        </p>

        {countdown.status === 'upcoming' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-7">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="bg-[#173752]/85 border border-[#C99E52]/35 rounded-xl py-5 px-3 sm:py-7 sm:px-4"
              >
                <p className="font-serif text-5xl sm:text-6xl lg:text-[4rem] font-semibold text-[#FAF5EA] tabular-nums leading-none tracking-tight">
                  {String(unit.value).padStart(2, '0')}
                </p>
                <div className="w-10 h-px bg-[#C99E52]/45 mx-auto my-3" />
                <p className="text-xs uppercase tracking-[0.2em] text-[#DFBE7A] font-medium">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>
        ) : countdown.status === 'ongoing' ? (
          <div className="py-6 px-5 mb-6 bg-[#173752]/80 border border-[#C99E52]/40 rounded-xl">
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#DFBE7A] mb-1">
              Hari Bahagia Telah Tiba
            </p>
            <p className="text-sm text-[#FAF5EA]/85">
              Acara Tasyakuran Aqiqah {data.babyNickname} sedang berlangsung hari ini.
            </p>
          </div>
        ) : (
          <div className="py-6 px-5 mb-6 bg-[#173752]/80 border border-[#C99E52]/40 rounded-xl">
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#DFBE7A] mb-1">
              Alhamdulillah, Acara Telah Terlaksana
            </p>
            <p className="text-sm text-[#FAF5EA]/85">
              Terima kasih atas doa restu dan kehadiran Bapak/Ibu/Saudara/i.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleSaveReminder}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0F273B] bg-[#DFBE7A] hover:bg-[#C99E52] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF5EA]"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>
              {savedNotice ? 'Pengingat Kalender (.ics) Diunduh' : 'Ingatkan Saya di Kalender'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
