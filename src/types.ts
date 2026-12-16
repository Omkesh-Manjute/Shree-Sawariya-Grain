export type Language = 'hi' | 'en';

export type AppRole = 'kisan' | 'admin';

export type CommodityCategory = 'paddy' | 'rice';

export type GrainGrade = 'Mota' | 'Patla' | 'Sugandhit';

export type MoistureLevel = '14' | '16' | '18';

export type DeliveryMode = 'pickup' | 'godown';

export type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'scheduled'
  | 'weighed'
  | 'paid'
  | 'rejected';

export interface BuyerProfile {
  firmName: string;
  ownerName: string;
  licenceNo: string;
  phone: string;
  whatsapp: string;
  location: string;
  pickupMinQuintal: number;
  appBookingBonus: number;
  ratesUpdatedAt: string;
  announcement: string;
}

export interface RateItem {
  id: string;
  category: CommodityCategory;
  name: string;
  nameHi: string;
  grade: GrainGrade;
  todayRate: number;
  yesterdayRate: number;
  mspRate: number | null;
  moisture16Rate: number;
  moisture18Rate: number;
  isBuyingActive: boolean;
  note: string;
  imageUrl?: string;
  sampleCaption?: string;
}

export interface SellRequest {
  id: string;
  farmerName: string;
  phone: string;
  village: string;
  varietyId: string;
  varietyName: string;
  category: CommodityCategory;
  estimatedBags: number;
  estimatedQuintals: number;
  moistureLevel: MoistureLevel;
  deliveryMode: DeliveryMode;
  quotedRate: number;
  estimatedAmount: number;
  status: RequestStatus;
  createdAt: string;
  pickupDate?: string;
  vehicleNote?: string;
  tokenNo?: string;
  // Kanta Parchi fields
  parchiNo?: string;
  grossWeightKg?: number;
  tareWeightKg?: number;
  netQuintals?: number;
  qualityDeduction?: number;
  finalAmount?: number;
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  paymentMode?: 'UPI' | 'Bank Transfer' | 'Cash';
  paymentRef?: string;
}

export interface VillageInfo {
  id: string;
  name: string;
  distanceKm: number;
  sahayakName: string;
  sahayakPhone: string;
  farmersCount: number;
  nextPickupDay: string;
}
