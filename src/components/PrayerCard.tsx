import React from 'react';
import { Bell, BellOff, CheckCircle2, LucideIcon, Moon, Sun, Sunrise, Sunset, Volume2 } from 'lucide-react';
import {
  ComputedPrayerItem,
  PrayerAlarmConfig,
  PrayerKey,
  PrayerLogStatus,
  SoundTone,
} from '../types/prayer';
import { SOUND_LABELS } from '../utils/audioEngine';
import { formatRemainingArabic } from '../utils/prayerService';

interface PrayerCardProps {
  prayer: ComputedPrayerItem;
  alarm: PrayerAlarmConfig;
  logStatus: PrayerLogStatus;
  onToggleAlarm: (key: PrayerKey) => void;
  onChangeOffset: (key: PrayerKey, offset: 0 | 5 | 10 | 15) => void;
  onChangeSound: (key: PrayerKey, sound: SoundTone) => void;
  onPreviewSound: (sound: SoundTone) => void;
  onChangeLogStatus: (key: PrayerKey, status: PrayerLogStatus) => void;
}

const PRAYER_ICONS: Record<PrayerKey, LucideIcon> = {
  fajr: Sunrise,
  dhuhr: Sun,
  asr: Sun,
  maghrib: Sunset,
  isha: Moon,
};

export const PrayerCard: React.FC<PrayerCardProps> = ({
  prayer,
  alarm,
  logStatus,
  onToggleAlarm,
  onChangeOffset,
  onChangeSound,
  onPreviewSound,
  onChangeLogStatus,
}) => {
  const Icon = PRAYER_ICONS[prayer.key];

  const statusText = prayer.isNext
    ? formatRemainingArabic(prayer.remainingSeconds)
    : prayer.isPast
    ? 'انقضى وقتها اليوم'
    : formatRemainingArabic(prayer.remainingSeconds);

  return (
    <article
      className="rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
      style={{
        backgroundColor: prayer.isNext ? 'var(--bg-subtle)' : 'var(--bg-surface)',
        border: prayer.isNext ? '1.5px solid var(--accent)' : '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header Row: Name + Astronomical Icon */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Icon
              className="w-4 h-4 shrink-0"
              style={{ color: prayer.isNext ? 'var(--accent)' : 'var(--gold)' }}
            />
            <h3 className="font-display text-2xl font-bold leading-none">
              {prayer.arabicName}
            </h3>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs font-medium">
            {prayer.isNext && (
              <span className="font-bold" style={{ color: 'var(--accent)' }}>
                الصلاة القادمة
              </span>
            )}
            {prayer.isNext && (
              <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                ·
              </span>
            )}
            <span
              className="tabular-nums"
              style={{
                color: prayer.isNext
                  ? 'var(--text-primary)'
                  : prayer.isPast
                  ? 'var(--text-muted)'
                  : 'var(--text-secondary)',
              }}
            >
              {statusText}
            </span>
          </div>
        </div>

        {/* Large Tabular Time */}
        <div
          className="font-numeric text-3xl sm:text-4xl font-bold tracking-tight tabular-nums leading-none"
          style={{
            color: prayer.isNext
              ? 'var(--accent)'
              : prayer.isPast
              ? 'var(--text-muted)'
              : 'var(--text-primary)',
          }}
          dir="ltr"
        >
          {prayer.formattedTime}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px w-full" style={{ backgroundColor: 'var(--border)' }} />

      {/* Alarm Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            حالة المنبّه
          </span>
          <button
            type="button"
            onClick={() => onToggleAlarm(prayer.key)}
            aria-pressed={alarm.enabled}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: alarm.enabled ? 'var(--accent)' : 'var(--bg-subtle)',
              color: alarm.enabled ? 'var(--accent-contrast)' : 'var(--text-muted)',
              border: alarm.enabled ? '1px solid transparent' : '1px solid var(--border)',
            }}
          >
            {alarm.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            <span>{alarm.enabled ? 'المنبّه مفعّل' : 'المنبّه معطّل'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              موعد التنبيه
            </span>
            <select
              value={alarm.offsetMinutes}
              disabled={!alarm.enabled}
              onChange={(e) =>
                onChangeOffset(prayer.key, Number(e.target.value) as 0 | 5 | 10 | 15)
              }
              className="min-h-[40px] rounded-lg px-2.5 text-xs font-medium outline-none cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              <option value={0}>عند الأذان تماماً</option>
              <option value={5}>قبل الأذان بـ 5 د</option>
              <option value={10}>قبل الأذان بـ 10 د</option>
              <option value={15}>قبل الأذان بـ 15 د</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              نغمة التنبيه
            </span>
            <div className="flex items-center gap-1.5">
              <select
                value={alarm.sound}
                disabled={!alarm.enabled}
                onChange={(e) => onChangeSound(prayer.key, e.target.value as SoundTone)}
                className="min-h-[40px] w-full rounded-lg px-2 text-xs font-medium outline-none cursor-pointer disabled:opacity-50 truncate"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                }}
              >
                {(Object.keys(SOUND_LABELS) as SoundTone[]).map((tone) => (
                  <option key={tone} value={tone}>
                    {SOUND_LABELS[tone]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!alarm.enabled || alarm.sound === 'silent'}
                onClick={() => onPreviewSound(alarm.sound)}
                aria-label={`تجربة صوت ${prayer.arabicName}`}
                title="تجربة الصوت"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg cursor-pointer disabled:opacity-40 transition-opacity hover:opacity-80 shrink-0"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border)',
                  color: 'var(--accent)',
                }}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </label>
        </div>

        {/* Daily Prayer Completion Log */}
        <div
          className="pt-2.5 mt-1 border-t flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <span
            className="text-[11px] font-semibold inline-flex items-center gap-1.5"
            style={{
              color: logStatus !== 'none' ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>سجل اليوم:</span>
          </span>
          <div className="inline-flex items-center gap-1">
            {(
              [
                { id: 'mosque', label: 'في المسجد' },
                { id: 'home', label: 'في البيت' },
              ] as { id: PrayerLogStatus; label: string }[]
            ).map((opt) => {
              const active = logStatus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeLogStatus(prayer.key, active ? 'none' : opt.id)
                  }
                  aria-pressed={active}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
};
