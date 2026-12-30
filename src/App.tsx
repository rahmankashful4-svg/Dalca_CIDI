import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BusinessSettings,
  MenuPackage,
  OperationType,
  OrderRecord,
  OrderStatus,
  OrderType,
} from './types';
import {
  ADMIN_EMAIL,
  DEFAULT_PACKAGES,
  DEFAULT_SETTINGS,
  LOCAL_ORDERS_KEY,
  VALIDATION_LIMITS,
  normalizeLegendBrand,
  resolvePackageImageUrl,
  sanitizeText,
} from './lib/constants';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from './lib/firebase';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuShowcase } from './components/MenuShowcase';
import { Gallery3DSection } from './components/Gallery3DSection';
import { UpahMemasakSpotlight } from './components/UpahMemasakSpotlight';
import { BookingCalculator } from './components/BookingCalculator';
import { LocationSection } from './components/LocationSection';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';

function loadLocalOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalOrders(orders: OrderRecord[]) {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

function getTimeSortValue(val: OrderRecord['createdAt']): number {
  if (!val) return 0;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof val === 'object' && 'seconds' in val) {
    return val.seconds * 1000;
  }
  return 0;
}

export default function App() {
  const [activeView, setActiveView] = useState<'storefront' | 'admin'>(
    'storefront'
  );
  const [calcTab, setCalcTab] = useState<OrderType>('set_individu');
  const [preselectedGuests, setPreselectedGuests] = useState<number | null>(null);
  const [preselectedMenu, setPreselectedMenu] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [packages, setPackages] = useState<MenuPackage[]>(DEFAULT_PACKAGES);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(() =>
    loadLocalOrders()
  );
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Boot Firestore connection check & auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        if (currentUser.email === ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // One-time load of public storefront settings & packages
  useEffect(() => {
    async function loadStorefrontConfig() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'pricing'));
        if (snap.exists()) {
          const data = snap.data() as BusinessSettings;
          setSettings({
            ...DEFAULT_SETTINGS,
            ...data,
            businessName: normalizeLegendBrand(
              data.businessName || DEFAULT_SETTINGS.businessName
            ),
            upahIngredientPolicy: normalizeLegendBrand(
              data.upahIngredientPolicy || DEFAULT_SETTINGS.upahIngredientPolicy
            ),
          });
        }
      } catch (error) {
        console.warn('Menggunakan tetapan lalai:', error);
      }

      try {
        const q = query(collection(db, 'packages'), limit(30));
        const snaps = await getDocs(q);
        if (!snaps.empty) {
          const items: MenuPackage[] = snaps.docs.map((d) => {
            const raw = d.data() as Omit<MenuPackage, 'id'>;
            return {
              id: d.id,
              ...raw,
              title: normalizeLegendBrand(raw.title),
              subtitle: normalizeLegendBrand(raw.subtitle),
              description: normalizeLegendBrand(raw.description),
              imageUrl: resolvePackageImageUrl(raw.imageUrl, raw.category),
            };
          });
          setPackages(items.sort((a, b) => a.sortOrder - b.sortOrder));
        }
      } catch (error) {
        console.warn('Menggunakan pakej lalai:', error);
      }
    }
    void loadStorefrontConfig();
  }, []);

  // Live orders listener gated strictly on authReady & verified user
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setCloudOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const ordersPath = 'orders';
    const q = isAdmin
      ? query(collection(db, ordersPath), limit(100))
      : query(
          collection(db, ordersPath),
          where('ownerUid', '==', user.uid),
          limit(50)
        );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: OrderRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<OrderRecord, 'id'>),
          source: 'cloud',
        }));
        list.sort(
          (a, b) => getTimeSortValue(b.createdAt) - getTimeSortValue(a.createdAt)
        );
        setCloudOrders(list);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const jumpToCalculator = useCallback(
    (tab: OrderType, guests?: number, menuTitle?: string) => {
      setActiveView('storefront');
      setCalcTab(tab);
      if (guests) setPreselectedGuests(guests);
      if (menuTitle) setPreselectedMenu(menuTitle);
      setTimeout(() => scrollToSection('kalkulator'), 60);
    },
    [scrollToSection]
  );

  const handleSignInGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berjaya log masuk dengan Google.');
    } catch (error) {
      console.error('Google Sign-In error:', error);
      showToast('Log masuk Google dibatalkan atau disekat.');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setCloudOrders([]);
    showToast('Anda telah log keluar.');
  }, [showToast]);

  const persistOrderToFirestore = useCallback(
    async (order: OrderRecord, activeUser: User): Promise<boolean> => {
      if (!activeUser.emailVerified) return false;
      const path = `orders/${order.id}`;
      try {
        await setDoc(doc(db, 'orders', order.id), {
          refCode: sanitizeText(order.refCode, VALIDATION_LIMITS.refCode.max),
          ownerUid: activeUser.uid,
          orderType: order.orderType,
          customerName: sanitizeText(
            order.customerName,
            VALIDATION_LIMITS.customerName.max
          ),
          customerPhone: sanitizeText(
            order.customerPhone,
            VALIDATION_LIMITS.customerPhone.max
          ),
          eventDate: order.eventDate,
          deliveryMethod: order.deliveryMethod,
          deliveryAddress: sanitizeText(
            order.deliveryAddress,
            VALIDATION_LIMITS.deliveryAddress.max
          ),
          eventType: sanitizeText(
            order.eventType,
            VALIDATION_LIMITS.eventType.max
          ),
          menuChoice: sanitizeText(
            order.menuChoice,
            VALIDATION_LIMITS.menuChoice.max
          ),
          quantity: order.quantity,
          unitPrice: order.unitPrice,
          estimatedTotal: order.estimatedTotal,
          quotedTotal: 0,
          ingredientProvider: order.ingredientProvider,
          chargeType: order.chargeType,
          notes: sanitizeText(order.notes, VALIDATION_LIMITS.notes.max),
          adminNotes: '',
          status: 'menunggu_pengesahan',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const handleCreateOrder = useCallback(
    async (order: OrderRecord): Promise<{ savedToCloud: boolean }> => {
      const localRecord: OrderRecord = {
        ...order,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: 'local',
      };
      const updatedLocal = [localRecord, ...localOrders];
      setLocalOrders(updatedLocal);
      saveLocalOrders(updatedLocal);

      if (auth.currentUser && auth.currentUser.emailVerified) {
        const saved = await persistOrderToFirestore(order, auth.currentUser);
        return { savedToCloud: saved };
      }
      return { savedToCloud: false };
    },
    [localOrders, persistOrderToFirestore]
  );

  const handleSyncOrderToCloud = useCallback(
    async (order: OrderRecord): Promise<boolean> => {
      const current = auth.currentUser;
      if (!current || !current.emailVerified) return false;
      const saved = await persistOrderToFirestore(order, current);
      if (saved) {
        showToast('Tempahan berjaya disimpan ke rekod awan.');
      }
      return saved;
    },
    [persistOrderToFirestore, showToast]
  );

  const handleUpdateOrder = useCallback(
    async (
      orderId: string,
      patch: { status: OrderStatus; quotedTotal: number; adminNotes: string }
    ) => {
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: patch.status,
          quotedTotal: patch.quotedTotal,
          adminNotes: sanitizeText(
            patch.adminNotes,
            VALIDATION_LIMITS.adminNotes.max
          ),
          updatedAt: serverTimestamp(),
        });
        showToast('Status tempahan dikemas kini.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [showToast]
  );

  const handleCancelOwnOrder = useCallback(
    async (orderId: string) => {
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'dibatalkan',
          updatedAt: serverTimestamp(),
        });
        showToast('Tempahan telah dibatalkan.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [showToast]
  );

  const handleDeleteOrder = useCallback(
    async (orderId: string) => {
      const path = `orders/${orderId}`;
      try {
        await deleteDoc(doc(db, 'orders', orderId));
        showToast('Rekod tempahan dipadam.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [showToast]
  );

  const handleSaveSettings = useCallback(
    async (next: BusinessSettings) => {
      if (!auth.currentUser) return;
      const path = 'settings/pricing';
      const payload: BusinessSettings = {
        businessName: sanitizeText(next.businessName, 100),
        tagline: sanitizeText(next.tagline, 160),
        whatsappNumber: next.whatsappNumber.replace(/[^0-9]/g, '').slice(0, 20),
        singleSetPrice: Math.min(1000, Math.max(1, Number(next.singleSetPrice) || 25)),
        cateringPriceMode: sanitizeText(next.cateringPriceMode, 120),
        deliveryPolicy: sanitizeText(next.deliveryPolicy, 160),
        upahIngredientPolicy: sanitizeText(next.upahIngredientPolicy, 160),
        upahChargePolicy: sanitizeText(next.upahChargePolicy, 160),
        pickupLocation: sanitizeText(next.pickupLocation, 200),
      };
      try {
        await setDoc(doc(db, 'settings', 'pricing'), {
          ...payload,
          updatedAt: serverTimestamp(),
          updatedBy: auth.currentUser.uid,
        });
        setSettings(payload);
        showToast('Tetapan harga & polisi disimpan.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [showToast]
  );

  const handleSavePackage = useCallback(
    async (pkg: Omit<MenuPackage, 'updatedAt'>) => {
      const path = `packages/${pkg.id}`;
      try {
        await setDoc(doc(db, 'packages', pkg.id), {
          title: pkg.title,
          category: pkg.category,
          subtitle: pkg.subtitle,
          description: pkg.description,
          priceLabel: pkg.priceLabel,
          unitPrice: pkg.unitPrice,
          isQuoteOnly: pkg.isQuoteOnly,
          featured: pkg.featured,
          sortOrder: pkg.sortOrder,
          imageUrl: pkg.imageUrl,
          updatedAt: serverTimestamp(),
        });
        setPackages((prev) =>
          [...prev.filter((p) => p.id !== pkg.id), pkg].sort(
            (a, b) => a.sortOrder - b.sortOrder
          )
        );
        showToast('Pakej menu disimpan.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [showToast]
  );

  const handleDeletePackage = useCallback(
    async (pkgId: string) => {
      const path = `packages/${pkgId}`;
      try {
        await deleteDoc(doc(db, 'packages', pkgId));
        setPackages((prev) => prev.filter((p) => p.id !== pkgId));
        showToast('Pakej dipadam.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [showToast]
  );

  const handleSeedDefaultPackages = useCallback(async () => {
    try {
      const batch = writeBatch(db);
      for (const pkg of DEFAULT_PACKAGES) {
        batch.set(doc(db, 'packages', pkg.id), {
          title: pkg.title,
          category: pkg.category,
          subtitle: pkg.subtitle,
          description: pkg.description,
          priceLabel: pkg.priceLabel,
          unitPrice: pkg.unitPrice,
          isQuoteOnly: pkg.isQuoteOnly,
          featured: pkg.featured,
          sortOrder: pkg.sortOrder,
          imageUrl: pkg.imageUrl,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setPackages(DEFAULT_PACKAGES);
      showToast('Menu asal berjaya dimuatkan.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'packages');
    }
  }, [showToast]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#14211B]">
      <Header
        activeView={activeView}
        onNavigate={scrollToSection}
        onOpenAdmin={() => {
          setActiveView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoHome={() => {
          setActiveView('storefront');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {activeView === 'storefront' ? (
          <>
            <HeroSection
              settings={settings}
              onStartOrder={(tab) => jumpToCalculator(tab)}
              onExploreUpah={() => scrollToSection('upah-memasak')}
            />
            <MenuShowcase
              packages={packages}
              singleSetPrice={settings.singleSetPrice}
              onSelectPackage={(orderType, title) =>
                jumpToCalculator(orderType, undefined, title)
              }
            />
            <Gallery3DSection />
            <UpahMemasakSpotlight
              settings={settings}
              onSelectUpah={(guests, menuChoice) =>
                jumpToCalculator('upah_memasak', guests, menuChoice)
              }
            />
            <BookingCalculator
              settings={settings}
              user={user}
              selectedTab={calcTab}
              onTabChange={setCalcTab}
              preselectedGuests={preselectedGuests}
              preselectedMenu={preselectedMenu}
              onClearPreselect={() => {
                setPreselectedGuests(null);
                setPreselectedMenu(null);
              }}
              onCreateOrder={handleCreateOrder}
              onSignInGoogle={handleSignInGoogle}
              onSyncOrderToCloud={handleSyncOrderToCloud}
            />
            <LocationSection settings={settings} />
          </>
        ) : (
          <AdminDashboard
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            settings={settings}
            packages={packages}
            cloudOrders={cloudOrders}
            localOrders={localOrders}
            ordersLoading={ordersLoading}
            onBackToStorefront={() => {
              setActiveView('storefront');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
            onUpdateOrder={handleUpdateOrder}
            onCancelOwnOrder={handleCancelOwnOrder}
            onDeleteOrder={handleDeleteOrder}
            onSaveSettings={handleSaveSettings}
            onSavePackage={handleSavePackage}
            onDeletePackage={handleDeletePackage}
            onSeedDefaultPackages={handleSeedDefaultPackages}
          />
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={(id) => {
          setActiveView('storefront');
          setTimeout(() => scrollToSection(id), 80);
        }}
        onOpenAdmin={() => {
          setActiveView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <OfflineIndicator />
      <PWAInstallButton variant="banner" />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 text-xs font-semibold text-[#F7F5F0] bg-[#042117] border border-[#C89D3C]/45 rounded-lg shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
