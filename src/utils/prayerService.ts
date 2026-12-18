import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan';
import {
  AppSettings,
  AsrMadhab,
  CalculationMethodId,
  ComputedPrayerItem,
  DailyPrayerSchedule,
  LocationDefinition,
  LocationId,
  PrayerKey,
} from '../types/prayer';

export const MEDEA_LOCATIONS: LocationDefinition[] = [
  {
    id: 'sawafine',
    village: 'الصوافين',
    commune: 'بلدية أم الجليل',
    daira: 'دائرة عزيز',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 35.8275,
    longitude: 2.6239,
    timezone: 'Africa/Algiers',
  },
  {
    id: 'oum_el_djalil',
    village: 'أم الجليل (المركز)',
    commune: 'بلدية أم الجليل',
    daira: 'دائرة عزيز',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 35.8194,
    longitude: 2.6331,
    timezone: 'Africa/Algiers',
  },
  {
    id: 'aziz',
    village: 'عزيز',
    commune: 'بلدية عزيز',
    daira: 'دائرة عزيز',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 35.8236,
    longitude: 2.4561,
    timezone: 'Africa/Algiers',
  },
  {
    id: 'derrag',
    village: 'دراق',
    commune: 'بلدية دراق',
    daira: 'دائرة عزيز',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 35.9125,
    longitude: 2.3836,
    timezone: 'Africa/Algiers',
  },
  {
    id: 'ksar_el_boukhari',
    village: 'قصر البخاري',
    commune: 'بلدية قصر البخاري',
    daira: 'دائرة قصر البخاري',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 35.8889,
    longitude: 2.7492,
    timezone: 'Africa/Algiers',
  },
  {
    id: 'medea',
    village: 'المدية',
    commune: 'بلدية المدية',
    daira: 'دائرة المدية',
    wilaya: 'ولاية المدية',
    country: 'الجزائر',
    latitude: 36.2642,
    longitude: 2.7539,
    timezone: 'Africa/Algiers',
  },
];

export const LOCATION_INFO = MEDEA_LOCATIONS[0];

export function getLocationById(id: LocationId | undefined): LocationDefinition {
  return MEDEA_LOCATIONS.find((l) => l.id === id) || MEDEA_LOCATIONS[0];
}

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export const CALCULATION_METHODS: { id: CalculationMethodId; label: string; detail: string }[] = [
  {
    id: 'algeria',
    label: 'وزارة الشؤون الدينية والأوقاف (الجزائر)',
    detail: 'زاوية الفجر 18° · زاوية العشاء 17°',
  },
  {
    id: 'mwl',
    label: 'رابطة العالم الإسلامي',
    detail: 'زاوية الفجر 18° · زاوية العشاء 17°',
  },
  {
    id: 'makkah',
    label: 'أم القرى (مكة المكرمة)',
    detail: 'زاوية الفجر 18.5° · العشاء 90 دقيقة بعد المغرب',
  },
  {
    id: 'egypt',
    label: 'الهيئة المصرية العامة للمساحة',
    detail: 'زاوية الفجر 19.5° · زاوية العشاء 17.5°',
  },
];

function buildParameters(
  methodId: CalculationMethodId,
  madhab: AsrMadhab,
  adjustments: Record<PrayerKey, number>
): CalculationParameters {
  let params: CalculationParameters;

  switch (methodId) {
    case 'algeria': {
      params = new CalculationParameters('Other', 18, 17);
      break;
    }
    case 'mwl':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'makkah':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'egypt':
      params = CalculationMethod.Egyptian();
      break;
    default:
      params = new CalculationParameters('Other', 18, 17);
  }

  params.madhab = madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;

  params.adjustments.fajr = adjustments.fajr || 0;
  params.adjustments.dhuhr = adjustments.dhuhr || 0;
  params.adjustments.asr = adjustments.asr || 0;
  params.adjustments.maghrib = adjustments.maghrib || 0;
  params.adjustments.isha = adjustments.isha || 0;

  return params;
}

export function formatAlgiersTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: LOCATION_INFO.timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatAlgiersClockWithSeconds(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: LOCATION_INFO.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function getAlgiersDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: LOCATION_INFO.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
  };
}

export function getAlgiersDateKey(date: Date): string {
  const { year, month, day } = getAlgiersDateParts(date);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatArabicDates(date: Date): {
  weekdayLabel: string;
  gregorianLabel: string;
  hijriLabel: string;
} {
  const weekdayLabel = new Intl.DateTimeFormat('ar-DZ', {
    timeZone: LOCATION_INFO.timezone,
    weekday: 'long',
  }).format(date);

  const gregorianLabel = new Intl.DateTimeFormat('ar-DZ', {
    timeZone: LOCATION_INFO.timezone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    numberingSystem: 'latn',
  }).format(date);

  let hijriLabel = '';
  try {
    hijriLabel = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      timeZone: LOCATION_INFO.timezone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    hijriLabel = new Intl.DateTimeFormat('ar-DZ-u-ca-islamic', {
      timeZone: LOCATION_INFO.timezone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      numberingSystem: 'latn',
    }).format(date);
  }

  return { weekdayLabel, gregorianLabel, hijriLabel };
}

export function computeDailySchedule(now: Date, settings: AppSettings): DailyPrayerSchedule {
  const location = getLocationById(settings.locationId);
  const coords = new Coordinates(location.latitude, location.longitude);
  const params = buildParameters(
    settings.calculationMethod,
    settings.madhab,
    settings.manualAdjustments
  );

  const { year, month, day } = getAlgiersDateParts(now);
  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const targetDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tomorrowDate = new Date(Date.UTC(year, month - 1, day + 1, 12, 0, 0));
  const yesterdayDate = new Date(Date.UTC(year, month - 1, day - 1, 12, 0, 0));
  const isFriday = targetDate.getUTCDay() === 5;

  const times = new PrayerTimes(coords, targetDate, params);
  const tomorrowTimes = new PrayerTimes(coords, tomorrowDate, params);
  const yesterdayTimes = new PrayerTimes(coords, yesterdayDate, params);
  const sunnah = new SunnahTimes(times);

  const imsak = new Date(times.fajr.getTime() - 10 * 60 * 1000);
  const duha = new Date(times.sunrise.getTime() + 15 * 60 * 1000);
  const fridayIstijaba = new Date(times.maghrib.getTime() - 60 * 60 * 1000);

  const rawList: { key: PrayerKey; time: Date }[] = [
    { key: 'fajr', time: times.fajr },
    { key: 'dhuhr', time: times.dhuhr },
    { key: 'asr', time: times.asr },
    { key: 'maghrib', time: times.maghrib },
    { key: 'isha', time: times.isha },
  ];

  const nowMs = now.getTime();
  const nextIndex = rawList.findIndex((p) => p.time.getTime() > nowMs);

  let nextPrayer: ComputedPrayerItem;
  let prevPrayerTime: Date;

  if (nextIndex === -1) {
    prevPrayerTime = times.isha;
    const remainingSeconds = Math.max(
      0,
      Math.floor((tomorrowTimes.fajr.getTime() - nowMs) / 1000)
    );
    nextPrayer = {
      key: 'fajr',
      arabicName: `${PRAYER_LABELS.fajr} (غداً)`,
      time: tomorrowTimes.fajr,
      formattedTime: formatAlgiersTime(tomorrowTimes.fajr),
      isPast: false,
      isNext: true,
      remainingSeconds,
    };
  } else {
    prevPrayerTime = nextIndex === 0 ? yesterdayTimes.isha : rawList[nextIndex - 1].time;
    const item = rawList[nextIndex];
    const remainingSeconds = Math.max(0, Math.floor((item.time.getTime() - nowMs) / 1000));
    nextPrayer = {
      key: item.key,
      arabicName: isFriday && item.key === 'dhuhr' ? 'الجمعة (الظهر)' : PRAYER_LABELS[item.key],
      time: item.time,
      formattedTime: formatAlgiersTime(item.time),
      isPast: false,
      isNext: true,
      remainingSeconds,
    };
  }

  const totalSpan = Math.max(1, nextPrayer.time.getTime() - prevPrayerTime.getTime());
  const elapsed = Math.max(0, nowMs - prevPrayerTime.getTime());
  const progressPercent = Math.min(100, Math.max(0, (elapsed / totalSpan) * 100));

  const prayers: ComputedPrayerItem[] = rawList.map((item, idx) => {
    const diffSec = Math.floor((item.time.getTime() - nowMs) / 1000);
    return {
      key: item.key,
      arabicName: isFriday && item.key === 'dhuhr' ? 'الجمعة' : PRAYER_LABELS[item.key],
      time: item.time,
      formattedTime: formatAlgiersTime(item.time),
      isPast: diffSec <= 0,
      isNext: idx === nextIndex,
      remainingSeconds: Math.max(0, diffSec),
    };
  });

  const { weekdayLabel, gregorianLabel, hijriLabel } = formatArabicDates(targetDate);

  return {
    date: targetDate,
    dateKey,
    isFriday,
    gregorianLabel,
    hijriLabel,
    weekdayLabel,
    prayers,
    sunrise: times.sunrise,
    sunriseFormatted: formatAlgiersTime(times.sunrise),
    imsak,
    imsakFormatted: formatAlgiersTime(imsak),
    duhaFormatted: formatAlgiersTime(duha),
    fridayIstijabaFormatted: formatAlgiersTime(fridayIstijaba),
    midnightFormatted: formatAlgiersTime(sunnah.middleOfTheNight),
    lastThirdFormatted: formatAlgiersTime(sunnah.lastThirdOfTheNight),
    nextPrayer,
    prevPrayerTime,
    progressPercent,
  };
}

export interface MonthlyRow {
  day: number;
  weekday: string;
  gregorianShort: string;
  hijriShort: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  isToday: boolean;
}

export function computeMonthlySchedule(
  year: number,
  month: number,
  settings: AppSettings,
  now: Date
): MonthlyRow[] {
  const location = getLocationById(settings.locationId);
  const coords = new Coordinates(location.latitude, location.longitude);
  const params = buildParameters(
    settings.calculationMethod,
    settings.madhab,
    settings.manualAdjustments
  );

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const todayParts = getAlgiersDateParts(now);

  const rows: MonthlyRow[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(Date.UTC(year, month - 1, d, 12, 0, 0));
    const times = new PrayerTimes(coords, date, params);

    const weekday = new Intl.DateTimeFormat('ar-DZ', {
      timeZone: LOCATION_INFO.timezone,
      weekday: 'short',
    }).format(date);

    const gregorianShort = `${String(d).padStart(2, '0')}/${String(month).padStart(2, '0')}`;

    let hijriShort = '';
    try {
      hijriShort = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        timeZone: LOCATION_INFO.timezone,
        day: 'numeric',
        month: 'short',
        numberingSystem: 'latn',
      }).format(date);
    } catch {
      hijriShort = '—';
    }

    rows.push({
      day: d,
      weekday,
      gregorianShort,
      hijriShort,
      fajr: formatAlgiersTime(times.fajr),
      sunrise: formatAlgiersTime(times.sunrise),
      dhuhr: formatAlgiersTime(times.dhuhr),
      asr: formatAlgiersTime(times.asr),
      maghrib: formatAlgiersTime(times.maghrib),
      isha: formatAlgiersTime(times.isha),
      isToday:
        todayParts.year === year && todayParts.month === month && todayParts.day === d,
    });
  }

  return rows;
}

export function getQiblaBearing(locationId?: LocationId): number {
  const location = getLocationById(locationId);
  const coords = new Coordinates(location.latitude, location.longitude);
  return Qibla(coords);
}

export function formatCountdownHMS(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':');
}

export function formatRemainingArabic(totalSeconds: number): string {
  if (totalSeconds <= 0) return 'حان الوقت';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0 && minutes > 0) return `متبقي ${hours} س و ${minutes} د`;
  if (hours > 0) return `متبقي ${hours} ساعة`;
  if (minutes > 0) return `متبقي ${minutes} دقيقة`;
  return `متبقي ${totalSeconds} ثانية`;
}
