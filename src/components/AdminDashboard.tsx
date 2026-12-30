import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  LogIn,
  LogOut,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  BusinessSettings,
  MenuPackage,
  OrderRecord,
  OrderStatus,
  OrderType,
  PackageCategory,
} from '../types';
import {
  DEFAULT_PACKAGES,
  IMAGES,
  ORDER_STATUS_META,
  ORDER_TYPE_LABELS,
  formatRM,
} from '../lib/constants';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../lib/whatsapp';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  settings: BusinessSettings;
  packages: MenuPackage[];
  cloudOrders: OrderRecord[];
  localOrders: OrderRecord[];
  ordersLoading: boolean;
  onBackToStorefront: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    patch: { status: OrderStatus; quotedTotal: number; adminNotes: string }
  ) => Promise<void>;
  onCancelOwnOrder: (orderId: string) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onSaveSettings: (next: BusinessSettings) => Promise<void>;
  onSavePackage: (pkg: Omit<MenuPackage, 'updatedAt'>) => Promise<void>;
  onDeletePackage: (pkgId: string) => Promise<void>;
  onSeedDefaultPackages: () => Promise<void>;
}

const ALL_STATUSES: OrderStatus[] = [
  'menunggu_pengesahan',
  'sebut_harga_dihantar',
  'disahkan',
  'sedang_disediakan',
  'selesai',
  'dibatalkan',
];

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  settings,
  packages,
  cloudOrders,
  localOrders,
  ordersLoading,
  onBackToStorefront,
  onSignInGoogle,
  onSignOut,
  onUpdateOrder,
  onCancelOwnOrder,
  onDeleteOrder,
  onSaveSettings,
  onSavePackage,
  onDeletePackage,
  onSeedDefaultPackages,
}: AdminDashboardProps) {
  const [adminTab, setAdminTab] = useState<'orders' | 'settings' | 'packages'>(
    'orders'
  );
  const [statusFilter, setStatusFilter] = useState<'semua' | OrderStatus>('semua');
  const [typeFilter, setTypeFilter] = useState<'semua' | OrderType>('semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('menunggu_pengesahan');
  const [editQuote, setEditQuote] = useState('0');
  const [editAdminNotes, setEditAdminNotes] = useState('');
  const [savingNotice, setSavingNotice] = useState('');

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<BusinessSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // New package form state
  const [newPkgTitle, setNewPkgTitle] = useState('');
  const [newPkgCategory, setNewPkgCategory] = useState<PackageCategory>('upah_memasak');
  const [newPkgSubtitle, setNewPkgSubtitle] = useState('');
  const [newPkgDesc, setNewPkgDesc] = useState('');
  const [newPkgPriceLabel, setNewPkgPriceLabel] = useState('Sebut harga WhatsApp');
  const [seeding, setSeeding] = useState(false);

  const visibleOrders = useMemo(() => {
    const source = user ? cloudOrders : localOrders;
    return source.filter((ord) => {
      if (statusFilter !== 'semua' && ord.status !== statusFilter) return false;
      if (typeFilter !== 'semua' && ord.orderType !== typeFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          ord.refCode.toLowerCase().includes(q) ||
          ord.customerName.toLowerCase().includes(q) ||
          ord.customerPhone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [user, cloudOrders, localOrders, statusFilter, typeFilter, searchTerm]);

  const metrics = useMemo(() => {
    const list = user ? cloudOrders : localOrders;
    const pending = list.filter(
      (o) =>
        o.status === 'menunggu_pengesahan' || o.status === 'sebut_harga_dihantar'
    ).length;
    const confirmed = list.filter(
      (o) =>
        o.status === 'disahkan' ||
        o.status === 'sedang_disediakan' ||
        o.status === 'selesai'
    ).length;
    const totalValue = list.reduce((sum, o) => {
      if (o.status === 'dibatalkan') return sum;
      return sum + (o.quotedTotal > 0 ? o.quotedTotal : o.estimatedTotal);
    }, 0);
    return {
      total: list.length,
      pending,
      confirmed,
      totalValue,
    };
  }, [user, cloudOrders, localOrders]);

  const openOrderDetail = (ord: OrderRecord) => {
    setSelectedOrder(ord);
    setEditStatus(ord.status);
    setEditQuote(String(ord.quotedTotal || 0));
    setEditAdminNotes(ord.adminNotes || '');
    setSavingNotice('');
  };

  const handleSaveOrderPatch = async () => {
    if (!selectedOrder) return;
    const quotedNum = Number(editQuote);
    await onUpdateOrder(selectedOrder.id, {
      status: editStatus,
      quotedTotal: Number.isFinite(quotedNum) && quotedNum >= 0 ? quotedNum : 0,
      adminNotes: editAdminNotes.trim().slice(0, 500),
    });
    setSelectedOrder((prev) =>
      prev
        ? {
            ...prev,
            status: editStatus,
            quotedTotal: Number.isFinite(quotedNum) ? quotedNum : 0,
            adminNotes: editAdminNotes.trim().slice(0, 500),
          }
        : null
    );
    setSavingNotice('Status dan sebut harga telah dikemas kini.');
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavingNotice('');
    try {
      await onSaveSettings(settingsDraft);
      setSavingNotice('Tetapan harga dan polisi perniagaan telah disimpan.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPkgTitle.trim().length < 2) return;
    const slug = `pkg-${Date.now()}`;
    const img =
      newPkgCategory === 'set_individu'
        ? IMAGES.dalcaSetPlate
        : newPkgCategory === 'katering'
        ? IMAGES.kawahTop
        : newPkgCategory === 'lauk_tambahan'
        ? IMAGES.dalcaPlateAyam
        : IMAGES.chefKawah;

    await onSavePackage({
      id: slug,
      title: newPkgTitle.trim().slice(0, 100),
      category: newPkgCategory,
      subtitle: newPkgSubtitle.trim().slice(0, 140) || 'Sajian Warisan LEGEND',
      description:
        newPkgDesc.trim().slice(0, 400) ||
        'Disediakan segar dari dapur Dalca Kampung Pisang LEGEND.',
      priceLabel: newPkgPriceLabel.trim().slice(0, 60) || 'Sebut harga WhatsApp',
      unitPrice: 0,
      isQuoteOnly: true,
      featured: false,
      sortOrder: packages.length + 1,
      imageUrl: img,
    });
    setNewPkgTitle('');
    setNewPkgSubtitle('');
    setNewPkgDesc('');
    setSavingNotice('Pakej baharu berjaya ditambah ke katalog.');
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedDefaultPackages();
      setSavingNotice('Menu asal berjaya dimuatkan ke pangkalan data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="min-h-[80vh] bg-[#F7F5F0] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Top utility row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#14211B]/10 pb-6">
          <div>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3B29] hover:text-[#8F1D21] mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Laman Utama</span>
            </button>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#042117] tracking-tight">
              {isAdmin
                ? 'Dashboard Admin LEGEND'
                : 'Jejak & Rekod Tempahan'}
            </h1>
            <p className="text-sm text-[#4D5C55] mt-1">
              {isAdmin
                ? 'Urus semua tempahan pelanggan, sebut harga katering & upah memasak, serta harga pakej secara masa nyata.'
                : user
                ? `Memaparkan tempahan awan bagi akaun ${user.email}.`
                : 'Log masuk dengan Google untuk menyimpan serta memantau tempahan merentas peranti.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {authReady && !user && (
              <button
                type="button"
                onClick={onSignInGoogle}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#042117] rounded-md hover:bg-[#0B3B29] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>Log Masuk Google</span>
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#042117] border border-[#14211B]/20 rounded-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Keluar</span>
              </button>
            )}
          </div>
        </div>

        {/* KPI summary row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white border border-[#14211B]/10 rounded-lg p-5">
            <p className="text-xs text-[#4D5C55]">Jumlah Rekod</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#042117] mt-1 tabular-nums">
              {metrics.total}
            </p>
          </div>
          <div className="bg-white border border-[#14211B]/10 rounded-lg p-5">
            <p className="text-xs text-[#4D5C55]">Menunggu Tindakan</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#8F6B1C] mt-1 tabular-nums">
              {metrics.pending}
            </p>
          </div>
          <div className="bg-white border border-[#14211B]/10 rounded-lg p-5">
            <p className="text-xs text-[#4D5C55]">Disahkan / Selesai</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0B3B29] mt-1 tabular-nums">
              {metrics.confirmed}
            </p>
          </div>
          <div className="bg-white border border-[#14211B]/10 rounded-lg p-5">
            <p className="text-xs text-[#4D5C55]">Anggaran Nilai Aktif</p>
            <p className="font-mono text-xl sm:text-2xl font-semibold text-[#8F1D21] mt-2 tabular-nums">
              {formatRM(metrics.totalValue)}
            </p>
          </div>
        </div>

        {/* Admin Sub-tabs */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFEAE0] rounded-lg w-fit">
            {(
              [
                ['orders', 'Tempahan Pelanggan'],
                ['settings', 'Harga & Tetapan'],
                ['packages', 'Pakej & Menu'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAdminTab(key);
                  setSavingNotice('');
                  if (key === 'settings') setSettingsDraft(settings);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                  adminTab === key
                    ? 'bg-[#042117] text-[#E3BF68]'
                    : 'text-[#4D5C55] hover:text-[#042117]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {savingNotice && (
          <div className="text-sm font-medium text-[#0B3B29] bg-[#0B3B29]/8 px-4 py-3 rounded-md border border-[#0B3B29]/20">
            {savingNotice}
          </div>
        )}

        {/* TAB 1: Orders Table */}
        {(!isAdmin || adminTab === 'orders') && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari no. rujukan, nama atau telefon..."
                className="sm:w-80 px-3.5 py-2 text-sm bg-white border border-[#14211B]/20 rounded-md focus:outline-none focus:border-[#042117]"
              />

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Tapis kategori"
                  value={typeFilter}
                  onChange={(e) =>
                    setTypeFilter(e.target.value as 'semua' | OrderType)
                  }
                  className="px-3 py-2 text-xs font-medium bg-white border border-[#14211B]/20 rounded-md"
                >
                  <option value="semua">Semua Kategori</option>
                  <option value="set_individu">Set Individu</option>
                  <option value="katering">Katering</option>
                  <option value="upah_memasak">Upah Memasak</option>
                </select>

                <select
                  aria-label="Tapis status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'semua' | OrderStatus)
                  }
                  className="px-3 py-2 text-xs font-medium bg-white border border-[#14211B]/20 rounded-md"
                >
                  <option value="semua">Semua Status</option>
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {ordersLoading ? (
              <div className="bg-white border border-[#14211B]/10 rounded-xl p-12 text-center text-sm text-[#4D5C55]">
                Memuatkan rekod tempahan...
              </div>
            ) : visibleOrders.length === 0 ? (
              <div className="bg-white border border-[#14211B]/10 rounded-xl p-12 text-center space-y-2">
                <p className="font-display text-xl text-[#042117]">
                  Tiada rekod tempahan ditemui
                </p>
                <p className="text-sm text-[#4D5C55]">
                  {user
                    ? 'Tempahan baharu yang dihantar akan dipaparkan di sini secara automatik.'
                    : 'Sila buat tempahan melalui kalkulator atau log masuk dengan Google untuk melihat rekod awan anda.'}
                </p>
              </div>
            ) : (
              <div className="bg-white border border-[#14211B]/10 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[780px]">
                  <thead>
                    <tr className="border-b border-[#14211B]/10 text-xs text-[#4D5C55] bg-[#EFEAE0]/50">
                      <th className="py-3.5 px-4 font-semibold">Rujukan</th>
                      <th className="py-3.5 px-4 font-semibold">Pelanggan</th>
                      <th className="py-3.5 px-4 font-semibold">Kategori & Kuantiti</th>
                      <th className="py-3.5 px-4 font-semibold">Tarikh</th>
                      <th className="py-3.5 px-4 font-semibold">Nilai</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold text-right">
                        Tindakan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#14211B]/8 text-sm">
                    {visibleOrders.map((ord) => {
                      const statusMeta = ORDER_STATUS_META[ord.status];
                      const displayAmount =
                        ord.quotedTotal > 0
                          ? formatRM(ord.quotedTotal)
                          : ord.orderType === 'set_individu'
                          ? formatRM(ord.estimatedTotal)
                          : 'Sebut Harga';
                      return (
                        <tr
                          key={ord.id}
                          className="hover:bg-[#F7F5F0]/70 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#042117] whitespace-nowrap">
                            {ord.refCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#042117]">
                              {ord.customerName}
                            </p>
                            <p className="text-xs font-mono text-[#4D5C55]">
                              {ord.customerPhone}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#14211B]">
                              {ORDER_TYPE_LABELS[ord.orderType]}
                            </p>
                            <p className="text-xs text-[#4D5C55] font-mono tabular-nums">
                              {ord.quantity}{' '}
                              {ord.orderType === 'set_individu' ? 'set' : 'orang'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#14211B] whitespace-nowrap tabular-nums">
                            {ord.eventDate}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#8F1D21] whitespace-nowrap tabular-nums">
                            {displayAmount}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-xs font-semibold ${statusMeta.toneClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openOrderDetail(ord)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#042117] border border-[#14211B]/20 rounded hover:bg-[#042117] hover:text-[#E3BF68] transition-colors cursor-pointer"
                            >
                              Lihat
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Admin Pricing & Settings */}
        {isAdmin && adminTab === 'settings' && (
          <form
            onSubmit={handleSettingsSubmit}
            className="bg-white border border-[#14211B]/10 rounded-xl p-6 sm:p-8 space-y-5 max-w-3xl"
          >
            <h2 className="font-display text-2xl font-bold text-[#042117]">
              Tetapan Harga & Polisi Rasmi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Nama Perniagaan
                </label>
                <input
                  type="text"
                  value={settingsDraft.businessName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      businessName: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  No. WhatsApp (tanpa +)
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#14211B]/20 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Harga Satu Set Individu (RM)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  step="0.5"
                  value={settingsDraft.singleSetPrice}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      singleSetPrice: Number(e.target.value) || 25,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono font-semibold border border-[#14211B]/20 rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Slogan Jenama
                </label>
                <input
                  type="text"
                  value={settingsDraft.tagline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Polisi Harga Katering
                </label>
                <input
                  type="text"
                  value={settingsDraft.cateringPriceMode}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      cateringPriceMode: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Polisi Penghantaran
                </label>
                <input
                  type="text"
                  value={settingsDraft.deliveryPolicy}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      deliveryPolicy: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Bahan Mentah Upah Memasak
                </label>
                <input
                  type="text"
                  value={settingsDraft.upahIngredientPolicy}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      upahIngredientPolicy: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1.5">
                  Jenis Caj Upah Memasak
                </label>
                <input
                  type="text"
                  value={settingsDraft.upahChargePolicy}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      upahChargePolicy: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#042117] rounded-md hover:bg-[#0B3B29] transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>
                {savingSettings ? 'Menyimpan...' : 'Simpan Tetapan Perniagaan'}
              </span>
            </button>
          </form>
        )}

        {/* TAB 3: Packages Management */}
        {isAdmin && adminTab === 'packages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#042117]">
                  Senarai Menu & Pakej
                </h2>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeed}
                  className="px-3.5 py-2 text-xs font-semibold text-[#042117] border border-[#14211B]/20 rounded-md hover:bg-white cursor-pointer"
                >
                  {seeding
                    ? 'Memuatkan...'
                    : `Muat Menu Asal (${DEFAULT_PACKAGES.length})`}
                </button>
              </div>

              <div className="bg-white border border-[#14211B]/10 rounded-xl divide-y divide-[#14211B]/8">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#042117] truncate">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-[#4D5C55] mt-0.5">
                        {pkg.priceLabel} · {pkg.category.replace('_', ' ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Padam ${pkg.title}`}
                      onClick={() => onDeletePackage(pkg.id)}
                      className="text-[#8F1D21] hover:bg-[#8F1D21]/10 p-2 rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddPackage}
              className="lg:col-span-5 bg-white border border-[#14211B]/10 rounded-xl p-6 space-y-4 h-fit"
            >
              <h3 className="font-display text-xl font-bold text-[#042117]">
                Tambah Pakej Baharu
              </h3>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1">
                  Nama Pakej / Menu
                </label>
                <input
                  type="text"
                  required
                  value={newPkgTitle}
                  onChange={(e) => setNewPkgTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1">
                  Kategori
                </label>
                <select
                  value={newPkgCategory}
                  onChange={(e) =>
                    setNewPkgCategory(e.target.value as PackageCategory)
                  }
                  className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md bg-white"
                >
                  <option value="set_individu">Set Individu</option>
                  <option value="katering">Katering Majlis</option>
                  <option value="upah_memasak">Upah Memasak</option>
                  <option value="lauk_tambahan">Hidangan Sampingan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1">
                  Ringkasan Pendek
                </label>
                <input
                  type="text"
                  value={newPkgSubtitle}
                  onChange={(e) => setNewPkgSubtitle(e.target.value)}
                  placeholder="Contoh: 50 hingga 300 tetamu"
                  className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1">
                  Label Harga
                </label>
                <input
                  type="text"
                  value={newPkgPriceLabel}
                  onChange={(e) => setNewPkgPriceLabel(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14211B] mb-1">
                  Huraian
                </label>
                <textarea
                  rows={3}
                  value={newPkgDesc}
                  onChange={(e) => setNewPkgDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-[#8F1D21] rounded-md hover:bg-[#A62429] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Pakej</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#042117]/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-lg w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#042117] text-[#F7F5F0] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#E3BF68]">
                  {ORDER_TYPE_LABELS[selectedOrder.orderType]}
                </p>
                <h3 className="font-mono text-lg font-semibold text-white">
                  {selectedOrder.refCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-xs text-[#F7F5F0]/80 hover:text-white cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[#4D5C55]">Pelanggan</dt>
                  <dd className="font-semibold text-[#042117] mt-0.5">
                    {selectedOrder.customerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4D5C55]">Telefon</dt>
                  <dd className="font-mono font-semibold text-[#042117] mt-0.5">
                    {selectedOrder.customerPhone}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4D5C55]">Tarikh</dt>
                  <dd className="font-mono font-semibold text-[#042117] mt-0.5">
                    {selectedOrder.eventDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4D5C55]">Kuantiti / Tetamu</dt>
                  <dd className="font-mono font-semibold text-[#042117] mt-0.5 tabular-nums">
                    {selectedOrder.quantity}{' '}
                    {selectedOrder.orderType === 'set_individu' ? 'set' : 'orang'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#4D5C55]">Menu</dt>
                  <dd className="font-semibold text-[#042117] mt-0.5">
                    {selectedOrder.menuChoice}
                  </dd>
                </div>
                {selectedOrder.orderType === 'upah_memasak' && (
                  <div className="col-span-2 text-[#0B3B29] bg-[#0B3B29]/8 px-3 py-2 rounded">
                    Bahan Mentah: Disediakan LEGEND · Caj: Upah memasak sahaja
                  </div>
                )}
                {selectedOrder.deliveryAddress && (
                  <div className="col-span-2">
                    <dt className="text-[#4D5C55]">Alamat</dt>
                    <dd className="text-[#14211B] mt-0.5">
                      {selectedOrder.deliveryAddress}
                    </dd>
                  </div>
                )}
                {selectedOrder.notes && (
                  <div className="col-span-2">
                    <dt className="text-[#4D5C55]">Catatan Pelanggan</dt>
                    <dd className="text-[#14211B] mt-0.5">{selectedOrder.notes}</dd>
                  </div>
                )}
              </dl>

              {isAdmin && selectedOrder.source === 'cloud' ? (
                <div className="pt-4 border-t border-[#14211B]/10 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#14211B] mb-1">
                      Kemas Kini Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                      className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md bg-white"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14211B] mb-1">
                      Harga Sebut Harga Rasmi (RM)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={editQuote}
                      onChange={(e) => setEditQuote(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono border border-[#14211B]/20 rounded-md tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14211B] mb-1">
                      Catatan Admin kepada Pelanggan
                    </label>
                    <textarea
                      rows={2}
                      value={editAdminNotes}
                      onChange={(e) => setEditAdminNotes(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#14211B]/20 rounded-md resize-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveOrderPatch}
                      className="flex-1 py-2.5 text-xs font-semibold text-white bg-[#042117] rounded-md hover:bg-[#0B3B29] cursor-pointer"
                    >
                      Simpan Kemas Kini
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteOrder(selectedOrder.id);
                        setSelectedOrder(null);
                      }}
                      className="py-2.5 px-3 text-xs font-semibold text-[#8F1D21] border border-[#8F1D21]/30 rounded-md hover:bg-[#8F1D21]/10 cursor-pointer"
                    >
                      Padam
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-[#14211B]/10 space-y-2">
                  <p className="text-xs">
                    Status Semasa:{' '}
                    <span className="font-semibold text-[#042117]">
                      {ORDER_STATUS_META[selectedOrder.status].label}
                    </span>
                  </p>
                  {selectedOrder.quotedTotal > 0 && (
                    <p className="text-xs">
                      Sebut Harga Rasmi:{' '}
                      <span className="font-mono font-semibold text-[#8F1D21]">
                        {formatRM(selectedOrder.quotedTotal)}
                      </span>
                    </p>
                  )}
                  {selectedOrder.adminNotes && (
                    <p className="text-xs text-[#4D5C55]">
                      Catatan Admin: {selectedOrder.adminNotes}
                    </p>
                  )}
                  {selectedOrder.source === 'cloud' &&
                    selectedOrder.status === 'menunggu_pengesahan' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await onCancelOwnOrder(selectedOrder.id);
                          setSelectedOrder(null);
                        }}
                        className="mt-2 px-3 py-2 text-xs font-semibold text-[#8F1D21] border border-[#8F1D21]/30 rounded-md hover:bg-[#8F1D21]/10 cursor-pointer"
                      >
                        Batalkan Tempahan Ini
                      </button>
                    )}
                </div>
              )}

              <a
                href={buildWhatsAppUrl(
                  isAdmin ? selectedOrder.customerPhone : settings.whatsappNumber,
                  buildWhatsAppMessage(selectedOrder, settings.businessName)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#0B3B29] rounded-md hover:bg-[#13543C] inline-flex items-center justify-center gap-2"
              >
                <span>
                  {isAdmin
                    ? 'Hubungi Pelanggan di WhatsApp'
                    : 'Buka Semula di WhatsApp LEGEND'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
