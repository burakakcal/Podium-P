export type PanelMaterial = 'matte-black' | 'brushed-aluminum' | 'frosted-acrylic';

export interface Accessory {
  id: string;
  name: string;
  description: string;
  price: number;
  maxQty?: number;
  imageUrl?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  basePrice: number;
  category: string;
  description: string;
  highlights: string[];
  materials: {
    id: PanelMaterial;
    name: string;
    colorClass: string;
    previewStyle: string;
  }[];
  brochureUrl?: string;
  imageUrl?: string;
  images?: string[];
}

export interface SelectedConfig {
  product: Product;
  material: PanelMaterial;
  accessories: { [accessoryId: string]: number }; // ID to quantity mapping
  logo: {
    type: 'dimensional' | 'vinyl-acrylic' | 'vinyl-magnetic' | 'laser' | 'vinyl-panel' | 'full-panel' | 'none';
    text?: string;
    imageUrl?: string;
    textColor?: string;
    scale?: number; // 0.5 to 1.5
    positionY?: number; // percentage from top
  };
}

export interface QuoteItem {
  id: string; // unique cart item ID
  config: SelectedConfig;
  quantity: number;
}

export interface QuoteRequest {
  id: string;
  clientName: string;
  companyName: string;
  email: string;
  phone: string;
  notes?: string;
  items: QuoteItem[];
  subtotal: number;
  packagingFee: number;
  total: number;
  status: 'pending' | 'reviewed' | 'approved';
  createdAt: string;
}

export interface PackagingRule {
  id: string;
  modelFamily: string;
  singleItemFee: number;
  additionalItemFee: number;
  maxPerCrate: number;
}

export interface AdminSettings {
  emailSubjectTemplate: string;
  emailBodyTemplate: string;
  packagingRules: PackagingRule[];
}

export interface DiscoveryAnswer {
  id: string;
  text: string;
  scoreCard: { [productId: string]: number };
}

export interface DiscoveryQuestion {
  id: string;
  text: string;
  subtitle: string;
  options: DiscoveryAnswer[];
}
