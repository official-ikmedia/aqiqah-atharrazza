export type GiftProvider = 'bri' | 'sulselbar' | 'dana';

export interface GiftAccount {
  id: string;
  provider: GiftProvider;
  label: string;
  accountNumber: string;
  accountHolder: string;
  enabled: boolean;
}

export interface InvitationData {
  babyFullName: string;
  babyNickname: string;
  babyGenderLabel: string;
  childOrder: string;
  nameMeaning: string;
  birthDateText: string;
  birthTimeText: string;
  birthWeight: string;
  birthLength: string;
  fatherName: string;
  motherName: string;
  eventTitle: string;
  eventDateISO: string;
  eventDateDisplay: string;
  hijriDateDisplay: string;
  eventTimeDisplay: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  whatsappNumber: string;
  openingGreeting: string;
  invitationBody: string;
  closingNote: string;
  showGiftSection: boolean;
  giftAccounts: GiftAccount[];
  qrisEnabled?: boolean;
  qrisMerchantName?: string;
  qrisNmid?: string;
  qrisPayload?: string;
  qrisImageUrl?: string;
  musicEnabled?: boolean;
  customMusicUrl?: string;
}

export type AttendanceStatus = 'Hadir' | 'InsyaAllah Hadir' | 'Berhalangan';

export interface GuestWish {
  id: string;
  name: string;
  attendance: AttendanceStatus;
  guestsCount: number;
  message: string;
  createdAt: string;
}
