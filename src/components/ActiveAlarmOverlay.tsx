import React from 'react';
import { BellOff, Clock } from 'lucide-react';
import { MihrabArchSilhouette, RubAlHizbIcon } from './IslamicDecor';

export interface RingingAlarmState {
  prayerName: string;
  formattedTime: string;
  isPreReminder: boolean;
  offsetMinutes: number;
}

interface ActiveAlarmOverlayProps {
  alarm: RingingAlarmState | null;
  snoozeMinutes: number;
  onStop: () => void;
  onSnooze: () => void;
}

export const ActiveAlarmOverlay: React.FC<ActiveAlarmOverlayProps> = ({
  alarm,
  snoozeMinutes,
  onStop,
  onSnooze,
}) => {
  if (!alarm) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="active-alarm-title"
    >
      <div
        className="relative w-full max-w-md rounded-3xl p-8 text-center overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(160deg, var(--bg-hero), var(--bg-hero-end))',
          color: 'var(--hero-text)',
          border: '1.5px solid var(--gold)',
        }}
      >
        <MihrabArchSilhouette className="absolute inset-x-0 top-2 mx-auto w-56 h-64 opacity-15 pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center gap-4">
          <RubAlHizbIcon className="w-8 h-8" />

          <div className="text-sm font-medium" style={{ color: 'var(--hero-muted)' }}>
            {alarm.isPreReminder
              ? `تذكير قبل الأذان بـ ${alarm.offsetMinutes} دقائق`
              : 'حيّ على الصلاة · حيّ على الفلاح'}
          </div>

          <h2 id="active-alarm-title" className="font-display text-4xl sm:text-5xl font-bold">
            صلاة {alarm.prayerName}
          </h2>

          <div className="font-numeric text-5xl font-bold tabular-nums tracking-tight my-1" dir="ltr">
            {alarm.formattedTime}
          </div>

          <p className="text-xs" style={{ color: 'var(--hero-muted)' }}>
            توقيت الصوافين · بلدية أم الجليل · ولاية المدية
          </p>

          <div className="w-full grid grid-cols-2 gap-3 mt-4">
            <button
              type="button"
              onClick={onStop}
              className="min-h-[48px] px-4 py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--gold)',
                color: '#0b0e12',
              }}
            >
              <BellOff className="w-4 h-4" />
              <span>إيقاف المنبّه</span>
            </button>

            <button
              type="button"
              onClick={onSnooze}
              className="min-h-[48px] px-4 py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'rgba(255,255,255,0.12)',
                color: 'var(--hero-text)',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <Clock className="w-4 h-4" />
              <span>غفوة {snoozeMinutes} د</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
