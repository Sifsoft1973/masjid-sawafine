import { ThemeId } from '../types/prayer';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  subtitle: string;
  mode: 'نهاري' | 'ليلي';
  swatches: [string, string, string]; // canvas, surface/hero, accent
}

export const ISLAMIC_THEMES: ThemeDefinition[] = [
  {
    id: 'andalus',
    name: 'الزليج الأندلسي',
    subtitle: 'عاج دافئ وأخضر زمردي مغاربي',
    mode: 'نهاري',
    swatches: ['#f8f5ee', '#0b4635', '#b58938'],
  },
  {
    id: 'medina',
    name: 'ذهب القبة النبوية',
    subtitle: 'ليل داكن مع تفاصيل ذهبية معتقة',
    mode: 'ليلي',
    swatches: ['#0b0e12', '#171d26', '#d4af37'],
  },
  {
    id: 'atlas',
    name: 'فجر الأطلس',
    subtitle: 'نيلي سماوي هادئ وشعاع الفجر',
    mode: 'ليلي',
    swatches: ['#0a1120', '#152544', '#e0b15e'],
  },
  {
    id: 'parchment',
    name: 'الرقّ والخشب العتيق',
    subtitle: 'ورق مخطوط عتيق وخشب الأرز',
    mode: 'نهاري',
    swatches: ['#f4ede0', '#4f251b', '#8c2f23'],
  },
  {
    id: 'laylat',
    name: 'ليلة القدر',
    subtitle: 'أخضر بحري عميق وفيروزي مضيء',
    mode: 'ليلي',
    swatches: ['#071618', '#0f2c30', '#2dd4bf'],
  },
];
