import { DailyPrayerSchedule, LocationDefinition, ThemeId } from '../types/prayer';

const THEME_CARD_COLORS: Record<
  ThemeId,
  { bg1: string; bg2: string; surface: string; gold: string; text: string; muted: string }
> = {
  andalus: {
    bg1: '#0b4635',
    bg2: '#073024',
    surface: 'rgba(255, 255, 255, 0.08)',
    gold: '#d4af37',
    text: '#fbf9f4',
    muted: '#cce3da',
  },
  medina: {
    bg1: '#171d26',
    bg2: '#0b0e12',
    surface: 'rgba(255, 255, 255, 0.06)',
    gold: '#d4af37',
    text: '#f7f3e8',
    muted: '#c8bfa8',
  },
  atlas: {
    bg1: '#152544',
    bg2: '#0a1120',
    surface: 'rgba(255, 255, 255, 0.07)',
    gold: '#e0b15e',
    text: '#f4f7fb',
    muted: '#b6c7e3',
  },
  parchment: {
    bg1: '#4f251b',
    bg2: '#2d120c',
    surface: 'rgba(255, 255, 255, 0.08)',
    gold: '#e2b46d',
    text: '#fbf6ec',
    muted: '#e3d0bf',
  },
  laylat: {
    bg1: '#0f2c30',
    bg2: '#061517',
    surface: 'rgba(45, 212, 191, 0.09)',
    gold: '#2dd4bf',
    text: '#eefaf8',
    muted: '#a6d6cf',
  },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawRubAlHizb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export async function exportFacebookShareImage(
  schedule: DailyPrayerSchedule,
  location: LocationDefinition,
  themeId: ThemeId
): Promise<void> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = THEME_CARD_COLORS[themeId] || THEME_CARD_COLORS.andalus;

  // Ensure fonts are ready if loaded
  if ('fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font loading errors
    }
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bg1);
  grad.addColorStop(1, palette.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer Islamic Double Frame
  ctx.strokeStyle = palette.gold;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 40, 40, width - 80, height - 80, 32);
  ctx.stroke();

  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, 56, 56, width - 112, height - 112, 24);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Top Rub al-Hizb emblem
  drawRubAlHizb(ctx, width / 2, 130, 48, palette.gold);

  // Header Title
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillStyle = palette.gold;
  ctx.font = '700 30px Cairo, sans-serif';
  ctx.fillText('مواقيت الصلاة اليومية', width / 2, 205);

  ctx.fillStyle = palette.text;
  ctx.font = '700 58px Amiri, serif';
  ctx.fillText(`${location.village} · ${location.commune}`, width / 2, 275);

  ctx.fillStyle = palette.muted;
  ctx.font = '500 26px Cairo, sans-serif';
  ctx.fillText(`${location.daira} · ${location.wilaya} · ${location.country}`, width / 2, 322);

  // Date divider box
  ctx.fillStyle = palette.surface;
  drawRoundRect(ctx, 110, 360, width - 220, 92, 18);
  ctx.fill();
  ctx.strokeStyle = palette.gold;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = palette.text;
  ctx.font = '700 28px Cairo, sans-serif';
  ctx.fillText(`${schedule.weekdayLabel} — ${schedule.hijriLabel}`, width / 2, 402);
  ctx.fillStyle = palette.muted;
  ctx.font = '500 23px Cairo, sans-serif';
  ctx.fillText(schedule.gregorianLabel, width / 2, 436);

  // 5 Prayers + Sunrise Rows
  const items = [
    { label: 'صلاة الفجر', time: schedule.prayers[0].formattedTime },
    { label: 'الشروق', time: schedule.sunriseFormatted },
    { label: schedule.isFriday ? 'صلاة الجمعة' : 'صلاة الظهر', time: schedule.prayers[1].formattedTime },
    { label: 'صلاة العصر', time: schedule.prayers[2].formattedTime },
    { label: 'صلاة المغرب', time: schedule.prayers[3].formattedTime },
    { label: 'صلاة العشاء', time: schedule.prayers[4].formattedTime },
  ];

  let startY = 496;
  const rowH = 104;
  const gap = 16;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const y = startY + i * (rowH + gap);

    ctx.fillStyle = palette.surface;
    drawRoundRect(ctx, 110, y, width - 220, rowH, 20);
    ctx.fill();

    ctx.strokeStyle = palette.gold;
    ctx.globalAlpha = i === 1 ? 0.15 : 0.3;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Arabic Prayer Label (Right side)
    ctx.textAlign = 'right';
    ctx.direction = 'rtl';
    ctx.fillStyle = i === 1 ? palette.muted : palette.text;
    ctx.font = '700 38px Amiri, serif';
    ctx.fillText(item.label, width - 160, y + 63);

    // Time (Left side, LTR)
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    ctx.fillStyle = i === 1 ? palette.muted : palette.gold;
    ctx.font = '700 44px "JetBrains Mono", monospace';
    ctx.fillText(item.time, 160, y + 66);
  }

  // Footer note & developer credit
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillStyle = palette.muted;
  ctx.font = '500 21px Cairo, sans-serif';
  ctx.fillText(
    'حساب وزارة الشؤون الدينية والأوقاف الجزائرية · برنامج مواقيت الصوافين',
    width / 2,
    height - 104
  );

  ctx.save();
  ctx.fillStyle = '#fde68a';
  ctx.shadowColor = 'rgba(253, 224, 71, 0.7)';
  ctx.shadowBlur = 14;
  ctx.font = '700 26px Amiri, serif';
  ctx.fillText('المطور: سيفون محمد', width / 2, height - 66);
  ctx.restore();

  // Trigger download (and Web Share if mobile supports files)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );
  if (!blob) return;

  const fileName = `مواقيت-${location.village}-${schedule.dateKey}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    'canShare' in navigator &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: `مواقيت الصلاة — ${location.village}`,
        text: `مواقيت الصلاة ليوم ${schedule.weekdayLabel} (${schedule.hijriLabel}) في ${location.village}، ${location.commune}.`,
        files: [file],
      });
      return;
    } catch {
      // Fallback to direct download if share cancelled
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
