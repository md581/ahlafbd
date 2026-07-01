import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  ShoppingBag, 
  Clock, 
  Sparkles, 
  Check, 
  ArrowRight, 
  ChevronRight, 
  Percent, 
  MapPin, 
  Phone, 
  User, 
  Calendar, 
  ShieldCheck, 
  PlusCircle, 
  AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order } from '../types';

interface ThankYouPageProps {
  products: Product[];
  navigateTo: (path: string) => void;
}

export default function ThankYouPage({ products, navigateTo }: ThankYouPageProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [upsellProduct, setUpsellProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [timeLeft, setTimeLeft] = useState<number>(1200); // Default 20 mins in seconds
  const [isTimerActive, setIsTimerActive] = useState<boolean>(true);
  const [upsellAdded, setUpsellAdded] = useState<boolean>(false);
  const [upsellActionMessage, setUpsellActionMessage] = useState<string>('');
  const [discountPct, setDiscountPct] = useState<number>(15);

  // Parse orderId from search parameters
  const queryParams = new URLSearchParams(window.location.search);
  const orderId = queryParams.get('orderId');

  // Load order and determine the upsell offer
  useEffect(() => {
    if (!orderId) return;

    const savedOrders = localStorage.getItem('ahlaf_orders');
    if (savedOrders) {
      try {
        const ordersList: Order[] = JSON.parse(savedOrders);
        const currentOrder = ordersList.find(o => o.id === orderId);
        if (currentOrder) {
          setOrder(currentOrder);

          // Retrieve admin upsell global configurations
          const isEnabled = localStorage.getItem('ahlaf_upsell_is_enabled') !== 'false';
          const globalUpsellId = localStorage.getItem('ahlaf_upsell_product_id') || 'acc_pajama';
          const globalDiscount = parseInt(localStorage.getItem('ahlaf_upsell_discount_percentage') || '15', 10);
          const globalDuration = parseInt(localStorage.getItem('ahlaf_upsell_offer_duration') || '20', 10);

          setDiscountPct(globalDiscount);
          setTimeLeft(globalDuration * 60);

          if (isEnabled) {
            // Find custom product-specific upsell first based on items in the order
            let candidateProduct: Product | null = null;

            for (const item of currentOrder.items) {
              const matchedProd = products.find(p => p.id === item.id);
              if (matchedProd) {
                // If the product has a specific upsell configured
                if (matchedProd.upsellProducts && matchedProd.upsellProducts.length > 0) {
                  const specificUpsellId = matchedProd.upsellProducts[0];
                  const found = products.find(p => p.id === specificUpsellId);
                  if (found && found.stock && found.stock > 0) {
                    candidateProduct = found;
                    break;
                  }
                }
                
                // Fallback to related product configured for this product
                if (!candidateProduct && matchedProd.relatedProducts && matchedProd.relatedProducts.length > 0) {
                  const specificRelatedId = matchedProd.relatedProducts[0];
                  const found = products.find(p => p.id === specificRelatedId);
                  if (found && found.stock && found.stock > 0) {
                    candidateProduct = found;
                    break;
                  }
                }
              }
            }

            // Fallback: If no product-specific upsell, check categories in the order items
            if (!candidateProduct) {
              for (const item of currentOrder.items) {
                const prodName = item.name.toLowerCase();
                if (prodName.includes('panjabi')) {
                  // Panjabi -> pajama
                  candidateProduct = products.find(p => p.id === 'acc_pajama' || p.name.toLowerCase().includes('pajama')) || null;
                } else if (prodName.includes('polo')) {
                  // Polo Shirt -> Belt
                  candidateProduct = products.find(p => p.id === 'acc_belt' || p.name.toLowerCase().includes('belt')) || null;
                } else if (prodName.includes('t-shirt') || prodName.includes('tshirt')) {
                  // T-Shirt -> Cap
                  candidateProduct = products.find(p => p.id === 'acc_cap' || p.name.toLowerCase().includes('cap')) || null;
                } else if (prodName.includes('kurti')) {
                  // Kurti -> Hijab
                  candidateProduct = products.find(p => p.category === 'accessories' && p.name.toLowerCase().includes('hijab')) || null;
                }
                if (candidateProduct && candidateProduct.stock && candidateProduct.stock > 0) break;
              }
            }

            // Ultimate Fallback: Use the admin-specified global upsell product
            if (!candidateProduct) {
              candidateProduct = products.find(p => p.id === globalUpsellId) || null;
            }

            // Set the final upsell item if it exists and has stock
            if (candidateProduct) {
              setUpsellProduct(candidateProduct);
              if (candidateProduct.sizes && candidateProduct.sizes.length > 0) {
                setSelectedSize(candidateProduct.sizes[0]);
              }
            }
          }
        }
      } catch (e) {
        console.error('Error reading order for thank you page:', e);
      }
    }
  }, [orderId, products]);

  // Handle countdown timer
  useEffect(() => {
    if (!isTimerActive || timeLeft <= 0) {
      if (timeLeft === 0) setIsTimerActive(false);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isTimerActive]);

  // Format countdown
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Upsell financial calculations
  const originalPrice = upsellProduct ? upsellProduct.price : 0;
  const discountAmount = Math.round(originalPrice * (discountPct / 100));
  const discountedPrice = originalPrice - discountAmount;
  const savingsAmount = discountAmount;

  // Option A: Add Upsell To Existing Order
  const handleAddToExistingOrder = () => {
    if (!order || !upsellProduct || upsellAdded) return;

    const savedOrders = localStorage.getItem('ahlaf_orders');
    if (!savedOrders) return;

    try {
      const ordersList: Order[] = JSON.parse(savedOrders);
      const updatedOrders = ordersList.map(o => {
        if (o.id === order.id) {
          // Check if item is already in order with same size (unlikely for upsell, but let's handle)
          const existingItemIndex = o.items.findIndex(item => item.id === upsellProduct.id && item.selectedSize === selectedSize);
          let newItems = [...o.items];

          if (existingItemIndex > -1) {
            newItems[existingItemIndex].quantity += 1;
          } else {
            newItems.push({
              id: upsellProduct.id,
              name: `${upsellProduct.name} (Post-Purchase Upgrade)`,
              price: discountedPrice,
              image: upsellProduct.image,
              quantity: 1,
              selectedSize: selectedSize
            });
          }

          const updatedTotal = o.total + discountedPrice;

          return {
            ...o,
            items: newItems,
            total: updatedTotal
          };
        }
        return o;
      });

      // Save updated orders
      localStorage.setItem('ahlaf_orders', JSON.stringify(updatedOrders));
      
      // Update local state to show change
      const revisedOrder = updatedOrders.find(o => o.id === order.id);
      if (revisedOrder) setOrder(revisedOrder);

      // Deduct stock in store database
      const savedProducts = localStorage.getItem('ahlaf_products');
      if (savedProducts) {
        const productsList: Product[] = JSON.parse(savedProducts);
        const updatedProducts = productsList.map(p => {
          if (p.id === upsellProduct.id) {
            return { ...p, stock: Math.max(0, (p.stock ?? 15) - 1) };
          }
          return p;
        });
        localStorage.setItem('ahlaf_products', JSON.stringify(updatedProducts));
        window.dispatchEvent(new Event('ahlaf_products_updated'));
      }

      setUpsellAdded(true);
      setIsTimerActive(false);
      setUpsellActionMessage('Success! This product has been added directly to your existing order. You will receive everything in a single shipping parcel.');
    } catch (e) {
      console.error('Error adding upsell to order:', e);
    }
  };

  // Option B: Buy Now as separate order
  const handleBuyNowSeparate = () => {
    if (!order || !upsellProduct) return;

    const savedOrders = localStorage.getItem('ahlaf_orders');
    if (!savedOrders) return;

    try {
      const ordersList: Order[] = JSON.parse(savedOrders);

      // Find next order sequence
      let nextSeq = 1;
      ordersList.forEach(ord => {
        if (ord.id && ord.id.startsWith('AHLAF-ORD-')) {
          const numStr = ord.id.replace('AHLAF-ORD-', '');
          const num = parseInt(numStr, 10);
          if (!isNaN(num) && num >= nextSeq) {
            nextSeq = num + 1;
          }
        }
      });
      const newOrderId = `AHLAF-ORD-${String(nextSeq).padStart(4, '0')}`;

      // Assemble new order
      const newOrder: Order = {
        id: newOrderId,
        customerId: order.customerId,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerAddress: order.customerAddress,
        customerCity: order.customerCity,
        notes: `Post-Purchase Deal (Referencing Order ${order.id})`,
        items: [{
          id: upsellProduct.id,
          name: `${upsellProduct.name} (Limited Deal)`,
          price: discountedPrice,
          image: upsellProduct.image,
          quantity: 1,
          selectedSize: selectedSize
        }],
        subtotal: discountedPrice,
        discount: 0,
        deliveryFee: 0, // Free delivery for upsell as a perk!
        total: discountedPrice,
        date: new Date().toISOString(),
        paymentMethod: order.paymentMethod,
        paymentStatus: 'pending',
        status: 'pending'
      };

      // Save separate order
      localStorage.setItem('ahlaf_orders', JSON.stringify([newOrder, ...ordersList]));

      // Deduct stock in store database
      const savedProducts = localStorage.getItem('ahlaf_products');
      if (savedProducts) {
        const productsList: Product[] = JSON.parse(savedProducts);
        const updatedProducts = productsList.map(p => {
          if (p.id === upsellProduct.id) {
            return { ...p, stock: Math.max(0, (p.stock ?? 15) - 1) };
          }
          return p;
        });
        localStorage.setItem('ahlaf_products', JSON.stringify(updatedProducts));
        window.dispatchEvent(new Event('ahlaf_products_updated'));
      }

      setUpsellAdded(true);
      setIsTimerActive(false);
      setUpsellActionMessage(`Success! A new separate order #${newOrderId} has been created for this product. Sizing & address matched your primary order.`);
    } catch (e) {
      console.error('Error processing separate buy now order:', e);
    }
  };

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 bg-brand-black">
        <div className="w-12 h-12 rounded-full border-t-2 border-brand-gold animate-spin mb-4" />
        <h3 className="font-cinzel text-lg tracking-widest text-brand-gold">RETRIEVING INVOICE...</h3>
        <p className="font-sans text-xs text-brand-ivory/40 uppercase mt-2">Checking secure transaction status</p>
      </div>
    );
  }

  return (
    <div className="py-12 bg-brand-black text-brand-ivory font-sans relative overflow-hidden min-h-screen">
      {/* Visual background ambient accents */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP STATUS AND SUCCESS HEADER */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="w-16 h-16 bg-brand-gold/10 border border-brand-gold text-brand-gold rounded-full flex items-center justify-center mx-auto mb-5 relative">
            <CheckCircle2 className="w-8 h-8" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-brand-gold rounded-full animate-ping" />
          </div>
          <span className="font-sans text-[10px] tracking-[0.4em] uppercase text-brand-gold font-bold">
            Cash On Delivery Placed Successfully
          </span>
          <h1 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-widest text-brand-ivory mt-2">
            THANK YOU FOR YOUR ORDER
          </h1>
          <p className="font-sans text-xs text-brand-gold-light tracking-widest uppercase mt-3">
            SECURE RECEIPT ID: <span className="font-mono text-brand-ivory font-semibold">{order.id}</span>
          </p>
          <div className="h-[1px] w-16 bg-brand-gold/20 mx-auto mt-4" />
        </div>

        {/* MAIN SPLIT GRID: LEFT UPSELL / RIGHT RECEIPT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: POST-PURCHASE UPSELL OFFER (8 COLS IF ALIVE, 12 COLS IF DISMISSED) */}
          <div className={`lg:col-span-7 space-y-6 ${!upsellProduct ? 'lg:col-span-12 max-w-3xl mx-auto w-full' : ''}`}>
            
            {/* UPSELL COMPONENT CARD */}
            {upsellProduct && (
              <div className="bg-brand-gray/20 border-2 border-brand-gold/35 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
                
                {/* Gold Highlight Stripe */}
                <div className="absolute top-0 left-0 w-full h-[4px] bg-brand-gold" />

                {/* LIMITED TIME TICKER HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-brand-gold/15 pb-5 mb-6 gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-brand-gold/10 border border-brand-gold/20 flex items-center justify-center text-brand-gold">
                      <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-cinzel text-[11px] font-bold tracking-widest text-brand-gold uppercase">
                        Post-Purchase Premium Deal
                      </h3>
                      <p className="font-sans text-[9px] text-brand-ivory/50 uppercase">Exclusive offer only available on this screen.</p>
                    </div>
                  </div>

                  {timeLeft > 0 && isTimerActive ? (
                    <div className="inline-flex items-center space-x-2 bg-brand-black/50 border border-brand-gold/20 px-3 py-1.5 shrink-0">
                      <Clock className="w-3.5 h-3.5 text-brand-gold animate-spin-slow" />
                      <span className="font-sans text-[10px] tracking-wider uppercase text-brand-ivory font-light">EXPIRES IN:</span>
                      <span className="font-mono text-sm font-bold text-brand-gold">{formatTime(timeLeft)}</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center space-x-1.5 bg-brand-black/40 px-3 py-1.5 shrink-0 text-brand-ivory/40 border border-brand-ivory/10">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span className="font-sans text-[9px] tracking-widest uppercase font-bold">OFFER HAS EXPIRED</span>
                    </div>
                  )}
                </div>

                {/* OFFER SUCCESS BUBBLE */}
                <AnimatePresence>
                  {upsellAdded && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-brand-gold/10 border border-brand-gold/30 p-5 mb-6 text-left"
                    >
                      <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase flex items-center gap-2 mb-2">
                        <Check className="w-4.5 h-4.5" />
                        <span>OFFER SUCCESSFULLY ACCEPTED!</span>
                      </h4>
                      <p className="font-sans text-xs text-brand-ivory/90 leading-relaxed font-light">
                        {upsellActionMessage}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* VISUAL PRODUCT PRESENTATION CONTAINER */}
                {!upsellAdded && (
                  <div>
                    {/* Limited offer banner announcement */}
                    <div className="bg-brand-gold/5 border border-brand-gold/10 p-4 mb-6 text-center">
                      <p className="font-sans text-[11px] tracking-widest text-brand-gold uppercase">
                        "You have <strong className="font-bold">{Math.round(timeLeft / 60) || 20} minutes</strong> to purchase this product and get a special <strong className="font-bold">{discountPct}% discount</strong>."
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                      
                      {/* Product Image Thumbnail */}
                      <div className="sm:col-span-5 relative group overflow-hidden bg-brand-black border border-brand-gold/10">
                        <img 
                          src={upsellProduct.image} 
                          alt={upsellProduct.name} 
                          className="w-full h-auto object-cover aspect-[3/4]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-2 left-2 bg-brand-gold text-brand-black font-sans text-[9px] tracking-wider uppercase font-bold px-2 py-0.5">
                          SAVE {discountPct}%
                        </div>
                      </div>

                      {/* Product Content Specifications */}
                      <div className="sm:col-span-7 flex flex-col justify-between text-left">
                        <div>
                          <span className="font-sans text-[9px] tracking-widest text-brand-gold uppercase font-bold">
                            RECOMMENDED STYLE ADD-ON
                          </span>
                          <h2 className="font-cinzel text-lg sm:text-xl font-bold tracking-widest text-brand-ivory mt-1">
                            {upsellProduct.name}
                          </h2>
                          
                          {/* Financials Breakdown */}
                          <div className="flex items-baseline space-x-3 mt-3">
                            <span className="font-mono text-xl font-bold text-brand-gold">৳ {discountedPrice} BDT</span>
                            <span className="font-mono text-xs text-brand-ivory/40 line-through">৳ {originalPrice} BDT</span>
                          </div>

                          <div className="mt-2.5 inline-flex items-center space-x-1 bg-brand-gold/10 text-brand-gold text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 border border-brand-gold/15">
                            <Percent className="w-3 h-3" />
                            <span>YOU SAVE: ৳ {savingsAmount} BDT IMMEDIATELY</span>
                          </div>

                          <p className="font-sans text-xs text-brand-ivory/60 leading-relaxed font-light mt-4">
                            {upsellProduct.description || 'This premium companion piece is made of high-thread count fabrics, designed specifically to match and enhance the aesthetic profile of your purchase.'}
                          </p>
                        </div>

                        {/* Size Selection */}
                        {upsellProduct.sizes && upsellProduct.sizes.length > 0 && (
                          <div className="mt-6">
                            <label className="block text-brand-gold text-[9px] tracking-widest uppercase font-semibold mb-2">
                              Select Your Ideal Size
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {upsellProduct.sizes.map(size => {
                                const isSelected = selectedSize === size;
                                return (
                                  <button
                                    key={size}
                                    type="button"
                                    onClick={() => setSelectedSize(size)}
                                    className={`px-3 py-1.5 font-mono text-[10px] font-semibold border transition-all duration-300 rounded-none cursor-pointer ${
                                      isSelected
                                        ? 'border-brand-gold bg-brand-gold text-brand-black'
                                        : 'border-brand-gold/15 bg-transparent text-brand-ivory/60 hover:border-brand-gold/50'
                                    }`}
                                  >
                                    {size}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* SUBMIT BUTTON ACTIONS PANEL */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8">
                          
                          <button
                            type="button"
                            disabled={timeLeft <= 0}
                            onClick={handleAddToExistingOrder}
                            className={`w-full py-3.5 px-4 font-sans text-[10px] tracking-widest uppercase font-bold transition-all duration-300 rounded-none cursor-pointer flex items-center justify-center space-x-1.5 border ${
                              timeLeft > 0 
                                ? 'bg-brand-gold text-brand-black border-brand-gold hover:bg-brand-gold-dark' 
                                : 'bg-transparent text-brand-ivory/20 border-brand-ivory/10 cursor-not-allowed'
                            }`}
                          >
                            <PlusCircle className="w-4.5 h-4.5" />
                            <span>Add To Existing Order</span>
                          </button>

                          <button
                            type="button"
                            disabled={timeLeft <= 0}
                            onClick={handleBuyNowSeparate}
                            className={`w-full py-3.5 px-4 font-sans text-[10px] tracking-widest uppercase font-bold transition-all duration-300 rounded-none cursor-pointer flex items-center justify-center space-x-1 border ${
                              timeLeft > 0 
                                ? 'bg-transparent text-brand-gold border-brand-gold/50 hover:bg-brand-gold/5' 
                                : 'bg-transparent text-brand-ivory/20 border-brand-ivory/10 cursor-not-allowed'
                            }`}
                          >
                            <span>Buy Now (New Order)</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>

                        </div>

                      </div>

                    </div>
                  </div>
                )}

                {/* POST-UPSELL SYSTEM ASSURANCE INFO */}
                <div className="mt-8 pt-5 border-t border-brand-gold/15 flex items-center space-x-3 text-left">
                  <ShieldCheck className="w-5 h-5 text-brand-gold shrink-0" />
                  <p className="font-sans text-[10px] text-brand-ivory/40 uppercase tracking-wider leading-relaxed">
                    TIMED OFFER GUARANTEE: If added to existing order, shipping remains completely free of charge. No additional fulfillment fee will be billed.
                  </p>
                </div>

              </div>
            )}

            {/* SHOPPING ASSURANCE SUMMARY CARD */}
            <div className="bg-brand-gray/10 border border-brand-gold/10 p-6 text-left">
              <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase mb-3">
                WHAT HAPPENS NEXT?
              </h4>
              <div className="space-y-4 font-sans text-xs text-brand-ivory/75 font-light leading-relaxed">
                <p>
                  1. <strong className="text-brand-gold">Verification Phone Call:</strong> Our fulfillment department will phone you at <strong className="text-brand-ivory font-semibold">{order.customerPhone}</strong> within 12 hours to verify your details and preferred sizes.
                </p>
                <p>
                  2. <strong className="text-brand-gold">Processing & Packaging:</strong> Once confirmed, your luxury items will be packed securely in our customized, dust-protected shipping packaging.
                </p>
                <p>
                  3. <strong className="text-brand-gold">Dispatch & Tracking:</strong> You will receive SMS alerts detailing transit states. Tracking number lookup is fully accessible under your Customer Dashboard.
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-brand-gold/10 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('/')}
                  className="px-6 py-3 border border-brand-gold/25 bg-transparent text-brand-gold font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold/5 transition-colors duration-300 rounded-none cursor-pointer"
                >
                  Return to Storefront
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('/customer/dashboard')}
                  className="px-6 py-3 bg-brand-gold text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold hover:bg-brand-gold-dark transition-colors duration-300 rounded-none cursor-pointer"
                >
                  Go to Customer Dashboard
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: OFFICIAL TRANSACTION RECEIPT SUMMARY (5 COLS) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* INVOICE CARD */}
            <div className="bg-brand-gray/25 border border-brand-gold/15 p-6 relative text-left shadow-xl">
              
              <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10px] right-[-10px] bg-brand-gold/10 border border-brand-gold/15 text-brand-gold text-[8px] tracking-wider uppercase font-bold px-4 py-1.5 rotate-45" />
              </div>

              <h3 className="font-cinzel text-xs font-bold tracking-widest text-brand-gold border-b border-brand-gold/15 pb-4 mb-4 uppercase flex items-center justify-between">
                <span>Official Receipt</span>
                <span className="font-mono text-[10px] text-brand-ivory/50">#{order.id}</span>
              </h3>

              {/* DATE & LOGISTICS */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-brand-gold/10 mb-4 text-xs">
                <div>
                  <span className="block text-brand-gold text-[9px] uppercase tracking-wider font-semibold mb-1">DATE PLACED</span>
                  <span className="font-mono text-brand-ivory/80">{new Date(order.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div>
                  <span className="block text-brand-gold text-[9px] uppercase tracking-wider font-semibold mb-1">PAYMENT TYPE</span>
                  <span className="font-sans text-brand-ivory/80 uppercase font-semibold">CASH ON DELIVERY</span>
                </div>
              </div>

              {/* CUSTOMER SHIPPING SUMMARY */}
              <div className="pb-4 border-b border-brand-gold/10 mb-4 text-xs space-y-2.5">
                <span className="block text-brand-gold text-[9px] uppercase tracking-wider font-semibold">SHIPPING ADDRESS</span>
                
                <div className="flex items-start space-x-2.5">
                  <User className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                  <span className="text-brand-ivory/80">{order.customerName}</span>
                </div>

                <div className="flex items-start space-x-2.5">
                  <Phone className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                  <span className="font-mono text-brand-ivory/80">{order.customerPhone}</span>
                </div>

                <div className="flex items-start space-x-2.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                  <span className="text-brand-ivory/80">{order.customerAddress}, {order.customerCity === 'inside' ? 'Dhaka City' : 'Outside Dhaka'}</span>
                </div>
              </div>

              {/* PRODUCTS LIST */}
              <div className="pb-4 border-b border-brand-gold/10 mb-4">
                <span className="block text-brand-gold text-[9px] uppercase tracking-wider font-semibold mb-3">ITEMS ORDERED</span>
                
                <div className="space-y-4 max-h-60 overflow-y-auto scrollbar-thin">
                  {order.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex items-center space-x-3 pb-3 border-b border-brand-gold/5 last:pb-0 last:border-b-0">
                      <div className="w-12 h-14 bg-brand-black border border-brand-gold/10 overflow-hidden shrink-0">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-cinzel text-[10px] font-bold text-brand-ivory tracking-wide truncate uppercase">
                          {item.name}
                        </h4>
                        <div className="flex items-center space-x-2 font-mono text-[9px] text-brand-gold-light mt-0.5">
                          <span>QTY: {item.quantity}</span>
                          <span>•</span>
                          <span>SIZE: {item.selectedSize || 'M'}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs font-bold text-brand-ivory">৳ {item.price * item.quantity} BDT</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FINANCIAL TOTAL RECEIPT */}
              <div className="space-y-2 text-xs font-light">
                <div className="flex justify-between">
                  <span className="text-brand-ivory/60">Cart Subtotal</span>
                  <span className="font-mono text-brand-ivory/80">৳ {order.subtotal} BDT</span>
                </div>

                {order.discount > 0 && (
                  <div className="flex justify-between text-brand-gold">
                    <span>Discount Coupon ({order.couponCode})</span>
                    <span className="font-mono">- ৳ {order.discount} BDT</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-brand-ivory/60">Shipping & Handling</span>
                  <span className="font-mono text-brand-ivory/80">
                    {order.deliveryFee > 0 ? `৳ ${order.deliveryFee} BDT` : 'FREE'}
                  </span>
                </div>

                <div className="pt-3 border-t border-brand-gold/15 flex justify-between items-baseline">
                  <span className="font-cinzel text-xs font-bold text-brand-gold uppercase tracking-wider">GRAND TOTAL</span>
                  <span className="font-mono text-base font-bold text-brand-gold">৳ {order.total} BDT</span>
                </div>
              </div>

            </div>

            {/* TRUST BADGE AND SECURITY */}
            <div className="border border-brand-gold/10 p-5 flex items-center space-x-3.5 bg-brand-black/50 text-left">
              <ShieldCheck className="w-5 h-5 text-brand-gold shrink-0" />
              <p className="font-sans text-[10px] text-brand-ivory/45 uppercase tracking-wider leading-relaxed">
                AUTHENTICITY CERTIFIED: Every AHLAF garment passes dual stage luxury finishing inspects prior to shipping dispatch.
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
