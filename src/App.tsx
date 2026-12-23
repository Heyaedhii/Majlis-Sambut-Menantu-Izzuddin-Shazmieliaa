import { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Music,
  Pause,
} from 'lucide-react';
import QRCode from 'qrcode';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CardFloralCorners, FloatingPetals, FloralFrame } from './components/FloralFrame';

interface CountdownState {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isPast: boolean;
}

const WEDDING_DATE_ISO = '2027-03-20T11:00:00+08:00';
const MAPS_URL = 'https://maps.app.goo.gl/4JoFHd8aKQdq6myU9';
const VENUE_ADDRESS =
  '160 Kampung Surau Haji Daud, 21070 Kuala Terengganu, Terengganu';

interface ContactPerson {
  label: string;
  phoneHref: string;
  whatsappNumber: string;
}

const INVITATION_CONTACTS: ContactPerson[] = [
  {
    label: '014-8408441 (Jalil)',
    phoneHref: '+60148408441',
    whatsappNumber: '60148408441',
  },
  {
    label: '011-14951120 (Kakha)',
    phoneHref: '+601114951120',
    whatsappNumber: '601114951120',
  },
];

function FloralDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#c9a15d]" />
      <svg
        width="36"
        height="16"
        viewBox="0 0 36 16"
        fill="none"
        className="text-[#c9a15d] shrink-0"
      >
        <path
          d="M18 2C19.5 5 21 6.5 24 8C21 9.5 19.5 11 18 14C16.5 11 15 9.5 12 8C15 6.5 16.5 5 18 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#c9a15d"
          fillOpacity="0.18"
        />
        <path
          d="M11 8C8 5.5 4.5 5.5 2 8C4.5 10.5 8 10.5 11 8Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M25 8C28 5.5 31.5 5.5 34 8C31.5 10.5 28 10.5 25 8Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>
      <span className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#c9a15d]" />
    </div>
  );
}

function getCountdown(): CountdownState {
  const target = new Date(WEDDING_DATE_ISO).getTime();
  const now = Date.now();
  const distance = target - now;

  if (distance <= 0) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isPast: true,
    };
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isPast: false,
  };
}

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [countdown, setCountdown] = useState<CountdownState>(getCountdown);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;

    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('pointerup', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('touchend', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      audio.removeEventListener('canplay', tryPlay);
    };

    const tryPlay = () => {
      if (userPausedRef.current || !audio.paused) return;
      if (!hasStartedRef.current) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata is loaded
        }
      }
      audio
        .play()
        .then(() => {
          hasStartedRef.current = true;
          setIsPlaying(true);
          cleanupListeners();
        })
        .catch(() => setIsPlaying(false));
    };

    const handleFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-music-toggle="true"]')) return;
      tryPlay();
    };

    tryPlay();
    audio.addEventListener('canplay', tryPlay);

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('pointerup', handleFirstInteraction, { passive: true });
    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
    window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      cleanupListeners();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(MAPS_URL, {
      width: 240,
      margin: 1,
      color: {
        dark: '#3d4b29',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenInvitation = () => {
    setIsOpen(true);
    const audio = audioRef.current;
    if (audio && !userPausedRef.current && audio.paused) {
      if (!hasStartedRef.current) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata is loaded
        }
      }
      audio
        .play()
        .then(() => {
          hasStartedRef.current = true;
          setIsPlaying(true);
        })
        .catch(() => setIsPlaying(false));
    }
  };

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      if (!hasStartedRef.current) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata is loaded
        }
      }
      audio
        .play()
        .then(() => {
          hasStartedRef.current = true;
          setIsPlaying(true);
        })
        .catch(() => setIsPlaying(false));
    }
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(VENUE_ADDRESS);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleDownloadCalendar = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Majlis Sambut Menantu//Izzuddin & Shazmieliaa//MS',
      'BEGIN:VEVENT',
      'UID:izzuddin-shazmieliaa-20270320@majlissambutmenantu',
      'DTSTAMP:20261223T000000Z',
      'DTSTART:20270320T030000Z',
      'DTEND:20270320T080000Z',
      'SUMMARY:Majlis Sambut Menantu Izzuddin & Shazmieliaa',
      `LOCATION:${VENUE_ADDRESS}`,
      'DESCRIPTION:Majlis Sambut Menantu Izzuddin & Shazmieliaa di 160 Kampung Surau Haji Daud, 21070 Kuala Terengganu, Terengganu.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Izzuddin-Shazmieliaa-20Mac2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#ffefdd] text-[#516337] relative selection:bg-[#516337]/15">
      <audio
        ref={audioRef}
        src="/assets/aistudio/thousand-years.mp3"
        autoPlay
        loop
        playsInline
        preload="auto"
        onPlay={() => {
          hasStartedRef.current = true;
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
      />

      <FloatingPetals />
      {!isOpen && <FloralFrame />}

      {/* Cover Screen & Main Invitation View with smooth transition */}
      <AnimatePresence mode="wait">
      {!isOpen ? (
        <motion.main
          key="cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen flex items-center justify-center px-5 py-10 relative z-10"
        >
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Sampul Jemputan"
            className="w-full max-w-[390px] sm:max-w-[430px] min-h-[78vh] bg-[#fff5e9] rounded-[220px] border-[1.5px] border-[#ffe3be] px-7 py-16 flex flex-col items-center justify-center text-center shadow-[0_18px_45px_rgba(81,99,55,0.08)]"
          >
            <motion.p
              initial={{ opacity: 0, y: 8, letterSpacing: '0.26em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm tracking-[0.2em] uppercase font-medium text-[#516337] mb-7 max-w-[260px] leading-relaxed"
            >
              MAJLIS SAMBUT MENANTU
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="font-script text-[49px] leading-[50px] text-[#516337] font-normal animate-script-glow"
            >
              Izzuddin
              <span className="block text-[2.25rem] sm:text-[2.6rem] leading-[43px] my-1 font-serif-editorial italic">
                &amp;
              </span>
              Shazmieliaa
            </motion.h1>

            {/* Date Lockup matching reference card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 mb-8 w-full max-w-[280px]"
            >
              <p className="font-['Libre_Baskerville',serif] text-sm tracking-[0.24em] uppercase font-medium text-[#516337] mb-1">
                MAC
              </p>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.18em] uppercase font-bold font-['Libre_Baskerville',serif]">
                  Sabtu
                </div>
                <span className="font-['Libre_Baskerville',serif] text-[2.75rem] sm:text-[3.2rem] font-semibold leading-none text-[#516337] tabular-nums-clean px-1">
                  20
                </span>
                <div className="border-y border-[#516337]/60 py-1.5 text-xs sm:text-sm tracking-[0.16em] uppercase font-medium font-['Libre_Baskerville',serif]">
                  11 pagi
                </div>
              </div>
              <p className="font-['Libre_Baskerville',serif] text-base tracking-[0.26em] font-medium text-[#516337] mt-1.5 tabular-nums-clean">
                2027
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleOpenInvitation}
                className="min-h-[44px] px-7 py-3 rounded-full bg-[#516337] text-[#fff5e9] text-sm tracking-[0.16em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
              >
                Buka Jemputan
              </motion.button>
            </motion.div>
          </motion.section>
        </motion.main>
      ) : (
        <motion.main
          key="invitation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-[720px] mx-auto px-4 sm:px-6 py-10 sm:py-14"
        >
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Kad Jemputan Rasmi"
            className="relative bg-[#fff5e9] border border-[#ffe3be] shadow-[0_18px_45px_rgba(81,99,55,0.1)] overflow-hidden"
          >
            {/* Four-corner gold floral frame */}
            <CardFloralCorners />

            {/* Subtle classic inner frame border */}
            <div
              className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#c9a15d]/60 z-10"
              aria-hidden="true"
            />

            {/* Top Invitation Copy */}
            <div className="relative z-30 px-7 sm:px-14 pt-12 sm:pt-16 pb-8 text-center">
              <motion.h2
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-['Libre_Baskerville',serif] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase font-semibold text-[#516337] -mt-4 sm:-mt-6 pb-2 mb-5 border-b border-[#c9a15d]/50 max-w-[230px] mx-auto"
              >
                MAJLIS SAMBUT MENANTU
              </motion.h2>

              <motion.p
                dir="rtl"
                lang="ar"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="font-['Aref_Ruqaa','Amiri',serif] text-[1.9rem] sm:text-[2.3rem] leading-[1.65] font-normal text-[#516337] mb-3 select-none"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </motion.p>

              <p className="text-[14px] sm:text-[16px] text-[#516337] font-medium mb-4">
                Assalamualaikum W.B.T &amp; Salam Sejahtera
              </p>

              <div className="font-['Libre_Baskerville',serif] text-[13px] sm:text-[15px] tracking-[0.12em] uppercase font-semibold text-[#516337] leading-relaxed mb-5">
                <p>
                  Mazlan bin Ismail
                  <span className="block text-[11px] sm:text-xs font-normal tracking-[0.14em] mt-0.5">
                    (Jalil)
                  </span>
                </p>
                <p className="text-xs my-1 font-normal">&amp;</p>
                <p>
                  Rohaya binti A Rahman
                  <span className="block text-[11px] sm:text-xs font-normal tracking-[0.14em] mt-0.5">
                    (Kakha)
                  </span>
                </p>
              </div>

              <div className="text-[14px] sm:text-[16px] text-[#516337] leading-relaxed max-w-md mx-auto mb-6 space-y-1">
                <p>
                  Dengan penuh kesyukuran ke hadrat Ilahi, kami menjemput
                  Dato&apos;/Datin/Tuan/Puan/Encik/Cik
                </p>
                <p>ke majlis sambut menantu putera kami</p>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="font-script text-[2rem] sm:text-[2.5rem] font-normal text-[#516337] leading-[1.25]"
              >
                Muhammad Izzuddin bin Mazlan
                <span className="block font-serif-editorial italic text-[15px] sm:text-[17px] text-[#687752] my-1.5">
                  dengan pilihan hatinya
                </span>
                Nurul Shazmieliaa binti Ab Wahab
              </motion.h1>
            </div>

            {/* Middle Horizontal Band: Date | Countdown | Schedule */}
            <div className="relative z-30 grid grid-cols-1 sm:grid-cols-[0.88fr_1.35fr_1fr] items-stretch border-y border-[#ffe3be]/80">
              {/* Date */}
              <div className="bg-white px-4 py-5 flex flex-col items-center justify-center text-center">
                <p className="font-['Libre_Baskerville',serif] text-xl sm:text-[1.35rem] tracking-[0.16em] uppercase font-semibold text-[#516337]">
                  Sabtu
                </p>
                <p className="font-['Libre_Baskerville',serif] text-[13px] sm:text-sm tracking-[0.04em] text-[#516337] mt-1 tabular-nums-clean whitespace-nowrap">
                  20 Mac 2027
                </p>
              </div>

              {/* Live Countdown (between Date & Aturcara Majlis - classic cream design) */}
              <div className="bg-[#fff5e9] px-3 py-5 flex flex-col items-center justify-center text-center border-t sm:border-t-0 sm:border-x border-[#ffe3be]">
                <p className="text-[10.5px] sm:text-[11px] tracking-[0.2em] uppercase font-semibold text-[#687752] mb-2.5">
                  Menghitung Hari Bahagia
                </p>
                {countdown.isPast ? (
                  <p className="text-base font-semibold text-[#516337]">
                    Selamat Pengantin Baru
                  </p>
                ) : (
                  <div
                    id="countdown"
                    className="grid grid-cols-4 divide-x divide-[#ffe3be] w-full max-w-[235px]"
                  >
                    <div className="px-1.5">
                      <span className="block text-xl sm:text-2xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                        {countdown.days}
                      </span>
                      <span className="text-[10px] tracking-[0.12em] uppercase text-[#687752]">
                        Hari
                      </span>
                    </div>
                    <div className="px-1.5">
                      <span className="block text-xl sm:text-2xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                        {countdown.hours}
                      </span>
                      <span className="text-[10px] tracking-[0.12em] uppercase text-[#687752]">
                        Jam
                      </span>
                    </div>
                    <div className="px-1.5">
                      <span className="block text-xl sm:text-2xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                        {countdown.minutes}
                      </span>
                      <span className="text-[10px] tracking-[0.12em] uppercase text-[#687752]">
                        Minit
                      </span>
                    </div>
                    <div className="px-1.5">
                      <span className="block text-xl sm:text-2xl font-semibold text-[#516337] tabular-nums-clean leading-tight">
                        {countdown.seconds}
                      </span>
                      <span className="text-[10px] tracking-[0.12em] uppercase text-[#687752]">
                        Saat
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Schedule */}
              <div className="bg-white px-4 py-5 flex flex-col items-center justify-center text-center border-t sm:border-t-0 border-[#ffe3be]/60">
                <p className="font-['Libre_Baskerville',serif] text-xs tracking-[0.06em] uppercase font-semibold underline underline-offset-4 text-[#516337]">
                  Aturcara Majlis
                </p>
                <p className="text-[12.5px] sm:text-[13px] text-[#516337] mt-2 leading-snug">
                  <span className="block">
                    <span className="font-semibold">Jamuan Makan:</span>
                    <br />
                    11:00 Pagi - 4:00 Petang
                  </span>
                  <span className="block mt-1.5">
                    <span className="font-semibold">Ketibaan Pengantin:</span>
                    <br />
                    12:00 Tengah Hari
                  </span>
                </p>
              </div>
            </div>

            {/* Bottom Section: QR Code, Location & Closing Note */}
            <div className="relative z-30 px-7 sm:px-14 pt-8 pb-12 sm:pb-16 text-center">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8 mb-8">
                {/* QR Block */}
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-col items-center group"
                >
                  <div className="bg-white p-2 border border-[#ffe3be] shadow-xs group-hover:shadow-sm transition-shadow">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt="Kod QR Lokasi 160 Kampung Surau Haji Daud"
                        className="w-24 h-24 sm:w-28 sm:h-28 block"
                      />
                    ) : (
                      <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center text-xs text-[#687752]">
                        Memuat QR...
                      </div>
                    )}
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs leading-tight text-[#516337] max-w-[125px]">
                    Imbas QR kod untuk ke lokasi majlis
                  </span>
                </a>

                {/* Venue Text */}
                <div className="text-center sm:text-left">
                  <p className="font-['Libre_Baskerville',serif] text-xs sm:text-[13px] tracking-[0.08em] uppercase font-semibold underline underline-offset-4 text-[#516337] mb-2">
                    Lokasi Majlis
                  </p>
                  <p className="text-[14px] sm:text-[15.5px] text-[#516337] leading-relaxed">
                    160 Kampung Surau Haji Daud,
                    <br />
                    21070 Kuala Terengganu, Terengganu
                  </p>
                </div>
              </div>

              {/* Action Buttons right after Lokasi Majlis */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-8">
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#516337] text-[#fff5e9] text-xs tracking-[0.1em] uppercase font-semibold hover:bg-[#3d4b29] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Buka Google Maps</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full border border-[#516337] text-[#516337] text-xs tracking-[0.1em] uppercase font-semibold hover:bg-[#516337]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Alamat Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Salin Alamat</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCalendar}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full border border-[#516337]/50 text-[#516337] text-xs tracking-[0.1em] uppercase font-semibold hover:bg-[#516337]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Simpan Tarikh</span>
                </button>
              </div>

              <p className="font-serif-editorial italic text-[12px] text-[#687752] leading-relaxed max-w-sm mx-auto">
                Semoga dengan kehadiran para hadirin dapat
                <br />
                menyerikan lagi Majlis kami
              </p>
            </div>
          </motion.section>

          {/* Separate Contact Details Box */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Maklumat Hubungan"
            className="mt-8 rounded-[24px] bg-[#55673b] text-[#fff5e9] border border-[#c9a15d]/50 px-6 sm:px-10 py-7 text-center shadow-[0_14px_36px_rgba(81,99,55,0.12)]"
          >
            <p className="font-script text-[1.85rem] sm:text-[2.15rem] font-normal leading-tight mb-4 text-[#fff5e9]">
              Hubungi Kami
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-[13.5px] sm:text-[14.5px] font-medium tabular-nums-clean">
              {INVITATION_CONTACTS.map((contact) => (
                <div
                  key={contact.phoneHref}
                  className="flex items-center gap-2.5"
                >
                  <a
                    href={`tel:${contact.phoneHref}`}
                    className="font-['Libre_Baskerville',serif] text-[12.5px] sm:text-[13px] hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fff5e9]"
                  >
                    {contact.label}
                  </a>
                  <a
                    href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
                      'Assalamualaikum, saya ingin bertanya mengenai majlis sambut menantu Izzuddin & Shazmieliaa.'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp ${contact.label}`}
                    title={`WhatsApp ${contact.label}`}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#fff5e9]/15 hover:bg-[#fff5e9]/25 text-[#fff5e9] transition-colors shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </motion.section>

          <footer className="mt-8 pt-2 text-center text-xs tracking-[0.18em] uppercase text-[#687752]">
            <FloralDivider className="mb-4" />
            Izzuddin &amp; Shazmieliaa
          </footer>
        </motion.main>
      )}
      </AnimatePresence>

      {/* Floating Music Toggle (available on both cover and main views) */}
      <button
        type="button"
        data-music-toggle="true"
        onClick={handleToggleMusic}
        aria-label={isPlaying ? 'Hentikan muzik' : 'Mainkan muzik'}
        title={isPlaying ? 'Hentikan muzik' : 'Mainkan muzik'}
        className="fixed bottom-5 right-5 z-40 min-w-[46px] min-h-[46px] rounded-full bg-[#516337] text-[#fff5e9] shadow-lg flex items-center justify-center hover:bg-[#3d4b29] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#516337]"
      >
        {isPlaying ? (
          <Pause className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Music className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </div>
    </MotionConfig>
  );
}
