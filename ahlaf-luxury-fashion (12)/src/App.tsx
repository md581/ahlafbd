import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Star,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  ThumbsUp,
  MapPin,
  Facebook,
  MessageSquare,
  Gift,
  ArrowRight,
  Sparkles,
  Phone,
  Info,
  X,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem } from './types';
import { PRODUCTS, TESTIMONIALS } from './data';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminDashboard from './components/AdminDashboard';
import CustomerSystem from './components/CustomerSystem';
import ThankYouPage from './components/ThankYouPage';

export default function App() {
  // Products Catalog State with LocalStorage persistence
  const [productsList, setProductsList] = useState<Product[]>(() => {
    const saved = localStorage.getItem('ahlaf_products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed to parse local products, reverting to defaults.", e);
      }
    }
    return PRODUCTS;
  });

  // Keep localStorage in sync
  useEffect(() => {
    localStorage.setItem('ahlaf_products', JSON.stringify(productsList));
  }, [productsList]);

  // Listen to external product updates (like stock updates from checkout)
  useEffect(() => {
    const handleUpdate = () => {
      const saved = localStorage.getItem('ahlaf_products');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setProductsList(parsed);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    window.addEventListener('ahlaf_products_updated', handleUpdate);
    return () => {
      window.removeEventListener('ahlaf_products_updated', handleUpdate);
    };
  }, []);

  // Simple router state
  const [currentPath, setCurrentPath] = useState(() => {
    return window.location.pathname;
  });

  // Track popstate for routing
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    
    // Also override pushState to notify state changes
    const originalPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      originalPushState.apply(this, args);
      setCurrentPath(window.location.pathname);
    };

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.history.pushState = originalPushState;
    };
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation & UI States
  const [activeSection, setActiveSection] = useState('home');
  const [pendingScrollSection, setPendingScrollSection] = useState<string | null>(null);

  // Synchronize pending scrolls when navigating back to homepage
  useEffect(() => {
    if (currentPath === '/' && pendingScrollSection) {
      const timer = setTimeout(() => {
        const element = document.getElementById(pendingScrollSection);
        if (element) {
          const offset = 80; // height of sticky navbar
          const bodyRect = document.body.getBoundingClientRect().top;
          const elementRect = element.getBoundingClientRect().top;
          const elementPosition = elementRect - bodyRect;
          const offsetPosition = elementPosition - offset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
          setActiveSection(pendingScrollSection);
        }
        setPendingScrollSection(null);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [currentPath, pendingScrollSection]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Shopping Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Filtering & Search States
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'men' | 'women' | 'kids' | 'accessories'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'rating'>('default');

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Review Input State
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewsList, setReviewsList] = useState(TESTIMONIALS);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Copy Coupon Code Status
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  // Toast Notification State
  const [toastNotification, setToastNotification] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastNotification(message);
    setTimeout(() => {
      setToastNotification(null);
    }, 4000);
  };

  // Listen to external toasts
  useEffect(() => {
    const handleExternalToast = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string }>;
      if (customEvent.detail && customEvent.detail.message) {
        showToast(customEvent.detail.message);
      }
    };
    window.addEventListener('ahlaf_toast', handleExternalToast);
    return () => window.removeEventListener('ahlaf_toast', handleExternalToast);
  }, []);

  // Listen to external product selection (for Related and Recently Viewed inside modal)
  useEffect(() => {
    const handleSelectProduct = (e: Event) => {
      const customEvent = e as CustomEvent<{ product: Product }>;
      if (customEvent.detail && customEvent.detail.product) {
        setSelectedProduct(customEvent.detail.product);
      }
    };
    window.addEventListener('ahlaf_select_product', handleSelectProduct);
    return () => window.removeEventListener('ahlaf_select_product', handleSelectProduct);
  }, []);

  // Listen to external open cart triggers (e.g. from Buy Now buttons)
  useEffect(() => {
    const handleOpenCart = () => {
      setIsCartOpen(true);
    };
    window.addEventListener('ahlaf_open_cart', handleOpenCart);
    return () => window.removeEventListener('ahlaf_open_cart', handleOpenCart);
  }, []);

  // Tracking Sections on Scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      const sections = ['home', 'features', 'shop-collection', 'about', 'testimonials', 'contact'];

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToSection = (sectionId: string) => {
    if (currentPath !== '/') {
      setPendingScrollSection(sectionId);
      navigateTo('/');
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80; // height of the sticky navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(sectionId);
    }
  };

  // Cart Operations
  const handleAddToCart = (product: Product, quantity: number, size: string, color?: string) => {
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingIndex].quantity += quantity;
        return newItems;
      } else {
        return [...prevItems, { product, quantity, selectedSize: size, selectedColor: color }];
      }
    });
    showToast('Product Added Successfully');
  };

  const handleUpdateQuantity = (productId: string, size: string, quantity: number, color?: string) => {
    if (quantity <= 0) {
      handleRemoveItem(productId, size, color);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product.id === productId && item.selectedSize === size && item.selectedColor === color
          ? { ...item, quantity }
          : item
      )
    );
  };

  const handleRemoveItem = (productId: string, size: string, color?: string) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => !(item.product.id === productId && item.selectedSize === size && item.selectedColor === color))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleQuickAdd = (product: Product) => {
    // If multiple sizes exist, open the quick view modal to let them select
    if (product.sizes.length > 1) {
      setSelectedProduct(product);
    } else {
      handleAddToCart(product, 1, product.sizes[0] || 'Free Size');
      // Briefly show message/alert (or directly open cart drawer)
      setIsCartOpen(true);
    }
  };

  // Filter and Sort Products
  const filteredProducts = productsList.filter((product) => {
    // Hide inactive products
    if (product.status === 'inactive') {
      return false;
    }
    // Category Filter
    if (selectedCategory !== 'all' && product.category !== selectedCategory) {
      return false;
    }
    // Subcategory Filter
    if (selectedSubcategory !== 'all' && product.subcategory !== selectedSubcategory) {
      return false;
    }
    // Search Query Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.subcategory.toLowerCase().includes(q)
      );
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // default order
  });

  // Unique subcategories based on category
  const availableSubcategories = selectedCategory === 'all'
    ? ['all', 'panjabi', 'tops', 'kurti', 'hijab', 'dress', 't-shirt', 'polo', 'shirt', 'boys-panjabi', 'girls-dress', 'kids-polo', 'wallet', 'belt', 'cufflinks', 'perfume']
    : selectedCategory === 'men'
      ? ['all', 't-shirt', 'polo', 'shirt', 'panjabi']
      : selectedCategory === 'women'
        ? ['all', 'tops', 'kurti', 'hijab', 'dress']
        : selectedCategory === 'kids'
          ? ['all', 'boys-panjabi', 'girls-dress', 'kids-polo']
          : ['all', 'wallet', 'belt', 'cufflinks', 'perfume'];

  // Handle Category Change
  const handleCategorySelect = (category: 'all' | 'men' | 'women' | 'kids' | 'accessories') => {
    setSelectedCategory(category);
    setSelectedSubcategory('all'); // reset subcategory on main category switch
  };

  // Newsletter Signup handler
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => {
        setNewsletterSubscribed(false);
      }, 5000);
    }
  };

  // Testimonial Submit handler
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReviewName.trim() && newReviewComment.trim()) {
      const addedReview = {
        id: 'user-' + Date.now(),
        name: newReviewName,
        location: 'Dhaka, Bangladesh',
        rating: newReviewRating,
        comment: newReviewComment,
        date: new Date().toISOString().split('T')[0]
      };
      setReviewsList([addedReview, ...reviewsList]);
      setNewReviewName('');
      setNewReviewComment('');
      setNewReviewRating(5);
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 4000);
    }
  };

  const handleCopyCoupon = () => {
    navigator.clipboard.writeText('AHLAF15').then(() => {
      setCopiedCoupon(true);
      setTimeout(() => setCopiedCoupon(false), 2000);
    });
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (currentPath === '/admin' || currentPath === '/admin/login' || currentPath === '/admin/dashboard') {
    return (
      <AdminDashboard
        products={productsList}
        onAddProduct={(newProd) => {
          setProductsList((prev) => [newProd, ...prev]);
        }}
        onEditProduct={(updatedProd) => {
          setProductsList((prev) =>
            prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
          );
        }}
        onDeleteProduct={(idToDelete) => {
          setProductsList((prev) => prev.filter((p) => p.id !== idToDelete));
        }}
        onClose={() => navigateTo('/')}
        currentPath={currentPath}
        navigateTo={navigateTo}
      />
    );
  }

  if (currentPath === '/customer' || currentPath.startsWith('/customer/')) {
    return (
      <CustomerSystem
        currentPath={currentPath}
        navigateTo={(path) => {
          navigateTo(path);
          // Dispatch custom event to notify components (Navbar, etc.) of session changes
          window.dispatchEvent(new Event('ahlaf_active_customer_updated'));
        }}
        products={productsList}
        onAddCartItem={(product, size) => handleAddToCart(product, 1, size)}
        onOpenCart={() => setIsCartOpen(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-brand-black text-brand-ivory font-sans antialiased overflow-x-hidden selection:bg-brand-gold selection:text-brand-black">
      
      {/* Sticky Premium Navbar */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onScrollToSection={handleScrollToSection}
        activeSection={activeSection}
        navigateTo={navigateTo}
      />

      {currentPath === '/thank-you' || currentPath.startsWith('/thank-you') ? (
        <ThankYouPage products={productsList} navigateTo={navigateTo} />
      ) : (
        <>
          {/* Hero Section */}
          <div id="home">
        <Hero
          onShopClick={() => handleScrollToSection('shop-collection')}
          onExploreClick={() => handleScrollToSection('features')}
        />
      </div>

      {/* Quick Trust Highlights Banner */}
      <div className="bg-brand-gray/40 border-y border-brand-gold/20 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="flex items-center justify-center space-x-2">
              <span className="text-brand-gold text-base font-bold">✓</span>
              <span className="font-cinzel text-[11px] tracking-[0.2em] uppercase font-bold text-brand-ivory">Cash On Delivery</span>
            </div>
            <div className="flex items-center justify-center space-x-2 border-t lg:border-t-0 border-brand-gold/5 pt-4 lg:pt-0 lg:border-l border-brand-gold/15">
              <span className="text-brand-gold text-base font-bold">✓</span>
              <span className="font-cinzel text-[11px] tracking-[0.2em] uppercase font-bold text-brand-ivory">All Bangladesh Delivery</span>
            </div>
            <div className="flex items-center justify-center space-x-2 border-t lg:border-t-0 border-brand-gold/5 pt-4 lg:pt-0 lg:border-l border-brand-gold/15">
              <span className="text-brand-gold text-base font-bold">✓</span>
              <span className="font-cinzel text-[11px] tracking-[0.2em] uppercase font-bold text-brand-ivory">Easy Return</span>
            </div>
            <div className="flex items-center justify-center space-x-2 border-t lg:border-t-0 border-brand-gold/5 pt-4 lg:pt-0 lg:border-l border-brand-gold/15">
              <span className="text-brand-gold text-base font-bold">✓</span>
              <span className="font-cinzel text-[11px] tracking-[0.2em] uppercase font-bold text-brand-ivory">Premium Quality</span>
            </div>
          </div>
        </div>
      </div>

      {/* Core Features Section */}
      <section id="features" className="py-20 bg-gradient-to-b from-brand-black to-brand-gray relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold">
              THE AHLAF EXPERIENCE
            </span>
            <h3 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-widest text-brand-ivory mt-3">
              OUR UNCOMPROMISING COMMITMENT
            </h3>
            <div className="h-[1px] w-20 bg-brand-gold/40 mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1: Premium Quality */}
            <div className="bg-brand-black/60 border border-brand-gold/15 p-8 text-center hover:border-brand-gold/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              <div className="w-12 h-12 bg-brand-gold/5 border border-brand-gold/30 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-brand-gold/15 transition-all">
                <CheckCircle2 className="w-6 h-6 text-brand-gold" />
              </div>
              <h4 className="font-cinzel text-sm font-semibold tracking-widest text-brand-ivory mb-2">
                PREMIUM QUALITY
              </h4>
              <p className="font-sans text-xs text-brand-ivory/60 leading-relaxed font-light">
                Meticulously crafted using organic long-staple cotton, luxury linen, and authentic materials designed to hold pristine shape and luxury texture.
              </p>
            </div>

            {/* Feature 2: Cash on Delivery */}
            <div className="bg-brand-black/60 border border-brand-gold/15 p-8 text-center hover:border-brand-gold/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              <div className="w-12 h-12 bg-brand-gold/5 border border-brand-gold/30 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-brand-gold/15 transition-all">
                <ShieldCheck className="w-6 h-6 text-brand-gold" />
              </div>
              <h4 className="font-cinzel text-sm font-semibold tracking-widest text-brand-ivory mb-2">
                CASH ON DELIVERY
              </h4>
              <p className="font-sans text-xs text-brand-ivory/60 leading-relaxed font-light">
                Shop with complete peace of mind. Inspect your luxury apparel at your doorstep, then complete your payment securely.
              </p>
            </div>

            {/* Feature 3: All Bangladesh Delivery */}
            <div className="bg-brand-black/60 border border-brand-gold/15 p-8 text-center hover:border-brand-gold/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              <div className="w-12 h-12 bg-brand-gold/5 border border-brand-gold/30 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-brand-gold/15 transition-all">
                <Truck className="w-6 h-6 text-brand-gold" />
              </div>
              <h4 className="font-cinzel text-sm font-semibold tracking-widest text-brand-ivory mb-2">
                ALL BANGLADESH DELIVERY
              </h4>
              <p className="font-sans text-xs text-brand-ivory/60 leading-relaxed font-light">
                No location is out of reach. We deliver premium luxury fashion wrapped in moisture-proof packaging directly to your doorstep nationwide.
              </p>
            </div>

            {/* Feature 4: Easy Return */}
            <div className="bg-brand-black/60 border border-brand-gold/15 p-8 text-center hover:border-brand-gold/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-brand-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              <div className="w-12 h-12 bg-brand-gold/5 border border-brand-gold/30 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-brand-gold/15 transition-all">
                <RotateCcw className="w-6 h-6 text-brand-gold" />
              </div>
              <h4 className="font-cinzel text-sm font-semibold tracking-widest text-brand-ivory mb-2">
                EASY RETURN
              </h4>
              <p className="font-sans text-xs text-brand-ivory/60 leading-relaxed font-light">
                Hassle-free, smooth return & exchange policy. Your ultimate shopping satisfaction and perfect fitting is our supreme command.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Official Banner Recreation Section */}
      <section className="py-12 bg-brand-gray border-y border-brand-gold/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-brand-black border border-brand-gold/30 p-8 sm:p-12 md:p-16 overflow-hidden shadow-2xl">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[50%] h-full opacity-10 pointer-events-none select-none">
              <svg className="w-full h-full text-brand-gold" viewBox="0 0 100 100" fill="currentColor">
                <circle cx="90" cy="50" r="30" stroke="currentColor" strokeWidth="0.5" fill="none" />
                <path d="M0,50 L100,50 M50,0 L50,100" stroke="currentColor" strokeWidth="0.5" />
              </svg>
            </div>

            {/* Banner Layout Grid */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Men's Details */}
              <div className="lg:col-span-3 border-r border-brand-gold/15 pr-6 hidden lg:block text-left">
                <span className="font-sans text-[10px] tracking-widest text-brand-gold font-bold uppercase block mb-1">Men's Collection</span>
                <div className="w-8 h-[1px] bg-brand-gold mb-4" />
                <ul className="space-y-3 font-sans text-xs text-brand-ivory/80 font-light tracking-wider">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> T-Shirt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Polo Shirt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Shirt</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Panjabi</li>
                  <li className="text-[10px] text-brand-gold tracking-widest uppercase mt-2 font-medium">And Exquisite Accessories</li>
                </ul>
              </div>

              {/* Center Column: Official Branding */}
              <div className="lg:col-span-6 text-center py-4 flex flex-col items-center">
                <div className="w-16 h-16 border-2 border-brand-gold flex items-center justify-center mb-6 relative rounded-full">
                  <span className="font-cinzel text-xl font-bold tracking-tighter text-brand-gold">AH</span>
                  <div className="absolute -top-3 text-brand-gold">👑</div>
                </div>
                
                <h3 className="font-cinzel text-4xl sm:text-5xl font-extrabold tracking-[0.25em] text-brand-ivory">
                  AHLAF
                </h3>
                
                <div className="flex items-center justify-center gap-3 my-4 w-full">
                  <div className="h-[1px] bg-brand-gold/30 flex-1" />
                  <span className="font-sans text-[10px] tracking-[0.35em] uppercase text-brand-gold font-bold whitespace-nowrap">
                    Premium Fashion For Men & Women
                  </span>
                  <div className="h-[1px] bg-brand-gold/30 flex-1" />
                </div>

                <p className="font-playfair italic text-lg text-brand-gold-light tracking-wide mb-6">
                  "Style That Defines You"
                </p>

                {/* Cover Features Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full border-t border-b border-brand-gold/10 py-6 mb-6">
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-bold text-brand-ivory tracking-wider uppercase block">Premium Quality</span>
                    <span className="text-[9px] text-brand-gold/70 mt-1 uppercase">100% Cotton</span>
                  </div>
                  <div className="flex flex-col items-center border-l border-brand-gold/10">
                    <span className="text-xs font-bold text-brand-ivory tracking-wider uppercase block">Cash On Delivery</span>
                    <span className="text-[9px] text-brand-gold/70 mt-1 uppercase">Safe Shopping</span>
                  </div>
                  <div className="flex flex-col items-center border-l border-brand-gold/10">
                    <span className="text-xs font-bold text-brand-ivory tracking-wider uppercase block">Fast Shipping</span>
                    <span className="text-[9px] text-brand-gold/70 mt-1 uppercase">Doorstep Delivery</span>
                  </div>
                  <div className="flex flex-col items-center border-l border-brand-gold/10">
                    <span className="text-xs font-bold text-brand-ivory tracking-wider uppercase block">Easy Exchange</span>
                    <span className="text-[9px] text-brand-gold/70 mt-1 uppercase">7-Day Exchange</span>
                  </div>
                </div>

                {/* Official Cover Contact Channels */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-sans">
                  <a
                    href="https://m.me/ahlafshop"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-4 py-2 hover:bg-brand-gold hover:text-brand-black transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>m.me/ahlafshop</span>
                  </a>
                  <a
                    href="https://www.facebook.com/ahlafshop"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-4 py-2 hover:bg-brand-gold hover:text-brand-black transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                    <span>facebook.com/ahlafshop</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Women's Details */}
              <div className="lg:col-span-3 border-l border-brand-gold/15 pl-6 hidden lg:block text-left">
                <span className="font-sans text-[10px] tracking-widest text-brand-gold font-bold uppercase block mb-1">Women's Collection</span>
                <div className="w-8 h-[1px] bg-brand-gold mb-4" />
                <ul className="space-y-3 font-sans text-xs text-brand-ivory/80 font-light tracking-wider">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Tops</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Kurti</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Hijab</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-brand-gold" /> Dress</li>
                  <li className="text-[10px] text-brand-gold tracking-widest uppercase mt-2 font-medium">And Modest Outfits</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Masterpiece Showcases: New Arrivals & Best Sellers */}
      <section className="py-24 bg-brand-gray/10 border-t border-brand-gold/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* New Arrival Section */}
          <div className="mb-24" id="new-arrivals">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-brand-gold/10 pb-6">
              <div className="text-left">
                <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold block mb-2">
                  FRESH COUTURE
                </span>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-extrabold tracking-widest text-brand-ivory uppercase">
                  New Arrival Section
                </h3>
              </div>
              <p className="font-sans text-xs text-brand-ivory/50 mt-2 md:mt-0 tracking-widest uppercase font-light">
                Meticulously designed latest masterpieces
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsList.filter(p => p.status !== 'inactive' && p.isNewArrival).slice(0, 4).map(product => {
                const discountPercent = product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <div key={`new-${product.id}`} className="group flex flex-col bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/50 transition-all duration-500 relative">
                    <div onClick={() => setSelectedProduct(product)} className="relative aspect-[3/4] bg-brand-black overflow-hidden mb-4 shrink-0 cursor-pointer">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                      <div className="absolute inset-3 border border-brand-gold/0 group-hover:border-brand-gold/40 transition-all duration-500 pointer-events-none z-10" />
                      <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                        <button onClick={() => setSelectedProduct(product)} className="px-5 py-3 bg-brand-ivory text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold transition-colors cursor-pointer">Quick View</button>
                      </div>
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                        <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">NEW</span>
                        {discountPercent > 0 && (
                          <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">{discountPercent}% OFF</span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="block font-sans text-[9px] tracking-widest uppercase text-brand-gold/70 font-medium mb-1">{product.subcategory}</span>
                        <h4 onClick={() => setSelectedProduct(product)} className="font-cinzel text-sm font-bold tracking-wide text-brand-ivory hover:text-brand-gold cursor-pointer line-clamp-1 mb-2 transition-colors">{product.name}</h4>
                        <div className="flex items-center space-x-1.5 mb-3">
                          <div className="flex text-brand-gold">
                            {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'opacity-25'}`} />)}
                          </div>
                          <span className="font-sans text-[10px] text-brand-ivory/60">({product.reviewsCount})</span>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-brand-gold/10 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-sans text-sm font-bold text-brand-gold">৳{product.price.toLocaleString()}</span>
                          {product.originalPrice > product.price && <span className="font-sans text-[10px] text-brand-ivory/40 line-through">৳{product.originalPrice.toLocaleString()}</span>}
                        </div>
                        <button onClick={() => handleQuickAdd(product)} className="p-2.5 bg-brand-gold/5 text-brand-gold border border-brand-gold/20 hover:bg-brand-gold hover:text-brand-black transition-all duration-300 cursor-pointer"><ShoppingBag className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Best Seller Section */}
          <div className="mb-24" id="best-sellers">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-brand-gold/10 pb-6">
              <div className="text-left">
                <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold block mb-2">
                  CLIENT FAVORITES
                </span>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-extrabold tracking-widest text-brand-ivory uppercase">
                  Best Seller Section
                </h3>
              </div>
              <p className="font-sans text-xs text-brand-ivory/50 mt-2 md:mt-0 tracking-widest uppercase font-light">
                The most desired luxury ensembles of the season
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsList.filter(p => p.status !== 'inactive' && p.isBestSeller).slice(0, 4).map(product => {
                const discountPercent = product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <div key={`best-${product.id}`} className="group flex flex-col bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/50 transition-all duration-500 relative">
                    <div onClick={() => setSelectedProduct(product)} className="relative aspect-[3/4] bg-brand-black overflow-hidden mb-4 shrink-0 cursor-pointer">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                      <div className="absolute inset-3 border border-brand-gold/0 group-hover:border-brand-gold/40 transition-all duration-500 pointer-events-none z-10" />
                      <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                        <button onClick={() => setSelectedProduct(product)} className="px-5 py-3 bg-brand-ivory text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold transition-colors cursor-pointer">Quick View</button>
                      </div>
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                        <span className="px-2 py-0.5 bg-brand-black/95 text-brand-gold text-[9px] font-bold tracking-widest uppercase border border-brand-gold/20">BEST SELLER</span>
                        {discountPercent > 0 && (
                          <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">{discountPercent}% OFF</span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="block font-sans text-[9px] tracking-widest uppercase text-brand-gold/70 font-medium mb-1">{product.subcategory}</span>
                        <h4 onClick={() => setSelectedProduct(product)} className="font-cinzel text-sm font-bold tracking-wide text-brand-ivory hover:text-brand-gold cursor-pointer line-clamp-1 mb-2 transition-colors">{product.name}</h4>
                        <div className="flex items-center space-x-1.5 mb-3">
                          <div className="flex text-brand-gold">
                            {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'opacity-25'}`} />)}
                          </div>
                          <span className="font-sans text-[10px] text-brand-ivory/60">({product.reviewsCount})</span>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-brand-gold/10 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-sans text-sm font-bold text-brand-gold">৳{product.price.toLocaleString()}</span>
                          {product.originalPrice > product.price && <span className="font-sans text-[10px] text-brand-ivory/40 line-through">৳{product.originalPrice.toLocaleString()}</span>}
                        </div>
                        <button onClick={() => handleQuickAdd(product)} className="p-2.5 bg-brand-gold/5 text-brand-gold border border-brand-gold/20 hover:bg-brand-gold hover:text-brand-black transition-all duration-300 cursor-pointer"><ShoppingBag className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Men's Collection Section */}
          <div className="mb-24" id="men">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-brand-gold/10 pb-6">
              <div className="text-left">
                <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold block mb-2">
                  HERITAGE & COMFORT
                </span>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-extrabold tracking-widest text-brand-ivory uppercase">
                  Men's Collection
                </h3>
              </div>
              <p className="font-sans text-xs text-brand-ivory/50 mt-2 md:mt-0 tracking-widest uppercase font-light">
                Exquisite Panjabis, Polo Shirts, and Tees for the modern gentleman
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsList.filter(p => p.status !== 'inactive' && p.category === 'men').slice(0, 4).map(product => {
                const discountPercent = product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <div key={`men-${product.id}`} className="group flex flex-col bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/50 transition-all duration-500 relative">
                    <div onClick={() => setSelectedProduct(product)} className="relative aspect-[3/4] bg-brand-black overflow-hidden mb-4 shrink-0 cursor-pointer">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                      <div className="absolute inset-3 border border-brand-gold/0 group-hover:border-brand-gold/40 transition-all duration-500 pointer-events-none z-10" />
                      <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                        <button onClick={() => setSelectedProduct(product)} className="px-5 py-3 bg-brand-ivory text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold transition-colors cursor-pointer">Quick View</button>
                      </div>
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                        <span className="px-2 py-0.5 bg-brand-black/95 text-brand-gold text-[9px] font-bold tracking-widest uppercase border border-brand-gold/20">MEN'S STYLE</span>
                        {discountPercent > 0 && (
                          <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">{discountPercent}% OFF</span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="block font-sans text-[9px] tracking-widest uppercase text-brand-gold/70 font-medium mb-1">{product.subcategory}</span>
                        <h4 onClick={() => setSelectedProduct(product)} className="font-cinzel text-sm font-bold tracking-wide text-brand-ivory hover:text-brand-gold cursor-pointer line-clamp-1 mb-2 transition-colors">{product.name}</h4>
                        <div className="flex items-center space-x-1.5 mb-3">
                          <div className="flex text-brand-gold">
                            {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'opacity-25'}`} />)}
                          </div>
                          <span className="font-sans text-[10px] text-brand-ivory/60">({product.reviewsCount})</span>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-brand-gold/10 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-sans text-sm font-bold text-brand-gold">৳{product.price.toLocaleString()}</span>
                          {product.originalPrice > product.price && <span className="font-sans text-[10px] text-brand-ivory/40 line-through">৳{product.originalPrice.toLocaleString()}</span>}
                        </div>
                        <button onClick={() => handleQuickAdd(product)} className="p-2.5 bg-brand-gold/5 text-brand-gold border border-brand-gold/20 hover:bg-brand-gold hover:text-brand-black transition-all duration-300 cursor-pointer"><ShoppingBag className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Women's Collection Section */}
          <div className="mb-12" id="women">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-brand-gold/10 pb-6">
              <div className="text-left">
                <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold block mb-2">
                  MODEST GLAMOUR & COUTURE
                </span>
                <h3 className="font-cinzel text-2xl sm:text-3xl font-extrabold tracking-widest text-brand-ivory uppercase">
                  Women's Collection
                </h3>
              </div>
              <p className="font-sans text-xs text-brand-ivory/50 mt-2 md:mt-0 tracking-widest uppercase font-light">
                Graceful Kurtis, Elegant Hijabs, Satin Tops, and Modest Dresses
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsList.filter(p => p.status !== 'inactive' && p.category === 'women').slice(0, 4).map(product => {
                const discountPercent = product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <div key={`women-${product.id}`} className="group flex flex-col bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/50 transition-all duration-500 relative">
                    <div onClick={() => setSelectedProduct(product)} className="relative aspect-[3/4] bg-brand-black overflow-hidden mb-4 shrink-0 cursor-pointer">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                      <div className="absolute inset-3 border border-brand-gold/0 group-hover:border-brand-gold/40 transition-all duration-500 pointer-events-none z-10" />
                      <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                        <button onClick={() => setSelectedProduct(product)} className="px-5 py-3 bg-brand-ivory text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold transition-colors cursor-pointer">Quick View</button>
                      </div>
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                        <span className="px-2 py-0.5 bg-brand-black/95 text-brand-gold text-[9px] font-bold tracking-widest uppercase border border-brand-gold/20">WOMEN'S STYLE</span>
                        {discountPercent > 0 && (
                          <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">{discountPercent}% OFF</span>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="block font-sans text-[9px] tracking-widest uppercase text-brand-gold/70 font-medium mb-1">{product.subcategory}</span>
                        <h4 onClick={() => setSelectedProduct(product)} className="font-cinzel text-sm font-bold tracking-wide text-brand-ivory hover:text-brand-gold cursor-pointer line-clamp-1 mb-2 transition-colors">{product.name}</h4>
                        <div className="flex items-center space-x-1.5 mb-3">
                          <div className="flex text-brand-gold">
                            {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-current' : 'opacity-25'}`} />)}
                          </div>
                          <span className="font-sans text-[10px] text-brand-ivory/60">({product.reviewsCount})</span>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-brand-gold/10 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="font-sans text-sm font-bold text-brand-gold">৳{product.price.toLocaleString()}</span>
                          {product.originalPrice > product.price && <span className="font-sans text-[10px] text-brand-ivory/40 line-through">৳{product.originalPrice.toLocaleString()}</span>}
                        </div>
                        <button onClick={() => handleQuickAdd(product)} className="p-2.5 bg-brand-gold/5 text-brand-gold border border-brand-gold/20 hover:bg-brand-gold hover:text-brand-black transition-all duration-300 cursor-pointer"><ShoppingBag className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>

      {/* Main Interactive Shop Section */}
      <section id="shop-collection" className="py-24 bg-brand-black relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold">
              THE EXCLUSIVE CATALOG
            </span>
            <h3 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-widest text-brand-ivory mt-3">
              BROWSE COUTURE COLLECTIONS
            </h3>
            <div className="h-[1px] w-20 bg-brand-gold/40 mx-auto mt-4" />
          </div>

          {/* Search, Categories & Filters Panel */}
          <div className="bg-brand-gray border border-brand-gold/15 p-6 mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6 rounded-none">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleCategorySelect('all')}
                className={`px-5 py-2.5 font-sans text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-brand-gold text-brand-black font-bold'
                    : 'bg-brand-black text-brand-ivory/80 border border-brand-gold/10 hover:border-brand-gold/45'
                }`}
              >
                All Apparel
              </button>
              <button
                id="filter-men-btn"
                onClick={() => handleCategorySelect('men')}
                className={`px-5 py-2.5 font-sans text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedCategory === 'men'
                    ? 'bg-brand-gold text-brand-black font-bold'
                    : 'bg-brand-black text-brand-ivory/80 border border-brand-gold/10 hover:border-brand-gold/45'
                }`}
              >
                Men's Outfits
              </button>
              <button
                id="filter-women-btn"
                onClick={() => handleCategorySelect('women')}
                className={`px-5 py-2.5 font-sans text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedCategory === 'women'
                    ? 'bg-brand-gold text-brand-black font-bold'
                    : 'bg-brand-black text-brand-ivory/80 border border-brand-gold/10 hover:border-brand-gold/45'
                }`}
              >
                Women's Outfits
              </button>
              <button
                id="filter-kids-btn"
                onClick={() => handleCategorySelect('kids')}
                className={`px-5 py-2.5 font-sans text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedCategory === 'kids'
                    ? 'bg-brand-gold text-brand-black font-bold'
                    : 'bg-brand-black text-brand-ivory/80 border border-brand-gold/10 hover:border-brand-gold/45'
                }`}
              >
                Kids' Collection
              </button>
              <button
                id="filter-accessories-btn"
                onClick={() => handleCategorySelect('accessories')}
                className={`px-5 py-2.5 font-sans text-[11px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedCategory === 'accessories'
                    ? 'bg-brand-gold text-brand-black font-bold'
                    : 'bg-brand-black text-brand-ivory/80 border border-brand-gold/10 hover:border-brand-gold/45'
                }`}
              >
                Accessories
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gold/70" />
              <input
                id="product-search-input"
                type="text"
                placeholder="SEARCH FOR PANJABI, SHIRTS, KURTIS..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3 tracking-widest focus:outline-none focus:border-brand-gold uppercase placeholder:text-brand-ivory/30"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-ivory/50 hover:text-brand-gold text-xs"
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Sort Control */}
            <div className="flex items-center space-x-3">
              <span className="font-sans text-[10px] tracking-widest text-brand-gold-light uppercase whitespace-nowrap">
                SORT BY
              </span>
              <select
                id="product-sort-select"
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-3 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
              >
                <option value="default">Default (Featured)</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Subcategory Pill Filters (Dynamic depending on selected category) */}
          <div className="flex flex-wrap items-center justify-start gap-2 mb-10 pb-6 border-b border-brand-gold/10">
            <span className="font-sans text-[10px] tracking-widest text-brand-gold-light/60 uppercase mr-2">
              Filter By Type:
            </span>
            {availableSubcategories.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-4 py-1.5 font-sans text-[10px] tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                  selectedSubcategory === sub
                    ? 'border-b-2 border-brand-gold text-brand-gold font-bold'
                    : 'text-brand-ivory/60 hover:text-brand-gold'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            <AnimatePresence mode="popLayout">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const discountPercent = Math.round(
                    ((product.originalPrice - product.price) / product.originalPrice) * 100
                  );
                  return (
                    <motion.div
                      layout
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      className="group flex flex-col bg-brand-gray/25 border border-brand-gold/10 p-3 hover:border-brand-gold/50 hover:shadow-[0_0_25px_rgba(197,160,89,0.15)] transition-all duration-500"
                    >
                      {/* Product Image Stage */}
                      <div onClick={() => setSelectedProduct(product)} className="relative aspect-[3/4] bg-brand-black overflow-hidden mb-4 shrink-0 cursor-pointer">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Elegant luxury gold frame revealed on hover */}
                        <div className="absolute inset-3 border border-brand-gold/0 group-hover:border-brand-gold/40 transition-all duration-500 pointer-events-none z-10" />

                        {/* Overlay Actions */}
                        <div className="absolute inset-0 bg-brand-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 z-20">
                          <button
                            onClick={() => setSelectedProduct(product)}
                            className="transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 px-5 py-3 bg-brand-ivory text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold hover:text-brand-black transition-colors rounded-none cursor-pointer"
                          >
                            Quick View
                          </button>
                        </div>

                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                          {discountPercent > 0 && (
                            <span className="px-2 py-0.5 bg-brand-gold text-brand-black text-[9px] font-bold tracking-widest uppercase">
                              {discountPercent}% OFF
                            </span>
                          )}
                          {product.isNewArrival && (
                            <span className="px-2 py-0.5 bg-brand-ivory text-brand-black text-[9px] font-bold tracking-widest uppercase border border-brand-gold/20">
                              NEW
                            </span>
                          )}
                          {product.isBestSeller && (
                            <span className="px-2 py-0.5 bg-brand-black/90 text-brand-gold text-[9px] font-bold tracking-widest uppercase border border-brand-gold/20">
                              BEST SELLER
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Product Content Details */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          {/* Subcategory */}
                          <span className="block font-sans text-[9px] tracking-widest uppercase text-brand-gold/70 font-medium mb-1">
                            {product.subcategory}
                          </span>
                          {/* Name */}
                          <h4
                            onClick={() => setSelectedProduct(product)}
                            className="font-cinzel text-sm font-bold tracking-wide text-brand-ivory hover:text-brand-gold cursor-pointer line-clamp-1 mb-2 transition-colors"
                          >
                            {product.name}
                          </h4>
                          {/* Rating stars */}
                          <div className="flex items-center space-x-1.5 mb-3">
                            <div className="flex text-brand-gold">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < Math.floor(product.rating) ? 'fill-current' : 'opacity-25'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-sans text-[10px] text-brand-ivory/60">
                              ({product.reviewsCount})
                            </span>
                          </div>
                        </div>

                        {/* Price, discount and add to bag */}
                        <div className="pt-3 border-t border-brand-gold/10 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="font-sans text-sm font-bold text-brand-gold">
                              ৳{product.price.toLocaleString()}
                            </span>
                            {product.originalPrice > product.price && (
                              <span className="font-sans text-[10px] text-brand-ivory/40 line-through">
                                ৳{product.originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>

                          <button
                            onClick={() => handleQuickAdd(product)}
                            className="p-2.5 bg-brand-gold/5 text-brand-gold border border-brand-gold/20 hover:bg-brand-gold hover:text-brand-black hover:scale-105 transition-all duration-300 rounded-none cursor-pointer"
                            aria-label="Add to Bag"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-16 bg-brand-gray border border-brand-gold/10">
                  <p className="font-cinzel text-lg tracking-widest text-brand-ivory/80 mb-2">
                    NO APPAREL FOUND
                  </p>
                  <p className="font-sans text-xs text-brand-gold/60 tracking-wider uppercase mb-6">
                    Try adjusting your keyword search or filter selection
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedSubcategory('all');
                      setSearchQuery('');
                    }}
                    className="px-6 py-2.5 border border-brand-gold text-brand-gold font-sans text-xs tracking-widest uppercase hover:bg-brand-gold hover:text-brand-black transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section id="about" className="py-24 bg-brand-gray relative overflow-hidden">
        {/* Editorial Layout */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Story Image Panel */}
            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/5] bg-brand-black border border-brand-gold/30 p-2 relative">
                <img
                  src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=800"
                  alt="AHLAF craftsmanship story"
                  className="w-full h-full object-cover object-center grayscale hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
                {/* Floating caption */}
                <div className="absolute -bottom-6 -right-6 bg-brand-black border border-brand-gold/20 p-4 hidden sm:block max-w-[200px]">
                  <span className="font-cinzel text-xs font-bold text-brand-gold tracking-widest block mb-1">
                    CRAFTED IN BANGLADESH
                  </span>
                  <span className="font-sans text-[9px] text-brand-ivory/60 tracking-wider uppercase block">
                    Authentic heritage loomed for global citizens.
                  </span>
                </div>
              </div>
            </div>

            {/* Story Content Panel */}
            <div className="lg:col-span-7 lg:pl-8 text-left">
              <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold block mb-4">
                OUR HERITAGE & JOURNEY
              </span>
              <h3 className="font-cinzel text-3xl sm:text-4xl font-extrabold tracking-widest text-brand-ivory mb-6 leading-tight">
                TRANSFORMING SHOPPING INTO AN EXPERIENCE
              </h3>
              <div className="w-16 h-[1px] bg-brand-gold mb-8" />
              
              <div className="space-y-6 font-sans text-xs sm:text-sm text-brand-ivory/80 leading-relaxed font-light tracking-wide">
                <p>
                  <strong className="text-brand-gold font-semibold">AHLAF</strong> is a premier premium Bangladeshi fashion house dedicated to redefining the modern aesthetic. Our core brand ethos centers around quality, refinement, and sophisticated simplicity—creating styles that act as a personal definition of who you are.
                </p>
                <p>
                  Every piece of attire in the AHLAF catalog begins its journey at the looms of master craftsmen. We carefully select premium organic yarns, heavy linen, double-knit combed cottons, and rich silk georgette, ensuring optimal drape, exceptional breathability, and luxurious comfort tailored specifically for our climates.
                </p>
                <p>
                  By incorporating traditional hand-embellished details with contemporary minimal cuts, we preserve our deep artisan heritage while providing functional, world-class high fashion. For us, fashion is not just clothing; it is a ritual, an expression of identity, and an experience we are honored to curate for you.
                </p>
              </div>

              {/* Monogram stamp */}
              <div className="flex items-center space-x-4 mt-10">
                <div className="w-12 h-12 border border-brand-gold/30 rounded-full flex items-center justify-center text-brand-gold font-cinzel text-xs">
                  AH
                </div>
                <div>
                  <span className="block font-cinzel text-xs text-brand-ivory tracking-widest font-bold uppercase">
                    AHLAF Luxury Division
                  </span>
                  <span className="block font-sans text-[9px] text-brand-gold/60 tracking-wider uppercase mt-0.5">
                    100% Original Craftsmanship
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials & Review Addition Section */}
      <section id="testimonials" className="py-24 bg-brand-black relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold">
              THE CONNOISSEURS
            </span>
            <h3 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-widest text-brand-ivory mt-3">
              WHAT OUR VALUED CLIENTS SAY
            </h3>
            <div className="h-[1px] w-20 bg-brand-gold/40 mx-auto mt-4" />
          </div>

          {/* Testimonial Cards Slider/Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {reviewsList.map((review) => (
              <div
                key={review.id}
                className="bg-brand-gray border border-brand-gold/10 p-6 flex flex-col justify-between hover:border-brand-gold/30 transition-colors"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex text-brand-gold mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating ? 'fill-current' : 'opacity-20'
                        }`}
                      />
                    ))}
                  </div>
                  {/* Comment */}
                  <p className="font-sans text-xs text-brand-ivory/80 leading-relaxed font-light italic mb-6">
                    "{review.comment}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="pt-4 border-t border-brand-gold/5 flex items-center justify-between">
                  <div>
                    <h5 className="font-cinzel text-xs font-bold text-brand-ivory tracking-wide">
                      {review.name}
                    </h5>
                    <span className="font-sans text-[10px] text-brand-gold-light/60">
                      {review.location}
                    </span>
                  </div>
                  <div className="text-[9px] font-sans text-brand-ivory/30">
                    {review.date}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* User Review Submission Sub-Section */}
          <div className="max-w-2xl mx-auto bg-brand-gray border border-brand-gold/15 p-8">
            <div className="text-center mb-8">
              <span className="font-sans text-[9px] tracking-widest text-brand-gold font-semibold uppercase">
                SHARE YOUR EXPERIENCE
              </span>
              <h4 className="font-cinzel text-lg font-bold tracking-widest text-brand-ivory mt-2">
                SUBMIT A CLIENT REVIEW
              </h4>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold/80 font-medium mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Junaed Hossain"
                    value={newReviewName}
                    onChange={(e) => setNewReviewName(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold/80 font-medium mb-2">
                    Rating
                  </label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                    <option value={3}>⭐⭐⭐ (3 Stars)</option>
                    <option value={2}>⭐⭐ (2 Stars)</option>
                    <option value={1}>⭐ (1 Star)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold/80 font-medium mb-2">
                  Review Comment
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tell others about the fabric quality, fitting, and overall service..."
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 rounded-none cursor-pointer"
              >
                Submit Client Review
              </button>

              {reviewSuccess && (
                <p className="text-emerald-500 font-sans text-xs text-center mt-3 animate-pulse">
                  ✓ Review submitted successfully! Thank you for sharing your experience.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Special Offer Banner Section */}
      <section className="py-20 bg-gradient-to-r from-brand-black via-brand-gray to-brand-black border-y border-brand-gold/15 relative overflow-hidden">
        {/* Floating background graphic */}
        <div className="absolute top-1/2 left-10 -translate-y-1/2 font-cinzel text-9xl font-black text-brand-gold/5 pointer-events-none select-none">
          15% OFF
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 flex flex-col items-center">
          <div className="w-12 h-12 border border-brand-gold/30 rounded-full flex items-center justify-center text-brand-gold mb-6 animate-bounce">
            <Gift className="w-5 h-5" />
          </div>
          
          <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold mb-2">
            EXCLUSIVE FIRST ORDER OFFER
          </span>
          <h3 className="font-cinzel text-3xl sm:text-4xl md:text-5xl font-black tracking-widest text-brand-ivory mb-4">
            GET 15% OFF ON YOUR FIRST ORDER
          </h3>
          <p className="font-sans text-xs sm:text-sm text-brand-ivory/70 max-w-xl font-light tracking-wide leading-relaxed mb-8">
            Join the premium AHLAF shopping community today. Enter code <strong className="text-brand-gold">AHLAF15</strong> in your cart drawer checkout to deduct 15% off your entire first shopping bag.
          </p>

          {/* Copyable code card */}
          <div className="flex items-center border border-brand-gold/40 p-1.5 bg-brand-black max-w-md w-full">
            <span className="font-mono text-base font-bold text-brand-gold px-6 py-2 select-all tracking-widest uppercase">
              AHLAF15
            </span>
            <button
              onClick={handleCopyCoupon}
              className={`flex-1 font-sans text-[10px] tracking-widest uppercase font-semibold px-4 py-3.5 transition-colors cursor-pointer ${
                copiedCoupon
                  ? 'bg-emerald-600 text-white'
                  : 'bg-brand-gold text-brand-black hover:bg-brand-gold-dark'
              }`}
            >
              {copiedCoupon ? 'Copied Code!' : 'Copy Code'}
            </button>
          </div>
          
          <span className="font-sans text-[9px] text-brand-gold/50 tracking-widest uppercase mt-3">
            *Offer applicable once per user. Eligible across all premium items.
          </span>
        </div>
      </section>

      {/* Newsletter Signup Section */}
      <section className="py-24 bg-brand-black text-center relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          <span className="font-sans text-[10px] tracking-[0.45em] uppercase text-brand-gold font-bold mb-3">
            STAY ENLIGHTENED
          </span>
          <h3 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-widest text-brand-ivory mb-6">
            JOIN THE AHLAF FASHION COMMUNITY
          </h3>
          <p className="font-sans text-xs sm:text-sm text-brand-ivory/60 max-w-lg mb-8 leading-relaxed font-light tracking-wide">
            Subscribe to receive exclusive access to private capsule drops, heritage restocks, custom seasonal guides, and VIP-only client events. No spam, only luxury.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row w-full max-w-md gap-3">
            <input
              id="newsletter-email-input"
              type="email"
              required
              placeholder="ENTER YOUR EMAIL FOR GOLD PRIVILEGES"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 bg-brand-gray border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-widest uppercase focus:outline-none focus:border-brand-gold placeholder:text-brand-ivory/30"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-colors duration-300 rounded-none cursor-pointer"
            >
              Subscribe
            </button>
          </form>

          {newsletterSubscribed && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-emerald-500 font-sans text-xs mt-4 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Welcome to the community! Your VIP privilege instructions have been dispatched.</span>
            </motion.p>
          )}
        </div>
      </section>
        </>
      )}

      {/* Footer Section */}
      <footer id="contact" className="bg-brand-black border-t border-brand-gold/15 pt-20 pb-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-16">
            
            {/* Column 1: Core Branding */}
            <div className="md:col-span-4 space-y-6">
              <div className="flex items-center space-x-3.5">
                <svg className="w-12 h-12 text-brand-gold shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                  <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
                  <text x="50" y="73" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="22" fontWeight="bold" fill="currentColor">AH</text>
                </svg>
                <div className="flex flex-col">
                  <span className="font-cinzel text-2xl font-bold tracking-widest text-brand-ivory">AHLAF</span>
                  <span className="font-sans text-[7px] tracking-[0.25em] uppercase text-brand-gold font-semibold mt-0.5">
                    Style That Defines You
                  </span>
                </div>
              </div>
              <p className="font-sans text-xs text-brand-ivory/50 leading-relaxed font-light">
                AHLAF is a premium Bangladeshi fashion brand dedicated to crafting timeless elegance, luxury heritage clothing, and contemporary modest wears.
              </p>
              
              {/* Delivery warning badge */}
              <div className="inline-flex items-center space-x-2 bg-brand-gold/5 border border-brand-gold/20 px-3 py-1.5 text-brand-gold text-[10px] tracking-widest uppercase font-semibold">
                <Truck className="w-3.5 h-3.5" />
                <span>ALL BANGLADESH DELIVERY APPROVED</span>
              </div>
            </div>

            {/* Column 2: Shopping Menus */}
            <div className="md:col-span-2 space-y-4">
              <h5 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">
                Men's Catalog
              </h5>
              <ul className="space-y-2.5 font-sans text-xs text-brand-ivory/60 font-light">
                <li><button onClick={() => { handleCategorySelect('men'); setSelectedSubcategory('panjabi'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Heritage Panjabi</button></li>
                <li><button onClick={() => { handleCategorySelect('men'); setSelectedSubcategory('shirt'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Luxury Shirt</button></li>
                <li><button onClick={() => { handleCategorySelect('men'); setSelectedSubcategory('polo'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Premium Polo</button></li>
                <li><button onClick={() => { handleCategorySelect('men'); setSelectedSubcategory('t-shirt'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Signature Tee</button></li>
              </ul>
            </div>

            {/* Column 3: Women's Menus */}
            <div className="md:col-span-2 space-y-4">
              <h5 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">
                Women's Catalog
              </h5>
              <ul className="space-y-2.5 font-sans text-xs text-brand-ivory/60 font-light">
                <li><button onClick={() => { handleCategorySelect('women'); setSelectedSubcategory('dress'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Golden Hour Dress</button></li>
                <li><button onClick={() => { handleCategorySelect('women'); setSelectedSubcategory('kurti'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Handloom Kurti</button></li>
                <li><button onClick={() => { handleCategorySelect('women'); setSelectedSubcategory('hijab'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Chiffon Hijab</button></li>
                <li><button onClick={() => { handleCategorySelect('women'); setSelectedSubcategory('tops'); handleScrollToSection('shop-collection'); }} className="hover:text-brand-gold transition-colors text-left">Aurora Satin Top</button></li>
              </ul>
            </div>

            {/* Column 4: Contact & Social Info */}
            <div className="md:col-span-4 space-y-6">
              <h5 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold uppercase">
                Official Liaison
              </h5>
              <div className="space-y-4 font-sans text-xs text-brand-ivory/60 font-light leading-relaxed">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                  <span>Gulshan-2 Circle, Dhaka 1212, Bangladesh</span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                  <span>+880 1307 209244 (Liaison & Support)</span>
                </p>
                
                {/* Social Badges */}
                <div className="pt-2 flex items-center space-x-3">
                  <a
                    href="https://www.facebook.com/ahlafshop"
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 border border-brand-gold/20 rounded-full flex items-center justify-center text-brand-ivory hover:text-brand-gold hover:border-brand-gold/60 transition-all cursor-pointer animate-pulse"
                    aria-label="Facebook Page"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a
                    href="https://m.me/ahlafshop"
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 border border-brand-gold/20 rounded-full flex items-center justify-center text-brand-ivory hover:text-brand-gold hover:border-brand-gold/60 transition-all cursor-pointer"
                    aria-label="Facebook Messenger"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </a>
                  <a
                    href="https://wa.me/8801307209244"
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 border border-brand-gold/20 rounded-full flex items-center justify-center text-brand-ivory hover:text-brand-gold hover:border-brand-gold/60 transition-all cursor-pointer"
                    aria-label="WhatsApp liaison"
                  >
                    {/* Phone/WhatsApp representation */}
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Core Footer legal info */}
          <div className="pt-8 border-t border-brand-gold/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-sans text-[10px] text-brand-ivory/40 tracking-wider">
              &copy; {new Date().getFullYear()} AHLAF. All Rights Reserved. Styled with gold standard in Bangladesh.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-[10px] text-brand-ivory/40 tracking-widest uppercase">
              <button onClick={() => navigateTo('/admin')} className="text-brand-gold/80 hover:text-brand-gold transition-colors cursor-pointer font-bold">Admin Portal</button>
              <span className="hidden sm:inline">|</span>
              <button className="hover:text-brand-gold transition-colors cursor-pointer">Privacy Policy</button>
              <span className="hidden sm:inline">|</span>
              <button className="hover:text-brand-gold transition-colors cursor-pointer">Terms & Conditions</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Slide-out Cart Drawer Overlay */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        navigateTo={navigateTo}
      />

      {/* Product Details Modal Overlay */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Button */}
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="fixed bottom-6 right-6 z-40 flex items-center"
      >
        <a
          href="https://wa.me/8801307209244"
          target="_blank"
          rel="noreferrer"
          className="flex items-center space-x-2 bg-brand-black/95 hover:bg-brand-gold border-2 border-brand-gold text-brand-gold hover:text-brand-black px-4 py-2.5 shadow-2xl transition-all duration-300 group rounded-none"
        >
          <svg className="w-4 h-4 shrink-0 transition-transform group-hover:rotate-12 duration-300" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.003 2c-5.524 0-10 4.48-10 10 0 1.956.57 3.777 1.554 5.316L2 22l4.81-1.488c1.5.885 3.243 1.398 5.105 1.398 5.524 0 10-4.48 10-10s-4.476-10-10-10zm.014 18c-1.631 0-3.155-.465-4.453-1.265l-.32-.197-2.943.91.923-2.825-.218-.344A7.954 7.954 0 014.01 12c0-4.417 3.593-8 8.007-8s8.007 3.583 8.007 8-3.593 8-8.007 8zm4.39-5.748c-.24-.12-1.423-.703-1.644-.783-.22-.08-.38-.12-.54.12-.16.24-.62.783-.76.943-.14.16-.28.18-.52.06a6.561 6.561 0 01-1.928-1.191 7.234 7.234 0 01-1.332-1.66c-.14-.24-.015-.37.106-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.195-.47-.393-.407-.54-.415-.14-.007-.3-.008-.46-.008s-.42.06-.64.3c-.22.24-.84.82-.84 2s1.5 2.41 1.71 2.7c.21.29 2.112 3.224 5.117 4.526.714.31 1.272.495 1.708.634.717.228 1.37.196 1.886.119.576-.086 1.423-.58 1.624-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/>
          </svg>
          <span className="font-sans text-[11px] tracking-widest uppercase font-bold">
            Order on WhatsApp
          </span>
        </a>
      </motion.div>

      {/* Floating Premium Toast Notification */}
      <AnimatePresence>
        {toastNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 bg-brand-black border border-brand-gold text-brand-ivory px-6 py-4 shadow-2xl flex items-center space-x-3 rounded-none font-sans text-xs tracking-wider uppercase"
          >
            <div className="w-2 h-2 rounded-full bg-brand-gold animate-ping" />
            <span>{toastNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
}
