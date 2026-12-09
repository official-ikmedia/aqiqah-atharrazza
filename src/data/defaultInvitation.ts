import { GuestWish, InvitationData } from '../types/invitation';

/**
 * PANDUAN EDIT MANUAL:
 * Ubah langsung nilai di bawah ini sebelum menjalankan `npm run build`
 * lalu unggah hasilnya ke Netlify atau GitHub.
 */
export const DEFAULT_INVITATION: InvitationData = {
  // 1. Data Anak & Orang Tua
  babyFullName: 'Atharrazza Sayyid Ali',
  babyNickname: 'Atharrazza',
  babyGenderLabel: 'Putra Pertama',
  childOrder: 'Anak pertama kami',
  nameMeaning:
    'Anak laki-laki yang diharapkan tumbuh menjadi pemimpin yang mulia dan berderajat tinggi, yang senantiasa membawa keberkahan serta rezeki yang bersih, suci, dan halal bagi orang-orang di sekitarnya.',
  birthDateText: 'Rabu, 2 Desember 2026',
  birthTimeText: '07:45 WIB',
  birthWeight: '3,35 kg',
  birthLength: '50 cm',
  fatherName: 'Sudianto Asram/Ian Konjo',
  motherName: 'Ariyanti M. Said/Ririi',

  // 2. Waktu & Tempat Acara Aqiqah
  eventTitle: 'Aqiqah & Pemberian Nama',
  eventDateISO: '2026-12-13T09:30:00+08:00', // Format: YYYY-MM-DDTHH:mm:ss+08:00 (WITA) atau +07:00 (WIB)
  eventDateDisplay: 'Minggu, 13 Desember 2026',
  hijriDateDisplay: '4 Rajab 1448 H',
  eventTimeDisplay: '09.30 WITA – Selesai',
  venueName: 'Perumahan LJ Land 2',
  venueAddress:
    'Perumahan Lj Land 2, Blk. I2 No.25, Jenetallasa, Kec. Pallangga, Kabupaten Gowa',
  mapsUrl: 'https://maps.app.goo.gl/VcL731HywYYxUJAj7',
  whatsappNumber: '6281234567890',

  // 3. Teks Sambutan & Penutup
  openingGreeting:
    'Dengan memohon rahmat dan ridho Allah SWT, segala puji bagi-Nya yang telah menganugerahkan amanah terindah dalam keluarga kecil kami.',
  invitationBody:
    'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu pada acara Tasyakuran Aqiqah putra kami.',
  closingNote:
    'Atas kehadiran serta doa tulus Bapak/Ibu/Saudara/i bagi putra kami agar tumbuh menjadi anak sholeh, berbakti kepada orang tua, dan bermanfaat bagi sesama, kami ucapkan jazakumullahu khairan katsiran.',

  // 4. Rekening Tanda Terima Kasih (BRI, Bank Sulselbar, dan DANA)
  showGiftSection: true,
  giftAccounts: [
    {
      id: 'bri',
      provider: 'bri',
      label: 'Bank BRI',
      accountNumber: '0000 0100 1234 508',
      accountHolder: 'Sudianto Asram',
      enabled: true,
    },
    {
      id: 'sulselbar',
      provider: 'sulselbar',
      label: 'Bank Sulselbar',
      accountNumber: '130 202 000012345 6',
      accountHolder: 'Ariyanti M. Said',
      enabled: true,
    },
    {
      id: 'dana',
      provider: 'dana',
      label: 'DANA',
      accountNumber: '0812 3456 7890',
      accountHolder: 'Ariyanti M. Said',
      enabled: true,
    },
  ],

  // 5. QRIS Digital Gift
  qrisEnabled: true,
  qrisMerchantName: 'Aqiqah Atharrazza Sayyid Ali',
  qrisNmid: 'ID1020068912345',
  qrisPayload: '',
  qrisImageUrl: '',

  // 6. Musik Latar Instrumental Islami
  musicEnabled: true,
  customMusicUrl: '',
};

export const DEFAULT_WISHES: GuestWish[] = [
  {
    id: 'wish-1',
    name: 'Keluarga H. Ridwan',
    attendance: 'Hadir',
    guestsCount: 2,
    message:
      'Barakallahu fiikum atas kelahiran Atharrazza Sayyid Ali. Semoga kelak menjadi anak sholeh, penyejuk hati orang tua, dan membawa keberkahan bagi keluarga.',
    createdAt: '2026-12-07T10:15:00+08:00',
  },
  {
    id: 'wish-2',
    name: 'Ustadzah Fatimah Azzahra',
    attendance: 'InsyaAllah Hadir',
    guestsCount: 1,
    message:
      'MasyaAllah tabarakallah. Semoga Ananda tumbuh sehat, cerdas, dan senantiasa berada dalam lindungan serta hidayah Allah SWT.',
    createdAt: '2026-12-07T14:40:00+08:00',
  },
  {
    id: 'wish-3',
    name: 'Bapak Hendra & Ibu Sari',
    attendance: 'Hadir',
    guestsCount: 2,
    message:
      'Selamat atas aqiqah putra pertama. InsyaAllah kami hadir sekeluarga untuk turut mendoakan si kecil.',
    createdAt: '2026-12-08T08:20:00+08:00',
  },
];
