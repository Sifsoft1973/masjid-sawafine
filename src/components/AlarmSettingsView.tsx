import React from 'react';
import { BellRing, MapPin, RotateCcw, Sliders, Volume2 } from 'lucide-react';
import {
  AppSettings,
  AsrMadhab,
  CalculationMethodId,
  LocationId,
  PrayerKey,
  SoundTone,
} from '../types/prayer';
import { SOUND_LABELS } from '../utils/audioEngine';
import {
  CALCULATION_METHODS,
  getLocationById,
  MEDEA_LOCATIONS,
  PRAYER_LABELS,
} from '../utils/prayerService';

interface AlarmSettingsViewProps {
  settings: AppSettings;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotification: () => void;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  onPreviewSound: (tone: SoundTone) => void;
  onTriggerTestAlarm: () => void;
  onResetDefaults: () => void;
}

const PRAYER_ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const AlarmSettingsView: React.FC<AlarmSettingsViewProps> = ({
  settings,
  notificationPermission,
  onRequestNotification,
  onUpdateSettings,
  onPreviewSound,
  onTriggerTestAlarm,
  onResetDefaults,
}) => {
  const activeLocation = getLocationById(settings.locationId);

  return (
    <div id="section-alarms" className="scroll-section grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Audio, Iqama, Friday & Alarm Behavior */}
      <section
        className="rounded-2xl p-6 flex flex-col gap-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-bold">إعدادات الصوت والتنبيه</h2>
          </div>
          <button
            type="button"
            onClick={onTriggerTestAlarm}
            className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <BellRing className="w-4 h-4" />
            <span>محاكاة رنين المنبّه</span>
          </button>
        </div>

        {/* Volume Slider */}
        <div>
          <div className="flex items-center justify-between text-sm font-semibold mb-2">
            <label htmlFor="alarm-volume-range">مستوى صوت الأذان والتنبيهات</label>
            <span className="font-numeric tabular-nums" style={{ color: 'var(--accent)' }}>
              {Math.round(settings.volume * 100)}%
            </span>
          </div>
          <input
            id="alarm-volume-range"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={settings.volume}
            onChange={(e) =>
              onUpdateSettings((prev) => ({
                ...prev,
                volume: Number(e.target.value),
              }))
            }
            className="w-full accent-current cursor-pointer h-2 rounded-lg"
            style={{ color: 'var(--accent)' }}
          />
        </div>

        {/* Sound Library Preview */}
        <div>
          <span className="block text-sm font-semibold mb-2.5">
            تجربة النغمات الإسلامية المتوفرة
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(['adhan_melody', 'takbir', 'dawn_bell', 'gentle_chime'] as SoundTone[]).map(
              (tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onPreviewSound(tone)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span className="truncate">{SOUND_LABELS[tone]}</span>
                  <Volume2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                </button>
              )
            )}
          </div>
        </div>

        {/* Iqama Reminder */}
        <div
          className="flex flex-col gap-3 pt-3 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">تنبيه الإقامة بعد الأذان</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                تنبيه لطيف بعد دخول وقت الصلاة للاستعداد لإقامة الصلاة
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  iqamaEnabled: !prev.iqamaEnabled,
                }))
              }
              aria-pressed={settings.iqamaEnabled}
              className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: settings.iqamaEnabled
                  ? 'var(--accent)'
                  : 'var(--bg-subtle)',
                color: settings.iqamaEnabled
                  ? 'var(--accent-contrast)'
                  : 'var(--text-muted)',
                border: '1px solid var(--border)',
              }}
            >
              {settings.iqamaEnabled ? 'مفعّل' : 'معطّل'}
            </button>
          </div>

          {settings.iqamaEnabled && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                وقت الإقامة بعد الأذان:
              </span>
              <div
                className="inline-flex rounded-xl p-1 gap-1"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                }}
              >
                {([10, 15, 20] as const).map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({ ...prev, iqamaMinutes: min }))
                    }
                    className="min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer tabular-nums"
                    style={{
                      backgroundColor:
                        settings.iqamaMinutes === min ? 'var(--accent)' : 'transparent',
                      color:
                        settings.iqamaMinutes === min
                          ? 'var(--accent-contrast)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {min} د
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Friday Sunnah & Istijaba Hour Reminder */}
        <div
          className="flex items-center justify-between gap-4 pt-3 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <div className="text-sm font-semibold">تنبيهات يوم الجمعة وساعة الاستجابة</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              تذكير يوم الجمعة قبل الظهر بـ 30 د وقبل المغرب بساعة للدعاء
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings((prev) => ({
                ...prev,
                fridayReminderEnabled: !prev.fridayReminderEnabled,
              }))
            }
            aria-pressed={settings.fridayReminderEnabled}
            className="min-h-[38px] px-3.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: settings.fridayReminderEnabled
                ? 'var(--accent)'
                : 'var(--bg-subtle)',
              color: settings.fridayReminderEnabled
                ? 'var(--accent-contrast)'
                : 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
          >
            {settings.fridayReminderEnabled ? 'مفعّل' : 'معطّل'}
          </button>
        </div>

        {/* Snooze Duration */}
        <div
          className="flex items-center justify-between gap-4 pt-3 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <div className="text-sm font-semibold">مدة الغفوة (Snooze)</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              عند الضغط على غفوة أثناء رنين المنبّه
            </div>
          </div>
          <div
            className="inline-flex rounded-xl p-1 gap-1"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
          >
            {([5, 10, 15] as const).map((min) => (
              <button
                key={min}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, snoozeMinutes: min }))
                }
                className="min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer tabular-nums transition-colors"
                style={{
                  backgroundColor:
                    settings.snoozeMinutes === min ? 'var(--accent)' : 'transparent',
                  color:
                    settings.snoozeMinutes === min
                      ? 'var(--accent-contrast)'
                      : 'var(--text-secondary)',
                }}
              >
                {min} د
              </button>
            ))}
          </div>
        </div>

        {/* Browser Notifications */}
        <div
          className="flex items-center justify-between gap-4 pt-3 border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          <div>
            <div className="text-sm font-semibold">إشعارات المتصفح المنبثقة</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {notificationPermission === 'granted'
                ? 'الإشعارات مفعّلة وتعمل عند دخول وقت الصلاة.'
                : notificationPermission === 'denied'
                ? 'تم حظر الإشعارات من إعدادات المتصفح.'
                : notificationPermission === 'unsupported'
                ? 'المتصفح الحالي لا يدعم إشعارات سطح المكتب.'
                : 'فعّل الإشعارات لتنبيهك حتى عند تصغير النافذة.'}
            </div>
          </div>
          {notificationPermission !== 'granted' &&
            notificationPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestNotification}
                disabled={notificationPermission === 'denied'}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                تفعيل الإشعارات
              </button>
            )}
        </div>
      </section>

      {/* Location Selector, Astronomical Calculation & Mosque Adjustments */}
      <section
        id="section-mosque"
        className="scroll-section rounded-2xl p-6 flex flex-col gap-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-bold">ضبط المنطقة والحساب</h2>
          </div>
          <button
            type="button"
            onClick={onResetDefaults}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>
        </div>

        {/* Médéa Location Selector */}
        <div>
          <label
            htmlFor="medea-location-select"
            className="flex items-center gap-1.5 text-sm font-semibold mb-1.5"
          >
            <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>اختيار المنطقة في ولاية المدية</span>
          </label>
          <select
            id="medea-location-select"
            value={settings.locationId}
            onChange={(e) =>
              onUpdateSettings((prev) => ({
                ...prev,
                locationId: e.target.value as LocationId,
              }))
            }
            className="w-full min-h-[44px] rounded-xl px-3 text-sm font-semibold outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            {MEDEA_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.village} — {loc.commune} ({loc.daira})
              </option>
            ))}
          </select>
          <div
            className="mt-2 rounded-xl p-3 text-xs font-numeric tabular-nums"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            {activeLocation.village} · {activeLocation.commune} · الإحداثيات:{' '}
            {activeLocation.latitude}° N / {activeLocation.longitude}° E (UTC+1)
          </div>
        </div>

        {/* Calculation Method */}
        <div>
          <label htmlFor="calc-method-select" className="block text-sm font-semibold mb-1.5">
            جهة اعتماد حساب المواقيت
          </label>
          <select
            id="calc-method-select"
            value={settings.calculationMethod}
            onChange={(e) =>
              onUpdateSettings((prev) => ({
                ...prev,
                calculationMethod: e.target.value as CalculationMethodId,
              }))
            }
            className="w-full min-h-[44px] rounded-xl px-3 text-sm font-medium outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} ({m.detail})
              </option>
            ))}
          </select>
        </div>

        {/* Asr Madhab */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold">مذهب حساب صلاة العصر</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              المعمول به في الجزائر هو المذهب المالكي (الجمهور)
            </div>
          </div>
          <div
            className="inline-flex rounded-xl p-1 gap-1"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
          >
            {(
              [
                { id: 'maliki', label: 'المالكي' },
                { id: 'hanafi', label: 'الحنفي' },
              ] as { id: AsrMadhab; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, madhab: opt.id }))
                }
                className="min-h-[36px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: settings.madhab === opt.id ? 'var(--accent)' : 'transparent',
                  color:
                    settings.madhab === opt.id ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Per-prayer minute adjustments */}
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="text-sm font-semibold mb-1">
            تعديل الدقائق لمطابقة مسجد المنطقة (±15 دقيقة)
          </div>
          <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
            يمكنك تقديم أو تأخير كل صلاة بدقائق لمطابقة أذان مسجد {activeLocation.village} تماماً.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {PRAYER_ORDER.map((key) => {
              const val = settings.manualAdjustments[key] || 0;
              return (
                <div
                  key={key}
                  className="rounded-xl p-2.5 flex flex-col items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <span className="text-xs font-bold">{PRAYER_LABELS[key]}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`إنقاص دقيقة لـ ${PRAYER_LABELS[key]}`}
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          manualAdjustments: {
                            ...prev.manualAdjustments,
                            [key]: Math.max(-15, (prev.manualAdjustments[key] || 0) - 1),
                          },
                        }))
                      }
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      -
                    </button>
                    <span
                      className="w-8 text-center font-numeric text-xs font-bold tabular-nums"
                      dir="ltr"
                    >
                      {val > 0 ? `+${val}` : val}
                    </span>
                    <button
                      type="button"
                      aria-label={`زيادة دقيقة لـ ${PRAYER_LABELS[key]}`}
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          manualAdjustments: {
                            ...prev.manualAdjustments,
                            [key]: Math.min(15, (prev.manualAdjustments[key] || 0) + 1),
                          },
                        }))
                      }
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
