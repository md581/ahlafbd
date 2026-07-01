export interface Product {
  id: string;
  name: string;
  price: number; // in BDT (৳)
  originalPrice: number; // for showing discount
  rating: number;
  reviewsCount: number;
  category: 'men' | 'women' | 'kids' | 'accessories';
  subcategory: string; // generalized to support custom values
  image: string; // primary image
  images?: string[]; // extra product images
  description: string;
  sizes: string[];
  colors?: string[]; // available colors
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  stock?: number; // Stock quantity
  sku?: string; // Product SKU
  status?: 'active' | 'inactive'; // Product status
  discountPercentage?: number; // Discount percentage

  // Advanced Product Fields (Upgrade)
  slug?: string;
  brandName?: string;
  subCategory?: string;
  costPrice?: number;
  stockStatus?: 'in_stock' | 'out_of_stock' | 'on_backorder';
  lowStockAlert?: number;
  galleryImages?: string[];
  shortDescription?: string;
  fullDescription?: string;
  specifications?: string;
  features?: string;
  fabricType?: string;
  material?: string;
  sleeveType?: string;
  fitType?: string;
  gender?: 'men' | 'women' | 'unisex';
  season?: string;
  weight?: number;
  deliveryCharge?: number;
  estDeliveryTime?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  seoSlug?: string;
  canonicalUrl?: string;
  relatedProducts?: string[]; // IDs of related products
  upsellProducts?: string[]; // IDs of upsell products
  crossSellProducts?: string[]; // IDs of cross-sell products
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  comment: string;
  date: string;
}

export interface OrderDetails {
  name: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'rocket'; // COD, bKash, Nagad, Rocket
  paymentNumber?: string; // for bkash/nagad/rocket transaction or phone number
  transactionId?: string; // for bkash/nagad/rocket trx id
  customerId?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selectedSize: string;
  selectedColor?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerCity: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  date: string;
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'rocket';
  paymentNumber?: string;
  transactionId?: string;
  couponCode?: string;
  paymentStatus: 'pending' | 'paid';
  status: 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled';
}

export interface Coupon {
  id: string;
  code: string;
  discountPct: number;
  expiryDate: string;
  status: 'active' | 'inactive';
  minAmount?: number;
}

export interface DeliveryConfig {
  insideFee: number;
  outsideFee: number;
  freeDeliveryAbove: number;
}

export interface UpsellSettings {
  upsellProductId: string;
  discountPercentage: 10 | 15 | 20;
  offerDuration: number; // in minutes
  isEnabled: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}


