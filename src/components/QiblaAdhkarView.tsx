import React, { useEffect, useState } from 'react';
import { BookOpen, Compass, RotateCcw } from 'lucide-react';
import { LocationDefinition } from '../types/prayer';
import { getQiblaBearing } from '../utils/prayerService';

type DhikrTab = 'after_prayer' | 'morning' | 'evening' | 'friday';

interface DhikrEntry {
  id: string;
  label: string;
  phrase: string;
  target: number;
}

const ADHKAR_SECTIONS: Record<DhikrTab, DhikrEntry[]> = {
  after_prayer: [
    {
      id: 'istighfar',
      label: 'بعد السلام مباشرة',
      phrase:
        'أَسْتَغْفِرُ اللَّهَ (ثلاثاً) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ',
      target: 3,
    },
    {
      id: 'subhanallah',
      label: 'تسبيح بعد الصلاة',
      phrase: 'سُبْحَانَ اللَّهِ',
      target: 33,
    },
    {
      id: 'alhamdulillah',
      label: 'تحميد بعد الصلاة',
      phrase: 'الْحَمْدُ لِلَّهِ',
      target: 33,
    },
    {
      id: 'allahuakbar',
      label: 'تكبير بعد الصلاة',
      phrase: 'اللَّهُ أَكْبَرُ',
      target: 33,
    },
    {
      id: 'tahlil',
      label: 'تمام المائة',
      phrase:
        'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      target: 1,
    },
    {
      id: 'kursi_after',
      label: 'دبر كل صلاة مكتوبة',
      phrase:
        'آيَةُ الْكُرْسِيِّ: اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ...',
      target: 1,
    },
  ],
  morning: [
    {
      id: 'morning_1',
      label: 'أذكار الصباح',
      phrase:
        'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      target: 1,
    },
    {
      id: 'morning_sayyid',
      label: 'سيد الاستغفار',
      phrase:
        'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      target: 1,
    },
    {
      id: 'morning_hasbi',
      label: 'دعاء الكفاية',
      phrase:
        'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      target: 7,
    },
    {
      id: 'morning_bismillah',
      label: 'الحفظ من كل سوء',
      phrase:
        'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      target: 3,
    },
    {
      id: 'morning_raditu',
      label: 'الرضا بالله رباً',
      phrase: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      target: 3,
    },
  ],
  evening: [
    {
      id: 'evening_1',
      label: 'أذكار المساء',
      phrase:
        'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      target: 1,
    },
    {
      id: 'evening_kalimat',
      label: 'التحصين المسائي',
      phrase: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      target: 3,
    },
    {
      id: 'evening_bismillah',
      label: 'الحفظ من كل سوء',
      phrase:
        'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      target: 3,
    },
    {
      id: 'evening_subhan',
      label: 'التسبيح والتهليل',
      phrase: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      target: 100,
    },
  ],
  friday: [
    {
      id: 'friday_salawat',
      label: 'الإكثار من الصلاة على النبي ﷺ يوم الجمعة',
      phrase:
        'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ',
      target: 10,
    },
    {
      id: 'friday_kahf_start',
      label: 'من سورة الكهف (مطلع السورة)',
      phrase:
        'الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجَا ۜ قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا',
      target: 1,
    },
    {
      id: 'friday_kahf_end',
      label: 'من خواتيم سورة الكهف',
      phrase:
        'قُلْ إِنَّمَا أَنَا بَشَرٌ مِّثْلُكُمْ يُوحَىٰ إِلَيَّ أَنَّمَا إِلَٰهُكُمْ إِلَٰهٌ وَاحِدٌ ۖ فَمَن كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا وَلَا يُشْرِكْ بِعِبَادَةِ رَبِّهِ أَحَدًا',
      target: 1,
    },
    {
      id: 'friday_istijaba',
      label: 'دعاء ساعة الاستجابة قبل المغرب',
      phrase:
        'اللَّهُمَّ اغْفِرْ لَنَا وَلِوَالِدِينَا وَارْحَمْهُمَا كَمَا رَبَّيَانَا صِغَارًا، وَبَارِكْ لَنَا فِي أَهْلِنَا وَأَرْزَاقِنَا، وَتَقَبَّلْ صَالِحَ أَعْمَالِنَا',
      target: 1,
    },
  ],
};

const TAB_LABELS: { id: DhikrTab; label: string }[] = [
  { id: 'after_prayer', label: 'بعد الصلاة' },
  { id: 'morning', label: 'الصباح' },
  { id: 'evening', label: 'المساء' },
  { id: 'friday', label: 'الجمعة والكهف' },
];

interface QiblaAdhkarViewProps {
  location: LocationDefinition;
}

export const QiblaAdhkarView: React.FC<QiblaAdhkarViewProps> = ({ location }) => {
  const qiblaBearing = getQiblaBearing(location.id);
  const [activeDhikrTab, setActiveDhikrTab] = useState<DhikrTab>('after_prayer');
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'active' | 'unavailable'>('idle');
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number') {
        setDeviceHeading(ev.webkitCompassHeading);
        setSensorStatus('active');
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading(360 - event.alpha);
        setSensorStatus('active');
      }
    };

    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOrientation);
      return () => window.removeEventListener('deviceorientation', handleOrientation);
    }
    return undefined;
  }, []);

  const requestCompassPermission = async () => {
    const DeviceOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DeviceOrient && typeof DeviceOrient.requestPermission === 'function') {
      try {
        const res = await DeviceOrient.requestPermission();
        if (res !== 'granted') setSensorStatus('unavailable');
      } catch {
        setSensorStatus('unavailable');
      }
    } else if (!('DeviceOrientationEvent' in window)) {
      setSensorStatus('unavailable');
    }
  };

  const needleRotation =
    deviceHeading !== null ? qiblaBearing - deviceHeading : qiblaBearing;

  const incrementCount = (id: string, target: number) => {
    setCounts((prev) => {
      const curr = prev[id] || 0;
      return {
        ...prev,
        [id]: curr >= target ? target : curr + 1,
      };
    });
  };

  const resetCurrentTabCounts = () => {
    const list = ADHKAR_SECTIONS[activeDhikrTab];
    setCounts((prev) => {
      const next = { ...prev };
      for (const item of list) {
        next[item.id] = 0;
      }
      return next;
    });
  };

  const activeItems = ADHKAR_SECTIONS[activeDhikrTab];

  return (
    <div id="section-qibla" className="scroll-section grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Qibla Compass Card */}
      <section
        className="lg:col-span-5 rounded-2xl p-6 flex flex-col items-center justify-between gap-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="w-full flex items-center justify-between pb-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-2xl font-bold">اتجاه القبلة الشريفة</h2>
          </div>
          <span
            className="font-numeric text-sm font-bold tabular-nums"
            style={{ color: 'var(--accent)' }}
            dir="ltr"
          >
            {qiblaBearing.toFixed(1)}°
          </span>
        </div>

        {/* SVG Islamic Compass Rose */}
        <div className="relative w-64 h-64 flex items-center justify-center my-2">
          <svg
            viewBox="0 0 240 240"
            className="w-full h-full"
            aria-label={`بوصلة اتجاه القبلة بزاوية ${qiblaBearing.toFixed(1)} درجة`}
          >
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />
            <circle
              cx="120"
              cy="120"
              r="92"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <text
              x="120"
              y="24"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="700"
            >
              شمال
            </text>
            <text
              x="120"
              y="224"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="700"
            >
              جنوب
            </text>
            <text
              x="218"
              y="124"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="700"
            >
              شرق
            </text>
            <text
              x="22"
              y="124"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="11"
              fontWeight="700"
            >
              غرب
            </text>

            <g
              transform={`rotate(${needleRotation} 120 120)`}
              style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <polygon points="120,34 130,120 120,108 110,120" fill="var(--accent)" />
              <polygon points="120,206 128,120 120,132 112,120" fill="var(--border-strong)" />
              <rect
                x="114"
                y="46"
                width="12"
                height="12"
                rx="2"
                fill="var(--gold)"
                stroke="var(--bg-surface)"
                strokeWidth="1.2"
              />
            </g>

            <circle
              cx="120"
              cy="120"
              r="7"
              fill="var(--bg-surface)"
              stroke="var(--accent)"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <div className="w-full text-center space-y-2">
          <p className="text-sm font-semibold">
            من {location.village} ({location.commune}) نحو الكعبة المشرفة:
            <span className="mr-1 font-bold" style={{ color: 'var(--accent)' }}>
              شرق — جنوب شرق ({qiblaBearing.toFixed(1)}° من الشمال)
            </span>
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {sensorStatus === 'active'
              ? 'البوصلة تتبع اتجاه جهازك حالياً.'
              : 'اتجه نحو الشرق ثم مل قليلاً نحو الجنوب بحوالي 14 درجة.'}
          </p>
          <button
            type="button"
            onClick={requestCompassPermission}
            className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            {sensorStatus === 'active'
              ? 'حساس البوصلة نشط'
              : 'تفعيل حساس البوصلة (للهاتف)'}
          </button>
        </div>
      </section>

      {/* Expanded Adhkar & Friday Surah Al-Kahf Card */}
      <section
        className="lg:col-span-7 rounded-2xl p-6 flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <div>
              <h2 className="font-display text-2xl font-bold">الأذكار وسنن الجمعة</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                اضغط على الذكر لحساب التكرار اليومي
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetCurrentTabCounts}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80 shrink-0 self-start sm:self-auto"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير القسم</span>
          </button>
        </div>

        {/* Segmented Category Filter */}
        <div
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
        >
          {TAB_LABELS.map((tab) => {
            const isSelected = activeDhikrTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDhikrTab(tab.id)}
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: isSelected ? 'var(--accent)' : 'transparent',
                  color: isSelected ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {activeItems.map((item) => {
            const current = counts[item.id] || 0;
            const completed = current >= item.target;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => incrementCount(item.id, item.target)}
                className="w-full text-right rounded-xl p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
                style={{
                  backgroundColor: completed ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  border: completed ? '1px solid var(--accent)' : '1px solid var(--border)',
                }}
              >
                <div className="space-y-1">
                  <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {item.label}
                  </div>
                  <div className="font-display text-lg sm:text-xl leading-relaxed font-bold">
                    {item.phrase}
                  </div>
                </div>
                <div
                  className="shrink-0 min-w-[68px] text-center font-numeric text-base font-bold tabular-nums py-2 px-3 rounded-lg"
                  style={{
                    backgroundColor: completed ? 'var(--accent)' : 'var(--bg-surface)',
                    color: completed ? 'var(--accent-contrast)' : 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                  dir="ltr"
                >
                  {current}/{item.target}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
