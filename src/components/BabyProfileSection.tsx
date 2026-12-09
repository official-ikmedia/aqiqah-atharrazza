import { InvitationData } from '../types/invitation';
import { GoldArchDivider, OliveSprigAccent } from './Ornaments';
import { SectionReveal } from './SectionReveal';

interface BabyProfileSectionProps {
  data: InvitationData;
}

export function BabyProfileSection({ data }: BabyProfileSectionProps) {
  return (
    <>
      <section id="profil" className="py-16 sm:py-24 bg-[#FAF5EA]">
        <SectionReveal sectionId="profil" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-4">
            <OliveSprigAccent className="w-28 h-11" />
          </div>

          <p className="text-xs uppercase tracking-[0.22em] text-[#4A5D4E] font-semibold mb-3">
            Profil Buah Hati
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#0F273B] leading-tight mb-3">
            {data.babyFullName}
          </h2>
          <p className="text-sm sm:text-base text-[#936829] font-medium mb-8">
            {data.babyGenderLabel} dari {data.fatherName} &amp; {data.motherName}
          </p>

          {/* Meaning of the Name framed cleanly with top/bottom gold hairlines */}
          <div className="max-w-2xl mx-auto border-y border-[#C99E52]/40 py-7 px-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#4A5D4E] font-semibold mb-2.5">
              Makna Nama
            </p>
            <p className="font-serif italic text-[1.125rem] text-[#122B40] leading-relaxed">
              &ldquo;{data.nameMeaning}&rdquo;
            </p>
          </div>
        </SectionReveal>
      </section>

      {/* Deep Midnight Navy Ceremonial Prayer Band matching artwork corner & bottom wave */}
      <section
        id="doa"
        className="relative bg-[#0F273B] text-[#FAF5EA] py-16 sm:py-20 border-y border-[#C99E52]/50 overflow-hidden"
      >
        {/* Subtle geometric gold lattice accent in top right corner */}
        <div
          className="absolute top-0 right-0 w-48 h-48 opacity-15 pointer-events-none"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #DFBE7A 1px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />

        <SectionReveal sectionId="doa" className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs uppercase tracking-[0.24em] text-[#DFBE7A] font-medium mb-5">
            Doa Keberkahan Aqiqah
          </p>

          <p className="font-arabic text-2xl sm:text-3xl lg:text-[2rem] text-[#FAF5EA] leading-[2.1] mb-6">
            بَارَكَ اللهُ لَكَ فِي الْمَوْهُوْبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ
          </p>

          <GoldArchDivider />

          <p className="font-serif italic text-[1.125rem] text-[#F2E8D5] leading-relaxed max-w-2xl mx-auto tracking-[0.01em] mb-4">
            &ldquo;Semoga Allah memberkahimu atas anak yang diberikan kepadamu, semoga engkau bersyukur kepada Sang Pemberi, semoga ia mencapai usia dewasa, dan semoga engkau dikaruniai baktinya.&rdquo;
          </p>

          <p className="text-xs tracking-[0.14em] uppercase text-[#DFBE7A]/85">
            Doa Ulama Salaf · Imam Al-Nawawi (Al-Adzkar)
          </p>
        </SectionReveal>
      </section>
    </>
  );
}
