import { BusinessSettings, MenuPackage, OrderStatus, OrderType } from '../types';

export const ADMIN_EMAIL = 'rahmankashful4@gmail.com';

export const LOGO_DALCA_CIDI = '/src/assets/images/logo_dalca_cidi_1798639160319.jpg';
export const HERO_SCENE = '/src/assets/images/hero_dalca_cidi_luxury_wide_1798650456299.jpg';
export const HERO_SCENE_DESKTOP = '/src/assets/images/hero_dalca_cidi_luxury_wide_1798650456299.jpg';
export const HERO_SCENE_MOBILE = '/src/assets/images/hero_kp_mobile_scene_1798651352762.jpg';
export const DALCA_CLOSEUP = '/src/assets/images/dalca_closeup_steaming_1798650455699.jpg';

export const PICKUP_MAP_URL = 'https://maps.app.goo.gl/rqq9MdSNuzDDGSAw5';
export const PICKUP_COORDS = '4.469430, 101.049049';
export const PICKUP_EMBED_URL =
  'https://www.google.com/maps?q=4.469430,101.049049&z=16&output=embed';

export const IMAGES = {
  posterWoman: '/assets/aistudio/photo_2026-12-30_21-32-06_42a72eb0.jpg',
  posterMan: '/assets/aistudio/photo_2026-12-30_21-32-01_098bf348.jpg',
  chefKawah: '/assets/aistudio/image_bb768b6a.png',
  kawahTop: '/assets/aistudio/474697362_955953003143674_101724812033843374_n_ee47f2c5.jpg',
  kawahCrimson: '/assets/aistudio/474743823_956569379748703_7975473249990722073_n_3e65e7df.jpg',
  nasiMinyakPot: '/assets/aistudio/474715839_956569623082012_427918899101372627_n_8f917643.jpg',
  dalcaSetPlate: '/assets/aistudio/474679687_956569486415359_4993528313603865063_n_30b81f2f.jpg',
  dalcaPlateBeef: '/assets/aistudio/474465536_955945269811114_4443630382050539305_n_46ed577b.jpg',
  dalcaPlateAyam: '/assets/aistudio/474466688_955836799821961_8070778119485083661_n_749bcda1.jpg',
  bungkusTable: '/assets/aistudio/474684882_956569299748711_2534584681675258055_n_3787da63.jpg',
  bungkusThree: '/assets/aistudio/474146113_955940966478211_6854105715162690242_n_67999d27.jpg',
  bungkusSingle: '/assets/aistudio/474800991_955944976477810_6541972609386238658_n_d02bfb01.jpg',
} as const;

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: 'poster' | 'dapur' | 'hidangan' | 'bungkus';
  imgClass?: string;
}

export const REAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-poster-woman',
    src: IMAGES.posterWoman,
    title: 'Poster 3D Dalca Kampung Pisang @ Batu Gajah',
    caption: 'Identiti rasmi & sambutan hangat pelanggan setia',
    category: 'poster',
    imgClass: 'object-cover object-top',
  },
  {
    id: 'gal-poster-man',
    src: IMAGES.posterMan,
    title: 'Poster 3D Aroma Rempah LEGEND',
    caption: 'Padanan kuah dalca pekat dan nasi minyak wangi',
    category: 'poster',
    imgClass: 'object-cover object-top',
  },
  {
    id: 'gal-chef-kawah',
    src: IMAGES.chefKawah,
    title: 'Tukang Masak Utama & Kawah Dalca',
    caption: 'Masak besar untuk majlis kenduri terus dari dapur Dalca CIDI',
    category: 'dapur',
    imgClass: 'object-cover object-[50%_38%]',
  },
  {
    id: 'gal-kawah-top',
    src: IMAGES.kawahTop,
    title: 'Kawah Dalca Cili Hijau & Tomato Segar',
    caption: 'Periuk besar siap untuk majlis kenduri',
    category: 'dapur',
  },
  {
    id: 'gal-kawah-crimson',
    src: IMAGES.kawahCrimson,
    title: 'Kuah Dalca Berempah Pekat Warisan',
    caption: 'Kaya dengan kacang panjang, terung dan rempah asli',
    category: 'dapur',
  },
  {
    id: 'gal-nasi-pot',
    src: IMAGES.nasiMinyakPot,
    title: 'Periuk Besar Nasi Minyak Harum',
    caption: 'Ditanak lembut bersama rempah sekawan',
    category: 'dapur',
  },
  {
    id: 'gal-plate-papadam',
    src: IMAGES.dalcaSetPlate,
    title: 'Set Lengkap Bersama Papadam Rangup',
    caption: 'Tempahan set bungkus setiap Sabtu & Ahad',
    category: 'hidangan',
  },
  {
    id: 'gal-plate-beef',
    src: IMAGES.dalcaPlateBeef,
    title: 'Dalca Daging, Kentang & Kacang Panjang',
    caption: 'Isi lembut dan kuah pekat menyaluti nasi minyak',
    category: 'hidangan',
  },
  {
    id: 'gal-plate-ayam',
    src: IMAGES.dalcaPlateAyam,
    title: 'Hidangan Dalca & Nasi Minyak Panas',
    caption: 'Sajian asli dapur Kampung Pisang @ Batu Gajah',
    category: 'hidangan',
  },
  {
    id: 'gal-bungkus-table',
    src: IMAGES.bungkusTable,
    title: 'Tempahan Set Bungkus Sabtu & Ahad',
    caption: 'Sedia untuk ambil sendiri dan penghantaran hujung minggu',
    category: 'bungkus',
  },
  {
    id: 'gal-bungkus-three',
    src: IMAGES.bungkusThree,
    title: 'Bungkusan Kemas Dalca + Nasi Minyak',
    caption: 'Nasi dan kuah diasingkan rapi agar kekal segar',
    category: 'bungkus',
  },
  {
    id: 'gal-bungkus-single',
    src: IMAGES.bungkusSingle,
    title: 'Satu Set Bungkus LEGEND RM25',
    caption: 'Dibuka setiap hari Sabtu dan Ahad sahaja',
    category: 'bungkus',
  },
];

export function resolvePackageImageUrl(url: string, category: string): string {
  if (
    url &&
    url.includes('990410284_1507976234608012_229999533229186401_n_b8a8c4d4.jpg')
  ) {
    return IMAGES.chefKawah;
  }
  if (
    url &&
    (url.startsWith('/assets/aistudio/') ||
      url.startsWith('/src/assets/images/'))
  ) {
    return url;
  }
  if (category === 'set_individu') return DALCA_CLOSEUP;
  if (category === 'katering') return IMAGES.kawahTop;
  if (category === 'upah_memasak') return IMAGES.chefKawah;
  return IMAGES.dalcaPlateAyam;
}

export function normalizeLegendBrand(text: string): string {
  return text.replace(/\bLEGEN\b/g, 'LEGEND');
}

export const VALIDATION_LIMITS = {
  refCode: { min: 4, max: 32, pattern: /^[A-Z0-9-]+$/ },
  customerName: { min: 2, max: 120 },
  customerPhone: { min: 7, max: 24, pattern: /^[0-9+\-\s()]+$/ },
  eventDate: { length: 10, pattern: /^\d{4}-\d{2}-\d{2}$/ },
  deliveryAddress: { max: 300 },
  eventType: { max: 80 },
  menuChoice: { min: 2, max: 160 },
  notes: { max: 500 },
  adminNotes: { max: 500 },
  quantity: { min: 1, max: 5000 },
  whatsappNumber: { min: 9, max: 20, pattern: /^[0-9]+$/ },
} as const;

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: 'Dalca Kampung Pisang LEGEND',
  tagline: 'Rasa Legenda, Kelezatan Tiada Tandingan',
  whatsappNumber: '60125444746',
  singleSetPrice: 25,
  cateringPriceMode: 'Sebut harga mengikut jumlah tetamu',
  deliveryPolicy: 'Ambil sendiri atau penghantaran boleh diminta',
  upahIngredientPolicy: 'Disediakan sepenuhnya oleh pihak LEGEND',
  upahChargePolicy: 'Upah memasak sahaja',
  pickupLocation: 'Kampung Pisang @ Batu Gajah, Perak',
};

export const DEFAULT_PACKAGES: MenuPackage[] = [
  {
    id: 'pkg-set-dalca-sabtu-ahad',
    title: 'Set Bungkus Dalca + Nasi Minyak (Sabtu & Ahad)',
    category: 'set_individu',
    subtitle: 'Dibuka setiap Sabtu & Ahad sahaja',
    description:
      'Kuah dalca daging pekat berempah warisan bersama kentang, terung, kacang panjang, nasi minyak harum dan papadam rangup.',
    priceLabel: 'RM25.00 / set',
    unitPrice: 25,
    isQuoteOnly: false,
    featured: true,
    sortOrder: 1,
    imageUrl: DALCA_CLOSEUP,
  },
  {
    id: 'pkg-bungkus-keluarga',
    title: 'Tempahan Bungkus Hujung Minggu',
    category: 'set_individu',
    subtitle: 'Nasi & kuah diasingkan rapi · Sabtu & Ahad',
    description:
      'Sedia ditempah secara bungkus untuk keluarga atau berkumpulan setiap hari Sabtu dan Ahad. Boleh ambil sendiri atau minta penghantaran.',
    priceLabel: 'RM25.00 / set',
    unitPrice: 25,
    isQuoteOnly: false,
    featured: true,
    sortOrder: 2,
    imageUrl: IMAGES.bungkusTable,
  },
  {
    id: 'pkg-bungkus-single',
    title: 'Set Bungkus Individu Dalca CIDI',
    category: 'set_individu',
    subtitle: 'Porsi padu & mengenyangkan · Sabtu & Ahad',
    description:
      'Satu set bungkus lengkap Dalca Kampung Pisang LEGEND bersama Nasi Minyak wangi untuk hujung minggu anda.',
    priceLabel: 'RM25.00 / set',
    unitPrice: 25,
    isQuoteOnly: false,
    featured: true,
    sortOrder: 3,
    imageUrl: IMAGES.bungkusSingle,
  },
  {
    id: 'pkg-kenduri-lengkap',
    title: 'Memasak Dalca & Nasi Minyak (Majlis Kenduri)',
    category: 'upah_memasak',
    subtitle: '50 hingga 1,000+ tetamu · Bahan mentah LEGEND',
    description:
      'Tempahan memasak dalca dan nasi minyak terus di majlis kenduri anda. Pihak LEGEND menyediakan semua bahan mentah segar; caj pelanggan ialah upah memasak sahaja.',
    priceLabel: 'Sebut harga WhatsApp',
    unitPrice: 0,
    isQuoteOnly: true,
    featured: true,
    sortOrder: 4,
    imageUrl: IMAGES.chefKawah,
  },
  {
    id: 'pkg-kenduri-dalca',
    title: 'Masakan Kawah Dalca Sahaja (Majlis Kenduri)',
    category: 'upah_memasak',
    subtitle: 'Kuah dalca kawah besar · Bahan mentah LEGEND',
    description:
      'Khidmat tukang masak pakar untuk kuah dalca kawah berskala kenduri dengan cili hijau, tomato dan rempah warisan.',
    priceLabel: 'Sebut harga WhatsApp',
    unitPrice: 0,
    isQuoteOnly: true,
    featured: true,
    sortOrder: 5,
    imageUrl: IMAGES.kawahTop,
  },
  {
    id: 'pkg-kenduri-nasi-minyak',
    title: 'Masakan Nasi Minyak Periuk Besar (Majlis Kenduri)',
    category: 'upah_memasak',
    subtitle: 'Aroma rempah sekawan · Bahan mentah LEGEND',
    description:
      'Nasi minyak gebu wangi dimasak dalam periuk besar khas untuk hidangan majlis perkahwinan, kesyukuran dan kenduri kampung.',
    priceLabel: 'Sebut harga WhatsApp',
    unitPrice: 0,
    isQuoteOnly: true,
    featured: true,
    sortOrder: 6,
    imageUrl: IMAGES.nasiMinyakPot,
  },
];

export const GUEST_PRESETS = [50, 100, 200, 300, 500, 1000] as const;

export const EVENT_TYPES = [
  'Majlis Perkahwinan',
  'Kenduri Kesyukuran',
  'Majlis Keluarga',
  'Kenduri Doa Selamat',
  'Lain-lain Majlis Kenduri',
] as const;

export const UPAH_MENU_CHOICES = [
  'Dalca + Nasi Minyak (Majlis Kenduri)',
  'Dalca sahaja (Majlis Kenduri)',
  'Nasi Minyak sahaja (Majlis Kenduri)',
] as const;

export const CATERING_MENU_CHOICES = [
  'Dalca + Nasi Minyak (Majlis Kenduri)',
] as const;

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; toneClass: string }
> = {
  menunggu_pengesahan: {
    label: 'Menunggu Pengesahan',
    toneClass: 'text-[#8F6B1C]',
  },
  sebut_harga_dihantar: {
    label: 'Sebut Harga Dihantar',
    toneClass: 'text-[#0B3B29]',
  },
  disahkan: {
    label: 'Disahkan',
    toneClass: 'text-[#064E3B]',
  },
  sedang_disediakan: {
    label: 'Sedang Disediakan',
    toneClass: 'text-[#8F1D21]',
  },
  selesai: {
    label: 'Selesai',
    toneClass: 'text-[#14211B]',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    toneClass: 'text-[#6B1316]',
  },
};

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  set_individu: 'Set Bungkus (Sabtu & Ahad)',
  katering: 'Katering Majlis',
  upah_memasak: 'Memasak Majlis Kenduri',
};

export const LOCAL_ORDERS_KEY = 'dalca_legen_local_orders_v1';

export function formatRM(value: number): string {
  return `RM${Number(value || 0).toLocaleString('ms-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function generateRefCode(orderType: OrderType): string {
  const prefix =
    orderType === 'set_individu'
      ? 'SET'
      : orderType === 'katering'
      ? 'KTR'
      : 'KND';
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LGN-${prefix}-${yy}${mm}${dd}-${rand}`;
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function toDateInputString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

export function isWeekendDate(dateStr: string): boolean {
  const dt = parseLocalDate(dateStr);
  if (!dt) return false;
  const day = dt.getDay();
  return day === 0 || day === 6;
}

export function getMalayDayName(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return '';
  const names = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  return names[dt.getDay()];
}

export function getUpcomingWeekends(
  count = 4
): { dateStr: string; dayLabel: string; shortDate: string }[] {
  const months = [
    'Jan',
    'Feb',
    'Mac',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Ogo',
    'Sep',
    'Okt',
    'Nov',
    'Dis',
  ];
  const results: { dateStr: string; dayLabel: string; shortDate: string }[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  // Start from tomorrow so same-day cutoff isn't confusing unless today is weekend
  cursor.setDate(cursor.getDate() + 1);

  while (results.length < count) {
    const day = cursor.getDay();
    if (day === 6 || day === 0) {
      results.push({
        dateStr: toDateInputString(cursor),
        dayLabel: day === 6 ? 'Sabtu' : 'Ahad',
        shortDate: `${cursor.getDate()} ${months[cursor.getMonth()]}`,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return results;
}

export function getNextWeekendDateString(): string {
  return getUpcomingWeekends(1)[0].dateStr;
}
