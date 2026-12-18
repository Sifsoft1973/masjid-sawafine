export type ThemeId = 'andalus' | 'medina' | 'atlas' | 'parchment' | 'laylat';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type SoundTone = 'adhan_melody' | 'takbir' | 'dawn_bell' | 'gentle_chime' | 'silent';

export type CalculationMethodId = 'algeria' | 'mwl' | 'makkah' | 'egypt';

export type AsrMadhab = 'maliki' | 'hanafi';

export type NavTab = 'daily' | 'alarms' | 'monthly' | 'qibla';

export type LocationId =
  | 'sawafine'
  | 'oum_el_djalil'
  | 'aziz'
  | 'derrag'
  | 'ksar_el_boukhari'
  | 'medea';

export interface LocationDefinition {
  id: LocationId;
  village: string;
  commune: string;
  daira: string;
  wilaya: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type PrayerLogStatus = 'none' | 'home' | 'mosque';

export interface PrayerAlarmConfig {
  enabled: boolean;
  offsetMinutes: 0 | 5 | 10 | 15; // minutes before prayer time
  sound: SoundTone;
}

export interface AppSettings {
  theme: ThemeId;
  locationId: LocationId;
  calculationMethod: CalculationMethodId;
  madhab: AsrMadhab;
  volume: number; // 0 to 1
  snoozeMinutes: 5 | 10 | 15;
  iqamaEnabled: boolean;
  iqamaMinutes: 10 | 15 | 20;
  fridayReminderEnabled: boolean;
  manualAdjustments: Record<PrayerKey, number>; // -15 to +15 min
  alarms: Record<PrayerKey, PrayerAlarmConfig>;
}

export interface ComputedPrayerItem {
  key: PrayerKey;
  arabicName: string;
  time: Date;
  formattedTime: string;
  isPast: boolean;
  isNext: boolean;
  remainingSeconds: number;
}

export interface DailyPrayerSchedule {
  date: Date;
  dateKey: string; // YYYY-MM-DD in Algiers
  isFriday: boolean;
  gregorianLabel: string;
  hijriLabel: string;
  weekdayLabel: string;
  prayers: ComputedPrayerItem[];
  sunrise: Date;
  sunriseFormatted: string;
  imsak: Date;
  imsakFormatted: string;
  duhaFormatted: string;
  fridayIstijabaFormatted: string;
  midnightFormatted: string;
  lastThirdFormatted: string;
  nextPrayer: ComputedPrayerItem;
  prevPrayerTime: Date;
  progressPercent: number;
}
