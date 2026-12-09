import { useState } from 'react';
import { Calendar, CalendarPlus, Clock, ExternalLink, MapPin } from 'lucide-react';
import { InvitationData } from '../types/invitation';
import { downloadInvitationICS } from '../utils/calendar';
import { SectionReveal } from './SectionReveal';

interface EventDetailsSectionProps {
  data: InvitationData;
}

export function EventDetailsSection({ data }: EventDetailsSectionProps) {
  const [calendarSaved, setCalendarSaved] = useState(false);

  const handleSaveCalendar = () => {
    downloadInvitationICS(data);
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 3000);
  };

  return (
    <section id="acara" className="py-16 sm:py-24 bg-[#FAF5EA]">
      <SectionReveal sectionId="acara" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4A5D4E] font-semibold mb-3">
            Rangkaian Acara
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F273B] mb-3">
            {data.eventTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#3D4C53] leading-relaxed">
            Dengan penuh rasa syukur, kami menantikan kehadiran serta doa restu Bapak/Ibu/Saudara/i pada waktu dan tempat berikut.
          </p>
        </div>

        {/* Two-column Schedule & Location Card */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Date & Time Panel */}
          <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#936829] font-semibold mb-5">
                Waktu Pelaksanaan
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Calendar className="w-5 h-5 text-[#B4843E] mt-1 shrink-0" />
                  <div>
                    <p className="font-serif text-2xl font-semibold text-[#0F273B]">
                      {data.eventDateDisplay}
                    </p>
                    <p className="text-sm text-[#4A5D4E] mt-0.5">{data.hijriDateDisplay}</p>
                  </div>
                </div>

                <div className="h-px bg-[#C99E52]/25" />

                <div className="flex items-start gap-4">
                  <Clock className="w-5 h-5 text-[#B4843E] mt-1 shrink-0" />
                  <div>
                    <p className="font-serif text-xl font-semibold text-[#0F273B] tabular-nums">
                      {data.eventTimeDisplay}
                    </p>
                    <p className="text-sm text-[#3D4C53] mt-1">
                      Pembacaan doa, marhaban / pencukuran rambut, dan ramah tamah.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#C99E52]/25">
              <button
                type="button"
                onClick={handleSaveCalendar}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-[#0F273B] bg-[#F2E8D5] hover:bg-[#E5D4B7] border border-[#C99E52]/45 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
              >
                <CalendarPlus className="w-4 h-4 text-[#936829]" />
                <span>
                  {calendarSaved ? 'File Kalender (.ics) Diunduh' : 'Simpan ke Kalender'}
                </span>
              </button>
            </div>
          </div>

          {/* Venue & Map Panel */}
          <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#936829] font-semibold mb-5">
                Lokasi Acara
              </p>

              <div className="flex items-start gap-4 mb-6">
                <MapPin className="w-5 h-5 text-[#B4843E] mt-1 shrink-0" />
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#0F273B] mb-2">
                    {data.venueName}
                  </p>
                  <p className="text-sm sm:text-base text-[#3D4C53] leading-relaxed">
                    {data.venueAddress}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[#C99E52]/25 flex flex-wrap items-center gap-3">
              <a
                href={data.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-2.5 text-sm font-semibold text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] border border-[#C99E52]/50 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
              >
                <span>Buka Petunjuk Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
