import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AttendanceStatus, GiftAccount, GuestWish, InvitationData } from '../types/invitation';

const WISHES_COLLECTION = 'wishes';
const SETTINGS_COLLECTION = 'settings';
const SETTINGS_DOC_ID = 'invitation';

const VALID_ATTENDANCE: AttendanceStatus[] = [
  'Hadir',
  'InsyaAllah Hadir',
  'Berhalangan',
];

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'toDate' in value) {
    const fn = (value as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn().toISOString();
    }
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export function subscribeWishes(
  onData: (wishes: GuestWish[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const wishesQuery = query(
    collection(db, WISHES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    wishesQuery,
    (snapshot) => {
      const rows: GuestWish[] = snapshot.docs.map((docSnap) => {
        const raw = docSnap.data();
        const attendance = VALID_ATTENDANCE.includes(raw.attendance as AttendanceStatus)
          ? (raw.attendance as AttendanceStatus)
          : 'Hadir';
        return {
          id: docSnap.id,
          name: typeof raw.name === 'string' ? raw.name : 'Tamu Undangan',
          attendance,
          guestsCount: typeof raw.guestsCount === 'number' ? raw.guestsCount : 1,
          message: typeof raw.message === 'string' ? raw.message : '',
          createdAt: toIsoDate(raw.createdAt),
        };
      });
      onData(rows);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.LIST, WISHES_COLLECTION);
    }
  );
}

export async function createGuestWish(
  input: Omit<GuestWish, 'id' | 'createdAt'>
): Promise<void> {
  const sanitizedName = input.name.trim().slice(0, 100);
  const sanitizedMessage = input.message.trim().slice(0, 1000);
  const sanitizedAttendance: AttendanceStatus = VALID_ATTENDANCE.includes(input.attendance)
    ? input.attendance
    : 'Hadir';
  const rawGuests = Number.isFinite(input.guestsCount) ? Math.round(input.guestsCount) : 1;
  const sanitizedGuests =
    sanitizedAttendance === 'Berhalangan'
      ? 0
      : Math.max(1, Math.min(20, rawGuests));

  if (!sanitizedName || !sanitizedMessage) {
    throw new Error('Nama dan ucapan doa wajib diisi.');
  }

  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const wishId = `wish_${Date.now()}_${randomSuffix}`;
  const path = `${WISHES_COLLECTION}/${wishId}`;

  try {
    await setDoc(doc(db, WISHES_COLLECTION, wishId), {
      name: sanitizedName,
      attendance: sanitizedAttendance,
      guestsCount: sanitizedGuests,
      message: sanitizedMessage,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGuestWish(wishId: string): Promise<void> {
  if (!/^[a-zA-Z0-9_\-]+$/.test(wishId) || wishId.length > 128) {
    throw new Error('ID ucapan tidak valid.');
  }
  const path = `${WISHES_COLLECTION}/${wishId}`;
  try {
    await deleteDoc(doc(db, WISHES_COLLECTION, wishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchInvitationSettings(
  fallback: InvitationData
): Promise<InvitationData> {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID));
    if (!snap.exists()) {
      return fallback;
    }
    const raw = snap.data();
    return {
      ...fallback,
      ...(typeof raw.babyFullName === 'string' && { babyFullName: raw.babyFullName }),
      ...(typeof raw.babyNickname === 'string' && { babyNickname: raw.babyNickname }),
      ...(typeof raw.babyGenderLabel === 'string' && { babyGenderLabel: raw.babyGenderLabel }),
      ...(typeof raw.childOrder === 'string' && { childOrder: raw.childOrder }),
      ...(typeof raw.nameMeaning === 'string' && { nameMeaning: raw.nameMeaning }),
      ...(typeof raw.birthDateText === 'string' && { birthDateText: raw.birthDateText }),
      ...(typeof raw.birthTimeText === 'string' && { birthTimeText: raw.birthTimeText }),
      ...(typeof raw.birthWeight === 'string' && { birthWeight: raw.birthWeight }),
      ...(typeof raw.birthLength === 'string' && { birthLength: raw.birthLength }),
      ...(typeof raw.fatherName === 'string' && { fatherName: raw.fatherName }),
      ...(typeof raw.motherName === 'string' && { motherName: raw.motherName }),
      ...(typeof raw.eventTitle === 'string' && { eventTitle: raw.eventTitle }),
      ...(typeof raw.eventDateISO === 'string' && { eventDateISO: raw.eventDateISO }),
      ...(typeof raw.eventDateDisplay === 'string' && { eventDateDisplay: raw.eventDateDisplay }),
      ...(typeof raw.hijriDateDisplay === 'string' && { hijriDateDisplay: raw.hijriDateDisplay }),
      ...(typeof raw.eventTimeDisplay === 'string' && { eventTimeDisplay: raw.eventTimeDisplay }),
      ...(typeof raw.venueName === 'string' && { venueName: raw.venueName }),
      ...(typeof raw.venueAddress === 'string' && { venueAddress: raw.venueAddress }),
      ...(typeof raw.mapsUrl === 'string' && { mapsUrl: raw.mapsUrl }),
      ...(typeof raw.whatsappNumber === 'string' && { whatsappNumber: raw.whatsappNumber }),
      ...(typeof raw.openingGreeting === 'string' && { openingGreeting: raw.openingGreeting }),
      ...(typeof raw.invitationBody === 'string' && { invitationBody: raw.invitationBody }),
      ...(typeof raw.closingNote === 'string' && { closingNote: raw.closingNote }),
      ...(typeof raw.showGiftSection === 'boolean' && { showGiftSection: raw.showGiftSection }),
      ...(Array.isArray(raw.giftAccounts) && { giftAccounts: raw.giftAccounts as GiftAccount[] }),
      ...(typeof raw.qrisEnabled === 'boolean' && { qrisEnabled: raw.qrisEnabled }),
      ...(typeof raw.qrisMerchantName === 'string' && { qrisMerchantName: raw.qrisMerchantName }),
      ...(typeof raw.qrisNmid === 'string' && { qrisNmid: raw.qrisNmid }),
      ...(typeof raw.qrisPayload === 'string' && { qrisPayload: raw.qrisPayload }),
      ...(typeof raw.qrisImageUrl === 'string' && { qrisImageUrl: raw.qrisImageUrl }),
      ...(typeof raw.musicEnabled === 'boolean' && { musicEnabled: raw.musicEnabled }),
      ...(typeof raw.customMusicUrl === 'string' && { customMusicUrl: raw.customMusicUrl }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveInvitationSettings(data: InvitationData): Promise<void> {
  const path = `${SETTINGS_COLLECTION}/${SETTINGS_DOC_ID}`;
  const sanitizedAccounts = data.giftAccounts.slice(0, 5).map((acc) => ({
    id: String(acc.id).slice(0, 40),
    provider: acc.provider,
    label: String(acc.label).slice(0, 60),
    accountNumber: String(acc.accountNumber).slice(0, 50),
    accountHolder: String(acc.accountHolder).slice(0, 100),
    enabled: Boolean(acc.enabled),
  }));

  const payload = {
    babyFullName: data.babyFullName.trim().slice(0, 120) || 'Atharrazza Sayyid Ali',
    babyNickname: data.babyNickname.trim().slice(0, 60) || 'Atharrazza',
    babyGenderLabel: data.babyGenderLabel.trim().slice(0, 60) || 'Putra Pertama',
    childOrder: data.childOrder.slice(0, 80),
    nameMeaning: data.nameMeaning.slice(0, 800),
    birthDateText: data.birthDateText.slice(0, 80),
    birthTimeText: data.birthTimeText.slice(0, 40),
    birthWeight: data.birthWeight.slice(0, 30),
    birthLength: data.birthLength.slice(0, 30),
    fatherName: data.fatherName.trim().slice(0, 100) || 'Orang Tua',
    motherName: data.motherName.trim().slice(0, 100) || 'Orang Tua',
    eventTitle: data.eventTitle.trim().slice(0, 120) || 'Aqiqah & Pemberian Nama',
    eventDateISO: data.eventDateISO.trim().slice(0, 40) || '2026-12-13T09:30:00+08:00',
    eventDateDisplay: data.eventDateDisplay.trim().slice(0, 80) || 'Minggu, 13 Desember 2026',
    hijriDateDisplay: data.hijriDateDisplay.slice(0, 80),
    eventTimeDisplay: data.eventTimeDisplay.slice(0, 80),
    venueName: data.venueName.trim().slice(0, 120) || 'Perumahan LJ Land 2',
    venueAddress: data.venueAddress.slice(0, 400),
    mapsUrl: data.mapsUrl.slice(0, 400),
    whatsappNumber: data.whatsappNumber.slice(0, 30),
    openingGreeting: data.openingGreeting.slice(0, 600),
    invitationBody: data.invitationBody.slice(0, 600),
    closingNote: data.closingNote.slice(0, 600),
    showGiftSection: Boolean(data.showGiftSection),
    giftAccounts: sanitizedAccounts,
    qrisEnabled: data.qrisEnabled !== false,
    qrisMerchantName: (data.qrisMerchantName ?? '').slice(0, 100),
    qrisNmid: (data.qrisNmid ?? '').slice(0, 40),
    qrisPayload: (data.qrisPayload ?? '').slice(0, 600),
    qrisImageUrl: (data.qrisImageUrl ?? '').slice(0, 400),
    musicEnabled: data.musicEnabled !== false,
    customMusicUrl: (data.customMusicUrl ?? '').slice(0, 400),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
