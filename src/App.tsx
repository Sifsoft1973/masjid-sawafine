import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Bell,
  BellOff,
  BellRing,
  Calendar,
  Check,
  Compass,
  Copy,
  ImageDown,
  Mail,
  MapPin,
  MoonStar,
  Palette,
  Sliders,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import { ActiveAlarmOverlay, RingingAlarmState } from './components/ActiveAlarmOverlay';
import { AlarmSettingsView } from './components/AlarmSettingsView';
import {
  MihrabArchSilhouette,
  RubAlHizbIcon,
  ZelligePatternBackground,
} from './components/IslamicDecor';
import { MonthlyScheduleView } from './components/MonthlyScheduleView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallControls';
import { PrayerCard } from './components/PrayerCard';
import { QiblaAdhkarView } from './components/QiblaAdhkarView';
import { RecommendedChannelsCard } from './components/RecommendedChannelsCard';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { ISLAMIC_THEMES } from './constants/themes';
import {
  AppSettings,
  LocationId,
  NavTab,
  PrayerKey,
  PrayerLogStatus,
  SoundTone,
  ThemeId,
} from './types/prayer';
import { audioEngine } from './utils/audioEngine';
import {
  CALCULATION_METHODS,
  computeDailySchedule,
  formatAlgiersClockWithSeconds,
  formatAlgiersTime,
  formatCountdownHMS,
  getAlgiersDateKey,
  getAlgiersDateParts,
  getLocationById,
  MEDEA_LOCATIONS,
  PRAYER_LABELS,
} from './utils/prayerService';
import { exportFacebookShareImage } from './utils/shareCardGenerator';

const STORAGE_KEY = 'sawafine_prayer_settings_v1';
const LOGS_STORAGE_KEY = 'sawafine_prayer_logs_v1';
const CONTACT_EMAIL = 'sifounmohammed044@gmail.com';

type PrayerLogsMap = Record<string, Partial<Record<PrayerKey, PrayerLogStatus>>>;

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'andalus',
  locationId: 'sawafine',
  calculationMethod: 'algeria',
  madhab: 'maliki',
  volume: 0.8,
  snoozeMinutes: 5,
  iqamaEnabled: false,
  iqamaMinutes: 10,
  fridayReminderEnabled: true,
  manualAdjustments: {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
  alarms: {
    fajr: { enabled: true, offsetMinutes: 0, sound: 'dawn_bell' },
    dhuhr: { enabled: true, offsetMinutes: 0, sound: 'adhan_melody' },
    asr: { enabled: true, offsetMinutes: 0, sound: 'adhan_melody' },
    maghrib: { enabled: true, offsetMinutes: 0, sound: 'adhan_melody' },
    isha: { enabled: true, offsetMinutes: 0, sound: 'takbir' },
  },
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      manualAdjustments: {
        ...DEFAULT_SETTINGS.manualAdjustments,
        ...(parsed.manualAdjustments || {}),
      },
      alarms: {
        ...DEFAULT_SETTINGS.alarms,
        ...(parsed.alarms || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadInitialLogs(): PrayerLogsMap {
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PrayerLogsMap;
  } catch {
    return {};
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [prayerLogs, setPrayerLogs] = useState<PrayerLogsMap>(loadInitialLogs);
  const [activeTab, setActiveTab] = useState<NavTab>('daily');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [pendingScroll, setPendingScroll] = useState<{ id: string; nonce: number } | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState<RingingAlarmState | null>(null);
  const [snoozeAlarm, setSnoozeAlarm] = useState<{
    triggerAt: number;
    state: RingingAlarmState;
    tone: SoundTone;
  } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const triggeredKeysRef = useRef<Set<string>>(new Set());
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = CONTACT_EMAIL;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedEmail(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
        copyTimeoutRef.current = null;
      }, 2500);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(prayerLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prayerLogs]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Track scroll position for floating Scroll-to-Top button
  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Smoothly scroll target section into view after tab switch/render
  useEffect(() => {
    if (!pendingScroll) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.getElementById(pendingScroll.id);
      if (!el) return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const rect = el.getBoundingClientRect();
      const fitsInViewport = rect.height <= window.innerHeight - 110;
      el.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: fitsInViewport ? 'center' : 'start',
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pendingScroll]);

  const activeLocation = useMemo(
    () => getLocationById(settings.locationId),
    [settings.locationId]
  );

  const schedule = useMemo(() => computeDailySchedule(now, settings), [now, settings]);

  const activeThemeMeta = useMemo(
    () => ISLAMIC_THEMES.find((t) => t.id === settings.theme) || ISLAMIC_THEMES[0],
    [settings.theme]
  );

  const activeMethodLabel = useMemo(
    () =>
      CALCULATION_METHODS.find((m) => m.id === settings.calculationMethod)?.label ||
      CALCULATION_METHODS[0].label,
    [settings.calculationMethod]
  );

  const todayLogs = prayerLogs[schedule.dateKey] || {};
  const todayCompletedCount = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerKey[]).filter(
    (k) => todayLogs[k] && todayLogs[k] !== 'none'
  ).length;
  const todayMosqueCount = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerKey[]).filter(
    (k) => todayLogs[k] === 'mosque'
  ).length;

  const weeklyStats = useMemo(() => {
    let total = 0;
    let mosque = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getTime() - i * 86400_000);
      const key = getAlgiersDateKey(d);
      const dayLog = prayerLogs[key];
      if (!dayLog) continue;
      for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerKey[]) {
        if (dayLog[k] && dayLog[k] !== 'none') total++;
        if (dayLog[k] === 'mosque') mosque++;
      }
    }
    return { total, mosque };
  }, [now, prayerLogs]);

  const unlockAudioAndNotifications = useCallback(async () => {
    const ok = audioEngine.unlockAudio();
    if (ok) setAudioUnlocked(true);
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          setNotificationPermission(perm);
        } catch {
          // Ignore permission cancellation
        }
      } else {
        setNotificationPermission(Notification.permission);
      }
    }
  }, []);

  const fireAlarm = useCallback(
    (state: RingingAlarmState, tone: SoundTone, customTitle?: string) => {
      setRingingAlarm(state);
      audioEngine.startAlarmLoop(tone, settings.volume);

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(customTitle || `حان موعد صلاة ${state.prayerName}`, {
            body: state.isPreReminder
              ? `تذكير قبل الأذان بـ ${state.offsetMinutes} دقائق (${state.formattedTime}) · ${activeLocation.village}`
              : `حيّ على الصلاة (${state.formattedTime}) · توقيت ${activeLocation.village}`,
          });
        } catch {
          // Ignore browser notification errors
        }
      }
    },
    [settings.volume, activeLocation.village]
  );

  // Check prayer, Iqama, and Friday reminder triggers every second
  useEffect(() => {
    const nowMs = now.getTime();

    if (snoozeAlarm && nowMs >= snoozeAlarm.triggerAt) {
      const target = snoozeAlarm;
      setSnoozeAlarm(null);
      fireAlarm(target.state, target.tone);
      return;
    }

    const { year, month, day } = getAlgiersDateParts(now);
    const currentHHMM = formatAlgiersTime(now);

    for (const prayer of schedule.prayers) {
      const cfg = settings.alarms[prayer.key];
      if (!cfg.enabled) continue;

      // 1. Main Athan / Pre-Athan alarm
      const triggerDate = new Date(prayer.time.getTime() - cfg.offsetMinutes * 60 * 1000);
      const triggerHHMM = formatAlgiersTime(triggerDate);
      const triggerKey = `${year}-${month}-${day}-${prayer.key}-${cfg.offsetMinutes}-${triggerHHMM}`;

      if (currentHHMM === triggerHHMM && !triggeredKeysRef.current.has(triggerKey)) {
        if (Math.abs(nowMs - triggerDate.getTime()) < 59000) {
          triggeredKeysRef.current.add(triggerKey);
          fireAlarm(
            {
              prayerName: prayer.arabicName,
              formattedTime: prayer.formattedTime,
              isPreReminder: cfg.offsetMinutes > 0,
              offsetMinutes: cfg.offsetMinutes,
            },
            cfg.sound
          );
        }
      }

      // 2. Iqama reminder after Athan
      if (settings.iqamaEnabled) {
        const iqamaDate = new Date(
          prayer.time.getTime() + settings.iqamaMinutes * 60 * 1000
        );
        const iqamaHHMM = formatAlgiersTime(iqamaDate);
        const iqamaKey = `${year}-${month}-${day}-iqama-${prayer.key}-${iqamaHHMM}`;
        if (currentHHMM === iqamaHHMM && !triggeredKeysRef.current.has(iqamaKey)) {
          if (Math.abs(nowMs - iqamaDate.getTime()) < 59000) {
            triggeredKeysRef.current.add(iqamaKey);
            fireAlarm(
              {
                prayerName: `إقامة ${prayer.arabicName}`,
                formattedTime: iqamaHHMM,
                isPreReminder: false,
                offsetMinutes: 0,
              },
              'gentle_chime',
              `موعد إقامة صلاة ${prayer.arabicName}`
            );
          }
        }
      }
    }

    // 3. Friday reminders (30 min before Jumu'ah + 60 min before Maghrib for Istijaba hour)
    if (schedule.isFriday && settings.fridayReminderEnabled) {
      const dhuhrPrayer = schedule.prayers[1];
      const maghribPrayer = schedule.prayers[3];

      const jumuahPrep = new Date(dhuhrPrayer.time.getTime() - 30 * 60 * 1000);
      const jumuahHHMM = formatAlgiersTime(jumuahPrep);
      const jumuahKey = `${year}-${month}-${day}-friday-prep-${jumuahHHMM}`;
      if (currentHHMM === jumuahHHMM && !triggeredKeysRef.current.has(jumuahKey)) {
        if (Math.abs(nowMs - jumuahPrep.getTime()) < 59000) {
          triggeredKeysRef.current.add(jumuahKey);
          fireAlarm(
            {
              prayerName: 'التبكير للجمعة وقراءة سورة الكهف',
              formattedTime: dhuhrPrayer.formattedTime,
              isPreReminder: true,
              offsetMinutes: 30,
            },
            'gentle_chime',
            'تذكير صلاة الجمعة'
          );
        }
      }

      const istijabaDate = new Date(maghribPrayer.time.getTime() - 60 * 60 * 1000);
      const istijabaHHMM = formatAlgiersTime(istijabaDate);
      const istijabaKey = `${year}-${month}-${day}-friday-istijaba-${istijabaHHMM}`;
      if (currentHHMM === istijabaHHMM && !triggeredKeysRef.current.has(istijabaKey)) {
        if (Math.abs(nowMs - istijabaDate.getTime()) < 59000) {
          triggeredKeysRef.current.add(istijabaKey);
          fireAlarm(
            {
              prayerName: 'ساعة الاستجابة يوم الجمعة',
              formattedTime: istijabaHHMM,
              isPreReminder: true,
              offsetMinutes: 60,
            },
            'gentle_chime',
            'ساعة الاستجابة للدعاء قبل المغرب'
          );
        }
      }
    }
  }, [
    now,
    schedule.prayers,
    schedule.isFriday,
    settings.alarms,
    settings.iqamaEnabled,
    settings.iqamaMinutes,
    settings.fridayReminderEnabled,
    snoozeAlarm,
    fireAlarm,
  ]);

  const handleSelectTheme = (id: ThemeId) => {
    setSettings((prev) => ({ ...prev, theme: id }));
  };

  const PRAYER_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const enabledAlarmsCount = PRAYER_KEYS.filter((k) => settings.alarms[k].enabled).length;
  const allAlarmsEnabled = enabledAlarmsCount === PRAYER_KEYS.length;

  const handleToggleAllAlarms = () => {
    if (!allAlarmsEnabled) {
      void unlockAudioAndNotifications();
      setSettings((prev) => {
        const nextAlarms = { ...prev.alarms };
        for (const key of PRAYER_KEYS) {
          nextAlarms[key] = {
            ...nextAlarms[key],
            enabled: true,
            sound:
              nextAlarms[key].sound === 'silent'
                ? key === 'fajr'
                  ? 'dawn_bell'
                  : 'adhan_melody'
                : nextAlarms[key].sound,
          };
        }
        return { ...prev, alarms: nextAlarms };
      });
    } else {
      audioEngine.stop();
      setRingingAlarm(null);
      setSettings((prev) => {
        const nextAlarms = { ...prev.alarms };
        for (const key of PRAYER_KEYS) {
          nextAlarms[key] = {
            ...nextAlarms[key],
            enabled: false,
          };
        }
        return { ...prev, alarms: nextAlarms };
      });
    }
  };

  const handleToggleAlarm = (key: PrayerKey) => {
    void unlockAudioAndNotifications();
    setSettings((prev) => ({
      ...prev,
      alarms: {
        ...prev.alarms,
        [key]: { ...prev.alarms[key], enabled: !prev.alarms[key].enabled },
      },
    }));
  };

  const handleChangeOffset = (key: PrayerKey, offset: 0 | 5 | 10 | 15) => {
    setSettings((prev) => ({
      ...prev,
      alarms: {
        ...prev.alarms,
        [key]: { ...prev.alarms[key], offsetMinutes: offset },
      },
    }));
  };

  const handleChangeSound = (key: PrayerKey, sound: SoundTone) => {
    void unlockAudioAndNotifications();
    setSettings((prev) => ({
      ...prev,
      alarms: {
        ...prev.alarms,
        [key]: { ...prev.alarms[key], sound },
      },
    }));
  };

  const handleChangeLogStatus = (key: PrayerKey, status: PrayerLogStatus) => {
    setPrayerLogs((prev) => ({
      ...prev,
      [schedule.dateKey]: {
        ...(prev[schedule.dateKey] || {}),
        [key]: status,
      },
    }));
  };

  const handlePreviewSound = (tone: SoundTone) => {
    setAudioUnlocked(true);
    audioEngine.playOnce(tone, settings.volume);
  };

  const handleTriggerTestAlarm = () => {
    setAudioUnlocked(true);
    const next = schedule.nextPrayer;
    const baseKey = next.key;
    const cfg = settings.alarms[baseKey];
    fireAlarm(
      {
        prayerName: PRAYER_LABELS[baseKey],
        formattedTime: next.formattedTime,
        isPreReminder: false,
        offsetMinutes: 0,
      },
      cfg.sound === 'silent' ? 'adhan_melody' : cfg.sound
    );
  };

  const handleStopAlarm = () => {
    audioEngine.stop();
    setRingingAlarm(null);
  };

  const handleSnoozeAlarm = () => {
    if (!ringingAlarm) return;
    audioEngine.stop();
    const state = ringingAlarm;
    setRingingAlarm(null);
    setSnoozeAlarm({
      triggerAt: Date.now() + settings.snoozeMinutes * 60 * 1000,
      state,
      tone: 'adhan_melody',
    });
  };

  const handleResetDefaults = () => {
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      theme: prev.theme,
    }));
  };

  const handleExportFacebookImage = async () => {
    setIsExportingImage(true);
    try {
      await exportFacebookShareImage(schedule, activeLocation, settings.theme);
    } finally {
      setIsExportingImage(false);
    }
  };

  const navItems: {
    id: NavTab;
    sectionId: string;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'daily', sectionId: 'section-daily', label: 'المواقيت اليومية', icon: Sun },
    { id: 'alarms', sectionId: 'section-alarms', label: 'إعدادات المنبّه', icon: Sliders },
    { id: 'monthly', sectionId: 'section-monthly', label: 'التقويم الشهري', icon: Calendar },
    { id: 'qibla', sectionId: 'section-qibla', label: 'القبلة والأذكار', icon: Compass },
  ];

  const handleNavigate = (tab: NavTab, sectionId: string) => {
    setActiveTab(tab);
    setPendingScroll({ id: sectionId, nonce: Date.now() });
  };

  const handleScrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleScrollToAbout = () => {
    const el = document.getElementById('section-channels');
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div
      className="min-h-screen flex flex-col relative pb-20 md:pb-8"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Very Top Center Luminous Name Banner */}
      <div
        className="w-full py-2 px-4 flex items-center justify-center border-b"
        style={{
          background: 'linear-gradient(135deg, var(--bg-hero), var(--bg-hero-end))',
          borderColor: 'var(--gold)',
        }}
      >
        <div className="flex items-center justify-center gap-2.5 text-center">
          <RubAlHizbIcon className="w-4 h-4 shrink-0 text-[#fde68a]" />
          <span className="font-display text-xl sm:text-2xl font-bold tracking-wide developer-glow">
            سيفون محمد
          </span>
          <RubAlHizbIcon className="w-4 h-4 shrink-0 text-[#fde68a]" />
        </div>
      </div>

      {/* Top Navigation Bar — 3-Zone Contract */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-4 lg:gap-6">
          <button
            type="button"
            onClick={() => handleNavigate('daily', 'section-daily')}
            className="font-kufi text-[15px] sm:text-lg md:text-[15px] lg:text-xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 sm:gap-2.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <RubAlHizbIcon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span>مسجد أبو عبيدة بن الجراح</span>
          </button>

          <nav className="hidden md:flex items-center gap-3 lg:gap-6" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id, item.sectionId)}
                  className="py-2 text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2"
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    borderColor: isActive ? 'var(--accent)' : 'transparent',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleScrollToAbout}
              aria-label="عن البرنامج والقناة"
              title="عن البرنامج والقناة"
              className="about-glow-btn min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 lg:px-3.5 py-2 rounded-xl text-[11px] lg:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: 'var(--gold)' }}
            >
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--gold)' }} />
              <span className="hidden sm:inline">عن البرنامج والقناة</span>
            </button>

            <button
              type="button"
              onClick={() => setIsThemeModalOpen(true)}
              aria-label="تغيير الثيم"
              className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 lg:px-4 py-2 rounded-xl text-[11px] lg:text-xs font-semibold inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
                outlineColor: 'var(--accent)',
              }}
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">الثيم</span>
              <span className="hidden sm:inline">تغيير الثيم</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-8">
        {/* Hero Focal Anchor — Islamic Mihrab Horizon & Next Prayer Countdown */}
        <section
          className="relative rounded-3xl overflow-hidden p-6 sm:p-8 lg:p-10 shadow-lg"
          style={{
            background: 'linear-gradient(135deg, var(--bg-hero), var(--bg-hero-end))',
            color: 'var(--hero-text)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{ color: 'var(--gold)' }}
          >
            <ZelligePatternBackground />
          </div>

          <MihrabArchSilhouette className="hidden lg:block absolute left-8 bottom-0 w-52 h-60 opacity-20 pointer-events-none" />

          {/* Centered Kufi Mosque Title & Region Subtitle */}
          <div className="relative z-10 text-center pb-6 mb-6 border-b border-white/15 space-y-2">
            <h2
              className="font-kufi text-3xl sm:text-4xl lg:text-5xl font-bold leading-snug tracking-wide"
              style={{ color: 'var(--gold)' }}
            >
              مسجد أبو عبيدة بن الجراح
            </h2>
            <p
              className="text-sm sm:text-base lg:text-lg font-medium"
              style={{ color: 'var(--hero-muted)' }}
            >
              منطقة {activeLocation.village} — {activeLocation.commune}، {activeLocation.wilaya}
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              {/* Unboxed Metadata Line */}
              <div
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium"
                style={{ color: 'var(--hero-muted)' }}
              >
                <span className="font-bold" style={{ color: 'var(--hero-text)' }}>
                  {activeLocation.daira}
                </span>
                <span aria-hidden="true">·</span>
                <span>{schedule.weekdayLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{schedule.hijriLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{schedule.gregorianLabel}</span>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold" style={{ color: 'var(--gold)' }}>
                  الصلاة القادمة: صلاة {schedule.nextPrayer.arabicName} (الساعة{' '}
                  <span className="font-numeric tabular-nums" dir="ltr">
                    {schedule.nextPrayer.formattedTime}
                  </span>
                  )
                </p>
                <div className="flex flex-wrap items-baseline gap-4">
                  <h1
                    className="font-numeric text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight tabular-nums leading-none"
                    dir="ltr"
                  >
                    {formatCountdownHMS(schedule.nextPrayer.remainingSeconds)}
                  </h1>
                  <span
                    className="text-sm sm:text-base font-medium"
                    style={{ color: 'var(--hero-muted)' }}
                  >
                    متبقية حتى رفع الأذان
                  </span>
                </div>
              </div>

              {/* Elapsed Progress Bar */}
              <div className="max-w-xl space-y-1.5">
                <div
                  className="flex items-center justify-between text-xs"
                  style={{ color: 'var(--hero-muted)' }}
                >
                  <span>تقدّم الوقت نحو {schedule.nextPrayer.arabicName}</span>
                  <span className="font-numeric tabular-nums" dir="ltr">
                    {Math.round(schedule.progressPercent)}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden bg-white/15">
                  <div
                    className="h-full rounded-full transition-transform duration-500 origin-right"
                    style={{
                      width: `${schedule.progressPercent}%`,
                      backgroundColor: 'var(--gold)',
                    }}
                  />
                </div>
              </div>

              {/* Direct Interactive Audio, Facebook Image & Install Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleTriggerTestAlarm}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--gold)',
                    color: '#0b0e12',
                  }}
                >
                  <BellRing className="w-4 h-4" />
                  <span>تجربة منبّه الأذان</span>
                </button>

                <button
                  type="button"
                  onClick={unlockAudioAndNotifications}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors hover:bg-white/20 whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    color: 'var(--hero-text)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {audioUnlocked ? 'الصوت مفعّل وجاهز' : 'تفعيل الصوت والإشعارات'}
                  </span>
                </button>

                <PWAInstallButton />

                {snoozeAlarm && (
                  <span className="text-xs font-semibold" style={{ color: 'var(--gold)' }}>
                    تنبيه غفوة مجدول بعد قليل
                  </span>
                )}
              </div>
            </div>

            {/* Live Algiers Clock & Quick Theme Switcher */}
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-between gap-5">
              <div className="lg:text-left">
                <div className="text-xs font-medium" style={{ color: 'var(--hero-muted)' }}>
                  الوقت الحالي (الجزائر UTC+1)
                </div>
                <div
                  className="font-numeric text-3xl sm:text-4xl font-bold tabular-nums mt-1"
                  dir="ltr"
                >
                  {formatAlgiersClockWithSeconds(now)}
                </div>
                <div className="text-xs mt-1.5" style={{ color: 'var(--hero-muted)' }}>
                  {activeMethodLabel}
                </div>
              </div>

              <div className="w-full lg:w-auto">
                <div
                  className="text-xs font-medium mb-2 lg:text-left"
                  style={{ color: 'var(--hero-muted)' }}
                >
                  الثيم النشط:{' '}
                  <strong style={{ color: 'var(--hero-text)' }}>{activeThemeMeta.name}</strong>
                </div>
                <div
                  className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.22)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                  }}
                  role="group"
                  aria-label="تبديل سريع بين الثيمات الخمسة"
                >
                  {ISLAMIC_THEMES.map((theme) => {
                    const selected = theme.id === settings.theme;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => handleSelectTheme(theme.id)}
                        title={theme.name}
                        aria-label={`اختيار ثيم ${theme.name}`}
                        aria-pressed={selected}
                        className="h-9 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-all"
                        style={{
                          backgroundColor: selected ? 'rgba(255,255,255,0.18)' : 'transparent',
                          color: 'var(--hero-text)',
                          border: selected
                            ? '1px solid var(--gold)'
                            : '1px solid transparent',
                        }}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: theme.swatches[1] }}
                        />
                        <span className="hidden sm:inline whitespace-nowrap">
                          {theme.name.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active Tab View */}
        {activeTab === 'daily' && (
          <section
            id="section-daily"
            aria-labelledby="daily-prayers-heading"
            className="scroll-section space-y-5"
          >
            {/* Section Header + Location Quick Switch + Facebook Card Export + Daily Tracker Summary */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h2
                  id="daily-prayers-heading"
                  className="font-display text-2xl sm:text-3xl font-bold"
                >
                  أوقات الصلوات الخمس والمنبّه
                </h2>
                <div
                  className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="tabular-nums">
                    صلوات اليوم المسجلة: <strong>{todayCompletedCount} / 5</strong> (في المسجد:{' '}
                    {todayMosqueCount})
                  </span>
                  <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                    ·
                  </span>
                  <span className="tabular-nums">
                    حصيلة 7 أيام: <strong>{weeklyStats.total}</strong> صلاة (في المسجد:{' '}
                    {weeklyStats.mosque})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Quick Médéa Town Selector */}
                <label className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <select
                    aria-label="تغيير المنطقة في ولاية المدية"
                    value={settings.locationId}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        locationId: e.target.value as LocationId,
                      }))
                    }
                    className="min-h-[42px] rounded-xl px-3 text-xs sm:text-sm font-semibold outline-none cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {MEDEA_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.village} ({loc.commune})
                      </option>
                    ))}
                  </select>
                </label>

                {/* Mosque Offset Card Shortcut */}
                <button
                  type="button"
                  onClick={() => handleNavigate('alarms', 'section-mosque')}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <Sliders className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span>بطاقة المسجد</span>
                </button>

                {/* Facebook Share Card Export Button */}
                <button
                  type="button"
                  disabled={isExportingImage}
                  onClick={handleExportFacebookImage}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <ImageDown className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <span>{isExportingImage ? 'جاري تجهيز البطاقة...' : 'حفظ صورة لفيسبوك'}</span>
                </button>
              </div>
            </div>

            {/* Master All-Prayers Alarm Toggle Bar */}
            <div
              className="rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{
                backgroundColor: allAlarmsEnabled ? 'var(--accent-soft)' : 'var(--bg-surface)',
                border: allAlarmsEnabled
                  ? '1.5px solid var(--accent)'
                  : '1px solid var(--border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-start sm:items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: allAlarmsEnabled ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: allAlarmsEnabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
                  }}
                >
                  {allAlarmsEnabled ? (
                    <Bell className="w-5 h-5" />
                  ) : (
                    <BellOff className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold">
                    التحكم الشامل في منبّه الصلوات الخمس
                  </div>
                  <div
                    className="text-xs mt-0.5 tabular-nums"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {allAlarmsEnabled
                      ? 'منبّه جميع الصلوات مفعّل الآن (5 / 5) بصوت الأذان · يمكنك تعطيل أي صلاة بمفردها أدناه'
                      : enabledAlarmsCount === 0
                      ? 'منبّه جميع الصلوات معطّل حالياً (0 / 5)'
                      : `مفعّل لـ ${enabledAlarmsCount} من أصل 5 صلوات`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleAllAlarms}
                aria-pressed={allAlarmsEnabled}
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: allAlarmsEnabled ? 'var(--bg-surface)' : 'var(--accent)',
                  color: allAlarmsEnabled ? 'var(--text-primary)' : 'var(--accent-contrast)',
                  border: allAlarmsEnabled
                    ? '1.5px solid var(--border-strong)'
                    : '1px solid transparent',
                }}
              >
                {allAlarmsEnabled ? (
                  <>
                    <BellOff className="w-4 h-4" />
                    <span>تعطيل الكل</span>
                  </>
                ) : (
                  <>
                    <BellRing className="w-4 h-4" />
                    <span>تفعيل منبه جميع الصلوات</span>
                  </>
                )}
              </button>
            </div>

            {/* Balanced 3x2 Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {schedule.prayers.map((prayer) => (
                <PrayerCard
                  key={prayer.key}
                  prayer={prayer}
                  alarm={settings.alarms[prayer.key]}
                  logStatus={todayLogs[prayer.key] || 'none'}
                  onToggleAlarm={handleToggleAlarm}
                  onChangeOffset={handleChangeOffset}
                  onChangeSound={handleChangeSound}
                  onPreviewSound={handlePreviewSound}
                  onChangeLogStatus={handleChangeLogStatus}
                />
              ))}

              {/* 6th Card: Sunrise, Duha, Qiyam & Friday Istijaba */}
              <article
                className="rounded-2xl p-5 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MoonStar className="w-4 h-4 shrink-0" style={{ color: 'var(--gold)' }} />
                      <h3 className="font-display text-2xl font-bold leading-none">
                        الشروق والقيام والسنن
                      </h3>
                    </div>
                    <p
                      className="mt-2 text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {schedule.isFriday
                        ? 'اليوم جمعة: لا تنسَ سورة الكهف وساعة الاستجابة قبل المغرب'
                        : 'أوقات مساعدة للصيام وصلاة الضحى وقيام الليل'}
                    </p>
                  </div>
                </div>

                <div className="h-px w-full" style={{ backgroundColor: 'var(--border)' }} />

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div
                    className="flex items-center justify-between py-1.5 border-b"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>الإمساك</span>
                    <span className="font-numeric font-bold tabular-nums" dir="ltr">
                      {schedule.imsakFormatted}
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-between py-1.5 border-b"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>الشروق</span>
                    <span className="font-numeric font-bold tabular-nums" dir="ltr">
                      {schedule.sunriseFormatted}
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-between py-1.5 border-b"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>بداية الضحى</span>
                    <span className="font-numeric font-bold tabular-nums" dir="ltr">
                      {schedule.duhaFormatted}
                    </span>
                  </div>
                  <div
                    className="flex items-center justify-between py-1.5 border-b"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>منتصف الليل</span>
                    <span className="font-numeric font-bold tabular-nums" dir="ltr">
                      {schedule.midnightFormatted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span style={{ color: 'var(--text-secondary)' }}>الثلث الأخير</span>
                    <span className="font-numeric font-bold tabular-nums" dir="ltr">
                      {schedule.lastThirdFormatted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span style={{ color: schedule.isFriday ? 'var(--accent)' : 'var(--text-secondary)' }}>
                      ساعة الجمعة
                    </span>
                    <span
                      className="font-numeric font-bold tabular-nums"
                      style={{ color: schedule.isFriday ? 'var(--accent)' : 'var(--text-primary)' }}
                      dir="ltr"
                    >
                      {schedule.fridayIstijabaFormatted}
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        {activeTab === 'alarms' && (
          <AlarmSettingsView
            settings={settings}
            notificationPermission={notificationPermission}
            onRequestNotification={unlockAudioAndNotifications}
            onUpdateSettings={setSettings}
            onPreviewSound={handlePreviewSound}
            onTriggerTestAlarm={handleTriggerTestAlarm}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activeTab === 'monthly' && (
          <MonthlyScheduleView settings={settings} now={now} />
        )}

        {activeTab === 'qibla' && <QiblaAdhkarView location={activeLocation} />}

        {/* Standalone Recommended Religious Channels Card (Directly above Footer & below Mosque Card) */}
        <RecommendedChannelsCard />
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md grid grid-cols-5 h-16 px-1"
        aria-label="تنقل الهاتف"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id, item.sectionId)}
              className="flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[11px] font-semibold cursor-pointer"
              style={{
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[68px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleScrollToAbout}
          aria-label="عن البرنامج والقناة"
          className="flex flex-col items-center justify-center gap-1 text-[10px] sm:text-[11px] font-bold cursor-pointer"
          style={{ color: 'var(--gold)' }}
        >
          <span
            className="about-glow-btn w-7 h-7 rounded-full inline-flex items-center justify-center"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
          </span>
          <span className="truncate max-w-[68px]">عن القناة</span>
        </button>
      </nav>

      {/* Quiet Editorial Footer */}
      <footer
        className="max-w-7xl mx-auto w-full px-4 sm:px-6 mt-12 pt-6 pb-4 border-t text-xs flex flex-col gap-4"
        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-start">
          <span>
            مواقيت {activeLocation.village} · {activeLocation.commune}، {activeLocation.daira}،{' '}
            {activeLocation.wilaya}
          </span>
          <span>
            حساب فلكي معتمد وفق معايير وزارة الشؤون الدينية والأوقاف الجزائرية
          </span>
        </div>

        <div
          className="pt-4 border-t flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-center leading-relaxed"
          style={{ borderColor: 'color-mix(in srgb, var(--border) 65%, transparent)' }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>
            إعداد: سيفون محمد (صاحب قناة حقائق) — للتواصل عبر البريد الإلكتروني:
          </span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 rounded transition-opacity hover:opacity-90"
            style={{ color: 'var(--accent)', outlineColor: 'var(--accent)' }}
            title="إرسال رسالة بريد إلكتروني"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>{CONTACT_EMAIL}</span>
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={copiedEmail ? 'تم نسخ البريد الإلكتروني' : 'نسخ البريد الإلكتروني'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: copiedEmail
                ? 'color-mix(in srgb, var(--accent) 14%, transparent)'
                : 'var(--bg-subtle)',
              borderColor: copiedEmail ? 'var(--accent)' : 'var(--border)',
              color: copiedEmail ? 'var(--accent)' : 'var(--text-secondary)',
              outlineColor: 'var(--accent)',
            }}
          >
            {copiedEmail ? (
              <>
                <Check className="w-3 h-3 shrink-0" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 shrink-0" />
                <span>نسخ</span>
              </>
            )}
          </button>
        </div>
      </footer>

      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        currentTheme={settings.theme}
        onSelectTheme={handleSelectTheme}
        onClose={() => setIsThemeModalOpen(false)}
      />

      <ActiveAlarmOverlay
        alarm={ringingAlarm}
        snoozeMinutes={settings.snoozeMinutes}
        onStop={handleStopAlarm}
        onSnooze={handleSnoozeAlarm}
      />

      {/* Floating Scroll-to-Top Button (Bottom-Right with Emerald/Gold Pulse Glow) */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="العودة إلى الأعلى"
        title="العودة إلى الأعلى"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        className={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
          showScrollTop
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-90 translate-y-3 pointer-events-none'
        }`}
        style={{ outlineColor: 'var(--gold)' }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full scroll-top-ring pointer-events-none"
        />
        <span
          className="relative w-full h-full rounded-full scroll-top-btn flex items-center justify-center"
        >
          <ArrowUp className="w-5 h-5" />
        </span>
      </button>

      <OfflineIndicator />
    </div>
  );
}
