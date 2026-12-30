import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  BusinessSettings,
  DeliveryMethod,
  OrderRecord,
  OrderType,
} from '../types';
import {
  EVENT_TYPES,
  GUEST_PRESETS,
  IMAGES,
  ORDER_TYPE_LABELS,
  PICKUP_MAP_URL,
  UPAH_MENU_CHOICES,
  VALIDATION_LIMITS,
  formatRM,
  generateRefCode,
  getMalayDayName,
  getNextWeekendDateString,
  getUpcomingWeekends,
  isWeekendDate,
  sanitizeText,
} from '../lib/constants';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../lib/whatsapp';
import { FoodImage } from './FoodImage';

interface BookingCalculatorProps {
  settings: BusinessSettings;
  user: User | null;
  selectedTab: OrderType;
  onTabChange: (tab: OrderType) => void;
  preselectedGuests: number | null;
  preselectedMenu: string | null;
  onClearPreselect: () => void;
  onCreateOrder: (order: OrderRecord) => Promise<{ savedToCloud: boolean }>;
  onSignInGoogle: () => Promise<void>;
  onSyncOrderToCloud: (order: OrderRecord) => Promise<boolean>;
}

const ORDER_TABS: { key: 'set_individu' | 'upah_memasak'; label: string }[] = [
  { key: 'set_individu', label: 'Set Bungkus (Sabtu & Ahad)' },
  { key: 'upah_memasak', label: 'Majlis Kenduri' },
];

export function BookingCalculator({
  settings,
  user,
  selectedTab,
  onTabChange,
  preselectedGuests,
  preselectedMenu,
  onClearPreselect,
  onCreateOrder,
  onSignInGoogle,
  onSyncOrderToCloud,
}: BookingCalculatorProps) {
  const effectiveTab: 'set_individu' | 'upah_memasak' =
    selectedTab === 'set_individu' ? 'set_individu' : 'upah_memasak';

  const upcomingWeekends = getUpcomingWeekends(4);

  const [setQty, setSetQty] = useState(1);
  const [guestCount, setGuestCount] = useState(100);
  const [upahMenu, setUpahMenu] = useState<string>(UPAH_MENU_CHOICES[0]);
  const [eventType, setEventType] = useState<string>(EVENT_TYPES[1]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventDate, setEventDate] = useState(getNextWeekendDateString());
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('ambil_sendiri');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmOrder, setConfirmOrder] = useState<{
    order: OrderRecord;
    savedToCloud: boolean;
    message: string;
    waUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);

  useEffect(() => {
    if (preselectedGuests !== null && preselectedGuests >= 1) {
      setGuestCount(preselectedGuests);
    }
    if (preselectedMenu && effectiveTab === 'upah_memasak') {
      const matched = UPAH_MENU_CHOICES.find((c) => c === preselectedMenu);
      if (matched) setUpahMenu(matched);
    }
    if (preselectedGuests !== null || preselectedMenu) {
      onClearPreselect();
    }
  }, [preselectedGuests, preselectedMenu, effectiveTab, onClearPreselect]);

  const handleTabSelect = (tab: 'set_individu' | 'upah_memasak') => {
    onTabChange(tab);
    setErrorMsg('');
    if (tab === 'set_individu' && !isWeekendDate(eventDate)) {
      setEventDate(getNextWeekendDateString());
    }
  };

  const estimatedTotal =
    effectiveTab === 'set_individu'
      ? Math.max(1, setQty) * settings.singleSetPrice
      : 0;

  const activePreviewImage =
    effectiveTab === 'set_individu' ? IMAGES.bungkusSingle : IMAGES.chefKawah;

  const activeMenuTitle =
    effectiveTab === 'set_individu'
      ? 'Dalca Kampung Pisang LEGEND + Nasi Minyak (Sabtu & Ahad)'
      : upahMenu;

  const weekdaySelectedForSet =
    effectiveTab === 'set_individu' &&
    VALIDATION_LIMITS.eventDate.pattern.test(eventDate) &&
    !isWeekendDate(eventDate);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizeText(customerName, VALIDATION_LIMITS.customerName.max);
    const cleanPhone = sanitizeText(customerPhone, VALIDATION_LIMITS.customerPhone.max);
    const cleanAddress = sanitizeText(
      deliveryAddress,
      VALIDATION_LIMITS.deliveryAddress.max
    );
    const cleanNotes = sanitizeText(notes, VALIDATION_LIMITS.notes.max);

    if (cleanName.length < VALIDATION_LIMITS.customerName.min) {
      setErrorMsg('Sila masukkan nama penuh anda (sekurang-kurangnya 2 aksara).');
      return;
    }
    if (
      cleanPhone.length < VALIDATION_LIMITS.customerPhone.min ||
      !VALIDATION_LIMITS.customerPhone.pattern.test(cleanPhone)
    ) {
      setErrorMsg('Sila masukkan nombor telefon / WhatsApp yang sah.');
      return;
    }
    if (!VALIDATION_LIMITS.eventDate.pattern.test(eventDate)) {
      setErrorMsg('Sila pilih tarikh tempahan yang diperlukan.');
      return;
    }
    if (effectiveTab === 'set_individu' && !isWeekendDate(eventDate)) {
      setErrorMsg(
        'Tempahan set bungkus hanya dibuka untuk hari Sabtu dan Ahad sahaja. Sila pilih tarikh hujung minggu.'
      );
      return;
    }
    if (deliveryMethod === 'penghantaran' && cleanAddress.length < 5) {
      setErrorMsg('Sila nyatakan alamat atau kawasan penghantaran.');
      return;
    }

    const qty =
      effectiveTab === 'set_individu'
        ? Math.min(VALIDATION_LIMITS.quantity.max, Math.max(1, Math.round(setQty)))
        : Math.min(VALIDATION_LIMITS.quantity.max, Math.max(1, Math.round(guestCount)));

    const refCode = generateRefCode(effectiveTab);
    const order: OrderRecord = {
      id: refCode,
      refCode,
      ownerUid: user?.uid || 'local-device',
      orderType: effectiveTab,
      customerName: cleanName,
      customerPhone: cleanPhone,
      eventDate,
      deliveryMethod,
      deliveryAddress: cleanAddress,
      eventType:
        effectiveTab === 'set_individu'
          ? `Set Bungkus (${getMalayDayName(eventDate)})`
          : sanitizeText(eventType, VALIDATION_LIMITS.eventType.max),
      menuChoice: sanitizeText(activeMenuTitle, VALIDATION_LIMITS.menuChoice.max),
      quantity: qty,
      unitPrice: effectiveTab === 'set_individu' ? settings.singleSetPrice : 0,
      estimatedTotal,
      quotedTotal: 0,
      ingredientProvider:
        effectiveTab === 'upah_memasak' ? 'pihak_legen' : 'tidak_berkenaan',
      chargeType:
        effectiveTab === 'set_individu' ? 'harga_set' : 'upah_memasak_sahaja',
      notes: cleanNotes,
      adminNotes: '',
      status: 'menunggu_pengesahan',
    };

    setSubmitting(true);
    try {
      const { savedToCloud } = await onCreateOrder(order);
      const message = buildWhatsAppMessage(order, settings.businessName);
      const waUrl = buildWhatsAppUrl(settings.whatsappNumber, message);
      setConfirmOrder({ order, savedToCloud, message, waUrl });
    } catch {
      setErrorMsg('Maaf, tempahan tidak dapat disediakan. Sila cuba semula.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!confirmOrder) return;
    try {
      await navigator.clipboard.writeText(confirmOrder.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCloudSaveFromModal = async () => {
    if (!confirmOrder) return;
    setSyncingCloud(true);
    try {
      if (!user) {
        await onSignInGoogle();
      }
      const ok = await onSyncOrderToCloud(confirmOrder.order);
      if (ok) {
        setConfirmOrder((prev) => (prev ? { ...prev, savedToCloud: true } : null));
      }
    } finally {
      setSyncingCloud(false);
    }
  };

  return (
    <section id="kalkulator" className="py-16 sm:py-24 bg-[#F7F5F0]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading + Focused 2-Option Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8F1D21] mb-2">
              Kalkulator & Sistem Tempahan
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#042117] tracking-tight balance-text">
              Tempahan Dalca CIDI
            </h2>
            <p className="text-sm sm:text-base text-[#4D5C55] mt-2">
              Buat masa ini kami fokus kepada tempahan set bungkus setiap Sabtu & Ahad serta tempahan memasak dalca dan nasi minyak untuk majlis kenduri.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Jenis tempahan"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg w-fit"
          >
            {ORDER_TABS.map((tab) => {
              const active = effectiveTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSelect(tab.key)}
                  className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#042117] text-[#E3BF68] shadow-sm'
                      : 'text-[#4D5C55] hover:text-[#042117]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-column booking workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Summary Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#042117] text-[#F7F5F0] rounded-xl overflow-hidden shadow-xl shadow-[#042117]/15">
            <div className="sheen-overlay aspect-[4/3] overflow-hidden bg-[#062C1E]">
              <FoodImage
                src={activePreviewImage}
                alt={activeMenuTitle}
                className={`w-full h-full object-cover ${
                  activePreviewImage === IMAGES.chefKawah
                    ? 'object-[50%_38%]'
                    : 'object-center'
                }`}
              />
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <div>
                <p className="text-xs text-[#E3BF68] mb-1">
                  {ORDER_TYPE_LABELS[effectiveTab]}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                  {activeMenuTitle}
                </h3>
              </div>

              {effectiveTab === 'set_individu' ? (
                <div className="pt-4 border-t border-[#C89D3C]/20 space-y-3">
                  <div className="flex items-center justify-between text-sm text-[#F7F5F0]/80">
                    <span>Hari Tempahan</span>
                    <span className="font-semibold text-[#E3BF68]">
                      Sabtu & Ahad sahaja
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-[#F7F5F0]/80">
                    <span>Harga Seunit</span>
                    <span className="font-mono tabular-nums text-[#E3BF68]">
                      {formatRM(settings.singleSetPrice)} / set
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-[#F7F5F0]/80">
                    <span>Kuantiti</span>
                    <span className="font-mono tabular-nums">
                      {setQty} set × {formatRM(settings.singleSetPrice)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#C89D3C]/20 flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#E3BF68]">
                      Jumlah Bayaran
                    </span>
                    <span className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                      {formatRM(estimatedTotal)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-[#C89D3C]/20 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#F7F5F0]/75">Jumlah Tetamu</span>
                    <span className="font-mono font-semibold text-[#E3BF68] tabular-nums">
                      {guestCount >= 1000 ? `${guestCount.toLocaleString()}+` : guestCount} orang
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#F7F5F0]/75">Jenis Majlis</span>
                    <span className="text-white font-medium text-right">
                      {eventType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#F7F5F0]/75">Bahan Mentah</span>
                    <span className="text-white font-medium text-right">
                      Disediakan LEGEND
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#F7F5F0]/75">Caj Pelanggan</span>
                    <span className="text-white font-medium text-right">
                      Upah memasak sahaja
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#C89D3C]/20">
                    <p className="text-xs font-medium text-[#E3BF68] mb-1">
                      Anggaran Upah
                    </p>
                    <p className="font-display text-lg font-semibold text-white">
                      Sebut Harga WhatsApp
                    </p>
                    <p className="text-xs text-[#F7F5F0]/70 mt-1">
                      Harga upah memasak dalca dan nasi minyak dikira mengikut jumlah tetamu dan skop kerja majlis kenduri anda.
                    </p>
                  </div>
                </div>
              )}

              <p className="text-xs text-[#F7F5F0]/65 pt-2 border-t border-[#C89D3C]/15">
                {user
                  ? `Log masuk sebagai ${user.email}. Tempahan anda disimpan terus ke rekod awan.`
                  : 'Tempahan boleh dihantar terus ke WhatsApp tanpa log masuk. Log masuk Google disediakan jika mahu simpan rekod awan.'}
              </p>
            </div>
          </div>

          {/* Right Form Workspace */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-xl border border-[#14211B]/12 p-6 sm:p-8 space-y-6"
          >
            {effectiveTab === 'set_individu' ? (
              <div>
                <label className="block text-sm font-semibold text-[#042117] mb-3">
                  Jumlah Bungkus Set Makanan
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center border border-[#14211B]/20 rounded-lg overflow-hidden bg-[#F7F5F0]">
                    <button
                      type="button"
                      aria-label="Kurangkan kuantiti"
                      onClick={() => setSetQty((q) => Math.max(1, q - 1))}
                      className="w-11 h-11 flex items-center justify-center text-[#042117] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={setQty}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setSetQty(
                          Number.isFinite(val) && val >= 1
                            ? Math.min(500, Math.round(val))
                            : 1
                        );
                      }}
                      aria-label="Jumlah set"
                      className="w-20 h-11 text-center font-mono text-base font-semibold text-[#042117] bg-white border-x border-[#14211B]/15 tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Tambah kuantiti"
                      onClick={() => setSetQty((q) => Math.min(500, q + 1))}
                      className="w-11 h-11 flex items-center justify-center text-[#042117] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 5, 10, 20].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSetQty(preset)}
                        className={`px-3 py-2 text-xs font-mono font-medium rounded-md border transition-colors tabular-nums cursor-pointer ${
                          setQty === preset
                            ? 'bg-[#042117] text-[#E3BF68] border-[#042117]'
                            : 'border-[#14211B]/15 text-[#4D5C55] hover:border-[#042117] hover:text-[#042117]'
                        }`}
                      >
                        {preset} set
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-[#042117] mb-3">
                    Anggaran Jumlah Tetamu Majlis Kenduri
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                    {GUEST_PRESETS.map((preset) => {
                      const active = guestCount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGuestCount(preset)}
                          className={`py-2.5 text-xs font-mono font-semibold rounded-md border transition-colors tabular-nums cursor-pointer ${
                            active
                              ? 'bg-[#042117] text-[#E3BF68] border-[#042117]'
                              : 'border-[#14211B]/15 text-[#14211B] hover:border-[#042117]'
                          }`}
                        >
                          {preset === 1000 ? '1,000+' : preset}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={guestCount}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setGuestCount(
                          Number.isFinite(val) && val >= 1
                            ? Math.min(5000, Math.round(val))
                            : 50
                        );
                      }}
                      className="w-32 px-3.5 py-2.5 text-sm font-mono font-semibold tabular-nums border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                    />
                    <span className="text-sm text-[#4D5C55]">
                      orang tetamu (boleh ubah mengikut keperluan)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="menuChoice"
                      className="block text-sm font-semibold text-[#042117] mb-1.5"
                    >
                      Pilihan Masakan
                    </label>
                    <select
                      id="menuChoice"
                      value={upahMenu}
                      onChange={(e) => setUpahMenu(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                    >
                      {UPAH_MENU_CHOICES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="eventType"
                      className="block text-sm font-semibold text-[#042117] mb-1.5"
                    >
                      Jenis Majlis
                    </label>
                    <select
                      id="eventType"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                    >
                      {EVENT_TYPES.map((ev) => (
                        <option key={ev} value={ev}>
                          {ev}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Divider */}
            <div className="border-t border-[#14211B]/10 pt-5 space-y-4">
              <p className="font-display text-lg font-bold text-[#042117]">
                Maklumat Pelanggan
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="customerName"
                    className="block text-xs font-semibold text-[#14211B] mb-1.5"
                  >
                    Nama Penuh
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.customerName.max}
                    placeholder="Contoh: Ahmad Razak"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customerPhone"
                    className="block text-xs font-semibold text-[#14211B] mb-1.5"
                  >
                    No. Telefon / WhatsApp
                  </label>
                  <input
                    id="customerPhone"
                    type="tel"
                    required
                    maxLength={VALIDATION_LIMITS.customerPhone.max}
                    placeholder="Contoh: 0123456789"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="eventDate"
                    className="block text-xs font-semibold text-[#14211B] mb-1.5"
                  >
                    {effectiveTab === 'set_individu'
                      ? 'Tarikh Diperlukan (Sabtu / Ahad sahaja)'
                      : 'Tarikh Majlis Kenduri'}
                  </label>
                  <input
                    id="eventDate"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      setErrorMsg('');
                    }}
                    className={`w-full px-3.5 py-2.5 text-sm font-mono border rounded-md focus:outline-none ${
                      weekdaySelectedForSet
                        ? 'border-[#8F1D21] text-[#8F1D21]'
                        : 'border-[#14211B]/20 focus:border-[#042117]'
                    }`}
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#14211B] mb-1.5">
                    Pengambilan / Penghantaran
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('ambil_sendiri')}
                      className={`py-2.5 px-3 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                        deliveryMethod === 'ambil_sendiri'
                          ? 'bg-[#042117] text-[#E3BF68] border-[#042117]'
                          : 'border-[#14211B]/20 text-[#4D5C55] hover:border-[#042117]'
                      }`}
                    >
                      Ambil Sendiri
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('penghantaran')}
                      className={`py-2.5 px-3 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                        deliveryMethod === 'penghantaran'
                          ? 'bg-[#042117] text-[#E3BF68] border-[#042117]'
                          : 'border-[#14211B]/20 text-[#4D5C55] hover:border-[#042117]'
                      }`}
                    >
                      Penghantaran
                    </button>
                  </div>
                </div>
              </div>

              {/* Weekend quick-pick dates for Set Bungkus */}
              {effectiveTab === 'set_individu' && (
                <div className="space-y-2">
                  <p className="text-xs text-[#4D5C55]">
                    Pilihan pantas tarikh hujung minggu:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {upcomingWeekends.map((wk) => {
                      const active = eventDate === wk.dateStr;
                      return (
                        <button
                          key={wk.dateStr}
                          type="button"
                          onClick={() => {
                            setEventDate(wk.dateStr);
                            setErrorMsg('');
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#042117] text-[#E3BF68] border-[#042117]'
                              : 'bg-[#F7F5F0] text-[#14211B] border-[#14211B]/15 hover:border-[#042117]'
                          }`}
                        >
                          {wk.dayLabel}, {wk.shortDate}
                        </button>
                      );
                    })}
                  </div>
                  {weekdaySelectedForSet && (
                    <p className="text-xs font-medium text-[#8F1D21]">
                      Tarikh dipilih jatuh pada hari {getMalayDayName(eventDate)}. Tempahan set bungkus hanya dibuka setiap hari Sabtu dan Ahad sahaja.
                    </p>
                  )}
                </div>
              )}

              {effectiveTab === 'set_individu' &&
                deliveryMethod === 'ambil_sendiri' && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[#042117]/5 border border-[#042117]/15 px-4 py-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#8F1D21] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#042117]">
                          Lokasi Ambil Sendiri
                        </p>
                        <p className="text-xs text-[#4D5C55]">
                          {settings.pickupLocation}
                        </p>
                      </div>
                    </div>
                    <a
                      href={PICKUP_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#042117] bg-white border border-[#042117]/25 rounded-md hover:bg-[#042117] hover:text-[#E3BF68] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Buka Google Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

              {(deliveryMethod === 'penghantaran' ||
                effectiveTab === 'upah_memasak') && (
                <div>
                  <label
                    htmlFor="deliveryAddress"
                    className="block text-xs font-semibold text-[#14211B] mb-1.5"
                  >
                    {effectiveTab === 'set_individu'
                      ? 'Alamat Penghantaran'
                      : 'Lokasi / Alamat Majlis Kenduri'}
                  </label>
                  <input
                    id="deliveryAddress"
                    type="text"
                    maxLength={VALIDATION_LIMITS.deliveryAddress.max}
                    placeholder="Contoh: No. 12, Kampung Pisang, Batu Gajah"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="notes"
                  className="block text-xs font-semibold text-[#14211B] mb-1.5"
                >
                  Catatan Tambahan (Pilihan)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  maxLength={VALIDATION_LIMITS.notes.max}
                  placeholder="Contoh: Waktu ambil/majlis 12:00 tengah hari atau tahap pedas pilihan."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117] resize-none"
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs font-medium text-[#8F1D21] bg-[#8F1D21]/8 px-3.5 py-2.5 rounded-md border border-[#8F1D21]/20"
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || weekdaySelectedForSet}
              className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#8F1D21] rounded-md hover:bg-[#A62429] disabled:opacity-55 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Menyediakan Tempahan...'
                  : 'Sediakan Tempahan Saya'}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Confirmation & WhatsApp Launch Modal */}
      {confirmOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 bg-[#042117]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#042117] text-[#F7F5F0] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#E3BF68] mb-1">
                  Tempahan Sedia Dihantar
                </p>
                <h3
                  id="confirm-modal-title"
                  className="font-display text-2xl font-bold text-white"
                >
                  Rujukan {confirmOrder.order.refCode}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup tetingkap"
                onClick={() => setConfirmOrder(null)}
                className="text-[#F7F5F0]/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="text-sm text-[#14211B] flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">
                  {ORDER_TYPE_LABELS[confirmOrder.order.orderType]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{confirmOrder.order.eventDate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-[#8F1D21] tabular-nums">
                  {confirmOrder.order.orderType === 'set_individu'
                    ? formatRM(confirmOrder.order.estimatedTotal)
                    : 'Sebut Harga WhatsApp'}
                </span>
              </div>

              <div className="text-xs font-medium text-[#0B3B29] bg-[#0B3B29]/8 px-3.5 py-2.5 rounded-md">
                {confirmOrder.savedToCloud
                  ? 'Rekod tempahan telah disimpan ke pangkalan data awan dan boleh dipantau pada halaman Jejak.'
                  : 'Salinan telah disimpan pada peranti ini. Tekan butang di bawah untuk hantar ke WhatsApp atau log masuk Google bagi simpanan awan.'}
              </div>

              <div>
                <p className="text-xs font-semibold text-[#4D5C55] mb-1.5">
                  Ringkasan Mesej WhatsApp
                </p>
                <pre className="text-xs font-mono whitespace-pre-wrap bg-[#F7F5F0] border border-[#14211B]/10 rounded-md p-4 text-[#14211B] leading-relaxed max-h-56 overflow-y-auto">
                  {confirmOrder.message}
                </pre>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={confirmOrder.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-5 text-sm font-semibold text-white bg-[#0B3B29] rounded-md hover:bg-[#13543C] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Hantar ke WhatsApp</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="py-3 px-4 text-sm font-medium text-[#042117] border border-[#14211B]/20 rounded-md hover:bg-[#F7F5F0] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#0B3B29]" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Salin Mesej</span>
                    </>
                  )}
                </button>
              </div>

              {!confirmOrder.savedToCloud && (
                <button
                  type="button"
                  disabled={syncingCloud}
                  onClick={handleCloudSaveFromModal}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-[#8F6B1C] border border-[#C89D3C]/50 rounded-md hover:bg-[#C89D3C]/10 transition-colors cursor-pointer"
                >
                  {syncingCloud
                    ? 'Menyimpan ke awan...'
                    : 'Log Masuk Google & Simpan ke Rekod Awan'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
