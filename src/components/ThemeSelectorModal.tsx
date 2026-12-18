import React from 'react';
import { Check, X } from 'lucide-react';
import { ISLAMIC_THEMES } from '../constants/themes';
import { ThemeId } from '../types/prayer';
import { RubAlHizbIcon } from './IslamicDecor';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  currentTheme: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  currentTheme,
  onSelectTheme,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl p-6 sm:p-8 shadow-2xl transition-colors"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <div className="flex items-center gap-2.5">
              <RubAlHizbIcon className="w-5 h-5" />
              <h2 id="theme-dialog-title" className="text-2xl font-display font-bold">
                اختيار الثيم الإسلامي للواجهة
              </h2>
            </div>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              خمسة تصاميم مستوحاة من العمارة الإسلامية والمغاربية — التغيير فوري ويُحفظ تلقائياً.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الثيمات"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ISLAMIC_THEMES.map((theme) => {
            const isActive = theme.id === currentTheme;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                className="text-right rounded-xl p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 min-h-[112px] focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  border: isActive
                    ? '1.5px solid var(--accent)'
                    : '1px solid var(--border)',
                  outlineColor: 'var(--accent)',
                }}
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div>
                    <div className="font-display text-xl font-bold leading-snug">
                      {theme.name}
                    </div>
                    <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {theme.subtitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 pt-1">
                    {isActive && (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold"
                        style={{ color: 'var(--accent)' }}
                      >
                        <Check className="w-4 h-4" />
                        مفعّل
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between w-full pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    النمط: {theme.mode}
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {theme.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-md border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-contrast)',
            }}
          >
            اعتماد الثيم
          </button>
        </div>
      </div>
    </div>
  );
};
