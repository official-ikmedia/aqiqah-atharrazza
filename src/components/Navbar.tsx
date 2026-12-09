import { motion } from 'motion/react';
import { InvitationData } from '../types/invitation';
import { triggerSectionFocusAnimation } from './SectionReveal';

interface NavbarProps {
  data: InvitationData;
  visible: boolean;
}

export function Navbar({ data, visible }: NavbarProps) {
  if (!visible) return null;

  const handleNavClick = (id: string) => {
    triggerSectionFocusAnimation(id);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="hidden lg:block fixed top-0 inset-x-0 z-40 bg-[#FAF5EA]/92 backdrop-blur-md border-b border-[#C99E52]/25"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#sampul"
          onClick={() => handleNavClick('sampul')}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#0F273B] whitespace-nowrap shrink-0"
        >
          Aqiqah {data.babyNickname}
        </a>

        <nav
          aria-label="Navigasi Undangan"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D4C53]"
        >
          <a
            href="#profil"
            onClick={() => handleNavClick('profil')}
            className="hover:text-[#0F273B] hover:underline decoration-[#C99E52] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Profil Bayi
          </a>
          <a
            href="#doa"
            onClick={() => handleNavClick('doa')}
            className="hover:text-[#0F273B] hover:underline decoration-[#C99E52] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Doa Aqiqah
          </a>
          <a
            href="#acara"
            onClick={() => handleNavClick('acara')}
            className="hover:text-[#0F273B] hover:underline decoration-[#C99E52] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Waktu &amp; Lokasi
          </a>
          <a
            href="#rsvp"
            onClick={() => handleNavClick('rsvp')}
            className="hover:text-[#0F273B] hover:underline decoration-[#C99E52] underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ucapan &amp; RSVP
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="#rsvp"
            onClick={() => handleNavClick('rsvp')}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] border border-[#C99E52]/40 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
          >
            Konfirmasi Hadir
          </a>
        </div>
      </div>
    </motion.header>
  );
}
