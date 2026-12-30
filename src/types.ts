export type OrderType = 'set_individu' | 'katering' | 'upah_memasak';

export type DeliveryMethod = 'ambil_sendiri' | 'penghantaran';

export type IngredientProvider = 'tidak_berkenaan' | 'pihak_legen';

export type ChargeType =
  | 'harga_set'
  | 'sebut_harga_katering'
  | 'upah_memasak_sahaja';

export type OrderStatus =
  | 'menunggu_pengesahan'
  | 'sebut_harga_dihantar'
  | 'disahkan'
  | 'sedang_disediakan'
  | 'selesai'
  | 'dibatalkan';

export type PackageCategory =
  | 'set_individu'
  | 'katering'
  | 'upah_memasak'
  | 'lauk_tambahan';

export interface OrderRecord {
  id: string;
  refCode: string;
  ownerUid: string;
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  eventDate: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  eventType: string;
  menuChoice: string;
  quantity: number;
  unitPrice: number;
  estimatedTotal: number;
  quotedTotal: number;
  ingredientProvider: IngredientProvider;
  chargeType: ChargeType;
  notes: string;
  adminNotes: string;
  status: OrderStatus;
  createdAt?: { seconds: number; nanoseconds: number } | string | null;
  updatedAt?: { seconds: number; nanoseconds: number } | string | null;
  source?: 'cloud' | 'local';
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  whatsappNumber: string;
  singleSetPrice: number;
  cateringPriceMode: string;
  deliveryPolicy: string;
  upahIngredientPolicy: string;
  upahChargePolicy: string;
  pickupLocation: string;
  updatedAt?: { seconds: number; nanoseconds: number } | string | null;
  updatedBy?: string;
}

export interface MenuPackage {
  id: string;
  title: string;
  category: PackageCategory;
  subtitle: string;
  description: string;
  priceLabel: string;
  unitPrice: number;
  isQuoteOnly: boolean;
  featured: boolean;
  sortOrder: number;
  imageUrl: string;
  updatedAt?: { seconds: number; nanoseconds: number } | string | null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
