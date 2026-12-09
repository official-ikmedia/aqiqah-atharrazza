import { FormEvent, useState } from 'react';
import { Check, Copy, Gift, Send } from 'lucide-react';
import { AttendanceStatus, GuestWish, InvitationData } from '../types/invitation';
import { formatWhatsAppNumber } from '../utils/calendar';
import { GiftProviderLogo } from './GiftLogos';
import { QrisGiftCard } from './QrisGiftCard';
import { SectionReveal } from './SectionReveal';

interface RsvpWishesSectionProps {
  data: InvitationData;
  wishes: GuestWish[];
  wishesLoading?: boolean;
  onAddWish: (wish: Omit<GuestWish, 'id' | 'createdAt'>) => Promise<void>;
  defaultGuestName: string;
}

const ATTENDANCE_OPTIONS: AttendanceStatus[] = [
  'Hadir',
  'InsyaAllah Hadir',
  'Berhalangan',
];

function formatWishDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function RsvpWishesSection({
  data,
  wishes,
  wishesLoading = false,
  onAddWish,
  defaultGuestName,
}: RsvpWishesSectionProps) {
  const initialName =
    defaultGuestName === 'Bapak/Ibu/Saudara/i & Keluarga' ? '' : defaultGuestName;
  const [name, setName] = useState(initialName);
  const [attendance, setAttendance] = useState<AttendanceStatus>('Hadir');
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedMsg) {
      setFormError('Mohon lengkapi nama serta ucapan doa terlebih dahulu.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      await onAddWish({
        name: trimmedName,
        attendance,
        guestsCount: attendance === 'Berhalangan' ? 0 : guestsCount,
        message: trimmedMsg,
      });

      setMessage('');
      setSubmittedNotice(true);
      window.setTimeout(() => setSubmittedNotice(false), 4500);
    } catch {
      setFormError('Gagal mengirim ucapan. Periksa koneksi internet Anda lalu coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappRsvpUrl = (() => {
    const cleanPhone = formatWhatsAppNumber(data.whatsappNumber);
    const guestLabel = name.trim() || defaultGuestName;
    const text = [
      `Assalamu'alaikum Bapak ${data.fatherName} & Ibu ${data.motherName},`,
      `Saya *${guestLabel}* mengonfirmasi untuk acara Aqiqah *${data.babyFullName}*:`,
      `Status Kehadiran: *${attendance}*${attendance !== 'Berhalangan' ? ` (${guestsCount} orang)` : ''}`,
      message.trim() ? `Doa & Ucapan: "${message.trim()}"` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  })();

  const handleCopyAccount = async (id: string, accountNumber: string) => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ''));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopiedId(null);
    }
  };

  const activeGiftAccounts = data.giftAccounts.filter((acc) => acc.enabled);

  return (
    <section id="rsvp" className="py-16 sm:py-24 bg-[#F5ECDC]/65 border-t border-[#C99E52]/25">
      <SectionReveal sectionId="rsvp" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#4A5D4E] font-semibold mb-3">
            Konfirmasi &amp; Doa
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F273B] mb-3">
            Ucapan &amp; Konfirmasi Kehadiran
          </h2>
          <p className="text-sm sm:text-base text-[#3D4C53] leading-relaxed">
            Doa terbaik dari Bapak/Ibu/Saudara/i merupakan kado terindah bagi pertumbuhan putra kami.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* RSVP Form */}
          <div className="lg:col-span-5 bg-[#0F273B] text-[#FAF5EA] border border-[#C99E52]/50 rounded-2xl p-6 sm:p-8 shadow-[0_18px_40px_-20px_rgba(9,25,38,0.45)]">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-xs uppercase tracking-[0.14em] text-[#DFBE7A] font-semibold mb-2"
                >
                  Nama Bapak / Ibu / Saudara/i
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bapak Ahmad & Keluarga"
                  className="w-full px-4 py-2.5 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/45 bg-[#173752] border border-[#C99E52]/40 rounded-lg focus:outline-none focus:border-[#DFBE7A]"
                />
              </div>

              <div>
                <span className="block text-xs uppercase tracking-[0.14em] text-[#DFBE7A] font-semibold mb-2">
                  Konfirmasi Kehadiran
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#091926] border border-[#C99E52]/25 rounded-lg">
                  {ATTENDANCE_OPTIONS.map((option) => {
                    const active = attendance === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setAttendance(option)}
                        className={`px-2 py-2 text-xs font-medium rounded-md transition-colors truncate ${
                          active
                            ? 'bg-[#DFBE7A] text-[#0F273B] font-semibold'
                            : 'text-[#FAF5EA]/80 hover:text-[#FAF5EA]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {attendance !== 'Berhalangan' && (
                <div>
                  <label
                    htmlFor="rsvp-guests"
                    className="block text-xs uppercase tracking-[0.14em] text-[#DFBE7A] font-semibold mb-2"
                  >
                    Perkiraan Jumlah Tamu
                  </label>
                  <select
                    id="rsvp-guests"
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 text-sm text-[#FAF5EA] bg-[#173752] border border-[#C99E52]/40 rounded-lg focus:outline-none focus:border-[#DFBE7A] tabular-nums"
                  >
                    {[1, 2, 3, 4, 5].map((count) => (
                      <option key={count} value={count}>
                        {count} Orang
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-xs uppercase tracking-[0.14em] text-[#DFBE7A] font-semibold mb-2"
                >
                  Ucapan &amp; Doa untuk {data.babyNickname}
                </label>
                <textarea
                  id="rsvp-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan doa terbaik Anda untuk buah hati kami..."
                  className="w-full px-4 py-2.5 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/45 bg-[#173752] border border-[#C99E52]/40 rounded-lg focus:outline-none focus:border-[#DFBE7A] resize-y"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                  {formError}
                </p>
              )}

              {submittedNotice && (
                <p role="status" className="text-xs font-medium text-[#DFBE7A]">
                  Terima kasih, ucapan &amp; konfirmasi Anda telah tersimpan secara online.
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F273B] bg-[#DFBE7A] hover:bg-[#C99E52] disabled:opacity-65 disabled:cursor-not-allowed rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF5EA]"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Mengirim Ucapan...' : 'Kirim Ucapan & RSVP'}</span>
                </button>

                {data.whatsappNumber.trim() !== '' && (
                  <a
                    href={whatsappRsvpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF5EA] bg-[#173752] hover:bg-[#254B6B] border border-[#C99E52]/45 rounded-lg transition-colors"
                  >
                    <span>Kirim Konfirmasi Langsung via WhatsApp</span>
                  </a>
                )}
              </div>
            </form>
          </div>

          {/* Wishes Feed */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#C99E52]/35 pb-3">
              <h3 className="font-serif text-2xl font-semibold text-[#0F273B]">
                Doa dari Tamu Undangan
              </h3>
              <span className="text-xs text-[#5F7363] font-medium tabular-nums">
                {wishes.length} Ucapan
              </span>
            </div>

            {wishesLoading ? (
              <div className="bg-[#FDFBF6] border border-[#C99E52]/30 rounded-xl p-8 space-y-3">
                <div className="h-4 w-36 bg-[#E5D4B7]/60 rounded" />
                <div className="h-3 w-full bg-[#E5D4B7]/45 rounded" />
                <div className="h-3 w-4/5 bg-[#E5D4B7]/45 rounded" />
              </div>
            ) : wishes.length === 0 ? (
              <div className="bg-[#FDFBF6] border border-[#C99E52]/30 rounded-xl p-8 text-center">
                <p className="text-sm text-[#3D4C53]">
                  Belum ada ucapan tertulis. Jadilah yang pertama mengirimkan doa untuk {data.babyNickname}.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#C99E52]/25 bg-[#FDFBF6] border border-[#C99E52]/35 rounded-2xl px-6 sm:px-8 max-h-[520px] overflow-y-auto">
                {wishes.map((wish) => (
                  <article key={wish.id} className="py-5 first:pt-6 last:pb-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <h4 className="font-serif text-xl font-semibold text-[#0F273B]">
                        {wish.name}
                      </h4>
                      <div className="text-xs text-[#5F7363] flex items-center gap-2 tabular-nums">
                        <span>{wish.attendance}</span>
                        {wish.guestsCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{wish.guestsCount} tamu</span>
                          </>
                        )}
                        {wish.createdAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatWishDate(wish.createdAt)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#2F3E46] leading-relaxed">{wish.message}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tanda Terima Kasih: Bank BRI, Bank Sulselbar, DANA, dan QRIS */}
        {data.showGiftSection && (activeGiftAccounts.length > 0 || data.qrisEnabled !== false) && (
          <div className="mt-16">
            <div className="text-center max-w-xl mx-auto mb-8">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F2E8D5] text-[#936829] mb-3">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-3xl font-semibold text-[#0F273B] mb-2">
                Tanda Terima Kasih
              </h3>
              <p className="text-sm text-[#3D4C53] leading-relaxed">
                Doa restu Bapak/Ibu/Saudara/i sudah sangat berarti bagi kami. Apabila berkehendak menyampaikan tanda kasih, dapat melalui rekening berikut:
              </p>
            </div>

            {activeGiftAccounts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {activeGiftAccounts.map((acc) => {
                  const isCopied = copiedId === acc.id;
                  return (
                    <div
                      key={acc.id}
                      className="bg-[#FDFBF6] border border-[#C99E52]/40 rounded-2xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="pb-4 border-b border-[#C99E52]/25 mb-4">
                          <GiftProviderLogo provider={acc.provider} />
                        </div>

                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F7363] font-semibold mb-1">
                          {acc.provider === 'dana' ? 'Nomor Akun DANA' : 'Nomor Rekening'}
                        </p>
                        <p className="font-serif text-2xl font-semibold text-[#0F273B] tracking-wide tabular-nums mb-1.5">
                          {acc.accountNumber}
                        </p>
                        <p className="text-sm text-[#3D4C53]">a.n. {acc.accountHolder}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                        className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] border border-[#C99E52]/45 rounded-lg transition-colors whitespace-nowrap"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4 text-[#DFBE7A]" />
                            <span>Nomor Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Salin Nomor</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {data.qrisEnabled !== false && <QrisGiftCard data={data} />}
          </div>
        )}
      </SectionReveal>
    </section>
  );
}
