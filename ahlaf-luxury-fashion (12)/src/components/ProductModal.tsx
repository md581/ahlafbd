import React, { useState, useEffect } from 'react';
import { X, Star, Shield, Truck, Sparkles, Check, ShoppingBag, RotateCcw, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, size: string, color?: string) => void;
}

export default function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  if (!product) return null;

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Free Size');
  const [selectedColor, setSelectedColor] = useState(product.colors && product.colors.length > 0 ? product.colors[0] : '');
  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Sync state when product ID changes
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Free Size');
      setSelectedColor(product.colors && product.colors.length > 0 ? product.colors[0] : '');
      setActiveImage(product.image);
      setQuantity(1);
    }
  }, [product.id, product.image, product.colors]);

  // Advanced states for Phase 5 Upgrade
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState(false);

  // Auto-clear alert message
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => {
        setAlertMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  // Load active customer name for prefilling review author
  useEffect(() => {
    const activeSaved = localStorage.getItem('ahlaf_active_customer');
    if (activeSaved) {
      try {
        const active = JSON.parse(activeSaved);
        if (active && active.name) {
          setNameInput(active.name);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Load all products and sync with custom events
  useEffect(() => {
    const loadAllProducts = () => {
      const productsStr = localStorage.getItem('ahlaf_products');
      if (productsStr) {
        try {
          setAllProducts(JSON.parse(productsStr));
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadAllProducts();
    window.addEventListener('ahlaf_products_updated', loadAllProducts);
    return () => window.removeEventListener('ahlaf_products_updated', loadAllProducts);
  }, [product.id]);

  // Manage Recently Viewed list (save current product ID)
  useEffect(() => {
    const stored = localStorage.getItem('ahlaf_recently_viewed');
    let list: string[] = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }
    }
    // Filter out current product, add it to front
    list = [product.id, ...list.filter(id => id !== product.id)];
    // Keep only last 8 recently viewed
    localStorage.setItem('ahlaf_recently_viewed', JSON.stringify(list.slice(0, 8)));
    // Dispatch custom event to sync other components
    window.dispatchEvent(new Event('ahlaf_recently_viewed_updated'));
  }, [product.id]);

  // Load Recently Viewed list from storage
  useEffect(() => {
    const loadRecentlyViewed = () => {
      const stored = localStorage.getItem('ahlaf_recently_viewed');
      if (stored) {
        try {
          setRecentlyViewedIds(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    };
    loadRecentlyViewed();
    window.addEventListener('ahlaf_recently_viewed_updated', loadRecentlyViewed);
    return () => window.removeEventListener('ahlaf_recently_viewed_updated', loadRecentlyViewed);
  }, [product.id]);

  // Load Reviews list
  useEffect(() => {
    const loadReviews = () => {
      const savedReviews = localStorage.getItem('ahlaf_reviews');
      let parsedReviews: any[] = [];
      if (savedReviews) {
        try {
          parsedReviews = JSON.parse(savedReviews);
        } catch (e) {
          console.error(e);
        }
      } else {
        // Seed default reviews
        parsedReviews = [
          {
            id: 'rev-1',
            productId: '1',
            customerName: 'Aria Rahman',
            rating: 5,
            comment: 'The quality of the fabric is unmatched. Fits perfectly and has a premium luxury feel.',
            date: '2026-06-15'
          },
          {
            id: 'rev-2',
            productId: '1',
            customerName: 'Zayan Khan',
            rating: 4,
            comment: 'Very elegant design. Delivered fast and beautifully packaged in AHLAF luxury boxes.',
            date: '2026-06-18'
          },
          {
            id: 'rev-3',
            productId: '2',
            customerName: 'Farhana Ahmed',
            rating: 5,
            comment: 'Stunning colors! This has become my favorite outfit for special events. Highly recommend.',
            date: '2026-06-20'
          },
          {
            id: 'rev-4',
            productId: '3',
            customerName: 'Tahsin Chowdhury',
            rating: 5,
            comment: 'Incredibly soft fabric and very clean stitching. A true work of art.',
            date: '2026-06-21'
          }
        ];
        localStorage.setItem('ahlaf_reviews', JSON.stringify(parsedReviews));
      }
      setReviews(parsedReviews.filter(r => r.productId === product.id));
    };

    loadReviews();
    window.addEventListener('ahlaf_reviews_updated', loadReviews);
    return () => window.removeEventListener('ahlaf_reviews_updated', loadReviews);
  }, [product.id]);

  useEffect(() => {
    const checkSaved = () => {
      const activeSaved = localStorage.getItem('ahlaf_active_customer');
      if (activeSaved) {
        try {
          const active = JSON.parse(activeSaved);
          if (active && active.savedProducts) {
            setIsSaved(active.savedProducts.includes(product.id));
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }

      // Guest wishlist fallback
      const guestSaved = localStorage.getItem('ahlaf_guest_wishlist');
      if (guestSaved) {
        try {
          const guestList = JSON.parse(guestSaved);
          if (Array.isArray(guestList)) {
            setIsSaved(guestList.includes(product.id));
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      setIsSaved(false);
    };
    checkSaved();
    window.addEventListener('storage', checkSaved);
    window.addEventListener('ahlaf_active_customer_updated', checkSaved);
    window.addEventListener('ahlaf_guest_wishlist_updated', checkSaved);
    return () => {
      window.removeEventListener('storage', checkSaved);
      window.removeEventListener('ahlaf_active_customer_updated', checkSaved);
      window.removeEventListener('ahlaf_guest_wishlist_updated', checkSaved);
    };
  }, [product.id]);

  const handleToggleSave = () => {
    const activeSaved = localStorage.getItem('ahlaf_active_customer');
    if (!activeSaved) {
      // Toggle guest wishlist
      try {
        const guestSaved = localStorage.getItem('ahlaf_guest_wishlist');
        let guestList: string[] = [];
        if (guestSaved) {
          guestList = JSON.parse(guestSaved);
        }
        if (guestList.includes(product.id)) {
          guestList = guestList.filter(id => id !== product.id);
          setIsSaved(false);
          window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Removed from Wishlist' } }));
        } else {
          guestList = [...guestList, product.id];
          setIsSaved(true);
          window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Added to Wishlist!' } }));
        }
        localStorage.setItem('ahlaf_guest_wishlist', JSON.stringify(guestList));
        window.dispatchEvent(new Event('ahlaf_guest_wishlist_updated'));
      } catch (e) {
        console.error(e);
      }
      return;
    }

    try {
      const active = JSON.parse(activeSaved);
      if (active) {
        let updatedSaved = active.savedProducts || [];
        if (updatedSaved.includes(product.id)) {
          updatedSaved = updatedSaved.filter((id: string) => id !== product.id);
          setIsSaved(false);
          window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Removed from Wishlist' } }));
        } else {
          updatedSaved = [...updatedSaved, product.id];
          setIsSaved(true);
          window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Added to Wishlist!' } }));
        }

        const updatedActive = { ...active, savedProducts: updatedSaved };
        localStorage.setItem('ahlaf_active_customer', JSON.stringify(updatedActive));

        // Sync with global customers list
        const savedCustomers = localStorage.getItem('ahlaf_customers');
        if (savedCustomers) {
          const customers = JSON.parse(savedCustomers);
          const updatedCustomers = customers.map((c: any) =>
            c.customerId === active.customerId ? { ...c, savedProducts: updatedSaved } : c
          );
          localStorage.setItem('ahlaf_customers', JSON.stringify(updatedCustomers));
        }

        window.dispatchEvent(new Event('ahlaf_active_customer_updated'));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const reviewerName = nameInput.trim() || 'Anonymous Patron';
    const newReview = {
      id: 'rev-' + Date.now(),
      productId: product.id,
      customerName: reviewerName,
      rating: ratingInput,
      comment: commentInput.trim(),
      date: new Date().toISOString().split('T')[0]
    };

    try {
      const savedReviews = localStorage.getItem('ahlaf_reviews');
      let allReviews: any[] = [];
      if (savedReviews) {
        allReviews = JSON.parse(savedReviews);
      }
      allReviews.push(newReview);
      localStorage.setItem('ahlaf_reviews', JSON.stringify(allReviews));

      // Calculate new ratings and reviews count for this product
      const currentProductReviews = allReviews.filter(r => r.productId === product.id);
      const totalReviews = currentProductReviews.length;
      const avgRating = parseFloat((currentProductReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1));

      // Update the product list in local storage
      const productsStr = localStorage.getItem('ahlaf_products');
      if (productsStr) {
        const productsList: Product[] = JSON.parse(productsStr);
        const updatedList = productsList.map(p => {
          if (p.id === product.id) {
            return {
              ...p,
              rating: avgRating,
              reviewsCount: totalReviews
            };
          }
          return p;
        });
        localStorage.setItem('ahlaf_products', JSON.stringify(updatedList));
      }

      // Dispatch events to refresh
      window.dispatchEvent(new Event('ahlaf_reviews_updated'));
      window.dispatchEvent(new Event('ahlaf_products_updated'));
      window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Review Submitted Successfully!' } }));

      // Reset inputs
      setCommentInput('');
      setReviewSubmitSuccess(true);
      setTimeout(() => setReviewSubmitSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Find the live state for rating/reviews
  const liveProduct = allProducts.find(p => p.id === product.id) || product;

  // Calculate discount percentage
  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  // Dynamically compute related products
  const relatedProducts = allProducts
    .filter(p => {
      if (p.id === product.id) return false;
      if (product.relatedProducts && product.relatedProducts.includes(p.id)) return true;
      return p.category === product.category;
    })
    .slice(0, 4);

  // Dynamically compute recently viewed products
  const recentlyViewedProducts = recentlyViewedIds
    .map(id => allProducts.find(p => p.id === id))
    .filter((p): p is Product => !!p && p.id !== product.id)
    .slice(0, 4);

  const allImages = [product.image, ...(product.images || []), ...(product.galleryImages || [])].filter(Boolean);

  const handleAdd = () => {
    onAddToCart(product, quantity, selectedSize, selectedColor);
    setIsAdded(true);
    window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Product Added to Bag!' } }));
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  const handleBuyNow = () => {
    onAddToCart(product, quantity, selectedSize, selectedColor);
    window.dispatchEvent(new Event('ahlaf_open_checkout'));
    window.dispatchEvent(new Event('ahlaf_open_cart'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-brand-black/90"
      />

      {/* Content Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="relative w-full max-w-4xl bg-brand-gray border border-brand-gold/20 overflow-hidden shadow-2xl z-[100] max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-brand-ivory/80 hover:text-brand-gold bg-brand-black/50 hover:bg-brand-black transition-all rounded-full focus:outline-none"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {alertMessage && (
          <div className="bg-brand-gold/10 border-b border-brand-gold/30 text-brand-gold text-center py-3 px-10 font-sans text-xs font-semibold tracking-wider animate-pulse relative z-10 flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-ping" />
            <span>{alertMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image Section with Gallery */}
          <div className="flex flex-col bg-brand-black">
            <div className="relative flex-1 flex items-center justify-center min-h-[350px] md:min-h-[420px] bg-brand-black">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover object-center max-h-[500px] transition-all duration-300"
                referrerPolicy="no-referrer"
              />
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {discountPercent > 0 && (
                  <span className="px-3 py-1 bg-brand-gold text-brand-black text-[10px] font-bold tracking-widest uppercase">
                    {discountPercent}% OFF
                  </span>
                )}
                {product.isNewArrival && (
                  <span className="px-3 py-1 bg-brand-ivory text-brand-black text-[10px] font-bold tracking-widest uppercase border border-brand-gold/30">
                    New Arrival
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="px-3 py-1 bg-brand-black/80 text-brand-gold text-[10px] font-bold tracking-widest uppercase border border-brand-gold/30">
                    Best Seller
                  </span>
                )}
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-2 p-3 bg-brand-black/80 overflow-x-auto border-t border-brand-gold/10">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-14 h-18 bg-brand-gray border shrink-0 overflow-hidden cursor-pointer transition-all ${
                      activeImage === img ? 'border-brand-gold scale-105 shadow-md' : 'border-brand-gold/20 hover:border-brand-gold/60'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover object-center" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info Section */}
          <div className="p-6 sm:p-8 flex flex-col justify-between bg-brand-black/40">
            <div>
              {/* Category Breadcrumb & SKU Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-widest uppercase text-brand-gold font-medium mb-2 pb-2 border-b border-brand-gold/10">
                <div className="flex items-center space-x-2">
                  <span>{product.category}</span>
                  <span>/</span>
                  <span>{product.subcategory}</span>
                </div>
                {product.sku && (
                  <span className="font-mono text-[9px] bg-brand-black border border-brand-gold/30 px-2 py-0.5 text-brand-ivory/80">
                    SKU: {product.sku}
                  </span>
                )}
              </div>

              {/* Title */}
              <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-brand-ivory tracking-wide leading-tight mb-3">
                {product.name}
              </h2>

              {/* Rating */}
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex text-brand-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(liveProduct.rating) ? 'fill-current' : 'opacity-30'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-sans text-xs text-brand-gold font-medium">{liveProduct.rating}</span>
                <span className="text-brand-ivory/40 text-xs">|</span>
                <span className="font-sans text-xs text-brand-ivory/60">({liveProduct.reviewsCount} reviews)</span>
              </div>

              {/* Pricing & Stock Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-brand-gold/10">
                <div className="flex items-baseline space-x-3">
                  <span className="font-sans text-2xl font-bold text-brand-gold">
                    ৳{product.price.toLocaleString()}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="font-sans text-sm text-brand-ivory/40 line-through">
                      ৳{product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${(!product.stock || product.stock > 5) ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`}></span>
                  <span className="font-mono text-[9px] tracking-widest uppercase text-brand-gold/80 font-bold">
                    {product.stock !== undefined 
                      ? product.stock > 0 
                        ? `${product.stock} IN STOCK` 
                        : 'OUT OF STOCK'
                      : 'IN STOCK'
                    }
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="font-sans text-xs text-brand-ivory/80 leading-relaxed mb-6 font-light">
                {product.description}
              </p>

              {/* Color Selection */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <span className="block font-sans text-[11px] tracking-widest uppercase text-brand-gold-light mb-3 font-semibold">
                    Available Colors
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 font-sans text-xs border uppercase tracking-widest transition-all duration-200 cursor-pointer ${
                          selectedColor === color
                            ? 'border-brand-gold bg-brand-gold text-brand-black font-bold'
                            : 'border-brand-ivory/20 text-brand-ivory hover:border-brand-gold/50 bg-brand-black/20'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              <div className="mb-6">
                <span className="block font-sans text-[11px] tracking-widest uppercase text-brand-gold-light mb-3 font-semibold">
                  Select Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-[44px] flex items-center justify-center font-sans text-xs border uppercase tracking-widest transition-all duration-200 cursor-pointer ${
                        selectedSize === size
                          ? 'border-brand-gold bg-brand-gold text-brand-black font-bold'
                          : 'border-brand-ivory/20 text-brand-ivory hover:border-brand-gold/50 bg-brand-black/20'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Selection */}
              <div className="mb-8">
                <span className="block font-sans text-[11px] tracking-widest uppercase text-brand-gold-light mb-3 font-semibold">
                  Quantity
                </span>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center border border-brand-ivory/20 bg-brand-black">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-brand-ivory hover:text-brand-gold transition-colors focus:outline-none cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-sans text-xs font-semibold text-brand-ivory select-none">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-brand-ivory hover:text-brand-gold transition-colors focus:outline-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAdd}
                disabled={isAdded || (product.stock !== undefined && product.stock <= 0)}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-4 font-sans text-[11px] tracking-widest uppercase font-bold border transition-all duration-300 rounded-none cursor-pointer ${
                  isAdded
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : product.stock !== undefined && product.stock <= 0
                    ? 'bg-brand-gray border-brand-gold/10 text-brand-ivory/40 cursor-not-allowed'
                    : 'bg-transparent border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-brand-black'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added To Bag</span>
                  </>
                ) : product.stock !== undefined && product.stock <= 0 ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add To Bag</span>
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock !== undefined && product.stock <= 0}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-4 font-sans text-[11px] tracking-widest uppercase font-bold border border-brand-gold transition-all duration-300 rounded-none cursor-pointer ${
                  product.stock !== undefined && product.stock <= 0
                    ? 'bg-brand-gray border-brand-gold/10 text-brand-ivory/40 cursor-not-allowed'
                    : 'bg-brand-gold text-brand-black hover:bg-transparent hover:text-brand-gold gold-button-glow'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Buy Now</span>
              </button>

              <button
                onClick={handleToggleSave}
                className={`w-14 h-14 flex items-center justify-center border transition-all duration-300 cursor-pointer shrink-0 ${
                  isSaved
                    ? 'bg-red-950/40 border-red-500/50 text-red-400'
                    : 'border-brand-gold/30 text-brand-gold hover:border-brand-gold bg-brand-black/20'
                }`}
                title={isSaved ? "Remove from Favorites" : "Save to Favorites"}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

              {/* Confidence badges */}
              <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-brand-gold/15 text-brand-ivory/80">
                <div className="flex flex-col items-center justify-center p-2 bg-brand-black/20 border border-brand-gold/10 text-center">
                  <Shield className="w-4 h-4 text-brand-gold mb-1" />
                  <span className="font-sans text-[9px] tracking-widest uppercase font-bold text-brand-ivory">Cash On Delivery</span>
                  <span className="font-sans text-[7px] text-brand-gold/60 mt-0.5 uppercase tracking-wide">Safe Pay</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2 bg-brand-black/20 border border-brand-gold/10 text-center">
                  <Truck className="w-4 h-4 text-brand-gold mb-1" />
                  <span className="font-sans text-[9px] tracking-widest uppercase font-bold text-brand-ivory">All Bangladesh</span>
                  <span className="font-sans text-[7px] text-brand-gold/60 mt-0.5 uppercase tracking-wide">Home Delivery</span>
                </div>
                <div className="flex flex-col items-center justify-center p-2 bg-brand-black/20 border border-brand-gold/10 text-center">
                  <RotateCcw className="w-4 h-4 text-brand-gold mb-1" />
                  <span className="font-sans text-[9px] tracking-widest uppercase font-bold text-brand-ivory">Easy Return</span>
                  <span className="font-sans text-[7px] text-brand-gold/60 mt-0.5 uppercase tracking-wide">7-Day Exchange</span>
                </div>
              </div>
            </div>
          </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-brand-gold/10 p-6 sm:p-8 bg-brand-black/20">
            <h3 className="font-cinzel text-base font-bold text-brand-gold tracking-widest uppercase mb-6 flex items-center justify-between">
              <span>Related Masterpieces</span>
              <span className="w-12 h-[1px] bg-brand-gold/30"></span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.map(p => {
                const discPercent = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product: p } }));
                    }}
                    className="group cursor-pointer bg-brand-black border border-brand-gold/10 hover:border-brand-gold/40 transition-all duration-300 p-2 text-center relative flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[3/4] overflow-hidden mb-3 bg-brand-black/40">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        {discPercent > 0 && (
                          <span className="absolute top-2 left-2 bg-brand-gold text-brand-black text-[8px] font-bold px-1.5 py-0.5 tracking-wider uppercase">
                            {discPercent}% OFF
                          </span>
                        )}
                      </div>
                      <h4 className="font-cinzel text-[11px] font-medium text-brand-ivory tracking-wide truncate mb-1 px-1">
                        {p.name}
                      </h4>
                    </div>
                    <div className="mt-2">
                      <span className="font-sans text-[11px] text-brand-gold font-bold">
                        ৳{p.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PRODUCT REVIEWS */}
        <div className="border-t border-brand-gold/10 p-6 sm:p-8 bg-brand-black/30">
          <h3 className="font-cinzel text-base font-bold text-brand-gold tracking-widest uppercase mb-6 flex items-center justify-between">
            <span>Patron Reviews</span>
            <span className="w-12 h-[1px] bg-brand-gold/30"></span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Reviews List */}
            <div className="md:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-brand-gold/10">
                  <p className="font-sans text-xs text-brand-ivory/60">No reviews yet for this masterpiece. Be the first to review!</p>
                </div>
              ) : (
                <div className="max-h-[350px] overflow-y-auto space-y-4 pr-2">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-brand-gold/10 pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-cinzel text-xs font-semibold text-brand-gold">{r.customerName}</span>
                        <span className="font-sans text-[9px] text-brand-ivory/40">{r.date}</span>
                      </div>
                      <div className="flex text-brand-gold mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < r.rating ? 'fill-current' : 'opacity-20'}`}
                          />
                        ))}
                      </div>
                      <p className="font-sans text-xs text-brand-ivory/80 leading-relaxed font-light">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Write a Review Form */}
            <div className="md:col-span-5 bg-brand-black/40 border border-brand-gold/10 p-4 sm:p-6">
              <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase mb-4">Write a Review</h4>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block font-sans text-[9px] uppercase tracking-widest text-brand-ivory/60 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full bg-brand-black/80 border border-brand-gold/20 text-brand-ivory px-3 py-2 text-xs focus:outline-none focus:border-brand-gold transition-colors font-sans rounded-none"
                    placeholder="e.g. Zara Rahman"
                  />
                </div>

                <div>
                  <label className="block font-sans text-[9px] uppercase tracking-widest text-brand-ivory/60 mb-1">Rating</label>
                  <div className="flex space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className="text-brand-gold focus:outline-none cursor-pointer"
                      >
                        <Star className={`w-5 h-5 ${star <= ratingInput ? 'fill-current' : 'opacity-30'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-sans text-[9px] uppercase tracking-widest text-brand-ivory/60 mb-1">Your Review</label>
                  <textarea
                    required
                    rows={3}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    className="w-full bg-brand-black/80 border border-brand-gold/20 text-brand-ivory px-3 py-2 text-xs focus:outline-none focus:border-brand-gold transition-colors font-sans rounded-none resize-none"
                    placeholder="Share your experience of this master-crafted product..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-gold hover:bg-transparent border border-brand-gold text-brand-black hover:text-brand-gold py-2.5 text-[10px] tracking-widest uppercase font-bold transition-all duration-300 font-sans cursor-pointer rounded-none"
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* RECENTLY VIEWED */}
        {recentlyViewedProducts.length > 0 && (
          <div className="border-t border-brand-gold/10 p-6 sm:p-8 bg-brand-black/40">
            <h3 className="font-cinzel text-base font-bold text-brand-gold tracking-widest uppercase mb-6 flex items-center justify-between">
              <span>Recently Viewed</span>
              <span className="w-12 h-[1px] bg-brand-gold/30"></span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentlyViewedProducts.map(p => {
                const discPercent = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product: p } }));
                    }}
                    className="group cursor-pointer bg-brand-black border border-brand-gold/10 hover:border-brand-gold/40 transition-all duration-300 p-2 text-center relative flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[3/4] overflow-hidden mb-3 bg-brand-black/40">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                        {discPercent > 0 && (
                          <span className="absolute top-2 left-2 bg-brand-gold text-brand-black text-[8px] font-bold px-1.5 py-0.5 tracking-wider uppercase">
                            {discPercent}% OFF
                          </span>
                        )}
                      </div>
                      <h4 className="font-cinzel text-[11px] font-medium text-brand-ivory tracking-wide truncate mb-1 px-1">
                        {p.name}
                      </h4>
                    </div>
                    <div className="mt-2">
                      <span className="font-sans text-[11px] text-brand-gold font-bold">
                        ৳{p.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
}
