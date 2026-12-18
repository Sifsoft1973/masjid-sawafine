import React, { useState } from 'react';
import { BookOpen, ExternalLink, Users } from 'lucide-react';

const CHANNEL_LOGO_SRC =
  '/assets/aistudio/Screenshot_2026-12-18_at_17-46-49__1376________-_YouTube_36527115.png';
const CHANNEL_URL = 'https://www.youtube.com/@les-faits';

const YouTubeIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.117C19.532 3.568 12 3.568 12 3.568s-7.532 0-9.391.501A2.994 2.994 0 0 0 .502 6.186C0 8.057 0 12 0 12s0 3.943.502 5.814a2.994 2.994 0 0 0 2.107 2.117c1.859.501 9.391.501 9.391.501s7.532 0 9.391-.501a2.994 2.994 0 0 0 2.107-2.117C24 15.943 24 12 24 12s0-3.943-.502-5.814ZM9.6 15.568V8.432L15.818 12 9.6 15.568Z" />
  </svg>
);

export const RecommendedChannelsCard: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="section-channels"
      aria-labelledby="recommended-channels-heading"
      className="scroll-section rounded-2xl p-6 sm:p-7"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Section Header */}
      <div
        className="flex items-center gap-2.5 pb-4 mb-5 border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <BookOpen className="w-5 h-5 shrink-0" style={{ color: 'var(--gold)' }} />
        <h2
          id="recommended-channels-heading"
          className="font-display text-2xl sm:text-3xl font-bold leading-none"
        >
          قنوات دينية نافعة للمصلين
        </h2>
      </div>

      {/* Channel Row */}
      <div
        className="rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          border: '1px solid var(--border)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0">
          {/* 64x64 Circular Channel Icon */}
          <div
            className="w-16 h-16 rounded-full overflow-hidden shrink-0 flex items-center justify-center shadow-sm"
            style={{
              backgroundColor: 'var(--bg-hero)',
              border: '2px solid var(--gold)',
            }}
          >
            {!imgFailed ? (
              <img
                src={CHANNEL_LOGO_SRC}
                alt="شعار قناة حقائق الدينية"
                width={64}
                height={64}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-16 h-16 object-cover rounded-full"
              />
            ) : (
              <span
                className="font-display text-lg font-bold"
                style={{ color: 'var(--gold)' }}
              >
                حقائق
              </span>
            )}
          </div>

          {/* Channel Name, Subscriber Badge & Description */}
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                قناة حقائق الدينية
              </h3>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  border: '1px solid var(--border)',
                }}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>أكثر من 8,700 مشترك</span>
              </span>
            </div>

            <p
              className="text-sm leading-relaxed max-w-2xl"
              style={{ color: 'var(--text-secondary)' }}
            >
              مقاطع قصيرة ومؤثرة تستكشف روائع القصص الإسلامية ومواقف الصحابة الكرام،
              وأسباب نزول الآيات ومعجزات القرآن الكريم، وحِكم إيمانية عن بداية الأذان
              والرزق والعدل والصدق بأسلوب شيّق يلامس القلب ويُثري المعرفة.
            </p>
          </div>
        </div>

        {/* Calm Red YouTube Subscribe Button */}
        <a
          href={CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 shadow-sm bg-[#b91c1c] hover:bg-[#991b1b] text-white"
          style={{ outlineColor: '#b91c1c' }}
        >
          <YouTubeIcon className="w-5 h-5 shrink-0" />
          <span>اشترك في قناة حقائق على يوتيوب</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
        </a>
      </div>
    </section>
  );
};
