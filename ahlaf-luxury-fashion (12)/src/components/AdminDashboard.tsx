import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  LogOut, 
  Image as ImageIcon, 
  Sparkles, 
  DollarSign, 
  Tag, 
  Layers, 
  FileText, 
  ShieldCheck, 
  Search, 
  ChevronRight, 
  TrendingUp, 
  AlertCircle,
  Eye,
  CheckCircle,
  X,
  ArrowLeft,
  Upload,
  ShoppingBag,
  Clock,
  User,
  Phone,
  MapPin,
  Check,
  Package,
  Activity,
  Filter,
  RefreshCw,
  Sliders,
  Truck,
  Menu
} from 'lucide-react';
import { Product, Order, OrderItem, Coupon } from '../types';

interface AdminDashboardProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onClose: () => void;
  currentPath: string;
  navigateTo: (path: string) => void;
}

const DUMMY_ORDERS: Order[] = [
  {
    id: 'AHLAF-ORD-0001',
    customerId: 'AHLAF-CUS-0001',
    customerName: 'Sajid Rahman',
    customerPhone: '01712345678',
    customerAddress: 'Apartment 4B, Concord Tower, Gulshan-2',
    customerCity: 'Dhaka',
    notes: 'Please call before delivery. Ensure XL size fits well.',
    items: [
      {
        id: 'prod-1',
        name: 'Royal Heritage Silk Panjabi',
        price: 4850,
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=800',
        quantity: 1,
        selectedSize: 'XL'
      },
      {
        id: 'prod-3',
        name: 'Egyptian Cotton Luxury Polo',
        price: 1850,
        image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=800',
        quantity: 1,
        selectedSize: 'L'
      }
    ],
    subtotal: 6700,
    discount: 1005,
    deliveryFee: 80,
    total: 5775,
    date: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    status: 'pending'
  },
  {
    id: 'AHLAF-ORD-0002',
    customerId: 'AHLAF-CUS-0002',
    customerName: 'Nusrat Jahan',
    customerPhone: '01898765432',
    customerAddress: 'House 14, Road 5, Nasirabad Housing Society',
    customerCity: 'Chittagong',
    notes: 'Wrap it as a gift item.',
    items: [
      {
        id: 'prod-5',
        name: 'Crimson Velvet Heritage Kurti',
        price: 3650,
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
        quantity: 1,
        selectedSize: 'M'
      }
    ],
    subtotal: 3650,
    discount: 547.5,
    deliveryFee: 150,
    total: 3252.5,
    date: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    status: 'processing'
  },
  {
    id: 'AHLAF-ORD-0003',
    customerId: 'AHLAF-CUS-0003',
    customerName: 'Fahim Chowdhury',
    customerPhone: '01911223344',
    customerAddress: 'Flat D3, Lakeview Apartments, Sylhet Sadar',
    customerCity: 'Sylhet',
    notes: 'Leave at security desk if I am unavailable.',
    items: [
      {
        id: 'prod-2',
        name: 'Midnight Onyx Premium Panjabi',
        price: 4250,
        image: 'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&q=80&w=800',
        quantity: 2,
        selectedSize: 'L'
      }
    ],
    subtotal: 8500,
    discount: 0,
    deliveryFee: 150,
    total: 8650,
    date: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    status: 'delivered'
  }
];

export default function AdminDashboard({ 
  products, 
  onAddProduct, 
  onEditProduct, 
  onDeleteProduct, 
  onClose,
  currentPath,
  navigateTo
}: AdminDashboardProps) {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('ahlaf_admin_logged_in') === 'true';
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Sidebar navigation and layout states
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'customers' | 'coupons' | 'payments' | 'delivery' | 'analytics' | 'settings'>(() => {
    if (currentPath === '/admin/dashboard') return 'dashboard';
    if (currentPath === '/admin/login') return 'dashboard'; // will toggle to login view anyway
    return 'dashboard';
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Coupons state
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('ahlaf_coupons');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((c: any) => ({
          ...c,
          expiryDate: c.expiryDate || '2026-12-31',
          status: c.status || 'active'
        }));
      } catch (e) { console.error(e); }
    }
    const defaultCoupons: Coupon[] = [
      { id: '1', code: 'NEW10', discountPct: 10, expiryDate: '2026-12-31', status: 'active', minAmount: 1000 },
      { id: '2', code: 'EID15', discountPct: 15, expiryDate: '2026-12-31', status: 'active', minAmount: 1500 },
      { id: '3', code: 'WELCOME20', discountPct: 20, expiryDate: '2026-12-31', status: 'active', minAmount: 2000 }
    ];
    localStorage.setItem('ahlaf_coupons', JSON.stringify(defaultCoupons));
    return defaultCoupons;
  });

  // Settings States with localStorage backing
  const [settingAdminEmail, setSettingAdminEmail] = useState(() => localStorage.getItem('ahlaf_admin_email') || 'junaedhossainbogdade@gmail.com');
  const [settingAdminPin, setSettingAdminPin] = useState(() => localStorage.getItem('ahlaf_admin_pin') || 'Ahlaf2026');
  const [settingInsideFee, setSettingInsideFee] = useState(() => localStorage.getItem('ahlaf_inside_fee') || '60');
  const [settingOutsideFee, setSettingOutsideFee] = useState(() => localStorage.getItem('ahlaf_outside_fee') || '120');
  const [settingFreeAbove, setSettingFreeAbove] = useState(() => localStorage.getItem('ahlaf_free_delivery_above') || '1500');
  const [settingPromoCode, setSettingPromoCode] = useState(() => localStorage.getItem('ahlaf_promo_code') || 'AHLAF15');
  const [settingPromoPct, setSettingPromoPct] = useState(() => localStorage.getItem('ahlaf_promo_pct') || '15');

  // Post-Purchase Upsell Configuration States
  const [settingUpsellProductId, setSettingUpsellProductId] = useState(() => localStorage.getItem('ahlaf_upsell_product_id') || 'acc_pajama');
  const [settingUpsellDiscountPercentage, setSettingUpsellDiscountPercentage] = useState(() => localStorage.getItem('ahlaf_upsell_discount_percentage') || '15');
  const [settingUpsellOfferDuration, setSettingUpsellOfferDuration] = useState(() => localStorage.getItem('ahlaf_upsell_offer_duration') || '20');
  const [settingUpsellIsEnabled, setSettingUpsellIsEnabled] = useState(() => {
    const saved = localStorage.getItem('ahlaf_upsell_is_enabled');
    return saved === null ? true : saved === 'true';
  });

  useEffect(() => {
    localStorage.setItem('ahlaf_coupons', JSON.stringify(coupons));
    window.dispatchEvent(new Event('ahlaf_settings_updated'));
  }, [coupons]);

  // Orders State with localStorage persistence
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ahlaf_orders');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local orders, reverting to defaults.", e);
      }
    }
    // Set default dummy orders on first run
    localStorage.setItem('ahlaf_orders', JSON.stringify(DUMMY_ORDERS));
    return DUMMY_ORDERS;
  });

  // Customer Count State
  const [customerCount, setCustomerCount] = useState(() => {
    const saved = localStorage.getItem('ahlaf_customers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.length;
      } catch (e) {
        console.error(e);
      }
    }
    return 1;
  });

  useEffect(() => {
    const handleCustomersUpdated = () => {
      const saved = localStorage.getItem('ahlaf_customers');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setCustomerCount(parsed.length);
        } catch (e) {
          console.error(e);
        }
      }
    };
    window.addEventListener('ahlaf_active_customer_updated', handleCustomersUpdated);
    return () => window.removeEventListener('ahlaf_active_customer_updated', handleCustomersUpdated);
  }, []);

  // Form Modal States
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formOriginalPrice, setFormOriginalPrice] = useState('');
  const [formCategory, setFormCategory] = useState<'men' | 'women' | 'kids' | 'accessories'>('men');
  const [formSubcategory, setFormSubcategory] = useState<string>('panjabi');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formSizes, setFormSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [formIsNewArrival, setFormIsNewArrival] = useState(true);
  const [formIsBestSeller, setFormIsBestSeller] = useState(false);
  const [formIsFeatured, setFormIsFeatured] = useState(false);
  const [formStock, setFormStock] = useState('15');
  const [formSku, setFormSku] = useState('');
  const [formColors, setFormColors] = useState('');
  const [formImages, setFormImages] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'inactive'>('active');

  // Product Relationship Fields for Upsell/Cross-sell
  const [formRelatedProducts, setFormRelatedProducts] = useState<string[]>([]);
  const [formUpsellProducts, setFormUpsellProducts] = useState<string[]>([]);
  const [formCrossSellProducts, setFormCrossSellProducts] = useState<string[]>([]);

  // Advanced Product Upgrade Fields
  const [formSlug, setFormSlug] = useState('');
  const [formBrandName, setFormBrandName] = useState('');
  const [formSubCategoryText, setFormSubCategoryText] = useState('');
  const [formCostPrice, setFormCostPrice] = useState('');
  const [formStockStatus, setFormStockStatus] = useState<'in_stock' | 'out_of_stock' | 'on_backorder'>('in_stock');
  const [formLowStockAlert, setFormLowStockAlert] = useState('5');
  const [formShortDescription, setFormShortDescription] = useState('');
  const [formFullDescription, setFormFullDescription] = useState('');
  const [formSpecifications, setFormSpecifications] = useState('');
  const [formFeatures, setFormFeatures] = useState('');
  const [formFabricType, setFormFabricType] = useState('');
  const [formMaterial, setFormMaterial] = useState('');
  const [formSleeveType, setFormSleeveType] = useState('');
  const [formFitType, setFormFitType] = useState('');
  const [formGender, setFormGender] = useState<'men' | 'women' | 'unisex'>('unisex');
  const [formSeason, setFormSeason] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formDeliveryCharge, setFormDeliveryCharge] = useState('');
  const [formEstDeliveryTime, setFormEstDeliveryTime] = useState('');
  const [formMetaTitle, setFormMetaTitle] = useState('');
  const [formMetaDescription, setFormMetaDescription] = useState('');
  const [formKeywords, setFormKeywords] = useState('');
  const [formSeoSlug, setFormSeoSlug] = useState('');
  const [formCanonicalUrl, setFormCanonicalUrl] = useState('');

  // Inline changes tracking for quick updates (commit on blur or enter)
  const [inlinePrices, setInlinePrices] = useState<Record<string, string>>({});
  const [inlineStocks, setInlineStocks] = useState<Record<string, string>>({});

  // Filters
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<'all' | 'men' | 'women' | 'kids' | 'accessories'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled'>('all');

  // Notification banners
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Coupon management states (Moved to top level to comply with React Hook Rules and prevent focus/input resets)
  const [newCode, setNewCode] = useState('');
  const [newPct, setNewPct] = useState('');
  const [newMin, setNewMin] = useState('');
  const [newExpiry, setNewExpiry] = useState('');
  const [newStatus, setNewStatus] = useState<'active' | 'inactive'>('active');
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);

  // URL Sync and Route Guarding
  useEffect(() => {
    if (isAuthenticated) {
      if (currentPath === '/admin' || currentPath === '/admin/login') {
        navigateTo('/admin/dashboard');
      }
    } else {
      if (currentPath === '/admin' || currentPath === '/admin/dashboard') {
        navigateTo('/admin/login');
      }
    }
  }, [isAuthenticated, currentPath, navigateTo]);

  // Keep state matching path if they change URL manually
  useEffect(() => {
    if (currentPath === '/admin/dashboard') {
      // Keep existing activeTab unless it was settings or similar
    }
  }, [currentPath]);

  // Auto-clear notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    
    // Accept either the default admin credentials or the custom ones updated in Settings
    const storedEmail = localStorage.getItem('ahlaf_admin_email') || 'junaedhossainbogdade@gmail.com';
    const storedPin = localStorage.getItem('ahlaf_admin_pin') || 'Ahlaf2026';
    
    if (
      (normalizedEmail === 'junaedhossainbogdade@gmail.com' || normalizedEmail === storedEmail.toLowerCase()) && 
      (password === 'Ahlaf2026' || password === storedPin)
    ) {
      setIsAuthenticated(true);
      localStorage.setItem('ahlaf_admin_logged_in', 'true');
      setLoginError('');
      setNotification({ type: 'success', message: 'Credentials approved. Welcome to AHLAF Imperial Suite.' });
      navigateTo('/admin/dashboard');
      setActiveTab('dashboard');
    } else {
      setLoginError('Access denied. Invalid administrator credentials or PIN.');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('ahlaf_admin_logged_in');
    setNotification({ type: 'success', message: 'Logged out. Access key revoked.' });
    navigateTo('/admin/login');
  };

  // Pre-fill form for editing
  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormPrice(product.price.toString());
    setFormOriginalPrice(product.originalPrice ? product.originalPrice.toString() : product.price.toString());
    setFormCategory(product.category);
    setFormSubcategory(product.subcategory);
    setFormImage(product.image);
    setFormDescription(product.description);
    setFormSizes(product.sizes);
    setFormIsNewArrival(!!product.isNewArrival);
    setFormIsBestSeller(!!product.isBestSeller);
    setFormIsFeatured(!!product.isFeatured);
    setFormStock((product.stock ?? 15).toString());
    setFormSku(product.sku || `AH-${Math.floor(10000 + Math.random() * 90000)}`);
    setFormColors((product.colors || []).join(', '));
    setFormImages((product.images || []).join(', '));
    setFormStatus(product.status || 'active');

    // Advanced product fields
    setFormSlug(product.slug || '');
    setFormBrandName(product.brandName || 'AHLAF');
    setFormSubCategoryText(product.subCategory || '');
    setFormCostPrice(product.costPrice ? product.costPrice.toString() : '');
    setFormStockStatus(product.stockStatus || 'in_stock');
    setFormLowStockAlert(product.lowStockAlert ? product.lowStockAlert.toString() : '5');
    setFormShortDescription(product.shortDescription || '');
    setFormFullDescription(product.fullDescription || '');
    setFormSpecifications(product.specifications || '');
    setFormFeatures(product.features || '');
    setFormFabricType(product.fabricType || '');
    setFormMaterial(product.material || '');
    setFormSleeveType(product.sleeveType || '');
    setFormFitType(product.fitType || '');
    setFormGender(product.gender || (product.category === 'men' ? 'men' : 'women'));
    setFormSeason(product.season || '');
    setFormWeight(product.weight ? product.weight.toString() : '');
    setFormDeliveryCharge(product.deliveryCharge ? product.deliveryCharge.toString() : '');
    setFormEstDeliveryTime(product.estDeliveryTime || '');
    setFormMetaTitle(product.metaTitle || '');
    setFormMetaDescription(product.metaDescription || '');
    setFormKeywords(product.keywords || '');
    setFormSeoSlug(product.seoSlug || '');
    setFormCanonicalUrl(product.canonicalUrl || '');

    // Set product relationship fields
    setFormRelatedProducts(product.relatedProducts || []);
    setFormUpsellProducts(product.upsellProducts || []);
    setFormCrossSellProducts(product.crossSellProducts || []);

    setShowFormModal(true);
  };

  // Reset form for adding new
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormName('');
    setFormPrice('');
    setFormOriginalPrice('');
    setFormCategory('men');
    setFormSubcategory('panjabi');
    setFormImage('');
    setFormDescription('');
    setFormSizes(['S', 'M', 'L', 'XL']);
    setFormIsNewArrival(true);
    setFormIsBestSeller(false);
    setFormIsFeatured(false);
    setFormStock('15');
    setFormSku(`AH-${Math.floor(10000 + Math.random() * 90000)}`);
    setFormColors('Black, Gold, Maroon');
    setFormImages('');
    setFormStatus('active');

    // Reset Advanced fields
    setFormSlug('');
    setFormBrandName('AHLAF');
    setFormSubCategoryText('');
    setFormCostPrice('');
    setFormStockStatus('in_stock');
    setFormLowStockAlert('5');
    setFormShortDescription('');
    setFormFullDescription('');
    setFormSpecifications('');
    setFormFeatures('');
    setFormFabricType('');
    setFormMaterial('');
    setFormSleeveType('');
    setFormFitType('');
    setFormGender('unisex');
    setFormSeason('');
    setFormWeight('');
    setFormDeliveryCharge('');
    setFormEstDeliveryTime('');
    setFormMetaTitle('');
    setFormMetaDescription('');
    setFormKeywords('');
    setFormSeoSlug('');
    setFormCanonicalUrl('');

    // Reset relationship fields
    setFormRelatedProducts([]);
    setFormUpsellProducts([]);
    setFormCrossSellProducts([]);

    setShowFormModal(true);
  };

  // Toggle sizes
  const handleToggleSize = (size: string) => {
    if (formSizes.includes(size)) {
      setFormSizes(formSizes.filter(s => s !== size));
    } else {
      setFormSizes([...formSizes, size]);
    }
  };

  // Handle image upload with Base64 compiling
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setNotification({ type: 'error', message: 'File size too large. Keep it under 2MB for storage performance.' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormImage(reader.result);
          setNotification({ type: 'success', message: 'Fashion asset uploaded and cached successfully.' });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save product (Insert or Update)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      setNotification({ type: 'error', message: 'Product Name is required.' });
      return;
    }

    if (!formCategory) {
      setNotification({ type: 'error', message: 'Category is required.' });
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setNotification({ type: 'error', message: 'Price is required and must be greater than zero.' });
      return;
    }

    const stockNum = parseInt(formStock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      setNotification({ type: 'error', message: 'Stock is required and cannot be negative.' });
      return;
    }

    if (!formImage.trim()) {
      setNotification({ type: 'error', message: 'Main Image is required.' });
      return;
    }

    const originalPriceNum = parseFloat(formOriginalPrice) || priceNum;

    // Generate sequential Product ID and SKU
    let nextProductSeq = 1;
    products.forEach(p => {
      if (p.id && p.id.startsWith('AHLAF-PROD-')) {
        const numStr = p.id.replace('AHLAF-PROD-', '');
        const num = parseInt(numStr, 10);
        if (!isNaN(num) && num >= nextProductSeq) {
          nextProductSeq = num + 1;
        }
      }
    });
    const generatedId = `AHLAF-PROD-${String(nextProductSeq).padStart(4, '0')}`;

    let nextSkuSeq = 1;
    products.forEach(p => {
      if (p.sku && p.sku.startsWith('AHLAF-SKU-')) {
        const numStr = p.sku.replace('AHLAF-SKU-', '');
        const num = parseInt(numStr, 10);
        if (!isNaN(num) && num >= nextSkuSeq) {
          nextSkuSeq = num + 1;
        }
      }
    });
    const generatedSku = `AHLAF-SKU-${String(nextSkuSeq).padStart(4, '0')}`;

    const payload: Product = {
      id: editingProduct ? editingProduct.id : generatedId,
      name: formName.trim(),
      price: priceNum,
      originalPrice: originalPriceNum,
      rating: editingProduct ? editingProduct.rating : 5.0,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 1,
      category: formCategory,
      subcategory: formSubcategory,
      image: formImage.trim(),
      images: formImages.split(',').map(img => img.trim()).filter(Boolean),
      description: formDescription.trim() || formShortDescription.trim() || 'Exquisite craft designed to showcase timeless style and comfort.',
      sizes: formSizes.length > 0 ? formSizes : ['S', 'M', 'L', 'XL'],
      colors: formColors.split(',').map(col => col.trim()).filter(Boolean),
      isNewArrival: formIsNewArrival,
      isBestSeller: formIsBestSeller,
      isFeatured: formIsFeatured,
      stock: stockNum,
      sku: formSku.trim() || (editingProduct ? (editingProduct.sku || generatedSku) : generatedSku),
      status: formStatus,
      discountPercentage: originalPriceNum > priceNum ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100) : undefined,

      // Advanced product fields (Upgrade)
      slug: formSlug.trim() || formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      brandName: formBrandName.trim() || 'AHLAF',
      subCategory: formSubCategoryText.trim() || formSubcategory,
      costPrice: parseFloat(formCostPrice) || undefined,
      stockStatus: formStockStatus,
      lowStockAlert: parseInt(formLowStockAlert, 10) || 5,
      shortDescription: formShortDescription.trim() || formDescription.trim(),
      fullDescription: formFullDescription.trim(),
      specifications: formSpecifications.trim(),
      features: formFeatures.trim(),
      fabricType: formFabricType.trim(),
      material: formMaterial.trim(),
      sleeveType: formSleeveType.trim(),
      fitType: formFitType.trim(),
      gender: formGender,
      season: formSeason.trim(),
      weight: parseFloat(formWeight) || undefined,
      deliveryCharge: parseFloat(formDeliveryCharge) || undefined,
      estDeliveryTime: formEstDeliveryTime.trim(),
      metaTitle: formMetaTitle.trim() || formName.trim(),
      metaDescription: formMetaDescription.trim() || formDescription.trim(),
      keywords: formKeywords.trim(),
      seoSlug: formSeoSlug.trim() || formSlug.trim() || formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      canonicalUrl: formCanonicalUrl.trim() || `https://ahlaf.com/products/${formSlug.trim() || formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}`,
      
      // Relationship fields
      relatedProducts: formRelatedProducts,
      upsellProducts: formUpsellProducts,
      crossSellProducts: formCrossSellProducts,
    };

    if (editingProduct) {
      onEditProduct(payload);
      setNotification({ type: 'success', message: 'Product Updated Successfully' });
    } else {
      onAddProduct(payload);
      setNotification({ type: 'success', message: 'Product Added Successfully' });
      setActiveTab('products'); // redirect to products page
    }

    // Dispatch event to force refresh across other components if any
    setTimeout(() => {
      window.dispatchEvent(new Event('ahlaf_products_updated'));
    }, 100);

    setShowFormModal(false);
  };

  // Delete product confirmation
  const handleDeleteConfirm = (id: string, name: string) => {
    if (window.confirm(`Permanently drop "${name}" from the active collections registry?`)) {
      onDeleteProduct(id);
      setNotification({ type: 'success', message: `"${name}" removed from collections.` });
      setTimeout(() => {
        window.dispatchEvent(new Event('ahlaf_products_updated'));
      }, 100);
    }
  };

  // Inline Quick Change handlers
  const handleInlinePriceChange = (productId: string, value: string) => {
    setInlinePrices(prev => ({ ...prev, [productId]: value }));
  };

  const handleInlineStockChange = (productId: string, value: string) => {
    setInlineStocks(prev => ({ ...prev, [productId]: value }));
  };

  // Save inline edits on Blur or Enter key
  const handleInlineCommit = (product: Product, type: 'price' | 'stock') => {
    if (type === 'price') {
      const val = inlinePrices[product.id];
      if (val === undefined) return;
      const num = parseFloat(val);
      if (!isNaN(num) && num > 0) {
        onEditProduct({ ...product, price: num });
        setNotification({ type: 'success', message: `Price for "${product.name}" updated to ৳${num.toLocaleString()}` });
      } else {
        setNotification({ type: 'error', message: 'Invalid price amount entered.' });
      }
    } else {
      const val = inlineStocks[product.id];
      if (val === undefined) return;
      const num = parseInt(val, 10);
      if (!isNaN(num) && num >= 0) {
        onEditProduct({ ...product, stock: num });
        setNotification({ type: 'success', message: `Stock level for "${product.name}" updated to ${num} units.` });
      } else {
        setNotification({ type: 'error', message: 'Invalid stock number entered.' });
      }
    }
  };

  // Update order status and write back to localStorage
  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    setOrders(updated);
    localStorage.setItem('ahlaf_orders', JSON.stringify(updated));
    setNotification({ type: 'success', message: `Order #${orderId} status set to "${status.toUpperCase()}"` });
  };

  // Delete an order
  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm(`Delete order record #${orderId} permanently?`)) {
      const updated = orders.filter(o => o.id !== orderId);
      setOrders(updated);
      localStorage.setItem('ahlaf_orders', JSON.stringify(updated));
      setNotification({ type: 'success', message: `Order record #${orderId} has been deleted.` });
    }
  };

  // Save Settings parameters
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingAdminEmail.trim() || !settingAdminEmail.includes('@')) {
      setNotification({ type: 'error', message: 'Please enter a valid admin email.' });
      return;
    }
    if (settingAdminPin.trim().length < 4) {
      setNotification({ type: 'error', message: 'Admin PIN must be at least 4 characters long.' });
      return;
    }
    const insideNum = parseFloat(settingInsideFee);
    const outsideNum = parseFloat(settingOutsideFee);
    const freeAboveNum = parseFloat(settingFreeAbove);
    if (isNaN(insideNum) || insideNum < 0 || isNaN(outsideNum) || outsideNum < 0 || isNaN(freeAboveNum) || freeAboveNum < 0) {
      setNotification({ type: 'error', message: 'Delivery fees and free delivery limit must be non-negative numbers.' });
      return;
    }
    const promoPctNum = parseFloat(settingPromoPct);
    if (isNaN(promoPctNum) || promoPctNum < 0 || promoPctNum > 100) {
      setNotification({ type: 'error', message: 'Promo discount must be between 0% and 100%.' });
      return;
    }
    if (!settingPromoCode.trim()) {
      setNotification({ type: 'error', message: 'Promo code cannot be empty.' });
      return;
    }

    localStorage.setItem('ahlaf_admin_email', settingAdminEmail.trim().toLowerCase());
    localStorage.setItem('ahlaf_admin_pin', settingAdminPin.trim());
    localStorage.setItem('ahlaf_inside_fee', settingInsideFee);
    localStorage.setItem('ahlaf_outside_fee', settingOutsideFee);
    localStorage.setItem('ahlaf_free_delivery_above', settingFreeAbove);
    localStorage.setItem('ahlaf_promo_code', settingPromoCode.trim().toUpperCase());
    localStorage.setItem('ahlaf_promo_pct', settingPromoPct);

    // Persist global post-purchase upsell parameters
    localStorage.setItem('ahlaf_upsell_product_id', settingUpsellProductId);
    localStorage.setItem('ahlaf_upsell_discount_percentage', settingUpsellDiscountPercentage);
    localStorage.setItem('ahlaf_upsell_offer_duration', settingUpsellOfferDuration);
    localStorage.setItem('ahlaf_upsell_is_enabled', settingUpsellIsEnabled ? 'true' : 'false');

    // Dispatch custom event so storefront updates immediately if open/rendered
    window.dispatchEvent(new Event('ahlaf_settings_updated'));

    setNotification({ type: 'success', message: 'Administrative parameters saved & synchronized successfully.' });
  };

  // Metrics Calculations
  const nonCancelledOrders = orders.filter(o => o.status !== 'cancelled');
  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const confirmedOrders = orders.filter(o => o.status === 'confirmed' || o.status === 'processing');
  const pendingOrders = orders.filter(o => o.status === 'pending');

  const totalSalesRevenue = nonCancelledOrders.reduce((acc, o) => acc + o.total, 0);
  const totalProductsCount = products.length;
  const lowStockCount = products.filter(p => (p.stock ?? 15) < 5).length;
  const totalStockQty = products.reduce((acc, p) => acc + (p.stock ?? 15), 0);
  const averageOrderVal = nonCancelledOrders.length > 0 ? (totalSalesRevenue / nonCancelledOrders.length) : 0;

  // Filter listings
  const filteredProducts = products.filter(p => {
    const matchesCategory = productCategoryFilter === 'all' || p.category === productCategoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.subcategory.toLowerCase().includes(productSearch.toLowerCase()) ||
                          p.id.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredOrders = orders.filter(o => {
    let matchesStatus = false;
    if (orderStatusFilter === 'all') {
      matchesStatus = true;
    } else {
      matchesStatus = o.status === orderStatusFilter;
    }
    const matchesSearch = o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.customerPhone.includes(orderSearch) ||
                          o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.customerCity.toLowerCase().includes(orderSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Render Login page if not authorized
  if (!isAuthenticated || currentPath === '/admin/login') {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center p-4 py-16 relative overflow-hidden font-sans selection:bg-brand-gold selection:text-brand-black">
        {/* Decorative ambient gold vectors */}
        <div className="absolute -top-40 -left-40 w-96 h-96 border border-brand-gold/10 rounded-full pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 border border-brand-gold/10 rounded-full pointer-events-none" />
        
        <div className="w-full max-w-md bg-brand-gray/30 border border-brand-gold/20 p-8 sm:p-10 shadow-2xl backdrop-blur-md relative">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-brand-gold/40 via-brand-gold to-brand-gold/40" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-brand-ivory/60 hover:text-brand-gold transition-colors flex items-center space-x-1 font-sans text-[10px] tracking-widest uppercase cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Store</span>
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center mb-4">
              <svg className="w-14 h-14 text-brand-gold animate-pulse" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
                <text x="50" y="73" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="22" fontWeight="bold" fill="currentColor">AH</text>
              </svg>
            </div>
            <h2 className="font-cinzel text-2xl font-bold tracking-[0.2em] text-brand-ivory">AHLAF IMPERIAL</h2>
            <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-brand-gold font-semibold mt-1.5">
              Secure Credentials Entry • Suite Gateway
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2">
                Administrator Email *
              </label>
              <input
                type="email"
                required
                placeholder="e.g., junaedhossainbogdade@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-widest uppercase focus:outline-none focus:border-brand-gold placeholder:text-brand-ivory/20"
              />
            </div>

            <div>
              <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2">
                Password PIN *
              </label>
              <input
                type="password"
                required
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-widest uppercase focus:outline-none focus:border-brand-gold placeholder:text-brand-ivory/20"
              />
            </div>

            {loginError && (
              <div className="p-3 bg-red-950/40 border border-red-800/50 flex items-start space-x-2 text-red-200 text-xs font-sans leading-relaxed">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-brand-gold hover:bg-brand-gold-dark text-brand-black font-sans text-xs tracking-widest uppercase font-bold py-3.5 transition-colors duration-300 rounded-none cursor-pointer flex items-center justify-center space-x-2 shadow-lg hover:shadow-brand-gold/15"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Unlock Suite</span>
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-brand-gold/10 text-center text-brand-ivory/30 font-sans text-[9px] tracking-widest leading-relaxed">
            RESTRICTED ACCESS AREA • SYSTEM IS MONITORED SECURELY
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black text-brand-ivory font-sans flex flex-col md:flex-row relative selection:bg-brand-gold selection:text-brand-black">
      
      {/* 1. SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-brand-black border-r border-brand-gold/15 z-30">
        <div className="p-6 border-b border-brand-gold/15 flex items-center space-x-3">
          <svg className="w-9 h-9 text-brand-gold shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
            <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
            <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
            <text x="50" y="73" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="22" fontWeight="bold" fill="currentColor">AH</text>
          </svg>
          <div className="flex flex-col">
            <span className="font-cinzel text-base font-bold tracking-widest text-brand-ivory">AHLAF SUITE</span>
            <span className="font-sans text-[7px] tracking-[0.25em] text-brand-gold uppercase font-bold">Imperial Suite v1.1</span>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto">
          <button
            onClick={() => { setActiveTab('dashboard'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveTab('products'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'products'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <Package className="w-4 h-4 shrink-0" />
            <span>Products</span>
          </button>

          <button
            onClick={() => { setActiveTab('orders'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="flex-1 text-left">Orders</span>
            {pendingOrders.length > 0 && (
              <span className={`px-2 py-0.5 text-[9px] rounded-full font-bold ${activeTab === 'orders' ? 'bg-brand-black text-brand-gold' : 'bg-brand-gold text-brand-black'}`}>
                {pendingOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab('customers'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'customers'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span>Customers</span>
          </button>

          <button
            onClick={() => { setActiveTab('coupons'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'coupons'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Coupons</span>
          </button>

          <button
            onClick={() => { setActiveTab('payments'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'payments'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <DollarSign className="w-4 h-4 shrink-0" />
            <span>Payments</span>
          </button>

          <button
            onClick={() => { setActiveTab('delivery'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'delivery'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Delivery Settings</span>
          </button>

          <button
            onClick={() => { setActiveTab('analytics'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>Analytics</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); navigateTo('/admin/dashboard'); }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold transition-all rounded-none cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-brand-gold text-brand-black shadow-lg shadow-brand-gold/10'
                : 'text-brand-ivory/60 hover:text-brand-gold hover:bg-brand-gray/30'
            }`}
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>Settings</span>
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-brand-gold/10 space-y-2">
          <div className="px-4 py-2 text-[9px] text-brand-ivory/40 tracking-wider uppercase truncate">
            Admin: {email || 'junaedhossainbogdade@gmail.com'}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold text-red-400 hover:text-white hover:bg-red-950/20 transition-all rounded-none cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. MOBILE RESPONSIVE HEADER & SIDEBAR */}
      <div className="md:hidden bg-brand-black border-b border-brand-gold/20 px-4 py-3 sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <svg className="w-8 h-8 text-brand-gold shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
            <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
          </svg>
          <span className="font-cinzel text-sm font-bold tracking-widest text-brand-ivory">AHLAF ADMIN</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={onClose}
            className="p-1 text-brand-ivory/60 hover:text-brand-gold"
            title="Storefront"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-1.5 border border-brand-gold/30 text-brand-gold bg-brand-gray/25 hover:bg-brand-gold hover:text-brand-black transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Sidebar menu overlay drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-brand-black/95" onClick={() => setMobileSidebarOpen(false)} />
          
          <div className="relative w-64 bg-brand-black border-r border-brand-gold/20 flex flex-col justify-between p-6 z-50">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-brand-gold/10 mb-6">
                <span className="font-cinzel text-sm font-bold tracking-widest text-brand-gold">MENU GATE</span>
                <button onClick={() => setMobileSidebarOpen(false)} className="text-brand-ivory/60 hover:text-brand-gold">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => { setActiveTab('dashboard'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'dashboard' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => { setActiveTab('products'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'products' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>Products</span>
                </button>

                <button
                  onClick={() => { setActiveTab('orders'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'orders' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span className="flex-1 text-left">Orders</span>
                  {pendingOrders.length > 0 && (
                    <span className="bg-brand-gold text-brand-black px-1.5 py-0.5 text-[8px] font-bold rounded-full">
                      {pendingOrders.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab('customers'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'customers' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Customers</span>
                </button>

                <button
                  onClick={() => { setActiveTab('coupons'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'coupons' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  <span>Coupons</span>
                </button>

                <button
                  onClick={() => { setActiveTab('payments'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'payments' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  <span>Payments</span>
                </button>

                <button
                  onClick={() => { setActiveTab('delivery'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'delivery' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Delivery Settings</span>
                </button>

                <button
                  onClick={() => { setActiveTab('analytics'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'analytics' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Analytics</span>
                </button>

                <button
                  onClick={() => { setActiveTab('settings'); navigateTo('/admin/dashboard'); setMobileSidebarOpen(false); }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-xs tracking-widest uppercase font-bold ${
                    activeTab === 'settings' ? 'bg-brand-gold text-brand-black' : 'text-brand-ivory/70 hover:text-brand-gold'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-[9px] text-brand-ivory/40 uppercase tracking-widest truncate">
                {email || 'junaedhossainbogdade@gmail.com'}
              </div>
              <button
                onClick={() => { handleLogout(); setMobileSidebarOpen(false); }}
                className="w-full flex items-center space-x-3 px-4 py-2.5 text-xs tracking-widest uppercase text-red-400 font-bold hover:bg-red-950/20"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE CONTENT */}
      <div className="md:pl-64 flex flex-col flex-1 min-w-0">
        
        {/* Top bar for credentials/quick back */}
        <header className="hidden md:flex bg-brand-black/40 border-b border-brand-gold/10 p-4 justify-between items-center sticky top-0 z-20 backdrop-blur-md">
          <div className="flex items-center space-x-2 text-[10px] text-brand-gold/60 uppercase tracking-widest font-semibold">
            <ShieldCheck className="w-4 h-4 text-brand-gold animate-pulse" />
            <span>Administrative Key Active</span>
            <span className="text-brand-ivory/20">|</span>
            <span className="text-brand-ivory/60 truncate max-w-[200px]">Role: AHLAF Curator</span>
          </div>

          <button
            onClick={onClose}
            className="flex items-center space-x-1.5 bg-brand-gray/45 hover:bg-brand-gray hover:text-brand-gold border border-brand-gold/10 px-4 py-1.5 text-[9px] font-bold tracking-widest uppercase transition-colors duration-300 rounded-none cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back to Storefront</span>
          </button>
        </header>

        {/* Dynamic Workspace Container */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          
          {/* Global Notification system */}
          {notification && (
            <div className={`mb-6 p-4 border flex items-center space-x-3 text-xs tracking-wider animate-fade-in shadow-lg ${
              notification.type === 'success' 
                ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300' 
                : 'bg-red-950/30 border-red-800/40 text-red-300'
            }`}>
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{notification.message}</span>
            </div>
          )}

          {/* TAB CONTENT: 1. DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">IMPERIAL METRICS</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Live Workspace Status & Sales Registry
                  </p>
                </div>
                <div className="font-mono text-[10px] text-brand-ivory/40 flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Last Updated: Just Now</span>
                </div>
              </div>

              {/* Bento Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Revenue card */}
                <div className="bg-brand-gray/30 border border-brand-gold/10 p-5 relative overflow-hidden group hover:border-brand-gold/40 transition-all">
                  <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                    <DollarSign className="w-14 h-14 text-brand-gold" />
                  </div>
                  <span className="font-sans text-[9px] tracking-widest text-brand-gold font-bold uppercase">Total Revenue</span>
                  <p className="font-cinzel text-2xl font-bold text-brand-ivory mt-2">৳{totalSalesRevenue.toLocaleString()}</p>
                  <p className="font-sans text-[8px] text-brand-ivory/40 mt-1 uppercase tracking-wider">Based on non-cancelled orders</p>
                </div>

                {/* Orders count */}
                <div className="bg-brand-gray/30 border border-brand-gold/10 p-5 relative overflow-hidden group hover:border-brand-gold/40 transition-all">
                  <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                    <ShoppingBag className="w-14 h-14 text-brand-gold" />
                  </div>
                  <span className="font-sans text-[9px] tracking-widest text-brand-gold font-bold uppercase">Orders Logged</span>
                  <p className="font-cinzel text-2xl font-bold text-brand-ivory mt-2">{orders.length}</p>
                  <p className="font-sans text-[8px] text-brand-gold/70 mt-1 uppercase tracking-wider font-semibold">
                    {pendingOrders.length} Pending Approval
                  </p>
                </div>

                {/* Stock volume */}
                <div className="bg-brand-gray/30 border border-brand-gold/10 p-5 relative overflow-hidden group hover:border-brand-gold/40 transition-all">
                  <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Package className="w-14 h-14 text-brand-gold" />
                  </div>
                  <span className="font-sans text-[9px] tracking-widest text-brand-gold font-bold uppercase">Inventory Capacity</span>
                  <p className="font-cinzel text-2xl font-bold text-brand-ivory mt-2">{totalStockQty} Units</p>
                  <p className="font-sans text-[8px] text-brand-ivory/40 mt-1 uppercase tracking-wider">Across {totalProductsCount} unique styles</p>
                </div>

                {/* Stock Alert Warning card */}
                <div className={`p-5 relative overflow-hidden border transition-all ${
                  lowStockCount > 0 
                    ? 'bg-red-950/15 border-red-900/40 text-red-200' 
                    : 'bg-brand-gray/30 border-brand-gold/10'
                }`}>
                  <div className="absolute top-0 right-0 p-3 opacity-10">
                    <AlertCircle className={`w-14 h-14 ${lowStockCount > 0 ? 'text-red-500' : 'text-brand-gold'}`} />
                  </div>
                  <span className={`font-sans text-[9px] tracking-widest font-bold uppercase ${lowStockCount > 0 ? 'text-red-400' : 'text-brand-gold'}`}>
                    Stock Warnings
                  </span>
                  <p className="font-cinzel text-2xl font-bold mt-2">{lowStockCount}</p>
                  <p className="font-sans text-[8px] text-brand-ivory/40 mt-1 uppercase tracking-wider">Styles with less than 5 units</p>
                </div>
              </div>

              {/* Graphical Overview & Low stock section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual Sales Chart (pure CSS/SVG grid representing luxury distribution) */}
                <div className="bg-brand-gray/15 border border-brand-gold/15 p-6 lg:col-span-2">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-6 uppercase">
                    Sales Distribution & Order Fulfillment
                  </h3>
                  
                  <div className="space-y-5">
                    {/* Progress Bar 1: Pending */}
                    <div>
                      <div className="flex justify-between font-sans text-[10px] tracking-wider uppercase mb-1.5 text-brand-gold-light">
                        <span>Pending Review (Pending Verification)</span>
                        <span className="font-mono">{pendingOrders.length} orders ({Math.round(orders.length > 0 ? (pendingOrders.length / orders.length) * 100 : 0)}%)</span>
                      </div>
                      <div className="h-2 bg-brand-black border border-brand-gold/10">
                        <div 
                          className="h-full bg-yellow-500 transition-all duration-1000"
                          style={{ width: `${orders.length > 0 ? (pendingOrders.length / orders.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 2: Confirmed */}
                    <div>
                      <div className="flex justify-between font-sans text-[10px] tracking-wider uppercase mb-1.5 text-brand-gold-light">
                        <span>Confirmed & Processing</span>
                        <span className="font-mono">{confirmedOrders.length} orders ({Math.round(orders.length > 0 ? (confirmedOrders.length / orders.length) * 100 : 0)}%)</span>
                      </div>
                      <div className="h-2 bg-brand-black border border-brand-gold/10">
                        <div 
                          className="h-full bg-indigo-500 transition-all duration-1000"
                          style={{ width: `${orders.length > 0 ? (confirmedOrders.length / orders.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 3: Delivered */}
                    <div>
                      <div className="flex justify-between font-sans text-[10px] tracking-wider uppercase mb-1.5 text-brand-gold-light">
                        <span>Delivered to Wardrobes</span>
                        <span className="font-mono">{deliveredOrders.length} orders ({Math.round(orders.length > 0 ? (deliveredOrders.length / orders.length) * 100 : 0)}%)</span>
                      </div>
                      <div className="h-2 bg-brand-black border border-brand-gold/10">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-1000"
                          style={{ width: `${orders.length > 0 ? (deliveredOrders.length / orders.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Progress Bar 4: Cancelled */}
                    <div>
                      <div className="flex justify-between font-sans text-[10px] tracking-wider uppercase mb-1.5 text-brand-gold-light">
                        <span>Cancelled / Returned</span>
                        <span className="font-mono">{orders.length - nonCancelledOrders.length} orders ({Math.round(orders.length > 0 ? ((orders.length - nonCancelledOrders.length) / orders.length) * 100 : 0)}%)</span>
                      </div>
                      <div className="h-2 bg-brand-black border border-brand-gold/10">
                        <div 
                          className="h-full bg-red-600 transition-all duration-1000"
                          style={{ width: `${orders.length > 0 ? ((orders.length - nonCancelledOrders.length) / orders.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-brand-gold/10 grid grid-cols-2 gap-4 text-center">
                    <div>
                      <span className="block font-sans text-[8px] text-brand-ivory/40 uppercase tracking-widest">Average Transaction value</span>
                      <strong className="block font-mono text-sm text-brand-gold mt-1">৳{Math.round(averageOrderVal).toLocaleString()} BDT</strong>
                    </div>
                    <div>
                      <span className="block font-sans text-[8px] text-brand-ivory/40 uppercase tracking-widest">Revenue Realization</span>
                      <strong className="block font-mono text-sm text-brand-gold mt-1">
                        ৳{deliveredOrders.reduce((acc, o) => acc + o.total, 0).toLocaleString()} BDT
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Low Stock Warning Panel with Quick Replenishment */}
                <div className="bg-brand-gray/15 border border-brand-gold/15 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-cinzel text-xs font-bold tracking-widest text-red-400 mb-4 uppercase flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Stock Depletion Warnings</span>
                    </h3>
                    
                    {products.filter(p => (p.stock ?? 15) < 5).length === 0 ? (
                      <div className="py-8 text-center text-brand-ivory/30 text-xs">
                        ✓ All collections are fully stocked.
                      </div>
                    ) : (
                      <div className="space-y-3.5 max-h-[180px] overflow-y-auto pr-1">
                        {products.filter(p => (p.stock ?? 15) < 5).map(p => (
                          <div key={p.id} className="flex items-center justify-between py-1.5 border-b border-brand-gold/5 text-xs">
                            <span className="font-cinzel font-bold text-brand-ivory truncate max-w-[120px]">{p.name}</span>
                            <div className="flex items-center space-x-2 shrink-0">
                              <span className="text-red-400 font-mono font-bold bg-red-950/40 border border-red-900/30 px-1.5 py-0.5 text-[10px]">
                                {(p.stock ?? 15)} left
                              </span>
                              <input 
                                type="number" 
                                min="0"
                                placeholder="Add"
                                className="w-12 bg-brand-black border border-brand-gold/20 text-brand-ivory font-mono text-[10px] text-center p-1"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    const val = parseInt((e.target as HTMLInputElement).value, 10);
                                    if (!isNaN(val) && val >= 0) {
                                      onEditProduct({ ...p, stock: (p.stock ?? 15) + val });
                                      setNotification({ type: 'success', message: `Restocked ${val} units for "${p.name}".` });
                                      (e.target as HTMLInputElement).value = '';
                                    }
                                  }
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="pt-4 border-t border-brand-gold/10 text-[9px] text-brand-ivory/40 uppercase tracking-wider text-center leading-relaxed">
                    💡 Press enter in the input box to rapidly increment physical stock levels.
                  </div>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-brand-gray/15 border border-brand-gold/15 overflow-hidden">
                <div className="p-4 bg-brand-black/40 border-b border-brand-gold/10 flex justify-between items-center">
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">
                    Recent Customer Deliveries
                  </h3>
                  <button 
                    onClick={() => setActiveTab('orders')} 
                    className="text-brand-gold-light hover:text-brand-gold text-[9px] tracking-widest uppercase font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All Orders</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="py-8 text-center text-brand-ivory/40 text-xs uppercase tracking-widest">
                    No orders recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-brand-gold/10 bg-brand-black/40 text-brand-gold font-sans text-[9px] tracking-widest uppercase">
                          <th className="py-3 px-4">Order ID</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Date Placed</th>
                          <th className="py-3 px-4">Total Price</th>
                          <th className="py-3 px-4 text-right">Fulfillment Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/5 font-sans text-xs">
                        {orders.slice(0, 3).map((o) => (
                          <tr key={o.id} className="hover:bg-brand-gray/5">
                            <td className="py-3 px-4 font-mono font-bold text-brand-gold">#{o.id}</td>
                            <td className="py-3 px-4">{o.customerName}</td>
                            <td className="py-3 px-4 font-mono text-[10px] text-brand-ivory/50">
                              {new Date(o.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="py-3 px-4 font-mono text-brand-gold font-semibold">৳{o.total.toLocaleString()}</td>
                            <td className="py-3 px-4 text-right">
                              <span className={`inline-block px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                o.status === 'pending' ? 'bg-yellow-950/40 text-yellow-400 border border-yellow-800/30' :
                                o.status === 'confirmed' ? 'bg-blue-950/40 text-blue-400 border border-blue-800/30' :
                                o.status === 'delivered' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/30' :
                                'bg-red-950/40 text-red-400 border border-red-800/30'
                              }`}>
                                {o.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: 2. PRODUCTS REGISTRY */}
          {activeTab === 'products' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">STYLES REGISTRY</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Manage prices, stocks, metadata and visuals instantly
                  </p>
                </div>
                <button
                  onClick={handleOpenAdd}
                  className="bg-brand-gold hover:bg-brand-gold-dark text-brand-black font-sans text-xs tracking-widest uppercase font-bold px-6 py-3.5 transition-colors rounded-none cursor-pointer flex items-center justify-center space-x-2 shrink-0 shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Premium Style</span>
                </button>
              </div>

              {/* Filters Toolbar */}
              <div className="bg-brand-gray/10 border border-brand-gold/10 p-4 flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/50" />
                  <input
                    type="text"
                    placeholder="Search by name, ID or subcategory..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs pl-10 pr-4 py-2.5 tracking-wider uppercase focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="flex bg-brand-black border border-brand-gold/20 p-1">
                  {(['all', 'men', 'women'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setProductCategoryFilter(cat)}
                      className={`px-4 py-1.5 text-[10px] font-bold tracking-widest uppercase transition-colors cursor-pointer ${
                        productCategoryFilter === cat 
                          ? 'bg-brand-gold text-brand-black' 
                          : 'text-brand-ivory/60 hover:text-brand-gold'
                      }`}
                    >
                      {cat === 'all' ? 'All Styles' : `${cat}'s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Table with Inline Price & Stock changing */}
              <div className="bg-brand-gray/15 border border-brand-gold/15 overflow-hidden">
                <div className="p-4 bg-brand-black/40 border-b border-brand-gold/10 flex justify-between items-center text-xs text-brand-gold">
                  <span className="font-cinzel tracking-widest font-bold">ACTIVE REGISTRY ({filteredProducts.length} entries)</span>
                  <span className="font-sans text-[8px] text-brand-ivory/40 uppercase tracking-widest hidden sm:inline">
                    💡 Click price or stock fields to edit inline, tab/blur to save
                  </span>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="py-16 text-center text-brand-ivory/40">
                    <AlertCircle className="w-12 h-12 text-brand-gold/40 mx-auto mb-4" />
                    <p className="font-sans text-xs uppercase tracking-widest">No matching products found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-brand-gold/15 bg-brand-black/60 text-brand-gold font-sans text-[10px] tracking-widest uppercase">
                          <th className="py-4 px-4">Artpiece / Design Details</th>
                          <th className="py-4 px-4">Subcategory</th>
                          <th className="py-4 px-4 w-40">Price (BDT ৳)</th>
                          <th className="py-4 px-4 w-32">Stock (Qty)</th>
                          <th className="py-4 px-4">Marketing Badges</th>
                          <th className="py-4 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/5 font-sans text-xs">
                        {filteredProducts.map((p) => {
                          const customPrice = inlinePrices[p.id] !== undefined ? inlinePrices[p.id] : p.price.toString();
                          const customStock = inlineStocks[p.id] !== undefined ? inlineStocks[p.id] : (p.stock ?? 15).toString();
                          const hasPriceDiff = inlinePrices[p.id] !== undefined && parseFloat(inlinePrices[p.id]) !== p.price;
                          const hasStockDiff = inlineStocks[p.id] !== undefined && parseInt(inlineStocks[p.id], 10) !== (p.stock ?? 15);

                          return (
                            <tr key={p.id} className="hover:bg-brand-gray/5 transition-colors">
                              {/* Product info thumbnail */}
                              <td className="py-4 px-4 flex items-center space-x-4 min-w-[280px]">
                                <div className="w-12 h-16 bg-brand-black border border-brand-gold/10 shrink-0 overflow-hidden relative">
                                  <img 
                                    src={p.image} 
                                    alt={p.name} 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="flex flex-col min-w-0">
                                  <span className="font-cinzel text-xs sm:text-sm font-bold text-brand-ivory truncate hover:text-brand-gold transition-colors">
                                    {p.name}
                                  </span>
                                  <span className="font-mono text-[9px] text-brand-gold/60 mt-1 tracking-wider uppercase">
                                    ID: {p.id}
                                  </span>
                                </div>
                              </td>

                              {/* Categorization */}
                              <td className="py-4 px-4 uppercase tracking-wider text-[10px]">
                                <span className="text-brand-ivory font-medium block">{p.category}'s</span>
                                <span className="text-brand-gold/70 text-[9px] font-semibold">{p.subcategory}</span>
                              </td>

                              {/* Price Inline Editor */}
                              <td className="py-4 px-4">
                                <div className="flex items-center space-x-1">
                                  <span className="text-brand-gold/60 font-mono text-xs">৳</span>
                                  <input 
                                    type="number" 
                                    value={customPrice}
                                    onChange={(e) => handleInlinePriceChange(p.id, e.target.value)}
                                    onBlur={() => handleInlineCommit(p, 'price')}
                                    onKeyDown={(e) => { if (e.key === 'Enter') handleInlineCommit(p, 'price'); }}
                                    className={`w-24 bg-brand-black border text-brand-ivory font-mono text-xs p-1.5 focus:outline-none focus:border-brand-gold transition-colors ${
                                      hasPriceDiff ? 'border-brand-gold' : 'border-brand-gold/10'
                                    }`}
                                  />
                                </div>
                              </td>

                              {/* Stock Inline Editor */}
                              <td className="py-4 px-4">
                                <input 
                                  type="number" 
                                  min="0"
                                  value={customStock}
                                  onChange={(e) => handleInlineStockChange(p.id, e.target.value)}
                                  onBlur={() => handleInlineCommit(p, 'stock')}
                                  onKeyDown={(e) => { if (e.key === 'Enter') handleInlineCommit(p, 'stock'); }}
                                  className={`w-20 bg-brand-black border text-brand-ivory font-mono text-xs p-1.5 focus:outline-none text-center focus:border-brand-gold transition-colors ${
                                    (p.stock ?? 15) < 5 ? 'text-red-400 font-bold bg-red-950/25' : ''
                                  } ${
                                    hasStockDiff ? 'border-brand-gold' : 'border-brand-gold/10'
                                  }`}
                                />
                              </td>

                              {/* Marketing Badges */}
                              <td className="py-4 px-4">
                                <div className="flex flex-col gap-1">
                                  {p.isBestSeller && (
                                    <span className="inline-flex items-center w-max px-2 py-0.5 bg-brand-gold text-brand-black text-[8px] font-bold tracking-widest uppercase">
                                      Best Seller
                                    </span>
                                  )}
                                  {p.isNewArrival && (
                                    <span className="inline-flex items-center w-max px-2 py-0.5 bg-brand-ivory text-brand-black text-[8px] font-bold tracking-widest uppercase border border-brand-gold/20">
                                      New Style
                                    </span>
                                  )}
                                  {!p.isBestSeller && !p.isNewArrival && (
                                    <span className="text-brand-ivory/30 text-[9px] italic">Regular</span>
                                  )}
                                </div>
                              </td>

                              {/* Editing controls */}
                              <td className="py-4 px-4 text-right">
                                <div className="flex items-center justify-end space-x-1.5">
                                  <button
                                    onClick={() => handleOpenEdit(p)}
                                    className="p-2 border border-brand-gold/20 bg-brand-gold/5 text-brand-gold hover:bg-brand-gold hover:text-brand-black transition-colors rounded-none cursor-pointer"
                                    title="Edit design details"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteConfirm(p.id, p.name)}
                                    className="p-2 border border-red-900/40 bg-red-950/10 text-red-400 hover:bg-red-600 hover:text-white transition-colors rounded-none cursor-pointer"
                                    title="Remove design item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: 3. ORDERS LOG TRACKER */}
          {activeTab === 'orders' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">ORDER REGISTRY</h1>
                <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                  Update customer deliveries, verify addresses & track statuses
                </p>
              </div>

              {/* Filters Toolbar */}
              <div className="bg-brand-gray/10 border border-brand-gold/10 p-4 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/50" />
                  <input
                    type="text"
                    placeholder="Search by ID, name, city or phone..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs pl-10 pr-4 py-2.5 tracking-wider uppercase focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="font-sans text-[9px] text-brand-gold/60 uppercase tracking-widest font-bold flex items-center mr-2">
                    <Filter className="w-3 h-3 text-brand-gold mr-1" /> Status Filter:
                  </span>
                  
                  <div className="flex bg-brand-black border border-brand-gold/20 p-1 flex-wrap">
                    {(['all', 'pending', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setOrderStatusFilter(status)}
                        className={`px-3 py-1.5 text-[9px] font-bold tracking-widest uppercase transition-colors cursor-pointer ${
                          orderStatusFilter === status 
                            ? 'bg-brand-gold text-brand-black' 
                            : 'text-brand-ivory/60 hover:text-brand-gold'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Orders Listing cards */}
              {filteredOrders.length === 0 ? (
                <div className="bg-brand-gray/10 border border-brand-gold/10 py-16 text-center text-brand-ivory/40">
                  <ShoppingBag className="w-12 h-12 text-brand-gold/30 mx-auto mb-4" />
                  <p className="font-sans text-xs uppercase tracking-widest">No order logs found matching the filters.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredOrders.map((order) => (
                    <div 
                      key={order.id} 
                      className={`bg-brand-gray/20 border p-5 sm:p-6 transition-all relative overflow-hidden ${
                        order.status === 'cancelled' ? 'border-brand-gold/5 opacity-50' : 'border-brand-gold/15'
                      }`}
                    >
                      {/* Top Ribbon status color */}
                      <div className={`absolute top-0 left-0 w-full h-[3px] ${
                        order.status === 'pending' ? 'bg-amber-500' :
                        order.status === 'confirmed' ? 'bg-indigo-500' :
                        order.status === 'processing' ? 'bg-blue-500' :
                        order.status === 'packed' ? 'bg-purple-500' :
                        order.status === 'shipped' ? 'bg-cyan-500' :
                        order.status === 'out_for_delivery' ? 'bg-teal-500' :
                        order.status === 'delivered' ? 'bg-emerald-500' :
                        'bg-red-600'
                      }`} />

                      {/* Card Header details */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-brand-gold/10 mb-4">
                        <div>
                          <div className="flex items-center space-x-2.5">
                            <span className="font-cinzel text-sm sm:text-base font-bold text-brand-gold">Order #{order.id}</span>
                            <span className="font-sans text-[9px] text-brand-ivory/40 tracking-wider">
                              Placed {new Date(order.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <span className="font-sans text-[10px] text-brand-ivory/90 font-bold flex items-center gap-1">
                              <User className="w-3.5 h-3.5 text-brand-gold/60 shrink-0" /> {order.customerName}
                            </span>
                            <span className="text-brand-ivory/25 hidden sm:inline">•</span>
                            <a 
                              href={`tel:${order.customerPhone}`} 
                              className="font-mono text-[10px] text-brand-gold hover:underline flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3 text-brand-gold shrink-0" /> {order.customerPhone}
                            </a>
                          </div>
                        </div>

                        {/* Status Manager & delete button */}
                        <div className="flex items-center space-x-2 w-full sm:w-auto">
                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                            className="bg-brand-black border border-brand-gold/35 text-brand-gold font-sans text-[10px] tracking-widest uppercase px-3 py-2 focus:outline-none focus:border-brand-gold font-semibold cursor-pointer flex-1 sm:flex-initial"
                          >
                            <option value="pending" className="bg-brand-black text-brand-ivory">PENDING REVIEW</option>
                            <option value="confirmed" className="bg-brand-black text-brand-ivory">CONFIRMED</option>
                            <option value="processing" className="bg-brand-black text-brand-ivory">PROCESSING</option>
                            <option value="packed" className="bg-brand-black text-brand-ivory">PACKED</option>
                            <option value="shipped" className="bg-brand-black text-brand-ivory">SHIPPED</option>
                            <option value="out_for_delivery" className="bg-brand-black text-brand-ivory">OUT FOR DELIVERY</option>
                            <option value="delivered" className="bg-brand-black text-brand-ivory">DELIVERED</option>
                            <option value="cancelled" className="bg-brand-black text-brand-ivory text-red-400">CANCELLED</option>
                          </select>
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            className="p-2 border border-red-900/30 bg-red-950/15 text-red-400 hover:bg-red-600 hover:text-white transition-all rounded-none cursor-pointer"
                            title="Drop order log"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Card layout body split: Items details and shipping details */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* 1. Items listed */}
                        <div className="lg:col-span-2 space-y-3">
                          <span className="block font-sans text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                            Purchased Artpieces
                          </span>
                          
                          <div className="space-y-2.5">
                            {order.items.map((item) => (
                              <div key={`${item.id}-${item.selectedSize}`} className="flex items-center space-x-3 bg-brand-black/35 border border-brand-gold/5 p-2">
                                <div className="w-10 h-13 bg-brand-gray overflow-hidden shrink-0 border border-brand-gold/15">
                                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-cinzel text-xs font-bold text-brand-ivory truncate">{item.name}</h4>
                                  <div className="flex items-center space-x-3 mt-0.5 text-[9px] text-brand-ivory/50">
                                    <span>Size: <strong className="text-brand-gold">{item.selectedSize}</strong></span>
                                    <span>Qty: <strong className="text-brand-ivory">{item.quantity}</strong></span>
                                  </div>
                                </div>
                                <div className="text-right font-mono text-xs">
                                  <span className="text-brand-gold">৳{(item.price * item.quantity).toLocaleString()}</span>
                                  {item.quantity > 1 && (
                                    <span className="block text-[9px] text-brand-ivory/30">৳{item.price.toLocaleString()} ea</span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 2. Delivery Address and Totals */}
                        <div className="space-y-4 bg-brand-black/25 border border-brand-gold/5 p-4 flex flex-col justify-between">
                          <div className="space-y-2 text-xs">
                            <span className="block font-sans text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                              Shipping & Delivery Destination
                            </span>
                            
                            <p className="text-brand-ivory/80 leading-relaxed font-light flex items-start gap-1">
                              <MapPin className="w-4 h-4 text-brand-gold/60 shrink-0 mt-0.5" />
                              <span>
                                {order.customerAddress}, <strong className="text-brand-gold-light">{order.customerCity}</strong>
                              </span>
                            </p>

                            {order.notes && (
                              <div className="bg-brand-gray/40 border border-brand-gold/5 p-2 mt-2">
                                <span className="block font-sans text-[8px] text-brand-gold tracking-widest uppercase font-bold mb-1">Customer Note:</span>
                                <p className="text-brand-ivory/60 text-[10px] leading-relaxed italic">"{order.notes}"</p>
                              </div>
                            )}
                          </div>

                          {/* Order BDT calculations */}
                          <div className="border-t border-brand-gold/10 pt-3.5 space-y-2 font-mono text-[11px] text-brand-ivory/70">
                            <div className="flex justify-between">
                              <span>Subtotal:</span>
                              <span>৳{order.subtotal.toLocaleString()}</span>
                            </div>
                            {order.discount > 0 && (
                              <div className="flex justify-between text-emerald-400">
                                <span>Discount:</span>
                                <span>-৳{order.discount.toLocaleString()}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span>Delivery Fee:</span>
                              <span>৳{order.deliveryFee.toLocaleString()}</span>
                            </div>
                            <div className="h-[1px] bg-brand-gold/15 my-1" />
                            {order.couponCode && (
                              <div className="flex justify-between text-[10px] text-emerald-400 font-sans">
                                <span>Applied Coupon:</span>
                                <span className="font-bold tracking-widest">{order.couponCode}</span>
                              </div>
                            )}
                            <div className="flex justify-between text-[10px] text-brand-ivory/70 font-sans">
                              <span>Payment Method:</span>
                              <span className="uppercase font-semibold tracking-wide">{order.paymentMethod === 'cod' ? 'CASH ON DELIVERY' : order.paymentMethod}</span>
                            </div>
                            {order.paymentMethod !== 'cod' && (
                              <div className="bg-brand-black border border-brand-gold/20 p-2 text-[10px] space-y-1 text-brand-ivory/80 mt-1 font-sans">
                                <p className="font-semibold uppercase text-brand-gold tracking-wide">MFS Payment Info</p>
                                <p>Sender No: <span className="font-mono text-white">{order.paymentNumber || 'N/A'}</span></p>
                                <p>Trx ID: <span className="font-mono text-brand-gold-light">{order.transactionId || 'N/A'}</span></p>
                              </div>
                            )}
                            <div className="flex justify-between text-brand-gold font-bold text-xs font-sans pt-1">
                              <span>TOTAL PAYABLE:</span>
                              <span>৳{order.total.toLocaleString()} BDT</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: CUSTOMERS */}
          {activeTab === 'customers' && (() => {
            const customersMap: Record<string, {
              customerId: string;
              name: string;
              phone: string;
              address: string;
              city: string;
              ordersCount: number;
              totalSpent: number;
              orderHistory: Order[];
            }> = {};

            orders.forEach(o => {
              const key = o.customerPhone.trim();
              if (!customersMap[key]) {
                customersMap[key] = {
                  customerId: o.customerId || 'AHLAF-CUS-0001',
                  name: o.customerName,
                  phone: o.customerPhone,
                  address: o.customerAddress,
                  city: o.customerCity,
                  ordersCount: 0,
                  totalSpent: 0,
                  orderHistory: []
                };
              }
              const c = customersMap[key];
              c.ordersCount += 1;
              if (o.status !== 'cancelled') {
                c.totalSpent += o.total;
              }
              c.orderHistory.push(o);
            });

            const customersList = Object.values(customersMap);
            const totalCustomers = customersList.length;
            const repeatCustomers = customersList.filter(c => c.ordersCount > 1).length;
            const totalCompletedSales = orders.filter(o => o.status === 'delivered').reduce((acc, o) => acc + o.total, 0);

            return (
              <div className="space-y-6 animate-fade-in text-left">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">PATRON REGISTRY</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Manage customers, address coordinates, and historic brand interactions
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-brand-gray/25 border border-brand-gold/10 p-4">
                    <span className="block font-sans text-[9px] text-brand-gold uppercase tracking-widest font-bold">Total Unique Patrons</span>
                    <strong className="block font-cinzel text-xl text-brand-ivory mt-1">{totalCustomers}</strong>
                  </div>
                  <div className="bg-brand-gray/25 border border-brand-gold/10 p-4">
                    <span className="block font-sans text-[9px] text-brand-gold uppercase tracking-widest font-bold">Repeat Patrons</span>
                    <strong className="block font-cinzel text-xl text-brand-ivory mt-1">{repeatCustomers} ({totalCustomers > 0 ? Math.round((repeatCustomers / totalCustomers) * 100) : 0}%)</strong>
                  </div>
                  <div className="bg-brand-gray/25 border border-brand-gold/10 p-4">
                    <span className="block font-sans text-[9px] text-brand-gold uppercase tracking-widest font-bold">Avg Lifetime Value</span>
                    <strong className="block font-cinzel text-xl text-brand-gold mt-1">৳{totalCustomers > 0 ? Math.round(totalCompletedSales / totalCustomers).toLocaleString() : 0} BDT</strong>
                  </div>
                </div>

                <div className="bg-brand-gray/15 border border-brand-gold/15 p-5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs">
                      <thead>
                        <tr className="border-b border-brand-gold/20 text-brand-gold text-[9px] tracking-widest uppercase font-bold">
                          <th className="py-3 px-4">Patron ID</th>
                          <th className="py-3 px-4">Patron Name</th>
                          <th className="py-3 px-4">Phone Contact</th>
                          <th className="py-3 px-4">Primary Destination</th>
                          <th className="py-3 px-4 text-center">Orders Placed</th>
                          <th className="py-3 px-4 text-right">Lifetime Spent</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/5">
                        {customersList.map((customer) => (
                          <tr key={customer.phone} className="hover:bg-brand-gold/5 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-[10px] text-brand-gold font-bold">{customer.customerId}</td>
                            <td className="py-3.5 px-4 font-cinzel font-bold text-brand-ivory">{customer.name}</td>
                            <td className="py-3.5 px-4 font-mono text-brand-gold">{customer.phone}</td>
                            <td className="py-3.5 px-4 text-brand-ivory/70">{customer.address}, {customer.city}</td>
                            <td className="py-3.5 px-4 text-center font-bold text-brand-ivory">{customer.ordersCount}</td>
                            <td className="py-3.5 px-4 text-right font-mono text-brand-gold">৳{customer.totalSpent.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB CONTENT: COUPONS */}
          {activeTab === 'coupons' && (() => {
            const handleCreateCoupon = (e: React.FormEvent) => {
              e.preventDefault();
              if (!newCode.trim()) {
                setNotification({ type: 'error', message: 'Coupon code cannot be empty.' });
                return;
              }
              const pctNum = parseFloat(newPct);
              if (isNaN(pctNum) || pctNum <= 0 || pctNum > 100) {
                setNotification({ type: 'error', message: 'Discount percentage must be between 1 and 100.' });
                return;
              }
              const minNum = parseFloat(newMin) || 0;
              const expiryStr = newExpiry || '2026-12-31';

              if (editingCouponId) {
                setCoupons(prev => prev.map(c => c.id === editingCouponId ? {
                  id: editingCouponId,
                  code: newCode.trim().toUpperCase(),
                  discountPct: pctNum,
                  expiryDate: expiryStr,
                  status: newStatus,
                  minAmount: minNum
                } : c));
                setNotification({ type: 'success', message: `Coupon "${newCode.toUpperCase()}" updated successfully.` });
                setEditingCouponId(null);
              } else {
                if (coupons.some(c => c.code.toUpperCase() === newCode.trim().toUpperCase())) {
                  setNotification({ type: 'error', message: 'A coupon with this code already exists.' });
                  return;
                }
                const newCoupon: Coupon = {
                  id: `coupon-${Date.now()}`,
                  code: newCode.trim().toUpperCase(),
                  discountPct: pctNum,
                  expiryDate: expiryStr,
                  status: newStatus,
                  minAmount: minNum
                };
                setCoupons(prev => [...prev, newCoupon]);
                setNotification({ type: 'success', message: `Coupon "${newCoupon.code}" created successfully.` });
              }

              setNewCode('');
              setNewPct('');
              setNewMin('');
              setNewExpiry('');
              setNewStatus('active');
            };

            const handleStartEdit = (coupon: Coupon) => {
              setEditingCouponId(coupon.id);
              setNewCode(coupon.code);
              setNewPct(coupon.discountPct.toString());
              setNewMin(coupon.minAmount ? coupon.minAmount.toString() : '');
              setNewExpiry(coupon.expiryDate || '2026-12-31');
              setNewStatus(coupon.status || 'active');
            };

            const handleToggleStatus = (id: string) => {
              setCoupons(prev => prev.map(c => c.id === id ? {
                ...c,
                status: c.status === 'active' ? 'inactive' : 'active'
              } : c));
              setNotification({ type: 'success', message: 'Coupon status toggled successfully.' });
            };

            const handleDeleteCoupon = (id: string, code: string) => {
              if (window.confirm(`Permanently drop coupon "${code}"?`)) {
                setCoupons(prev => prev.filter(c => c.id !== id));
                setNotification({ type: 'success', message: `Coupon "${code}" deleted successfully.` });
              }
            };

            return (
              <div className="space-y-8 animate-fade-in text-left">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">PROMOTIONAL COURTESIES</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Create, modify, and authorize luxury storewide savings vouchers
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Coupon Creation Form */}
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden h-fit">
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-brand-gold" />
                    <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-5 uppercase flex items-center gap-2">
                      <Tag className="w-4 h-4" />
                      <span>{editingCouponId ? 'Modify Active Voucher' : 'Authorize New Voucher'}</span>
                    </h3>

                    <form onSubmit={handleCreateCoupon} className="space-y-4">
                      <div>
                        <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-1">Coupon Code *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. FESTIVE25"
                          value={newCode}
                          onChange={(e) => setNewCode(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-2.5 tracking-widest uppercase focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-1">Discount Percentage (%) *</label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="100"
                          placeholder="e.g. 15"
                          value={newPct}
                          onChange={(e) => setNewPct(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-2.5 focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-1">Minimum Purchase (৳ BDT)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="e.g. 1000"
                          value={newMin}
                          onChange={(e) => setNewMin(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-2.5 focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-1">Expiry Date *</label>
                        <input
                          type="date"
                          required
                          value={newExpiry}
                          onChange={(e) => setNewExpiry(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-2.5 focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-1">Status *</label>
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value as 'active' | 'inactive')}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-2.5 focus:outline-none focus:border-brand-gold cursor-pointer"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>

                      <div className="flex gap-2 pt-2">
                        {editingCouponId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCouponId(null);
                              setNewCode('');
                              setNewPct('');
                              setNewMin('');
                              setNewExpiry('');
                              setNewStatus('active');
                            }}
                            className="w-1/3 border border-brand-gold/20 text-brand-gold text-[10px] tracking-wider uppercase py-2.5"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          className={`bg-brand-gold hover:bg-brand-gold-dark text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold py-2.5 transition-all ${editingCouponId ? 'w-2/3' : 'w-full'}`}
                        >
                          {editingCouponId ? 'Save Voucher' : 'Issue Voucher'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Coupon List */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">Active Storefront Vouchers</h3>
                    {coupons.length === 0 ? (
                      <div className="bg-brand-gray/10 border border-brand-gold/10 py-16 text-center text-brand-ivory/40">
                        <Tag className="w-10 h-10 text-brand-gold/30 mx-auto mb-3" />
                        <p className="font-sans text-xs uppercase tracking-widest">No custom coupons registered.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {coupons.map((coupon) => (
                          <div key={coupon.id} className={`bg-brand-gray/15 border p-4 relative overflow-hidden flex flex-col justify-between group transition-all ${coupon.status === 'active' ? 'border-brand-gold/15' : 'border-red-500/10 opacity-70'}`}>
                            <div className="absolute top-0 right-0 w-12 h-12 bg-brand-gold/5 rounded-full flex items-center justify-center -mr-4 -mt-4 group-hover:scale-110 transition-transform">
                              <Tag className="w-4 h-4 text-brand-gold/30" />
                            </div>
                            <div>
                              <div className="flex justify-between items-start mb-2">
                                <span className="font-mono text-sm tracking-widest uppercase font-bold text-brand-gold bg-brand-gold/10 px-2 py-0.5 border border-brand-gold/20">
                                  {coupon.code}
                                </span>
                                <span className="font-cinzel text-lg font-bold text-brand-ivory">{coupon.discountPct}% OFF</span>
                              </div>
                              <div className="space-y-1.5 mt-3">
                                <p className="text-[10px] text-brand-ivory/60 uppercase tracking-wide">
                                  Min Purchase: <strong className="text-brand-gold-light">৳{(coupon.minAmount || 0).toLocaleString()} BDT</strong>
                                </p>
                                <p className="text-[10px] text-brand-ivory/60 uppercase tracking-wide">
                                  Expires: <strong className="text-brand-ivory font-mono">{coupon.expiryDate || '2026-12-31'}</strong>
                                </p>
                                <p className="text-[10px] text-brand-ivory/60 uppercase tracking-wide flex items-center gap-1.5">
                                  Status: 
                                  <span className={`px-1.5 py-0.5 text-[8px] font-bold uppercase ${coupon.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                    {coupon.status || 'active'}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-brand-gold/10 pt-3 mt-4">
                              <button
                                onClick={() => handleToggleStatus(coupon.id)}
                                className={`text-[9px] font-bold tracking-widest uppercase flex items-center gap-1 cursor-pointer ${coupon.status === 'active' ? 'text-red-400 hover:text-red-300' : 'text-emerald-400 hover:text-emerald-300'}`}
                              >
                                {coupon.status === 'active' ? 'Deactivate' : 'Activate'}
                              </button>
                              <span className="text-brand-ivory/20">|</span>
                              <button
                                onClick={() => handleStartEdit(coupon)}
                                className="text-[9px] font-bold tracking-widest uppercase text-brand-gold/75 hover:text-brand-gold flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>
                              <span className="text-brand-ivory/20">|</span>
                              <button
                                onClick={() => handleDeleteCoupon(coupon.id, coupon.code)}
                                className="text-[9px] font-bold tracking-widest uppercase text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Drop
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB CONTENT: DELIVERY SETTINGS */}
          {activeTab === 'delivery' && (
            <div className="space-y-6 animate-fade-in max-w-2xl text-left">
              <div>
                <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">FULFILLMENT GATEWAY TARIFF</h1>
                <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                  Configure logistics zones, local courier shipping fees, and free tier thresholds
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="bg-brand-gray/20 border border-brand-gold/15 p-6 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[3px] bg-brand-gold" />
                
                <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-4 uppercase flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  <span>Logistics Configuration parameters</span>
                </h3>

                <div className="grid grid-cols-1 gap-5">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Inside Dhaka Delivery Fee (৳ BDT) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={settingInsideFee}
                      onChange={(e) => setSettingInsideFee(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                    <span className="block text-[8px] text-brand-ivory/40 mt-1 uppercase">Courier tariff applied for delivery addresses in Dhaka city.</span>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Outside Dhaka Delivery Fee (৳ BDT) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={settingOutsideFee}
                      onChange={(e) => setSettingOutsideFee(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                    <span className="block text-[8px] text-brand-ivory/40 mt-1 uppercase">Courier tariff applied for all other districts outside Dhaka.</span>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Free Delivery Minimum Threshold Order Amount (৳ BDT) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={settingFreeAbove}
                      onChange={(e) => setSettingFreeAbove(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                    <span className="block text-[8px] text-brand-ivory/40 mt-1 uppercase">Minimum order subtotal where shipping fees are completely waived. Set to 1500 BDT.</span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-brand-gold hover:bg-brand-gold-dark text-brand-black font-sans text-xs tracking-widest uppercase font-bold px-8 py-3.5 transition-colors rounded-none cursor-pointer flex items-center space-x-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Save Delivery Settings</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB CONTENT: ANALYTICS */}
          {activeTab === 'analytics' && (() => {
            const nonCancelled = orders.filter(o => o.status !== 'cancelled');
            const totalRevenue = nonCancelled.reduce((acc, o) => acc + o.total, 0);
            const totalUnits = nonCancelled.reduce((acc, o) => acc + o.items.reduce((sum, item) => sum + item.quantity, 0), 0);
            
            let menSales = 0;
            let womenSales = 0;
            nonCancelled.forEach(o => {
              o.items.forEach(item => {
                const prod = products.find(p => p.id === item.id);
                if (prod && prod.category === 'women') {
                  womenSales += item.price * item.quantity;
                } else {
                  menSales += item.price * item.quantity;
                }
              });
            });

            return (
              <div className="space-y-8 animate-fade-in text-left">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">BRAND REALIZATION & ANALYTICS</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Deep sales insights, product category shares, and active patron telemetry
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-5 relative">
                    <span className="block font-sans text-[9px] text-brand-gold tracking-widest uppercase font-bold">Total Gross Revenue</span>
                    <strong className="block font-cinzel text-2xl text-brand-ivory mt-2">৳{totalRevenue.toLocaleString()}</strong>
                  </div>

                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-5 relative">
                    <span className="block font-sans text-[9px] text-brand-gold tracking-widest uppercase font-bold">Patrons Serviced</span>
                    <strong className="block font-cinzel text-2xl text-brand-ivory mt-2">{new Set(orders.map(o => o.customerPhone)).size} Patrons</strong>
                  </div>

                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-5 relative">
                    <span className="block font-sans text-[9px] text-brand-gold tracking-widest uppercase font-bold">Premium Garments Shipped</span>
                    <strong className="block font-cinzel text-2xl text-brand-ivory mt-2">{totalUnits} Units</strong>
                  </div>

                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-5 relative">
                    <span className="block font-sans text-[9px] text-brand-gold tracking-widest uppercase font-bold">Avg Order Realization</span>
                    <strong className="block font-cinzel text-2xl text-brand-gold mt-2">৳{nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length).toLocaleString() : 0} BDT</strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-brand-gray/15 border border-brand-gold/15 p-6">
                    <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase mb-6">Collections Revenue Share</h3>
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between font-sans text-[10px] uppercase mb-1.5 text-brand-ivory/80 font-semibold">
                          <span>Men's Heritage Wear</span>
                          <span className="font-mono text-brand-gold">৳{menSales.toLocaleString()} BDT ({totalRevenue > 0 ? Math.round((menSales / totalRevenue) * 100) : 0}%)</span>
                        </div>
                        <div className="h-3 bg-brand-black border border-brand-gold/10">
                          <div 
                            className="h-full bg-brand-gold transition-all duration-1000"
                            style={{ width: `${totalRevenue > 0 ? (menSales / totalRevenue) * 100 : 50}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between font-sans text-[10px] uppercase mb-1.5 text-brand-ivory/80 font-semibold">
                          <span>Women's Imperial Silk & Satin</span>
                          <span className="font-mono text-brand-gold">৳{womenSales.toLocaleString()} BDT ({totalRevenue > 0 ? Math.round((womenSales / totalRevenue) * 100) : 0}%)</span>
                        </div>
                        <div className="h-3 bg-brand-black border border-brand-gold/10">
                          <div 
                            className="h-full bg-white/70 transition-all duration-1000"
                            style={{ width: `${totalRevenue > 0 ? (womenSales / totalRevenue) * 100 : 50}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-brand-gray/15 border border-brand-gold/15 p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase mb-4">Operations Fulfillment Score</h3>
                      <div className="flex items-baseline space-x-2">
                        <strong className="font-cinzel text-4xl text-brand-ivory">
                          {orders.length > 0 ? Math.round((orders.filter(o => o.status === 'delivered').length / orders.length) * 100) : 0}%
                        </strong>
                        <span className="text-[10px] text-brand-ivory/50 uppercase tracking-widest">Successful delivery rate</span>
                      </div>
                    </div>

                    <div className="border-t border-brand-gold/10 pt-4 mt-6 grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-brand-black/25">
                        <span className="block text-[8px] text-brand-ivory/40 uppercase tracking-widest">Delivered Orders</span>
                        <strong className="block text-emerald-400 font-mono text-lg mt-1">{orders.filter(o => o.status === 'delivered').length}</strong>
                      </div>
                      <div className="text-center p-3 bg-brand-black/25">
                        <span className="block text-[8px] text-brand-ivory/40 uppercase tracking-widest">Bounced/Cancelled</span>
                        <strong className="block text-red-400 font-mono text-lg mt-1">{orders.filter(o => o.status === 'cancelled').length}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB CONTENT: PAYMENTS PANEL */}
          {activeTab === 'payments' && (() => {
            const nonCancelled = orders.filter(o => o.status !== 'cancelled');
            const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.total, 0);
            
            const codPending = nonCancelled
              .filter(o => o.paymentMethod === 'cod' && o.paymentStatus === 'pending')
              .reduce((sum, o) => sum + o.total, 0);

            const digitalPaid = nonCancelled
              .filter(o => o.paymentMethod !== 'cod' && o.paymentStatus === 'paid')
              .reduce((sum, o) => sum + o.total, 0);

            const digitalPending = nonCancelled
              .filter(o => o.paymentMethod !== 'cod' && o.paymentStatus === 'pending')
              .reduce((sum, o) => sum + o.total, 0);

            const togglePaymentStatus = (orderId: string) => {
              const updated = orders.map(o => {
                if (o.id === orderId) {
                  const nextStatus = o.paymentStatus === 'paid' ? 'pending' : 'paid';
                  return { ...o, paymentStatus: nextStatus };
                }
                return o;
              });
              setOrders(updated);
              localStorage.setItem('ahlaf_orders', JSON.stringify(updated));
              setNotification({ type: 'success', message: `Payment status updated for order #${orderId}` });
            };

            return (
              <div className="space-y-6 animate-fade-in text-left">
                <div>
                  <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">PAYMENTS LEDGER</h1>
                  <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                    Comprehensive audit log and verification for all incoming transactions
                  </p>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-4 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 left-0 w-[2px] h-full bg-brand-gold" />
                    <span className="font-sans text-[9px] text-brand-gold/60 uppercase tracking-widest block font-bold">Total Sales Value</span>
                    <strong className="block text-brand-ivory font-mono text-lg mt-1">৳{totalRevenue.toLocaleString()}</strong>
                  </div>
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-4 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 left-0 w-[2px] h-full bg-emerald-500" />
                    <span className="font-sans text-[9px] text-emerald-400/60 uppercase tracking-widest block font-bold">Verified Digital Received</span>
                    <strong className="block text-emerald-400 font-mono text-lg mt-1">৳{digitalPaid.toLocaleString()}</strong>
                  </div>
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-4 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 left-0 w-[2px] h-full bg-amber-500" />
                    <span className="font-sans text-[9px] text-amber-400/60 uppercase tracking-widest block font-bold">Digital Pending Audit</span>
                    <strong className="block text-amber-400 font-mono text-lg mt-1">৳{digitalPending.toLocaleString()}</strong>
                  </div>
                  <div className="bg-brand-gray/20 border border-brand-gold/15 p-4 relative overflow-hidden animate-fade-in">
                    <div className="absolute top-0 left-0 w-[2px] h-full bg-blue-500" />
                    <span className="font-sans text-[9px] text-blue-400/60 uppercase tracking-widest block font-bold">COD Awaiting Delivery</span>
                    <strong className="block text-blue-400 font-mono text-lg mt-1">৳{codPending.toLocaleString()}</strong>
                  </div>
                </div>

                {/* Ledger list */}
                <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden">
                  <div className="border-b border-brand-gold/10 pb-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">Transaction Registry</h3>
                      <p className="font-sans text-[9px] text-brand-ivory/40 uppercase tracking-wider mt-0.5">Double-check digital TXNs and COD settlements</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-brand-gold/10 text-brand-gold tracking-widest uppercase font-bold text-[10px]">
                          <th className="py-3 px-4">Order ID</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Method</th>
                          <th className="py-3 px-4">Transaction Details</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4 text-center">Payment Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/5 font-medium">
                        {orders.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-brand-ivory/40 uppercase tracking-wider">No transaction logs available.</td>
                          </tr>
                        ) : (
                          orders.map((o) => (
                            <tr key={o.id} className="hover:bg-brand-gold/5 transition-colors">
                              <td className="py-4 px-4 font-mono text-brand-gold font-bold">{o.id}</td>
                              <td className="py-4 px-4">
                                <div className="font-bold text-brand-ivory">{o.customerName}</div>
                                <div className="font-mono text-[10px] text-brand-ivory/50 mt-0.5">{o.customerPhone}</div>
                              </td>
                              <td className="py-4 px-4">
                                <span className={`px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase border ${
                                  o.paymentMethod === 'bkash' ? 'bg-[#D12053]/10 border-[#D12053]/30 text-[#D12053]' :
                                  o.paymentMethod === 'nagad' ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' :
                                  o.paymentMethod === 'rocket' ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' :
                                  'bg-brand-gold/10 border-brand-gold/30 text-brand-gold'
                                }`}>
                                  {o.paymentMethod}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                {o.paymentMethod === 'cod' ? (
                                  <span className="text-brand-ivory/40 uppercase text-[10px] tracking-wider">Cash on Delivery</span>
                                ) : (
                                  <div className="space-y-0.5">
                                    <div className="text-brand-ivory font-semibold text-[11px]">Acc: <span className="font-mono text-brand-gold">{o.paymentNumber || 'N/A'}</span></div>
                                    <div className="text-[10px] text-brand-ivory/50">TrxID: <span className="font-mono text-brand-gold/80">{o.transactionId || 'N/A'}</span></div>
                                  </div>
                                )}
                              </td>
                              <td className="py-4 px-4 font-mono text-brand-gold font-bold text-sm">৳{o.total}</td>
                              <td className="py-4 px-4 text-center">
                                <button
                                  onClick={() => togglePaymentStatus(o.id)}
                                  className={`px-3 py-1 font-sans text-[10px] tracking-widest uppercase font-bold cursor-pointer transition-all border ${
                                    o.paymentStatus === 'paid'
                                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black'
                                      : 'bg-amber-950/20 border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-black'
                                  }`}
                                >
                                  {o.paymentStatus}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB CONTENT: 4. SETTINGS PANEL */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in max-w-4xl text-left">
              <div>
                <h1 className="font-cinzel text-xl sm:text-2xl font-bold tracking-widest text-brand-ivory">SYSTEM PARAMETERS</h1>
                <p className="font-sans text-[9px] tracking-[0.25em] text-brand-gold uppercase font-semibold mt-1">
                  Configure delivery fees, promo codes, and administrator credentials
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                {/* Section 1: Administrator Credentials */}
                <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-gold" />
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-6 uppercase flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brand-gold" />
                    <span>Administrator Security</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Administrator Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={settingAdminEmail}
                        onChange={(e) => setSettingAdminEmail(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 tracking-wider uppercase focus:outline-none focus:border-brand-gold"
                      />
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Used to log in to the admin panel.</span>
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Passcode PIN *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingAdminPin}
                        onChange={(e) => setSettingAdminPin(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 tracking-widest focus:outline-none focus:border-brand-gold"
                      />
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Keep this PIN secure. Min 4 characters.</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Delivery Tariff Configuration */}
                <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-gold" />
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-6 uppercase flex items-center gap-2">
                    <Truck className="w-4 h-4 text-brand-gold" />
                    <span>Fulfillment & Delivery Fees</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Inside Dhaka Delivery Fee (৳ BDT) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={settingInsideFee}
                        onChange={(e) => setSettingInsideFee(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Outside Dhaka Delivery Fee (৳ BDT) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={settingOutsideFee}
                        onChange={(e) => setSettingOutsideFee(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Promotional Code Parameters */}
                <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-gold" />
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-6 uppercase flex items-center gap-2">
                    <Tag className="w-4 h-4 text-brand-gold" />
                    <span>Active Storefront Promo Code</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Active Promo Code Coupon *
                      </label>
                      <input
                        type="text"
                        required
                        value={settingPromoCode}
                        onChange={(e) => setSettingPromoCode(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 tracking-widest uppercase focus:outline-none focus:border-brand-gold"
                      />
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Enter code (e.g. AHLAF15)</span>
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Discount Percentage (%) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        max="100"
                        value={settingPromoPct}
                        onChange={(e) => setSettingPromoPct(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Percentage off cart subtotal.</span>
                    </div>
                  </div>
                </div>

                {/* Section 4: Post-Purchase Upsell Parameters */}
                <div className="bg-brand-gray/20 border border-brand-gold/15 p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-[3px] h-full bg-brand-gold" />
                  <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold mb-6 uppercase flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-gold" />
                      <span>Post-Purchase Upsell Configuration</span>
                    </span>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingUpsellIsEnabled}
                        onChange={(e) => setSettingUpsellIsEnabled(e.target.checked)}
                        className="w-4 h-4 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0 cursor-pointer"
                      />
                      <span className="font-sans text-[9px] tracking-widest uppercase font-bold text-brand-ivory">
                        {settingUpsellIsEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </label>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Upsell Product Selection *
                      </label>
                      <select
                        value={settingUpsellProductId}
                        onChange={(e) => setSettingUpsellProductId(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            [{p.id.replace('AHLAF-PROD-', '').replace('acc_', '')}] {p.name}
                          </option>
                        ))}
                      </select>
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Related product offered post-purchase.</span>
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Discount Percentage *
                      </label>
                      <select
                        value={settingUpsellDiscountPercentage}
                        onChange={(e) => setSettingUpsellDiscountPercentage(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                      >
                        <option value="10">10% Discount</option>
                        <option value="15">15% Discount</option>
                        <option value="20">20% Discount</option>
                      </select>
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Special price reduction on upsell item.</span>
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Offer Duration (Minutes) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="1440"
                        value={settingUpsellOfferDuration}
                        onChange={(e) => setSettingUpsellOfferDuration(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-mono text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                      <span className="block text-[9px] text-brand-ivory/30 mt-1 uppercase">Countdown limit (Default: 20 minutes).</span>
                    </div>
                  </div>
                </div>

                {/* Save parameters control */}
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-brand-gold hover:bg-brand-gold-dark text-brand-black font-sans text-xs tracking-widest uppercase font-bold px-8 py-4 transition-colors rounded-none cursor-pointer flex items-center space-x-2 shadow-lg hover:shadow-brand-gold/15"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Save Parameters</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Slide-out or centered Form Modal for ADDING / EDITING PRODUCTS */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-black/90 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-brand-gray border border-brand-gold/30 p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="absolute top-0 left-0 w-full h-[4px] bg-brand-gold" />
            
            {/* Modal close */}
            <div className="flex items-center justify-between pb-4 border-b border-brand-gold/15 mb-6 sticky top-0 bg-brand-gray z-10 py-1">
              <div className="flex flex-col text-left">
                <span className="font-sans text-[9px] tracking-widest text-brand-gold font-bold uppercase">
                  {editingProduct ? 'Update Active Entry' : 'Create New Catalog Entry'}
                </span>
                <h3 className="font-cinzel text-lg sm:text-xl font-bold text-brand-ivory tracking-widest">
                  {editingProduct ? `Edit: ${editingProduct.name}` : 'Add Premium Style'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="text-brand-ivory/60 hover:text-brand-gold transition-colors p-1 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSaveProduct} className="space-y-8 text-left">
              
              {/* SECTION 1: BASIC INFORMATION */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  1. Basic Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Signature Gold-Embossed Panjabi"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Product Slug (URL Path)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. signature-gold-embossed-panjabi"
                      value={formSlug}
                      onChange={(e) => setFormSlug(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Product SKU Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. AH-9831"
                      value={formSku}
                      onChange={(e) => setFormSku(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. AHLAF"
                      value={formBrandName}
                      onChange={(e) => setFormBrandName(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Primary Category *
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => {
                        const val = e.target.value as 'men' | 'women' | 'kids' | 'accessories';
                        setFormCategory(val);
                        if (val === 'men') setFormSubcategory('panjabi');
                        else if (val === 'women') setFormSubcategory('kurti');
                        else if (val === 'kids') setFormSubcategory('boys-panjabi');
                        else if (val === 'accessories') setFormSubcategory('wallet');
                      }}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                    >
                      <option value="men">Men's Apparel</option>
                      <option value="women">Women's Apparel</option>
                      <option value="kids">Kids' Collection</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Sub Category Selection *
                    </label>
                    <select
                      value={formSubcategory}
                      onChange={(e) => setFormSubcategory(e.target.value as any)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                    >
                      {formCategory === 'men' && (
                        <>
                          <option value="panjabi">Panjabi</option>
                          <option value="polo">Polo Shirt</option>
                          <option value="t-shirt">T-Shirt</option>
                          <option value="shirt">Shirt</option>
                        </>
                      )}
                      {formCategory === 'women' && (
                        <>
                          <option value="kurti">Kurti</option>
                          <option value="hijab">Hijab</option>
                          <option value="dress">Dress</option>
                          <option value="tops">Satin Top / Tops</option>
                        </>
                      )}
                      {formCategory === 'kids' && (
                        <>
                          <option value="boys-panjabi">Boys' Panjabi</option>
                          <option value="girls-dress">Girls' Dress</option>
                          <option value="kids-polo">Kids' Polo</option>
                        </>
                      )}
                      {formCategory === 'accessories' && (
                        <>
                          <option value="wallet">Leather Wallet</option>
                          <option value="belt">Premium Belt</option>
                          <option value="cufflinks">Cufflinks</option>
                          <option value="perfume">Attar / Perfume</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Custom Sub-category Override (Text)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Premium Silk Panjabi"
                      value={formSubCategoryText}
                      onChange={(e) => setFormSubCategoryText(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PRICING & MARGINS */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  2. Pricing Model
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Regular Price (৳ BDT) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 3500"
                      value={formOriginalPrice}
                      onChange={(e) => setFormOriginalPrice(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Sale Price (Selling Price ৳) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 2950"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Cost Price (Wholesale ৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 1800"
                      value={formCostPrice}
                      onChange={(e) => setFormCostPrice(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: INVENTORY TRACKING */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  3. Stock & Inventory Management
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Stock Quantity Available *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 25"
                      value={formStock}
                      onChange={(e) => setFormStock(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Stock Status
                    </label>
                    <select
                      value={formStockStatus}
                      onChange={(e) => setFormStockStatus(e.target.value as any)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="on_backorder">On Backorder</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Low Stock Threshold Alert
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 5"
                      value={formLowStockAlert}
                      onChange={(e) => setFormLowStockAlert(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: MEDIA ASSETS */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  4. Design Media & Galleries
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Main Product Image URL address *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="https://images.unsplash.com/..."
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold placeholder:text-brand-ivory/20"
                    />
                  </div>

                  {/* Base64 uploader layout */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-brand-black/40 border border-brand-gold/10 p-4">
                    <div className="w-16 h-20 border border-brand-gold/20 shrink-0 bg-brand-black flex items-center justify-center overflow-hidden">
                      {formImage ? (
                        <img src={formImage} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-brand-gold/40" />
                      )}
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <span className="block font-sans text-[10px] tracking-widest uppercase font-bold text-brand-gold mb-1">
                        Upload Local Fashion Photo File
                      </span>
                      <span className="block font-sans text-[8px] tracking-wider text-brand-ivory/40 mb-3 uppercase">
                        Choose photo file from device. (Max 2MB for browser optimization)
                      </span>
                      <label className="inline-flex items-center space-x-2 bg-brand-gold/10 hover:bg-brand-gold border border-brand-gold/30 text-brand-gold hover:text-brand-black px-4 py-2 text-[9px] font-bold tracking-widest uppercase transition-all duration-300 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Select File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Additional Gallery Image URLs (Comma separated addresses)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. https://domain.com/img1.jpg, https://domain.com/img2.jpg"
                      value={formImages}
                      onChange={(e) => setFormImages(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 5: COPYWRITING & TEXT */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  5. Storytelling & Descriptive Text
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Short Description / High-Level Teaser
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Masterfully tailored slim fit with intricate platinum wrist embroidery."
                      value={formShortDescription}
                      onChange={(e) => setFormShortDescription(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Full Heritage & Design Description *
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Crafted from premium grade high-density fabric, this limited edition piece honors centuries of artisanal embroidery..."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Technical Specifications
                      </label>
                      <textarea
                      rows={3}
                      placeholder="e.g. Dry Clean Only, Length: 44 inches, Side slit: 12 inches"
                      value={formSpecifications}
                      onChange={(e) => setFormSpecifications(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Key Features & Embellishments
                      </label>
                      <textarea
                      rows={3}
                      placeholder="e.g. Premium metallic buttons, crease-resistant material, handmade gold-lace collar."
                      value={formFeatures}
                      onChange={(e) => setFormFeatures(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 6: FASHION & ATTRIBUTES */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  6. Fashion & Aesthetics Details
                </h4>
                <div className="space-y-4">
                  {/* Sizes Selection */}
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2 text-left">
                      Available Sizes (Select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-2 justify-start">
                      {['S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((size) => {
                        const isSelected = formSizes.includes(size);
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleToggleSize(size)}
                            className={`px-4 py-2 border font-mono text-xs font-bold transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-brand-gold text-brand-black border-brand-gold' 
                                : 'bg-brand-black border-brand-gold/15 text-brand-ivory/50 hover:border-brand-gold/50'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Available Colors (Comma separated)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Jet Black, Royal Blue, Pure Ivory"
                        value={formColors}
                        onChange={(e) => setFormColors(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Fabric Type / Weave
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 100% Pure Premium Indian Cotton, Linen"
                        value={formFabricType}
                        onChange={(e) => setFormFabricType(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Material Composition
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 80% Cotton, 20% Polyester Blend"
                        value={formMaterial}
                        onChange={(e) => setFormMaterial(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Sleeve Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Full Sleeve, Half Sleeve"
                        value={formSleeveType}
                        onChange={(e) => setFormSleeveType(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Fit Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Slim Fit, Regular Fit, Semi-Slim"
                        value={formFitType}
                        onChange={(e) => setFormFitType(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Target Gender
                      </label>
                      <select
                        value={formGender}
                        onChange={(e) => setFormGender(e.target.value as any)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                      >
                        <option value="unisex">Unisex</option>
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Fashion Season
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Autumn/Festive 2026 Collection"
                        value={formSeason}
                        onChange={(e) => setFormSeason(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 7: LOGISTICS */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  7. Logistics & Shipping Variables
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Weight of package (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 0.45"
                      value={formWeight}
                      onChange={(e) => setFormWeight(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Delivery Charge Override (৳)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 60 (blank for default)"
                      value={formDeliveryCharge}
                      onChange={(e) => setFormDeliveryCharge(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                      Est. Delivery Duration
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2-3 Business Days"
                      value={formEstDeliveryTime}
                      onChange={(e) => setFormEstDeliveryTime(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 8: SEO METADATA */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-brand-gold/10 pb-2 gap-2">
                  <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase">
                    8. Search Engine Optimization (SEO) Management
                  </h4>
                  <span className="font-sans text-[9px] tracking-widest uppercase bg-brand-gold/10 text-brand-gold px-2 py-0.5 border border-brand-gold/20">
                    Live Google Search Preview
                  </span>
                </div>

                {/* Google Search Snippet Preview */}
                <div className="bg-[#1a1a1a] border border-white/5 p-4 rounded-none font-sans space-y-1.5 shadow-inner">
                  <div className="flex items-center space-x-1 text-[11px] text-brand-ivory/50">
                    <span className="truncate">https://ahlaf.com</span>
                    <span>›</span>
                    <span className="truncate">products</span>
                    <span>›</span>
                    <span className="text-brand-gold truncate max-w-[150px]">
                      {formSlug.trim() || formName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 'product-slug'}
                    </span>
                  </div>
                  <h5 className="text-sm sm:text-base text-[#8ab4f8] hover:underline cursor-pointer font-medium leading-tight truncate">
                    {formMetaTitle.trim() || formName.trim() || 'Untitled Luxury Masterpiece | Ahlaf'}
                  </h5>
                  <p className="text-xs text-brand-ivory/70 leading-relaxed line-clamp-2 break-words">
                    {formMetaDescription.trim() || formDescription.trim() || 'Discover this fine boutique garment handcrafted by Ahlaf. Exquisite tailoring, premium fabrics, and elegant details for a sophisticated styling experience.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold">
                          SEO Meta Title *
                        </label>
                        <span className={`text-[9px] font-mono tracking-wider font-semibold ${
                          formMetaTitle.length >= 30 && formMetaTitle.length <= 60 
                            ? 'text-green-400' 
                            : formMetaTitle.length === 0 
                              ? 'text-brand-ivory/40' 
                              : 'text-amber-400'
                        }`}>
                          {formMetaTitle.length} / 60 Chars (Ideal: 30-60)
                        </span>
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Signature Gold-Embossed Panjabi | Ahlaf Luxury Boutique"
                        value={formMetaTitle}
                        onChange={(e) => setFormMetaTitle(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold transition-colors"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold">
                          SEO Meta Description *
                        </label>
                        <span className={`text-[9px] font-mono tracking-wider font-semibold ${
                          formMetaDescription.length >= 110 && formMetaDescription.length <= 160 
                            ? 'text-green-400' 
                            : formMetaDescription.length === 0 
                              ? 'text-brand-ivory/40' 
                              : 'text-amber-400'
                        }`}>
                          {formMetaDescription.length} / 160 Chars (Ideal: 110-160)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="e.g. Shop the exquisite Signature Gold-Embossed Panjabi handcrafted from fine Egyptian cotton. Cash on Delivery available across Bangladesh."
                        value={formMetaDescription}
                        onChange={(e) => setFormMetaDescription(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold resize-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Focus Keywords (Comma separated tags)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. panjabi, premium panjabi, ahlaf, menswear, dhaka"
                        value={formKeywords}
                        onChange={(e) => setFormKeywords(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold transition-colors"
                      />
                      {formKeywords.trim() && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {formKeywords.split(',')
                            .map(kw => kw.trim())
                            .filter(Boolean)
                            .map((tag, idx) => (
                              <span key={idx} className="bg-brand-gold/10 text-brand-gold border border-brand-gold/20 text-[9px] px-2 py-0.5 tracking-wider uppercase font-medium">
                                {tag}
                              </span>
                            ))
                          }
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        SEO Slug
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. signature-gold-embossed-panjabi"
                        value={formSeoSlug}
                        onChange={(e) => setFormSeoSlug(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5">
                        Canonical URL
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. https://ahlaf.com/products/signature-gold-embossed-panjabi"
                        value={formCanonicalUrl}
                        onChange={(e) => setFormCanonicalUrl(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold transition-colors"
                      />
                    </div>
                  </div>

                  {/* SEO Health Score & Checklist */}
                  <div className="bg-brand-black/50 border border-brand-gold/10 p-4 space-y-3 flex flex-col justify-between">
                    <div>
                      <h5 className="font-cinzel text-[10px] tracking-widest uppercase text-brand-gold font-bold mb-2">
                        SEO Quality & Health Checklist
                      </h5>
                      <ul className="space-y-2">
                        <li className="flex items-start space-x-2 text-xs">
                          <span className={`mt-0.5 font-bold ${
                            formMetaTitle.length >= 30 && formMetaTitle.length <= 60 ? 'text-green-400' : 'text-brand-ivory/30'
                          }`}>
                            {formMetaTitle.length >= 30 && formMetaTitle.length <= 60 ? '✓' : '○'}
                          </span>
                          <span className={formMetaTitle.length >= 30 && formMetaTitle.length <= 60 ? 'text-brand-ivory' : 'text-brand-ivory/50'}>
                            Meta Title length is ideal (30 - 60 characters)
                          </span>
                        </li>
                        <li className="flex items-start space-x-2 text-xs">
                          <span className={`mt-0.5 font-bold ${
                            formMetaDescription.length >= 110 && formMetaDescription.length <= 160 ? 'text-green-400' : 'text-brand-ivory/30'
                          }`}>
                            {formMetaDescription.length >= 110 && formMetaDescription.length <= 160 ? '✓' : '○'}
                          </span>
                          <span className={formMetaDescription.length >= 110 && formMetaDescription.length <= 160 ? 'text-brand-ivory' : 'text-brand-ivory/50'}>
                            Meta Description length is ideal (110 - 160 characters)
                          </span>
                        </li>
                        <li className="flex items-start space-x-2 text-xs">
                          <span className={`mt-0.5 font-bold ${formKeywords.trim() ? 'text-green-400' : 'text-brand-ivory/30'}`}>
                            {formKeywords.trim() ? '✓' : '○'}
                          </span>
                          <span className={formKeywords.trim() ? 'text-brand-ivory' : 'text-brand-ivory/50'}>
                            Focus keywords specified
                          </span>
                        </li>
                        <li className="flex items-start space-x-2 text-xs">
                          <span className={`mt-0.5 font-bold ${
                            formKeywords.trim() && formMetaDescription.toLowerCase().includes(
                              formKeywords.split(',')[0]?.trim().toLowerCase() || 'impossible-string-123'
                            ) ? 'text-green-400' : 'text-brand-ivory/30'
                          }`}>
                            {formKeywords.trim() && formMetaDescription.toLowerCase().includes(
                              formKeywords.split(',')[0]?.trim().toLowerCase() || 'impossible-string-123'
                            ) ? '✓' : '○'}
                          </span>
                          <span className={
                            formKeywords.trim() && formMetaDescription.toLowerCase().includes(
                              formKeywords.split(',')[0]?.trim().toLowerCase() || 'impossible-string-123'
                            ) ? 'text-brand-ivory' : 'text-brand-ivory/50'
                          }>
                            Primary focus keyword included in Meta Description
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="border-t border-brand-gold/10 pt-3 mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-sans text-[10px] tracking-widest uppercase font-bold text-brand-gold/70">
                          Estimated SEO Strength
                        </span>
                        <span className="font-mono text-xs font-bold text-brand-gold">
                          {Math.round(
                            ((formMetaTitle.length >= 30 && formMetaTitle.length <= 60 ? 25 : 0) +
                            (formMetaDescription.length >= 110 && formMetaDescription.length <= 160 ? 25 : 0) +
                            (formKeywords.trim() ? 25 : 0) +
                            (formKeywords.trim() && formMetaDescription.toLowerCase().includes(
                              formKeywords.split(',')[0]?.trim().toLowerCase() || 'impossible-string-123'
                            ) ? 25 : 0))
                          )}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-brand-black border border-brand-gold/10 rounded-none overflow-hidden">
                        <div 
                          className="h-full bg-brand-gold transition-all duration-500" 
                          style={{
                            width: `${
                              (formMetaTitle.length >= 30 && formMetaTitle.length <= 60 ? 25 : 0) +
                              (formMetaDescription.length >= 110 && formMetaDescription.length <= 160 ? 25 : 0) +
                              (formKeywords.trim() ? 25 : 0) +
                              (formKeywords.trim() && formMetaDescription.toLowerCase().includes(
                                formKeywords.split(',')[0]?.trim().toLowerCase() || 'impossible-string-123'
                              ) ? 25 : 0)
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 9: STATUSES, VISIBILITY & BADGES */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  9. Release Status & Promotions
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-1.5 text-left">
                      Product Visibility Status
                    </label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3.5 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                    >
                      <option value="active">Published (Visible on storefront)</option>
                      <option value="inactive">Draft (Hidden from public catalogs)</option>
                    </select>
                  </div>

                  <div className="flex flex-col space-y-4 justify-center">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-left">
                      <input
                        type="checkbox"
                        checked={formIsNewArrival}
                        onChange={(e) => setFormIsNewArrival(e.target.checked)}
                        className="w-4 h-4 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                      />
                      <span className="font-sans text-[10px] tracking-widest uppercase font-bold text-brand-ivory">
                        New Arrival Promotion Badge
                      </span>
                    </label>

                    <label className="flex items-center space-x-2.5 cursor-pointer text-left">
                      <input
                        type="checkbox"
                        checked={formIsBestSeller}
                        onChange={(e) => setFormIsBestSeller(e.target.checked)}
                        className="w-4 h-4 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                      />
                      <span className="font-sans text-[10px] tracking-widest uppercase font-bold text-brand-ivory">
                        Best Seller Badge
                      </span>
                    </label>

                    <label className="flex items-center space-x-2.5 cursor-pointer text-left">
                      <input
                        type="checkbox"
                        checked={formIsFeatured}
                        onChange={(e) => setFormIsFeatured(e.target.checked)}
                        className="w-4 h-4 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                      />
                      <span className="font-sans text-[10px] tracking-widest uppercase font-bold text-brand-ivory">
                        Featured Product Badge
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 10: PRODUCT RELATIONSHIPS (UPSELL & CROSS-SELL) */}
              <div className="bg-brand-black/30 border border-brand-gold/10 p-5 space-y-4">
                <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase border-b border-brand-gold/10 pb-2">
                  10. Product Relationships (Upsell & Cross-Sell)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  
                  {/* Related Products */}
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2 text-left">
                      Related Products
                    </label>
                    <p className="text-[9px] text-brand-ivory/40 mb-2 uppercase">Companion or alternative options.</p>
                    <div className="max-h-48 overflow-y-auto border border-brand-gold/15 bg-brand-black/40 p-3.5 space-y-2.5 divide-y divide-brand-gold/5 scrollbar-thin">
                      {products
                        .filter(p => p.id !== (editingProduct?.id || ''))
                        .map(p => {
                          const isSelected = formRelatedProducts.includes(p.id);
                          return (
                            <label key={p.id} className="flex items-center space-x-2.5 cursor-pointer pt-2 first:pt-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  if (isSelected) {
                                    setFormRelatedProducts(formRelatedProducts.filter(id => id !== p.id));
                                  } else {
                                    setFormRelatedProducts([...formRelatedProducts, p.id]);
                                  }
                                }}
                                className="w-3.5 h-3.5 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                              />
                              <span className="font-sans text-[10px] text-brand-ivory/80 line-clamp-1">{p.name}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>

                  {/* Upsell Products */}
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2 text-left">
                      Upsell Products
                    </label>
                    <p className="text-[9px] text-brand-ivory/40 mb-2 uppercase">Post-purchase checkout offer targets.</p>
                    <div className="max-h-48 overflow-y-auto border border-brand-gold/15 bg-brand-black/40 p-3.5 space-y-2.5 divide-y divide-brand-gold/5 scrollbar-thin">
                      {products
                        .filter(p => p.id !== (editingProduct?.id || ''))
                        .map(p => {
                          const isSelected = formUpsellProducts.includes(p.id);
                          return (
                            <label key={p.id} className="flex items-center space-x-2.5 cursor-pointer pt-2 first:pt-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  if (isSelected) {
                                    setFormUpsellProducts(formUpsellProducts.filter(id => id !== p.id));
                                  } else {
                                    setFormUpsellProducts([...formUpsellProducts, p.id]);
                                  }
                                }}
                                className="w-3.5 h-3.5 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                              />
                              <span className="font-sans text-[10px] text-brand-ivory/80 line-clamp-1">{p.name}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>

                  {/* Cross-Sell Products */}
                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-semibold mb-2 text-left">
                      Cross-Sell Products
                    </label>
                    <p className="text-[9px] text-brand-ivory/40 mb-2 uppercase">Accessories or cart item add-ons.</p>
                    <div className="max-h-48 overflow-y-auto border border-brand-gold/15 bg-brand-black/40 p-3.5 space-y-2.5 divide-y divide-brand-gold/5 scrollbar-thin">
                      {products
                        .filter(p => p.id !== (editingProduct?.id || ''))
                        .map(p => {
                          const isSelected = formCrossSellProducts.includes(p.id);
                          return (
                            <label key={p.id} className="flex items-center space-x-2.5 cursor-pointer pt-2 first:pt-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  if (isSelected) {
                                    setFormCrossSellProducts(formCrossSellProducts.filter(id => id !== p.id));
                                  } else {
                                    setFormCrossSellProducts([...formCrossSellProducts, p.id]);
                                  }
                                }}
                                className="w-3.5 h-3.5 bg-brand-black border border-brand-gold/20 checked:bg-brand-gold text-brand-gold rounded-none focus:ring-0"
                              />
                              <span className="font-sans text-[10px] text-brand-ivory/80 line-clamp-1">{p.name}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>

                </div>
              </div>

              {/* Modal controls footer */}
              <div className="pt-6 border-t border-brand-gold/15 mt-8 flex justify-end space-x-3 bg-brand-gray sticky bottom-0 z-10 py-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-5 py-3 border border-brand-gold/20 bg-transparent text-brand-gold text-[10px] font-bold tracking-widest uppercase transition-colors hover:bg-brand-gold/5 rounded-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-gold text-brand-black text-[10px] font-bold tracking-widest uppercase transition-colors hover:bg-brand-gold-dark rounded-none cursor-pointer flex items-center space-x-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{editingProduct ? 'Save Changes' : 'Create Entry'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
