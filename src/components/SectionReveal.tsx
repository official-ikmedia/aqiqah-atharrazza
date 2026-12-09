import { ReactNode, useEffect } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';

interface SectionRevealProps {
  sectionId: string;
  children: ReactNode;
  className?: string;
}

export function triggerSectionFocusAnimation(sectionId: string): void {
  window.dispatchEvent(new CustomEvent('aqiqah-section-focus', { detail: sectionId }));
}

export function SectionReveal({ sectionId, children, className = '' }: SectionRevealProps) {
  const [scope, animate] = useAnimate();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleFocus = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== sectionId || !scope.current || shouldReduceMotion) {
        return;
      }

      window.setTimeout(() => {
        if (!scope.current) return;
        animate(
          scope.current,
          {
            opacity: [0.45, 1],
            y: [20, 0],
            scale: [0.97, 1],
          },
          {
            duration: 0.55,
            ease: [0.16, 1, 0.3, 1],
          }
        );
      }, 140);
    };

    window.addEventListener('aqiqah-section-focus', handleFocus);
    return () => window.removeEventListener('aqiqah-section-focus', handleFocus);
  }, [animate, scope, sectionId, shouldReduceMotion]);

  return (
    <motion.div
      ref={scope}
      initial={shouldReduceMotion ? false : { opacity: 0.85, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
