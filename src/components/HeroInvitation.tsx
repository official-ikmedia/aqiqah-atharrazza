import { useState } from 'react';
import { InvitationData } from '../types/invitation';
import { GoldArchDivider, IslamicLanternIcon } from './Ornaments';
import { SectionReveal } from './SectionReveal';

interface HeroInvitationProps {
  data: InvitationData;
}

export function HeroInvitation({ data }: HeroInvitationProps) {
  const [imgError, setImgError] = useState(false);
  const artworkSrc = `${import.meta.env.BASE_URL}assets/aistudio/Gemini_Generated_Image_cks3srcks3srcks3_0ce57caa.jpeg`;

  return (
    <section id="sampul" className="w-full bg-[#FAF5EA]">
      <SectionReveal sectionId="sampul">
      {/* Full-bleed edge-to-edge top image banner without left/right margins or borders */}
      <div className="relative w-full min-h-[440px] sm:min-h-[520px] lg:min-h-[580px] overflow-hidden bg-[#FAF5EA]">
        {!imgError ? (
          <img
            src={artworkSrc}
            alt="Ilustrasi bingkai Islami dengan dedaunan zaitun, lentera emas, dan siluet masjid di atas awan"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        ) : (
          <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#FAF5EA] via-[#F2E8D5] to-[#0F273B]/15" />
        )}

        {/* Center radial parchment wash for readable ceremonial typography */}
        <div
          className="relative z-10 w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[580px] flex flex-col items-center justify-center text-center px-5 sm:px-6 py-14 sm:py-16"
          style={{
            background:
              'radial-gradient(circle at center, rgba(250, 245, 234, 0.92) 0%, rgba(250, 245, 234, 0.72) 52%, rgba(250, 245, 234, 0.18) 88%)',
          }}
        >
          <IslamicLanternIcon className="w-6 h-10 mb-3" />

          <p className="text-xs uppercase tracking-[0.24em] text-[#4A5D4E] font-semibold mb-5">
            Undangan Tasyakuran Aqiqah
          </p>

          <div className="max-w-2xl mx-auto">
            <p className="font-arabic text-2xl sm:text-3xl text-[#936829] mb-4">
              اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ
            </p>
            <p className="text-sm sm:text-base text-[#2F3E46] leading-relaxed">
              {data.openingGreeting} {data.invitationBody}
            </p>
          </div>

          <div className="mt-7 w-full max-w-md">
            <GoldArchDivider />
          </div>
        </div>
      </div>
      </SectionReveal>
    </section>
  );
}
