import { useEffect, useState } from 'react';
import { Baby, BookOpen, Calendar, Home, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { triggerSectionFocusAnimation } from './SectionReveal';

interface MobileBottomNavProps {
  visible: boolean;
}

const NAV_ITEMS = [
  { id: 'sampul', label: 'Home', Icon: Home },
  { id: 'profil', label: 'Profil', Icon: Baby },
  { id: 'doa', label: 'Doa', Icon: BookOpen },
  { id: 'acara', label: 'Acara', Icon: Calendar },
  { id: 'rsvp', label: 'RSVP', Icon: Send },
] as const;

export function MobileBottomNav({ visible }: MobileBottomNavProps) {
  const [activeId, setActiveId] = useState<string>('sampul');

  useEffect(() => {
    if (!visible) return;

    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target?.id) {
          setActiveId(visibleEntry.target.id);
        }
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visible]);

  if (!visible) return null;

  const handleNavigate = (id: string) => {
    setActiveId(id);
    triggerSectionFocusAnimation(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Navigasi Cepat Seluler"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0F273B] border-t border-[#C99E52]/50 shadow-[0_-8px_28px_rgba(9,25,38,0.4)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 transition-colors whitespace-nowrap active:scale-95 ${
                isActive
                  ? 'text-[#DFBE7A]'
                  : 'text-[#FAF5EA]/80 hover:text-[#FAF5EA]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active-bar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[#DFBE7A]"
                />
              )}
              <motion.span
                animate={{ scale: isActive ? 1.12 : 1, y: isActive ? -1 : 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex"
              >
                <Icon className="w-4 h-4 shrink-0" />
              </motion.span>
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}
