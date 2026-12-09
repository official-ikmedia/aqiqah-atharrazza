import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AdminDashboard } from './components/AdminDashboard';
import { BabyProfileSection } from './components/BabyProfileSection';
import { EventDetailsSection } from './components/EventDetailsSection';
import { HeroInvitation } from './components/HeroInvitation';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MusicPlayerButton } from './components/MusicPlayerButton';
import { Navbar } from './components/Navbar';
import { OpeningCover } from './components/OpeningCover';
import { MosqueWaveFooter } from './components/Ornaments';
import { RsvpWishesSection } from './components/RsvpWishesSection';
import { DEFAULT_INVITATION } from './data/defaultInvitation';
import { auth, googleProvider } from './firebase';
import {
  createGuestWish,
  deleteGuestWish,
  fetchInvitationSettings,
  saveInvitationSettings,
  subscribeWishes,
} from './services/invitationFirestore';
import { GuestWish, InvitationData } from './types/invitation';
import { islamicAudioEngine } from './utils/islamicAudio';

const STORAGE_DATA_KEY = 'aqiqah_invitation_config_v6';
const ADMIN_EMAIL = 'officialikmedia271@gmail.com';

function getGuestNameFromUrl(): string {
  if (typeof window === 'undefined') {
    return 'Bapak/Ibu/Saudara/i & Keluarga';
  }
  const params = new URLSearchParams(window.location.search);
  const to = params.get('to') || params.get('kepada') || params.get('tamu');
  if (to && to.trim().length > 0) {
    return to.trim();
  }
  return 'Bapak/Ibu/Saudara/i & Keluarga';
}

function isDashboardRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (
    params.has('dashboard') ||
    params.has('admin') ||
    params.get('mode') === 'dashboard' ||
    params.get('mode') === 'admin'
  ) {
    return true;
  }
  const hash = window.location.hash.toLowerCase();
  return (
    hash === '#dashboard' ||
    hash === '#/dashboard' ||
    hash === '#admin' ||
    hash === '#/admin'
  );
}

export default function App() {
  const [invitationData, setInvitationData] = useState<InvitationData>(() => {
    if (typeof window === 'undefined') return DEFAULT_INVITATION;
    try {
      const saved = window.localStorage.getItem(STORAGE_DATA_KEY);
      if (saved) {
        return { ...DEFAULT_INVITATION, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to default config
    }
    return DEFAULT_INVITATION;
  });

  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [wishesLoading, setWishesLoading] = useState(true);
  const [guestName] = useState<string>(getGuestNameFromUrl);
  const [isOpened, setIsOpened] = useState(false);
  const [isDashboardMode, setIsDashboardMode] = useState<boolean>(isDashboardRoute);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [hasManuallyPausedMusic, setHasManuallyPausedMusic] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authErrorMessage, setAuthErrorMessage] = useState('');
  const [cloudSaveStatus, setCloudSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [cloudErrorMessage, setCloudErrorMessage] = useState('');

  const isAdminUser = Boolean(
    authUser && authUser.email === ADMIN_EMAIL && authUser.emailVerified
  );

  useEffect(() => {
    const syncRoute = () => setIsDashboardMode(isDashboardRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
    });
    return unsubscribeAuth;
  }, []);

  useEffect(() => {
    let active = true;
    void fetchInvitationSettings(DEFAULT_INVITATION)
      .then((remoteSettings) => {
        if (active) {
          setInvitationData(remoteSettings);
        }
      })
      .catch(() => {
        // Keep bundled defaults if Firestore read fails
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribeWishes = subscribeWishes(
      (liveWishes) => {
        setWishes(liveWishes);
        setWishesLoading(false);
      },
      () => {
        setWishesLoading(false);
      }
    );
    return unsubscribeWishes;
  }, []);

  useEffect(() => {
    if (isDashboardMode || invitationData.musicEnabled === false) {
      islamicAudioEngine.pause();
      setIsMusicPlaying(false);
    }
  }, [isDashboardMode, invitationData.musicEnabled]);

  useEffect(() => {
    return () => {
      islamicAudioEngine.pause();
    };
  }, []);

  const handleUpdateInvitation = (updated: InvitationData) => {
    setInvitationData(updated);
    setCloudSaveStatus('idle');
    try {
      window.localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    if (isDashboardMode) {
      document.title = `Dashboard Undangan Aqiqah ${invitationData.babyNickname}`;
      return;
    }
    document.title = `Undangan Aqiqah ${invitationData.babyNickname} — ${invitationData.babyFullName}`;
  }, [invitationData.babyFullName, invitationData.babyNickname, isDashboardMode]);

  const handleAddWish = async (newWish: Omit<GuestWish, 'id' | 'createdAt'>) => {
    await createGuestWish(newWish);
  };

  const handleDeleteWish = async (id: string) => {
    await deleteGuestWish(id);
  };

  const handleSignInAdmin = async () => {
    setAuthErrorMessage('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('auth/unauthorized-domain')) {
        setAuthErrorMessage(
          'Domain ini belum terdaftar di Firebase Console → Authentication → Authorized domains.'
        );
      } else {
        setAuthErrorMessage('Login Google dibatalkan atau gagal. Silakan coba kembali.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveSettingsToCloud = async () => {
    setCloudSaveStatus('saving');
    setCloudErrorMessage('');
    try {
      await saveInvitationSettings(invitationData);
      setCloudSaveStatus('saved');
      window.setTimeout(() => setCloudSaveStatus('idle'), 3000);
    } catch {
      setCloudSaveStatus('error');
      setCloudErrorMessage('Gagal menyimpan ke database online. Pastikan Anda masuk sebagai Admin.');
    }
  };

  const handleResetConfig = () => {
    setInvitationData(DEFAULT_INVITATION);
    setCloudSaveStatus('idle');
    try {
      window.localStorage.removeItem(STORAGE_DATA_KEY);
    } catch {
      // Ignore
    }
  };

  const handleOpenGuestPreview = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('dashboard');
    url.searchParams.delete('admin');
    url.searchParams.delete('mode');
    url.hash = '';
    window.history.pushState({}, '', url.toString());
    setIsOpened(false);
    setHasManuallyPausedMusic(false);
    setIsDashboardMode(false);
  };

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      setHasManuallyPausedMusic(true);
      islamicAudioEngine.pause();
      setIsMusicPlaying(false);
      return;
    }
    setHasManuallyPausedMusic(false);
    void islamicAudioEngine.play(invitationData.customMusicUrl).then((started) => {
      setIsMusicPlaying(started);
    });
  };

  const handleOpenInvitation = (targetId?: string) => {
    setIsOpened(true);
    if (invitationData.musicEnabled !== false && !hasManuallyPausedMusic && !isMusicPlaying) {
      void islamicAudioEngine.play(invitationData.customMusicUrl).then((started) => {
        setIsMusicPlaying(started);
      });
    }
    window.requestAnimationFrame(() => {
      if (targetId && targetId !== 'sampul') {
        window.setTimeout(() => {
          const targetEl = document.getElementById(targetId);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 320);
        return;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
  };

  if (isDashboardMode) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard
          data={invitationData}
          wishes={wishes}
          wishesLoading={wishesLoading}
          authUserEmail={authUser?.email ?? null}
          isAdminUser={isAdminUser}
          authLoading={authLoading}
          authErrorMessage={authErrorMessage}
          cloudSaveStatus={cloudSaveStatus}
          cloudErrorMessage={cloudErrorMessage}
          onUpdate={handleUpdateInvitation}
          onReset={handleResetConfig}
          onDeleteWish={handleDeleteWish}
          onOpenGuestPreview={handleOpenGuestPreview}
          onSignInAdmin={handleSignInAdmin}
          onSignOut={handleSignOut}
          onSaveSettingsToCloud={handleSaveSettingsToCloud}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF5EA] text-[#122B40] overflow-x-hidden">
        <AnimatePresence>
          {!isOpened && (
            <motion.div
              key="opening-cover"
              initial={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                scale: 1.07,
                transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              }}
              className="fixed inset-0 z-50 overflow-y-auto bg-[#FAF5EA]"
            >
              <OpeningCover
                data={invitationData}
                guestName={guestName}
                onOpen={handleOpenInvitation}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isOpened && (
          <>
            <Navbar data={invitationData} visible={isOpened} />

            <motion.div
              key="main-invitation"
              initial={{ opacity: 0, scale: 0.965 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col origin-top"
            >
              <main className="flex-1">
                <HeroInvitation data={invitationData} />
                <BabyProfileSection data={invitationData} />
                <EventDetailsSection data={invitationData} />
                <RsvpWishesSection
                  data={invitationData}
                  wishes={wishes}
                  wishesLoading={wishesLoading}
                  onAddWish={handleAddWish}
                  defaultGuestName={guestName}
                />
              </main>

              {/* Closing Salam & Mosque Silhouette Footer matching the attached artwork */}
              <footer className="bg-[#FAF5EA] pt-14">
                <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center pb-6">
                  <p className="text-sm sm:text-base text-[#2F3E46] leading-relaxed mb-5">
                    {invitationData.closingNote}
                  </p>
                  <p className="font-arabic text-2xl sm:text-3xl text-[#936829] mb-3">
                    وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ
                  </p>
                  <p className="font-serif text-xl sm:text-2xl font-normal text-[#0F273B]">
                    Keluarga {invitationData.fatherName} &amp; {invitationData.motherName}
                  </p>
                </div>

                <MosqueWaveFooter />

                <div className="bg-[#0F273B] text-[#FAF5EA]/85 px-4 sm:px-6 pt-5 pb-24 lg:pb-5 border-t border-[#C99E52]/20">
                  <div className="max-w-5xl mx-auto text-center text-xs">
                    <p>
                      Tasyakuran Aqiqah {invitationData.babyFullName} · {invitationData.eventDateDisplay}
                    </p>
                  </div>
                </div>
              </footer>
            </motion.div>

            <MobileBottomNav visible={isOpened} />
          </>
        )}

        {invitationData.musicEnabled !== false && (
          <MusicPlayerButton
            isPlaying={isMusicPlaying}
            isOpened={isOpened}
            onToggle={handleToggleMusic}
          />
        )}
      </div>
    </MotionConfig>
  );
}
