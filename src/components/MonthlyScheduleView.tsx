import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { AppSettings } from '../types/prayer';
import {
  computeMonthlySchedule,
  getAlgiersDateParts,
  getLocationById,
} from '../utils/prayerService';

interface MonthlyScheduleViewProps {
  settings: AppSettings;
  now: Date;
}

const ARABIC_MONTHS = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export const MonthlyScheduleView: React.FC<MonthlyScheduleViewProps> = ({ settings, now }) => {
  const initial = getAlgiersDateParts(now);
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);

  const location = useMemo(
    () => getLocationById(settings.locationId),
    [settings.locationId]
  );

  const rows = useMemo(
    () => computeMonthlySchedule(year, month, settings, now),
    [year, month, settings, now]
  );

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleDownloadCsv = () => {
    const headers = [
      'اليوم',
      'التاريخ الميلادي',
      'التاريخ الهجري',
      'الفجر',
      'الشروق',
      'الظهر',
      'العصر',
      'المغرب',
      'العشاء',
    ];
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.weekday,
          `${r.gregorianShort}/${year}`,
          `"${r.hijriShort}"`,
          r.fajr,
          r.sunrise,
          r.dhuhr,
          r.asr,
          r.maghrib,
          r.isha,
        ].join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `مواقيت-${location.village}-${year}-${String(month).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="section-monthly"
      className="scroll-section rounded-2xl p-5 sm:p-7"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            الجدول الشهري لمواقيت الصلاة
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {location.village} · {location.commune} · {location.daira} · {location.wilaya}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex items-center rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
          >
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="الشهر السابق"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg cursor-pointer hover:opacity-80"
              style={{ color: 'var(--text-primary)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-bold whitespace-nowrap tabular-nums">
              {ARABIC_MONTHS[month - 1]} {year}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="الشهر التالي"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg cursor-pointer hover:opacity-80"
              style={{ color: 'var(--text-primary)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            <Download className="w-4 h-4" />
            <span>تحميل الجدول CSV</span>
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-right border-collapse min-w-[680px]">
          <thead>
            <tr
              className="text-xs font-semibold border-b"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-secondary)',
              }}
            >
              <th className="py-3 px-3">اليوم</th>
              <th className="py-3 px-3">الميلادي</th>
              <th className="py-3 px-3">الهجري</th>
              <th className="py-3 px-3 text-center">الفجر</th>
              <th className="py-3 px-3 text-center">الشروق</th>
              <th className="py-3 px-3 text-center">الظهر</th>
              <th className="py-3 px-3 text-center">العصر</th>
              <th className="py-3 px-3 text-center">المغرب</th>
              <th className="py-3 px-3 text-center">العشاء</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {rows.map((row) => (
              <tr
                key={row.day}
                className="border-b transition-colors"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: row.isToday ? 'var(--accent-soft)' : 'transparent',
                  fontWeight: row.isToday ? 700 : 400,
                }}
              >
                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span>{row.weekday}</span>
                  {row.isToday && (
                    <span className="mr-2 text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      (اليوم)
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 font-numeric tabular-nums whitespace-nowrap" dir="ltr">
                  {row.gregorianShort}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                  {row.hijriShort}
                </td>
                <td className="py-2.5 px-3 text-center font-numeric tabular-nums" dir="ltr">
                  {row.fajr}
                </td>
                <td
                  className="py-2.5 px-3 text-center font-numeric tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                  dir="ltr"
                >
                  {row.sunrise}
                </td>
                <td className="py-2.5 px-3 text-center font-numeric tabular-nums" dir="ltr">
                  {row.dhuhr}
                </td>
                <td className="py-2.5 px-3 text-center font-numeric tabular-nums" dir="ltr">
                  {row.asr}
                </td>
                <td className="py-2.5 px-3 text-center font-numeric tabular-nums" dir="ltr">
                  {row.maghrib}
                </td>
                <td className="py-2.5 px-3 text-center font-numeric tabular-nums" dir="ltr">
                  {row.isha}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
