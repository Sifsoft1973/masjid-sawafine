import React, { useState } from 'react';
import { Check, Copy, Download, FileDown, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isLocalFile =
    typeof window !== 'undefined' && window.location.protocol === 'file:';
  const currentUrl =
    typeof window !== 'undefined' && !isLocalFile ? window.location.origin : '';

  const handleCopyUrl = async () => {
    if (!currentUrl) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard errors in restricted frames
    }
  };

  return (
    <>
      {!isLocalFile && (
        <a
          href="/sawafine-prayer.html"
          download="مواقيت-الصوافين-أم-الجليل.html"
          className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors hover:bg-white/20 whitespace-nowrap"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            color: 'var(--hero-text)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
          }}
        >
          <FileDown className="w-4 h-4" />
          <span>تحميل ملف البرنامج</span>
        </a>
      )}

      <button
        type="button"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setShowGuideModal(true);
          }
        }}
        className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors hover:bg-white/20 whitespace-nowrap"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: 'var(--hero-text)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        <Download className="w-4 h-4" />
        <span>تثبيت على الهاتف</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-primary)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-start justify-between gap-3 pb-3 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <h3 id="pwa-guide-title" className="font-display text-xl font-bold">
                  تحميل وتثبيت برنامج مواقيت الصوافين
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isLocalFile && (
              <div
                className="rounded-xl p-3.5 space-y-2"
                style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
              >
                <div className="text-xs font-bold">
                  طريقة سريعة للمشاركة والنشر على فيسبوك أو العمل بدون إنترنت:
                </div>
                <a
                  href="/sawafine-prayer.html"
                  download="مواقيت-الصوافين-أم-الجليل.html"
                  className="w-full min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <FileDown className="w-4 h-4" />
                  <span>تنزيل البرنامج كملف واحد (HTML)</span>
                </a>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  يمكنك إرسال هذا الملف مباشرة عبر ماسنجر أو واتساب، أو رفعه في ثوانٍ على موقع{' '}
                  <strong>tiiny.host</strong> للحصول على رابط مجاني دائم تنشره على فيسبوك.
                </p>
              </div>
            )}

            {currentUrl && (
              <div
                className="rounded-xl p-3 flex items-center justify-between gap-2"
                style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border)' }}
              >
                <span
                  className="text-xs font-numeric truncate"
                  dir="ltr"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {currentUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                </button>
              </div>
            )}

            {isIOS ? (
              <ol
                className="text-xs space-y-1.5 list-decimal list-inside"
                style={{ color: 'var(--text-secondary)' }}
              >
                <li>افتح الرابط في متصفح <strong>Safari</strong> على الآيفون.</li>
                <li>اضغط على أيقونة <strong>المشاركة (Share)</strong> بالأسفل.</li>
                <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong> ثم <strong>إضافة</strong>.</li>
              </ol>
            ) : (
              <ol
                className="text-xs space-y-1.5 list-decimal list-inside"
                style={{ color: 'var(--text-secondary)' }}
              >
                <li>لتثبيت التطبيق على الهاتف أو الحاسوب، افتح الرابط في متصفح <strong>Chrome</strong> أو <strong>Edge</strong>.</li>
                <li>اختر <strong>تثبيت التطبيق / إضافة إلى الشاشة الرئيسية</strong> من قائمة المتصفح.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[42px] rounded-xl text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 left-4 sm:left-6 z-40 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-lg"
      style={{
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        border: '1px solid var(--border-strong)',
      }}
    >
      <WifiOff className="w-4 h-4" style={{ color: 'var(--gold)' }} />
      <span>وضع بدون إنترنت — مواقيت الصلاة تعمل محلياً</span>
    </div>
  );
};
