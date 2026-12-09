import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogIn,
  LogOut,
  MessageSquareHeart,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Share2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { AttendanceStatus, GuestWish, InvitationData } from '../types/invitation';

interface AdminDashboardProps {
  data: InvitationData;
  wishes: GuestWish[];
  wishesLoading?: boolean;
  authUserEmail?: string | null;
  isAdminUser: boolean;
  authLoading: boolean;
  authErrorMessage?: string;
  cloudSaveStatus: 'idle' | 'saving' | 'saved' | 'error';
  cloudErrorMessage?: string;
  onUpdate: (updated: InvitationData) => void;
  onReset: () => void;
  onDeleteWish: (id: string) => Promise<void>;
  onOpenGuestPreview: () => void;
  onSignInAdmin: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveSettingsToCloud: () => Promise<void>;
}

type DashboardSection = 'overview' | 'edit' | 'guest-link' | 'deploy';
type AttendanceFilter = 'Semua' | AttendanceStatus;

function getCleanInvitationBaseUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://undangan-aqiqah-anda.github.io/';
  }
  const url = new URL(window.location.href);
  url.searchParams.delete('dashboard');
  url.searchParams.delete('admin');
  url.searchParams.delete('mode');
  url.searchParams.delete('to');
  url.searchParams.delete('kepada');
  url.searchParams.delete('tamu');
  url.hash = '';
  return url.toString();
}

function sanitizeBaseUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.delete('dashboard');
    parsed.searchParams.delete('admin');
    parsed.searchParams.delete('mode');
    parsed.hash = '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

export function AdminDashboard({
  data,
  wishes,
  wishesLoading = false,
  authUserEmail,
  isAdminUser,
  authLoading,
  authErrorMessage,
  cloudSaveStatus,
  cloudErrorMessage,
  onUpdate,
  onReset,
  onDeleteWish,
  onOpenGuestPreview,
  onSignInAdmin,
  onSignOut,
  onSaveSettingsToCloud,
}: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState<AttendanceFilter>('Semua');

  const [guestInput, setGuestInput] = useState('Bapak Ahmad & Keluarga');
  const [baseUrlInput, setBaseUrlInput] = useState<string>(getCleanInvitationBaseUrl);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const stats = useMemo(() => {
    const hadir = wishes.filter((w) => w.attendance === 'Hadir').length;
    const insyaAllah = wishes.filter((w) => w.attendance === 'InsyaAllah Hadir').length;
    const berhalangan = wishes.filter((w) => w.attendance === 'Berhalangan').length;
    const estimatedGuests = wishes
      .filter((w) => w.attendance !== 'Berhalangan')
      .reduce((acc, w) => acc + (Number(w.guestsCount) || 1), 0);
    return {
      totalWishes: wishes.length,
      hadir,
      insyaAllah,
      berhalangan,
      estimatedGuests,
    };
  }, [wishes]);

  const filteredWishes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return wishes.filter((w) => {
      const matchesFilter = attendanceFilter === 'Semua' || w.attendance === attendanceFilter;
      const matchesQuery =
        !query ||
        w.name.toLowerCase().includes(query) ||
        w.message.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [wishes, searchQuery, attendanceFilter]);

  const updateField = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => {
    onUpdate({
      ...data,
      [key]: value,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const cleanBase = sanitizeBaseUrlInput(baseUrlInput) || 'https://undangan-aqiqah-anda.github.io';
  const generatedUrl = `${cleanBase}/?to=${encodeURIComponent(
    guestInput.trim() || 'Tamu Undangan'
  )}`;

  const waBroadcastText = [
    `*Assalamu'alaikum Warahmatullahi Wabarakatuh*`,
    ``,
    `Kepada Yth. *${guestInput.trim() || 'Bapak/Ibu/Saudara/i'}*,`,
    ``,
    `Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara *${data.eventTitle}* putra kami:`,
    ``,
    `*${data.babyFullName}*`,
    `${data.babyGenderLabel} dari ${data.fatherName} & ${data.motherName}`,
    ``,
    `Hari/Tanggal: ${data.eventDateDisplay} (${data.hijriDateDisplay})`,
    `Waktu: ${data.eventTimeDisplay}`,
    `Tempat: ${data.venueName}`,
    ``,
    `Informasi lengkap & konfirmasi kehadiran dapat dibuka melalui tautan berikut:`,
    `${generatedUrl}`,
    ``,
    `Atas doa restu dan kehadirannya kami ucapkan jazakumullahu khairan katsiran.`,
    `*Wassalamu'alaikum Warahmatullahi Wabarakatuh*`,
  ].join('\n');

  const handleCopy = async (text: string, type: 'link' | 'wa') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'link') {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2400);
      } else {
        setCopiedWa(true);
        window.setTimeout(() => setCopiedWa(false), 2400);
      }
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const handleDownloadConfigTS = () => {
    const fileContent = `import { GuestWish, InvitationData } from '../types/invitation';

export const DEFAULT_INVITATION: InvitationData = ${JSON.stringify(data, null, 2)};

export const DEFAULT_WISHES: GuestWish[] = ${JSON.stringify(wishes, null, 2)};
`;
    const blob = new Blob([fileContent], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'defaultInvitation.ts';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportWishesCSV = () => {
    const escapeCell = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;
    const header = ['Nama Tamu', 'Kehadiran', 'Jumlah Tamu', 'Ucapan & Doa', 'Waktu Kirim'];
    const rows = wishes.map((w) => [
      escapeCell(w.name),
      escapeCell(w.attendance),
      escapeCell(w.guestsCount),
      escapeCell(w.message),
      escapeCell(new Date(w.createdAt).toLocaleString('id-ID')),
    ]);
    const csv = [header.map(escapeCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daftar-rsvp-aqiqah-${data.babyNickname.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const navItems: {
    id: DashboardSection;
    label: string;
    Icon: typeof MessageSquareHeart;
  }[] = [
    { id: 'overview', label: 'Ringkasan & RSVP', Icon: MessageSquareHeart },
    { id: 'edit', label: 'Edit Undangan', Icon: Settings },
    { id: 'guest-link', label: 'Buat Link Tamu', Icon: Link2 },
    { id: 'deploy', label: 'Panduan Upload', Icon: UploadCloud },
  ];

  const cleanPreviewUrl = getCleanInvitationBaseUrl();

  return (
    <div className="min-h-screen bg-[#FAF5EA] text-[#122B40] flex flex-col">
      {/* Top Bar Contract: Title on left, max 2 clean actions on right */}
      <header className="sticky top-0 z-30 bg-[#0F273B] text-[#FAF5EA] border-b border-[#C99E52]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="min-w-0 flex items-center gap-3">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#FAF5EA] truncate">
              Dashboard Undangan · {data.babyNickname}
            </h1>
            {savedNotice && (
              <span className="hidden sm:inline text-xs text-[#DFBE7A] whitespace-nowrap">
                Tersimpan di browser
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenGuestPreview}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FAF5EA] bg-[#173752] hover:bg-[#254B6B] border border-[#C99E52]/35 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Undangan Tamu</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadConfigTS}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F273B] bg-[#DFBE7A] hover:bg-[#C99E52] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Config</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Sidebar Navigation (Desktop) & Horizontal Tabs (Mobile) */}
        <aside className="lg:w-64 shrink-0">
          <nav aria-label="Menu Dashboard" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-2">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors text-left whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0F273B] text-[#FAF5EA] border-[#0F273B]'
                      : 'bg-[#FDFBF6] text-[#2F3E46] border-[#C99E52]/30 hover:bg-[#F2E8D5]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-6 p-4 bg-[#FDFBF6] border border-[#C99E52]/30 rounded-xl space-y-2">
            <p className="text-xs font-semibold text-[#0F273B]">
              Akses Terpisah dari Tamu
            </p>
            <p className="text-xs text-[#4A5D4E] leading-relaxed">
              Tautan yang Anda bagikan ke tamu tidak menampilkan tombol pengaturan apa pun. Buka dashboard ini kapan saja dengan menambahkan <span className="font-mono text-[#0F273B]">?dashboard=1</span> di akhir URL situs Anda.
            </p>
            <a
              href={cleanPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#936829] hover:text-[#0F273B] pt-1"
            >
              <span>Buka tab baru tampilan tamu</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* Admin Auth & Online Database Bar */}
          <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#0F273B]">
                {isAdminUser
                  ? `Mode Admin Aktif · ${authUserEmail}`
                  : authUserEmail
                  ? `Masuk sebagai ${authUserEmail} (bukan akun admin)`
                  : 'Database Ucapan Online Aktif'}
              </p>
              <p className="text-xs text-[#4A5D4E]">
                {isAdminUser
                  ? 'Anda dapat menghapus ucapan tamu dan menyimpan perubahan undangan langsung ke server online.'
                  : 'Ucapan & RSVP dari HP tamu otomatis masuk ke sini secara real-time. Masuk sebagai Admin untuk mengelola atau menghapus data.'}
              </p>
              {authErrorMessage && (
                <p role="alert" className="text-xs font-medium text-[#7B2D26] pt-1">
                  {authErrorMessage}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {authUserEmail ? (
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F2E8D5] text-[#0F273B] border border-[#C99E52]/40 rounded-lg hover:bg-[#E5D4B7] whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignInAdmin()}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0F273B] text-[#FAF5EA] rounded-lg hover:bg-[#173752] disabled:opacity-60 whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{authLoading ? 'Memproses...' : 'Masuk Admin (Google)'}</span>
                </button>
              )}
            </div>
          </div>

          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* 4-column summary strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-4 sm:p-5">
                  <p className="text-xs text-[#4A5D4E] font-medium">Total Ucapan</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0F273B] mt-1 tabular-nums">
                    {stats.totalWishes}
                  </p>
                </div>
                <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-4 sm:p-5">
                  <p className="text-xs text-[#4A5D4E] font-medium">Konfirmasi Hadir</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0F273B] mt-1 tabular-nums">
                    {stats.hadir}
                  </p>
                </div>
                <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-4 sm:p-5">
                  <p className="text-xs text-[#4A5D4E] font-medium">InsyaAllah Hadir</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0F273B] mt-1 tabular-nums">
                    {stats.insyaAllah}
                  </p>
                </div>
                <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-4 sm:p-5">
                  <p className="text-xs text-[#4A5D4E] font-medium">Estimasi Kursi/Tamu</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-[#0F273B] mt-1 tabular-nums">
                    {stats.estimatedGuests}
                  </p>
                </div>
              </div>

              {/* Invitation quick summary */}
              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#936829]">
                    Data Aktif Saat Ini
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#0F273B]">
                    {data.babyFullName}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A5D4E]">
                    {data.babyGenderLabel} dari {data.fatherName} &amp; {data.motherName} ·{' '}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {data.eventDateDisplay}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveSection('edit')}
                    className="px-4 py-2 text-xs font-semibold bg-[#0F273B] text-[#FAF5EA] rounded-lg hover:bg-[#173752] transition-colors whitespace-nowrap"
                  >
                    Ubah Data Undangan
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('guest-link')}
                    className="px-4 py-2 text-xs font-semibold bg-[#F2E8D5] text-[#0F273B] border border-[#C99E52]/40 rounded-lg hover:bg-[#E5D4B7] transition-colors whitespace-nowrap"
                  >
                    Buat Link Tamu
                  </button>
                </div>
              </div>

              {/* Wishes & RSVP Table / Feed */}
              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-[#C99E52]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#0F273B]">
                      Daftar Ucapan &amp; Kehadiran Tamu
                    </h3>
                    <p className="text-xs text-[#4A5D4E]">
                      Tersinkron otomatis secara real-time dari semua tamu undangan
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportWishesCSV}
                      disabled={wishes.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#F2E8D5] text-[#0F273B] border border-[#C99E52]/40 rounded-lg hover:bg-[#E5D4B7] disabled:opacity-50 whitespace-nowrap"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Unduh CSV</span>
                    </button>
                  </div>
                </div>

                {/* Search & Segmented Filter Controls */}
                <div className="px-5 py-3.5 bg-[#FAF5EA]/70 border-b border-[#C99E52]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-[#4A5D4E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nama atau isi ucapan..."
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FDFBF6] border border-[#C99E52]/35 rounded-lg focus:outline-2 focus:outline-[#C99E52]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2E8D5] rounded-lg">
                    {(['Semua', 'Hadir', 'InsyaAllah Hadir', 'Berhalangan'] as const).map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setAttendanceFilter(status)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            attendanceFilter === status
                              ? 'bg-[#0F273B] text-[#FAF5EA]'
                              : 'text-[#2F3E46] hover:text-[#0F273B]'
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {wishesLoading ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-[#4A5D4E]">Memuat data ucapan dari database online...</p>
                  </div>
                ) : filteredWishes.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-sm font-medium text-[#0F273B]">
                      Belum ada data ucapan yang cocok
                    </p>
                    <p className="text-xs text-[#4A5D4E]">
                      Ucapan baru yang dikirim tamu melalui form RSVP akan otomatis muncul di daftar ini.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#C99E52]/20">
                    {filteredWishes.map((wish) => (
                      <div
                        key={wish.id}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-[#FAF5EA]/50 transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D4E]">
                            <span className="text-sm font-semibold text-[#0F273B]">
                              {wish.name}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#936829]">
                              {wish.attendance}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{wish.guestsCount} tamu</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(wish.createdAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-[#2F3E46] leading-relaxed">
                            {wish.message}
                          </p>
                        </div>

                        {isAdminUser && (
                          <button
                            type="button"
                            onClick={() => void onDeleteWish(wish.id)}
                            aria-label={`Hapus ucapan dari ${wish.name}`}
                            className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#7B2D26] hover:bg-[#7B2D26]/10 rounded-lg transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'edit' && (
            <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C99E52]/25">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F273B]">
                    Edit Data Undangan
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A5D4E]">
                    Masuk sebagai Admin lalu klik <strong>Simpan Online</strong> agar semua tamu melihat pembaruan langsung tanpa perlu upload ulang.
                  </p>
                  {cloudSaveStatus === 'saved' && (
                    <p className="text-xs font-medium text-[#4A5D4E] mt-1">
                      Data undangan berhasil disimpan ke database online.
                    </p>
                  )}
                  {cloudSaveStatus === 'error' && cloudErrorMessage && (
                    <p role="alert" className="text-xs font-medium text-[#7B2D26] mt-1">
                      {cloudErrorMessage}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void (isAdminUser ? onSaveSettingsToCloud() : onSignInAdmin())}
                    disabled={cloudSaveStatus === 'saving'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#4A5D4E] text-[#FAF5EA] rounded-lg hover:bg-[#38473B] disabled:opacity-60 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {cloudSaveStatus === 'saving'
                        ? 'Menyimpan...'
                        : isAdminUser
                        ? 'Simpan Online'
                        : 'Masuk Admin untuk Simpan'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadConfigTS}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0F273B] text-[#FAF5EA] rounded-lg hover:bg-[#173752] whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Config</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#F2E8D5] text-[#0F273B] border border-[#C99E52]/35 rounded-lg hover:bg-[#E5D4B7] whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Section 1: Bayi & Orang Tua */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#0F273B]">
                  01. Data Buah Hati &amp; Orang Tua
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Nama Lengkap Bayi
                    </label>
                    <input
                      type="text"
                      value={data.babyFullName}
                      onChange={(e) => updateField('babyFullName', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Nama Panggilan Bayi
                    </label>
                    <input
                      type="text"
                      value={data.babyNickname}
                      onChange={(e) => updateField('babyNickname', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Keterangan Putra/Putri
                    </label>
                    <input
                      type="text"
                      value={data.babyGenderLabel}
                      onChange={(e) => updateField('babyGenderLabel', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Nama Ayah
                    </label>
                    <input
                      type="text"
                      value={data.fatherName}
                      onChange={(e) => updateField('fatherName', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Nama Ibu
                    </label>
                    <input
                      type="text"
                      value={data.motherName}
                      onChange={(e) => updateField('motherName', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                    Makna Nama
                  </label>
                  <textarea
                    rows={3}
                    value={data.nameMeaning}
                    onChange={(e) => updateField('nameMeaning', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                  />
                </div>
              </div>

              {/* Section 2: Acara */}
              <div className="space-y-4 pt-6 border-t border-[#C99E52]/25">
                <h3 className="text-sm font-semibold text-[#0F273B]">
                  02. Waktu &amp; Lokasi Acara
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Tanggal Acara (Tampilan)
                    </label>
                    <input
                      type="text"
                      value={data.eventDateDisplay}
                      onChange={(e) => updateField('eventDateDisplay', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Tanggal Hijriah
                    </label>
                    <input
                      type="text"
                      value={data.hijriDateDisplay}
                      onChange={(e) => updateField('hijriDateDisplay', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Waktu Countdown (ISO)
                    </label>
                    <input
                      type="text"
                      value={data.eventDateISO}
                      onChange={(e) => updateField('eventDateISO', e.target.value)}
                      placeholder="2026-12-20T09:30:00+08:00"
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Jam Acara (Tampilan)
                    </label>
                    <input
                      type="text"
                      value={data.eventTimeDisplay}
                      onChange={(e) => updateField('eventTimeDisplay', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Nama Tempat / Kediaman
                    </label>
                    <input
                      type="text"
                      value={data.venueName}
                      onChange={(e) => updateField('venueName', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                      Link Google Maps
                    </label>
                    <input
                      type="url"
                      value={data.mapsUrl}
                      onChange={(e) => updateField('mapsUrl', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                    Alamat Lengkap
                  </label>
                  <textarea
                    rows={2}
                    value={data.venueAddress}
                    onChange={(e) => updateField('venueAddress', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                  />
                </div>
              </div>

              {/* Section 3: Rekening & WhatsApp */}
              <div className="space-y-4 pt-6 border-t border-[#C99E52]/25">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-semibold text-[#0F273B]">
                    03. Tanda Terima Kasih &amp; WhatsApp
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F273B]">
                    <input
                      type="checkbox"
                      checked={data.showGiftSection}
                      onChange={(e) => updateField('showGiftSection', e.target.checked)}
                      className="w-4 h-4 accent-[#0F273B]"
                    />
                    <span>Tampilkan Rekening</span>
                  </label>
                </div>

                {data.showGiftSection && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {data.giftAccounts.map((acc, index) => (
                      <div
                        key={acc.id}
                        className="p-4 bg-[#FAF5EA]/70 border border-[#C99E52]/35 rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#0F273B]">
                            {acc.label}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs text-[#4A5D4E]">
                            <input
                              type="checkbox"
                              checked={acc.enabled}
                              onChange={(e) => {
                                const next = [...data.giftAccounts];
                                next[index] = { ...acc, enabled: e.target.checked };
                                updateField('giftAccounts', next);
                              }}
                              className="w-4 h-4 accent-[#0F273B]"
                            />
                            <span>Aktif</span>
                          </label>
                        </div>

                        <div>
                          <label className="block text-xs text-[#4A5D4E] mb-1">
                            {acc.provider === 'dana' ? 'Nomor DANA' : 'Nomor Rekening'}
                          </label>
                          <input
                            type="text"
                            value={acc.accountNumber}
                            onChange={(e) => {
                              const next = [...data.giftAccounts];
                              next[index] = { ...acc, accountNumber: e.target.value };
                              updateField('giftAccounts', next);
                            }}
                            className="w-full px-3 py-2 text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg tabular-nums"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-[#4A5D4E] mb-1">
                            Atas Nama
                          </label>
                          <input
                            type="text"
                            value={acc.accountHolder}
                            onChange={(e) => {
                              const next = [...data.giftAccounts];
                              next[index] = { ...acc, accountHolder: e.target.value };
                              updateField('giftAccounts', next);
                            }}
                            className="w-full px-3 py-2 text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {data.showGiftSection && (
                  <div className="p-4 sm:p-5 bg-[#FAF5EA]/70 border border-[#C99E52]/35 rounded-xl space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-[#0F273B]">
                          QR Code QRIS (Pembayaran Digital)
                        </h4>
                        <p className="text-xs text-[#4A5D4E]">
                          Atur QRIS Anda sendiri dengan mengisi kode teks QRIS (hasil scan QRIS asli Anda) atau link gambar QRIS.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F273B] shrink-0">
                        <input
                          type="checkbox"
                          checked={data.qrisEnabled !== false}
                          onChange={(e) => updateField('qrisEnabled', e.target.checked)}
                          className="w-4 h-4 accent-[#0F273B]"
                        />
                        <span>Aktif</span>
                      </label>
                    </div>

                    {data.qrisEnabled !== false && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                            Nama Penerima / Merchant QRIS
                          </label>
                          <input
                            type="text"
                            value={data.qrisMerchantName ?? ''}
                            onChange={(e) => updateField('qrisMerchantName', e.target.value)}
                            placeholder="Aqiqah Atharrazza Sayyid Ali"
                            className="w-full px-3 py-2 text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                            NMID QRIS
                          </label>
                          <input
                            type="text"
                            value={data.qrisNmid ?? ''}
                            onChange={(e) => updateField('qrisNmid', e.target.value)}
                            placeholder="ID1020068912345"
                            className="w-full px-3 py-2 text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg tabular-nums"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                            Kode Teks / Payload QRIS Asli Anda (opsional, mulai dengan 000201...)
                          </label>
                          <textarea
                            rows={2}
                            value={data.qrisPayload ?? ''}
                            onChange={(e) => updateField('qrisPayload', e.target.value)}
                            placeholder="Tempelkan string QRIS dari aplikasi merchant / hasil baca QRIS Anda (kosongkan untuk memakai QRIS bawaan)."
                            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg font-mono"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                            URL Gambar QRIS Kustom (opsional, jika sudah mengunggah gambar QRIS sendiri)
                          </label>
                          <input
                            type="text"
                            value={data.qrisImageUrl ?? ''}
                            onChange={(e) => updateField('qrisImageUrl', e.target.value)}
                            placeholder="Contoh: ./assets/qris.png atau kosongkan untuk QR Code otomatis"
                            className="w-full px-3 py-2 text-sm bg-[#FDFBF6] border border-[#C99E52]/40 rounded-lg"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="max-w-md">
                  <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                    Nomor WhatsApp Orang Tua (untuk RSVP langsung)
                  </label>
                  <input
                    type="text"
                    value={data.whatsappNumber}
                    onChange={(e) => updateField('whatsappNumber', e.target.value)}
                    placeholder="6281234567890"
                    className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              {/* Section 4: Musik Latar Instrumental Islami */}
              <div className="space-y-4 pt-6 border-t border-[#C99E52]/25">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-semibold text-[#0F273B]">
                    04. Musik Latar Instrumental Islami
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F273B]">
                    <input
                      type="checkbox"
                      checked={data.musicEnabled !== false}
                      onChange={(e) => updateField('musicEnabled', e.target.checked)}
                      className="w-4 h-4 accent-[#0F273B]"
                    />
                    <span>Aktifkan Musik</span>
                  </label>
                </div>

                {data.musicEnabled !== false && (
                  <div className="max-w-xl space-y-1.5">
                    <label className="block text-xs font-semibold text-[#4A5D4E]">
                      URL File Audio MP3 Opsional (kosongkan untuk memakai instrumen Oud &amp; Ney bawaan)
                    </label>
                    <input
                      type="text"
                      value={data.customMusicUrl ?? ''}
                      onChange={(e) => updateField('customMusicUrl', e.target.value)}
                      placeholder="Kosongkan (pakai instrumen Islami bawaan) atau isi ./audio/instrumen.mp3"
                      className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'guest-link' && (
            <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-[#0F273B]">
                  Buat Tautan Khusus Tamu &amp; Pesan WhatsApp
                </h2>
                <p className="text-xs sm:text-sm text-[#4A5D4E] mt-1">
                  Tautan yang dihasilkan otomatis mengarah ke halaman undangan bersih tanpa menu pengaturan dashboard.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                    URL Website Undangan Anda
                  </label>
                  <input
                    type="url"
                    value={baseUrlInput}
                    onChange={(e) => setBaseUrlInput(e.target.value)}
                    placeholder="https://username.github.io/undangan-aqiqah"
                    className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A5D4E] mb-1">
                    Nama Tamu Undangan
                  </label>
                  <input
                    type="text"
                    value={guestInput}
                    onChange={(e) => setGuestInput(e.target.value)}
                    placeholder="Contoh: Ibu Dewi & Keluarga"
                    className="w-full px-3 py-2 text-sm bg-[#FAF5EA]/60 border border-[#C99E52]/40 rounded-lg"
                  />
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-[#FAF5EA] border border-[#C99E52]/35 rounded-xl space-y-3">
                <p className="text-xs font-semibold text-[#936829]">
                  Tautan Undangan Tamu (Bersih Tanpa Pengaturan)
                </p>
                <p className="text-xs sm:text-sm text-[#0F273B] break-all font-medium">
                  {generatedUrl}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedUrl, 'link')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0F273B] text-[#FAF5EA] rounded-lg hover:bg-[#173752] whitespace-nowrap"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Tautan Tersalin' : 'Salin Tautan'}</span>
                  </button>
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FDFBF6] text-[#0F273B] border border-[#C99E52]/40 rounded-lg hover:bg-[#F2E8D5] whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Uji Buka Tautan</span>
                  </a>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-[#FAF5EA] border border-[#C99E52]/35 rounded-xl space-y-3">
                <p className="text-xs font-semibold text-[#936829]">
                  Template Pesan WhatsApp Siap Kirim
                </p>
                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#2F3E46] bg-[#FDFBF6] p-4 rounded-lg border border-[#C99E52]/25 leading-relaxed">
                  {waBroadcastText}
                </pre>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(waBroadcastText, 'wa')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#4A5D4E] text-[#FAF5EA] rounded-lg hover:bg-[#38473B] whitespace-nowrap"
                  >
                    {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                    <span>{copiedWa ? 'Pesan WA Tersalin' : 'Salin Pesan WhatsApp'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(waBroadcastText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0F273B] text-[#FAF5EA] rounded-lg hover:bg-[#173752] whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim via WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'deploy' && (
            <div className="space-y-5 text-sm text-[#2F3E46] leading-relaxed">
              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-6 space-y-2.5">
                <h2 className="text-base font-semibold text-[#0F273B]">
                  Pemisahan Halaman Undangan &amp; Dashboard
                </h2>
                <p>
                  Halaman utama undangan sekarang 100% bersih bagi tamu — tidak ada tombol pengaturan atau panel admin yang muncul di undangan yang Anda bagikan.
                </p>
                <p>
                  Untuk membuka dashboard ini kembali setelah online di GitHub Pages atau Netlify, cukup tambahkan{' '}
                  <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono text-[#0F273B]">
                    ?dashboard=1
                  </code>{' '}
                  atau{' '}
                  <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono text-[#0F273B]">
                    #/dashboard
                  </code>{' '}
                  di akhir alamat website Anda.
                </p>
              </div>

              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-semibold text-[#0F273B]">
                  01. Cara Kerja Database Online (Ucapan Tamu &amp; Edit Data)
                </h3>
                <p>
                  Ucapan dan RSVP dari semua tamu otomatis tersimpan secara online di database Firebase dan langsung muncul di halaman undangan maupun Dashboard ini meskipun di-host di GitHub Pages.
                </p>
                <p>
                  Jika Anda ingin masuk sebagai <strong>Admin</strong> di alamat domain GitHub Pages Anda (<code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">nama-anda.github.io</code>) untuk menghapus ucapan atau menyimpan editan undangan secara online, pastikan domain <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">nama-anda.github.io</code> sudah ditambahkan pada <em>Firebase Console → Authentication → Settings → Authorized domains</em>. (Untuk tamu yang membaca atau mengirim ucapan, tidak perlu login dan langsung bekerja otomatis).
                </p>
              </div>

              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-semibold text-[#0F273B]">
                  02. Cara Upload ke GitHub Pages
                </h3>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    <strong>Via GitHub Actions (Otomatis)</strong>: Unggah seluruh folder proyek ke repository GitHub (termasuk folder tersembunyi <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">.github</code>), lalu buka <em>Settings → Pages → Source: GitHub Actions</em>.
                  </li>
                  <li>
                    <strong>Via Folder /docs (Tanpa Actions)</strong>: Jika mengunggah lewat web GitHub tanpa folder <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">.github</code>, buka <em>Settings → Pages → Deploy from a branch</em>, pilih branch <strong>main</strong> dan folder <strong>/docs</strong>, lalu klik <strong>Save</strong>.
                  </li>
                </ol>
              </div>

              <div className="bg-[#FDFBF6] border border-[#C99E52]/35 rounded-xl p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-semibold text-[#0F273B]">
                  03. Cara Upload ke Netlify Drop
                </h3>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    Jalankan <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">npm install</code> lalu <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">npm run build</code> sehingga terbentuk folder <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">dist</code>.
                  </li>
                  <li>Buka <strong>app.netlify.com/drop</strong> dan seret folder <code className="px-1.5 py-0.5 bg-[#F2E8D5] rounded text-xs font-mono">dist</code> ke halaman tersebut.</li>
                </ol>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
