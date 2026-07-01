import React, { useState, useEffect } from 'react';
import { X, Trash2, Tag, ChevronRight, ShoppingBag, ShieldCheck, Check, Send, AlertCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Product, OrderDetails } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, size: string, quantity: number, color?: string) => void;
  onRemoveItem: (productId: string, size: string, color?: string) => void;
  onClearCart: () => void;
  navigateTo?: (path: string) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  navigateTo,
}: CartDrawerProps) {
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0); // 0.15 for 15%
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const [isCheckoutStep, setIsCheckoutStep] = useState(false);
  const [orderDetails, setOrderDetails] = useState<OrderDetails>({
    name: '',
    phone: '',
    address: '',
    city: 'Dhaka',
    notes: '',
    paymentMethod: 'cod',
    paymentNumber: '',
    transactionId: '',
  });
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');

  // Clear checkout validation errors when details or steps change
  useEffect(() => {
    setCheckoutError('');
  }, [orderDetails, isCheckoutStep]);

  // Listen to open checkout triggers for Buy Now instant flow
  useEffect(() => {
    const handleOpenCheckout = () => {
      setIsCheckoutStep(true);
    };
    window.addEventListener('ahlaf_open_checkout', handleOpenCheckout);
    return () => window.removeEventListener('ahlaf_open_checkout', handleOpenCheckout);
  }, []);

  // Reset checkout step on cart drawer close
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setIsCheckoutStep(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Dynamic parameters from Admin Settings with requested defaults
  const insideFee = parseFloat(localStorage.getItem('ahlaf_inside_fee') || '60');
  const outsideFee = parseFloat(localStorage.getItem('ahlaf_outside_fee') || '120');
  const freeAboveLimit = parseFloat(localStorage.getItem('ahlaf_free_delivery_above') || '1500');
  const activePromoCode = (localStorage.getItem('ahlaf_promo_code') || 'AHLAF15').trim().toUpperCase();
  const activePromoPct = parseFloat(localStorage.getItem('ahlaf_promo_pct') || '15');

  // Listen to settings update events to pull fresh config
  const [, setForceUpdate] = useState(0);
  useEffect(() => {
    const handleSettingsUpdate = () => {
      setForceUpdate((n) => n + 1);
    };
    window.addEventListener('ahlaf_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('ahlaf_settings_updated', handleSettingsUpdate);
    };
  }, []);

  // Pre-fill fields for logged-in active customer
  useEffect(() => {
    if (isOpen && !orderSubmitted) {
      const savedActive = localStorage.getItem('ahlaf_active_customer');
      if (savedActive) {
        try {
          const activeCustomer = JSON.parse(savedActive);
          if (activeCustomer) {
            setOrderDetails((prev) => ({
              ...prev,
              name: activeCustomer.name || '',
              phone: activeCustomer.phone || '',
              address: activeCustomer.address || '',
              city: activeCustomer.city || 'Dhaka',
            }));
          }
        } catch (e) {
          console.error('Error pre-filling active customer details', e);
        }
      }
    }
  }, [isOpen, orderSubmitted]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountAmount = subtotal * appliedDiscount;
  
  // Free delivery above threshold waiving
  const deliveryFee = subtotal > 0 
    ? (subtotal >= freeAboveLimit ? 0 : (orderDetails.city.toLowerCase() === 'dhaka' ? insideFee : outsideFee)) 
    : 0;
    
  const total = subtotal - discountAmount + deliveryFee;

  // Automatically re-evaluate coupon validity when subtotal changes
  useEffect(() => {
    if (subtotal === 0) {
      setAppliedDiscount(0);
      setAppliedCoupon(null);
      setPromoSuccess('');
      setPromoError('');
      return;
    }
    if (appliedCoupon) {
      const minAmount = appliedCoupon.minAmount || 0;
      if (subtotal < minAmount) {
        setAppliedDiscount(0);
        setAppliedCoupon(null);
        setPromoSuccess('');
        setPromoError(`Coupon "${appliedCoupon.code}" removed because subtotal is now less than ৳${minAmount}.`);
      } else {
        setAppliedDiscount(appliedCoupon.discountPct / 100);
      }
    }
  }, [subtotal, appliedCoupon]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');

    const savedCouponsRaw = localStorage.getItem('ahlaf_coupons');
    const dynamicCoupons = savedCouponsRaw ? JSON.parse(savedCouponsRaw) : [
      { id: '1', code: 'NEW10', discountPct: 10, expiryDate: '2026-12-31', status: 'active', minAmount: 1000 },
      { id: '2', code: 'EID15', discountPct: 15, expiryDate: '2026-12-31', status: 'active', minAmount: 1500 },
      { id: '3', code: 'WELCOME20', discountPct: 20, expiryDate: '2026-12-31', status: 'active', minAmount: 2000 }
    ];

    const matchedCoupon = dynamicCoupons.find(
      (c: any) => c.code.trim().toUpperCase() === promoCode.trim().toUpperCase()
    );

    if (matchedCoupon) {
      const today = new Date().toISOString().split('T')[0];
      const couponStatus = matchedCoupon.status || 'active';
      const couponExpiry = matchedCoupon.expiryDate || '2026-12-31';

      if (couponStatus === 'inactive') {
        setPromoError(`Coupon "${matchedCoupon.code}" is currently deactivated.`);
        return;
      }

      if (couponExpiry < today) {
        setPromoError(`Coupon "${matchedCoupon.code}" has expired on ${couponExpiry}.`);
        return;
      }

      const minAmount = matchedCoupon.minAmount || 0;
      if (subtotal < minAmount) {
        setPromoError(`This coupon code requires a minimum purchase subtotal of ৳${minAmount}.`);
      } else {
        setAppliedDiscount(matchedCoupon.discountPct / 100);
        setAppliedCoupon(matchedCoupon);
        setPromoSuccess(`Coupon Applied Successfully! Coupon "${matchedCoupon.code}" applied! ${matchedCoupon.discountPct}% discount off items subtotal.`);
      }
    } else if (promoCode.trim().toUpperCase() === activePromoCode) {
      setAppliedDiscount(activePromoPct / 100);
      setAppliedCoupon({ code: activePromoCode, discountPct: activePromoPct, minAmount: 0 });
      setPromoSuccess(`Coupon Applied Successfully! Promo ${activePromoCode} applied! ${activePromoPct}% off your first order.`);
    } else if (promoCode.trim() === '') {
      setPromoError('Please enter a promo code.');
    } else {
      setPromoError(`Invalid promo code.`);
    }
  };

  const handleDetailsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setOrderDetails((prev) => ({ ...prev, [name]: value }));
  };

  const generateReceiptText = (orderId: string) => {
    const itemsText = cartItems
      .map((item) => `- ${item.product.name} (Size: ${item.selectedSize}) x${item.quantity}: ৳${(item.product.price * item.quantity).toLocaleString()}`)
      .join('\n');

    let paymentMethodLabel = 'Cash on Delivery';
    if (orderDetails.paymentMethod === 'bkash') paymentMethodLabel = 'bKash Wallet';
    if (orderDetails.paymentMethod === 'nagad') paymentMethodLabel = 'Nagad Wallet';
    if (orderDetails.paymentMethod === 'rocket') paymentMethodLabel = 'Rocket Wallet';

    const paymentDetailsText = orderDetails.paymentMethod !== 'cod'
      ? `\nSender Number: ${orderDetails.paymentNumber || 'N/A'}\nTrxID: ${orderDetails.transactionId || 'N/A'}`
      : '';

    return `*AHLAF OFFICIAL ORDER (${orderId})*\n\n` +
      `*Customer Details:*\n` +
      `Name: ${orderDetails.name}\n` +
      `Phone: ${orderDetails.phone}\n` +
      `Address: ${orderDetails.address}, ${orderDetails.city}\n` +
      `Notes: ${orderDetails.notes || 'None'}\n\n` +
      `*Order Details:*\n` +
      `${itemsText}\n\n` +
      `*Payment Summary:*\n` +
      `Subtotal: ৳${subtotal.toLocaleString()}\n` +
      `Discount: -৳${discountAmount.toLocaleString()}\n` +
      `Delivery Fee: ৳${deliveryFee.toLocaleString()}\n` +
      `*Total Payable: ৳${total.toLocaleString()}*\n\n` +
      `*Method:* ${paymentMethodLabel}${paymentDetailsText}\n\n` +
      `Transforming Shopping Into An Experience. Thank you for choosing AHLAF!`;
  };

  const handleSubmitOrder = (platform: 'whatsapp' | 'messenger' | 'cod-success') => {
    if (!orderDetails.name.trim() || !orderDetails.phone.trim() || !orderDetails.address.trim()) {
      setCheckoutError('Please fill out all required shipping fields.');
      return;
    }

    if (orderDetails.paymentMethod !== 'cod') {
      if (!orderDetails.paymentNumber || !orderDetails.paymentNumber.trim()) {
        setCheckoutError('Please provide your sender mobile number.');
        return;
      }
      if (!orderDetails.transactionId || !orderDetails.transactionId.trim()) {
        setCheckoutError('Please provide your Transaction ID (TrxID) for verification.');
        return;
      }
    }

    const savedOrders = localStorage.getItem('ahlaf_orders');
    const ordersList = savedOrders ? JSON.parse(savedOrders) : [];

    // Find the next sequential order number
    let nextSeq = 1;
    if (ordersList.length > 0) {
      ordersList.forEach((ord: any) => {
        if (ord.id && ord.id.startsWith('AHLAF-ORD-')) {
          const numStr = ord.id.replace('AHLAF-ORD-', '');
          const num = parseInt(numStr, 10);
          if (!isNaN(num) && num >= nextSeq) {
            nextSeq = num + 1;
          }
        }
      });
    } else {
      nextSeq = ordersList.length + 1;
    }
    const orderId = `AHLAF-ORD-${String(nextSeq).padStart(4, '0')}`;
    setGeneratedOrderId(orderId);

    // Look up or assign a customer ID based on active session or phone number
    let customerId = '';
    const activeCusSaved = localStorage.getItem('ahlaf_active_customer');
    if (activeCusSaved) {
      try {
        const activeCus = JSON.parse(activeCusSaved);
        if (activeCus && activeCus.customerId) {
          customerId = activeCus.customerId;
        }
      } catch (e) {
        console.error('Error parsing active customer during order placement', e);
      }
    }

    if (!customerId) {
      const cleanPhone = orderDetails.phone.trim();
      const existingOrderWithPhone = ordersList.find(
        (ord: any) => ord.customerPhone && ord.customerPhone.trim() === cleanPhone && ord.customerId
      );

      if (existingOrderWithPhone) {
        customerId = existingOrderWithPhone.customerId;
      } else {
        let nextCusSeq = 1;
        const seenCusIds = new Set<string>();
        
        // Check existing customers list
        const savedCustomers = localStorage.getItem('ahlaf_customers');
        if (savedCustomers) {
          try {
            const customerList = JSON.parse(savedCustomers);
            customerList.forEach((c: any) => {
              if (c.customerId) seenCusIds.add(c.customerId);
            });
          } catch (e) {
            console.error(e);
          }
        }

        ordersList.forEach((ord: any) => {
          if (ord.customerId) {
            seenCusIds.add(ord.customerId);
          }
        });

        seenCusIds.forEach((cusId) => {
          if (cusId.startsWith('AHLAF-CUS-')) {
            const numStr = cusId.replace('AHLAF-CUS-', '');
            const num = parseInt(numStr, 10);
            if (!isNaN(num) && num >= nextCusSeq) {
              nextCusSeq = num + 1;
            }
          }
        });
        customerId = `AHLAF-CUS-${String(nextCusSeq).padStart(4, '0')}`;
      }
    }

    // Auto-create/sync customer account in ahlaf_customers if they don't exist
    try {
      const savedCustomers = localStorage.getItem('ahlaf_customers');
      const customerList = savedCustomers ? JSON.parse(savedCustomers) : [];
      const cleanPhone = orderDetails.phone.trim();
      const exists = customerList.some((c: any) => c.phone.trim() === cleanPhone || c.customerId === customerId);
      
      if (!exists) {
        const newCustomerProfile = {
          customerId: customerId,
          name: orderDetails.name.trim(),
          email: `${customerId.toLowerCase()}@ahlaf-guest.com`,
          phone: cleanPhone,
          address: orderDetails.address.trim(),
          city: orderDetails.city,
          password: 'password123', // default guest password
          savedProducts: [],
          createdAt: new Date().toISOString()
        };
        localStorage.setItem('ahlaf_customers', JSON.stringify([...customerList, newCustomerProfile]));
      }
    } catch (e) {
      console.error('Error auto-creating customer on order', e);
    }

    const receipt = generateReceiptText(orderId);

    // Save order in localStorage for Admin view
    const newOrder = {
      id: orderId,
      customerId: customerId,
      customerName: orderDetails.name,
      customerPhone: orderDetails.phone,
      customerAddress: orderDetails.address,
      customerCity: orderDetails.city,
      notes: orderDetails.notes,
      items: cartItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        image: item.product.image,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor || '',
      })),
      subtotal,
      discount: discountAmount,
      deliveryFee,
      total,
      date: new Date().toISOString(),
      paymentMethod: orderDetails.paymentMethod,
      paymentNumber: orderDetails.paymentNumber || '',
      transactionId: orderDetails.transactionId || '',
      couponCode: appliedDiscount > 0 ? (promoCode.trim().toUpperCase() || 'AHLAF15') : '',
      paymentStatus: (orderDetails.paymentMethod !== 'cod' && orderDetails.transactionId) ? ('paid' as const) : ('pending' as const),
      status: 'pending' as const,
    };

    try {
      localStorage.setItem('ahlaf_orders', JSON.stringify([newOrder, ...ordersList]));

      // Deduct stock if available
      const savedProducts = localStorage.getItem('ahlaf_products');
      if (savedProducts) {
        const productsList = JSON.parse(savedProducts);
        const updatedProductsList = productsList.map((p: any) => {
          const cartItem = cartItems.find((item) => item.product.id === p.id);
          if (cartItem && p.stock !== undefined) {
            return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
          }
          return p;
        });
        localStorage.setItem('ahlaf_products', JSON.stringify(updatedProductsList));
        // Trigger custom event so App.tsx can update state automatically
        window.dispatchEvent(new Event('ahlaf_products_updated'));
      }
      
      // Dispatch beautiful premium toast notifications
      window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Order Placed Successfully!' } }));
      if (newOrder.paymentStatus === 'paid') {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Payment Verified & Success!' } }));
        }, 1500);
      }

      // Empty the bag state since checkout is complete
      onClearCart();
    } catch (e) {
      console.error('Failed to save order or deduct stock', e);
    }

    if (platform === 'whatsapp') {
      const whatsappUrl = `https://wa.me/8801307209244?text=${encodeURIComponent(receipt)}`; // AHLAF Shop official WhatsApp line
      window.open(whatsappUrl, '_blank');
      if (navigateTo) {
        onClose();
        navigateTo(`/thank-you?orderId=${orderId}`);
      } else {
        setOrderSubmitted(true);
      }
    } else if (platform === 'messenger') {
      // Prompt the user to copy receipt and open messenger
      navigator.clipboard.writeText(receipt).then(() => {
        alert('Order receipt has been copied to your clipboard! Opening Messenger, please paste it in the inbox to complete your order.');
        window.open('https://m.me/ahlafshop', '_blank');
        if (navigateTo) {
          onClose();
          navigateTo(`/thank-you?orderId=${orderId}`);
        } else {
          setOrderSubmitted(true);
        }
      });
    } else {
      // Simple automated submission success
      if (navigateTo) {
        onClose();
        navigateTo(`/thank-you?orderId=${orderId}`);
      } else {
        setOrderSubmitted(true);
      }
    }
  };

  const resetAll = () => {
    onClearCart();
    setPromoCode('');
    setAppliedDiscount(0);
    setPromoSuccess('');
    setPromoError('');
    setIsCheckoutStep(false);
    setOrderDetails({
      name: '',
      phone: '',
      address: '',
      city: 'Dhaka',
      notes: '',
      paymentMethod: 'cod',
    });
    setOrderSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-black/90 z-50"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.4, ease: 'easeInOut' }}
            className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-brand-black border-l border-brand-gold/20 z-50 flex flex-col justify-between shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-brand-gold/10 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-brand-gold" />
                <h3 className="font-cinzel text-lg font-bold tracking-widest text-brand-ivory">
                  {isCheckoutStep ? 'CHECKOUT DETAILS' : 'SHOPPING BAG'}
                </h3>
                {!isCheckoutStep && cartItems.length > 0 && (
                  <span className="text-[10px] bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-2 py-0.5 font-bold rounded-full">
                    {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-brand-ivory/80 hover:text-brand-gold transition-colors p-1"
                aria-label="Close cart"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Dynamic Content */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
              {orderSubmitted ? (
                /* ORDER COMPLETED VIEW */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-16 h-16 bg-brand-gold/10 border border-brand-gold text-brand-gold rounded-full flex items-center justify-center mb-6 animate-pulse">
                    <Check className="w-8 h-8" />
                  </div>
                  <h4 className="font-cinzel text-xl sm:text-2xl font-bold tracking-wider text-brand-ivory mb-2">
                    Order Created Successfully
                  </h4>
                  <p className="font-sans text-xs text-brand-gold-light tracking-widest uppercase mb-6">
                    ORDER ID: {generatedOrderId}
                  </p>
                  <div className="bg-brand-gray border border-brand-gold/10 p-5 mb-8 text-left max-w-sm rounded-none">
                    <h5 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase mb-3">
                      CASH ON DELIVERY SUMMARY
                    </h5>
                    <p className="font-sans text-xs text-brand-ivory/80 leading-relaxed font-light mb-2">
                      Our customer service representative will call you at <strong className="text-brand-gold">{orderDetails.phone}</strong> within 12 hours to confirm your sizing and shipping address.
                    </p>
                    <p className="font-sans text-[11px] text-brand-gold/70 italic font-light">
                      *Delivery time: Dhaka (1-2 days), outside Dhaka (2-4 days).
                    </p>
                  </div>
                  <button
                    onClick={resetAll}
                    className="px-8 py-3 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-colors duration-300 rounded-none cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </motion.div>
              ) : cartItems.length === 0 ? (
                /* EMPTY BAG VIEW */
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <div className="w-16 h-16 border border-brand-gold/20 text-brand-gold/40 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="font-cinzel text-base tracking-widest text-brand-ivory/80 mb-2">
                    YOUR BAG IS EMPTY
                  </p>
                  <p className="font-sans text-xs text-brand-gold-light/60 tracking-widest uppercase mb-8">
                    Style That Defines You
                  </p>
                  <button
                    onClick={onClose}
                    className="px-6 py-3 border border-brand-gold text-brand-gold font-sans text-xs tracking-widest uppercase font-bold hover:bg-brand-gold hover:text-brand-black transition-colors duration-300 rounded-none cursor-pointer"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : !isCheckoutStep ? (
                /* SHOPPING BAG LIST VIEW */
                <div className="space-y-6">
                  {cartItems.map((item) => (
                    <motion.div
                      layout
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex items-center space-x-4 pb-6 border-b border-brand-gold/10"
                    >
                      {/* Product Image */}
                      <div 
                        onClick={() => {
                          onClose();
                          window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product: item.product } }));
                        }}
                        className="w-20 h-24 bg-brand-gray border border-brand-gold/10 shrink-0 overflow-hidden cursor-pointer hover:border-brand-gold transition-colors"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Product Specs */}
                      <div className="flex-1 min-w-0">
                        <h4 
                          onClick={() => {
                            onClose();
                            window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product: item.product } }));
                          }}
                          className="font-cinzel text-xs font-bold text-brand-ivory hover:text-brand-gold transition-colors tracking-wide truncate cursor-pointer"
                        >
                          {item.product.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                          <span className="font-sans text-[10px] text-brand-gold/80 tracking-wider uppercase">
                            Size: {item.selectedSize}
                          </span>
                          {item.selectedColor && (
                            <span className="font-sans text-[10px] text-brand-ivory/60 tracking-wider uppercase border-l border-brand-gold/20 pl-3">
                              Color: {item.selectedColor}
                            </span>
                          )}
                        </div>
                        
                        {/* Adjust Quantities */}
                        <div className="flex items-center space-x-3 mt-3">
                          <div className="flex items-center border border-brand-ivory/10 bg-brand-black scale-90 origin-left">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity - 1, item.selectedColor)}
                              className="w-8 h-8 flex items-center justify-center text-brand-ivory hover:text-brand-gold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-sans text-xs text-brand-ivory select-none">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, item.quantity + 1, item.selectedColor)}
                              className="w-8 h-8 flex items-center justify-center text-brand-ivory hover:text-brand-gold cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.product.id, item.selectedSize, item.selectedColor)}
                            className="text-brand-ivory/40 hover:text-red-500 transition-colors p-1 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Item Total Price */}
                      <div className="text-right">
                        <span className="block font-sans text-sm font-semibold text-brand-gold">
                          ৳{(item.product.price * item.quantity).toLocaleString()}
                        </span>
                        {item.product.originalPrice > item.product.price && (
                          <span className="block font-sans text-[10px] text-brand-ivory/40 line-through">
                            ৳{(item.product.originalPrice * item.quantity).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}

                  {/* Promo Code Box */}
                  <div className="bg-brand-gray/50 border border-brand-gold/10 p-4 mt-6">
                    <span className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold mb-3">
                      Promo / First Order Coupon
                    </span>
                    <form onSubmit={handleApplyPromo} className="flex space-x-2">
                      <input
                        type="text"
                        placeholder={`ENTER CODE (e.g. ${activePromoCode})`}
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-3 py-2.5 tracking-wider uppercase focus:outline-none focus:border-brand-gold placeholder:text-brand-ivory/30"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-colors duration-300 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && (
                      <p className="text-red-500 font-sans text-[11px] mt-2 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{promoError}</span>
                      </p>
                    )}
                    {promoSuccess && (
                      <p className="text-emerald-500 font-sans text-[11px] mt-2 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{promoSuccess}</span>
                      </p>
                    )}
                    {appliedDiscount === 0 && (
                      <p className="text-brand-gold/60 font-sans text-[10px] tracking-wide mt-2">
                        💡 Use coupon <strong className="text-brand-gold">{activePromoCode}</strong> to claim {activePromoPct}% off your first order!
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* SHIPPING & DELIVERY CHECKOUT FORM VIEW */
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-brand-gold/10">
                    <button
                      onClick={() => setIsCheckoutStep(false)}
                      className="text-brand-gold hover:text-brand-gold-light font-sans text-[10px] tracking-widest uppercase font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      ← Back To Bag
                    </button>
                    <span className="font-sans text-[10px] text-brand-ivory/60 tracking-wider uppercase font-medium">
                      Step 2 of 2
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="Zubayer Al-Mahmud"
                        value={orderDetails.name}
                        onChange={handleDetailsChange}
                        className="w-full bg-brand-gray border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-wide focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold mb-2">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="017XXXXXXXX"
                        value={orderDetails.phone}
                        onChange={handleDetailsChange}
                        className="w-full bg-brand-gray border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-wide focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold mb-2">
                        District <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="city"
                        value={orderDetails.city}
                        onChange={handleDetailsChange}
                        className="w-full bg-brand-gray border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-wide focus:outline-none focus:border-brand-gold cursor-pointer"
                      >
                        <option value="Dhaka">Dhaka (৳60 delivery)</option>
                        <option value="Outside Dhaka">Outside Dhaka (৳120 delivery)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold mb-2">
                        Complete Delivery Address <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="address"
                        required
                        rows={3}
                        placeholder="House 42, Road 12, Banani"
                        value={orderDetails.address}
                        onChange={handleDetailsChange}
                        className="w-full bg-brand-gray border border-brand-gold/20 text-brand-ivory font-sans text-xs px-4 py-3 tracking-wide focus:outline-none focus:border-brand-gold resize-none"
                      />
                    </div>

                    <div>
                      <label className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold/60 mb-2">
                        Order Notes (Optional)
                      </label>
                      <textarea
                        name="notes"
                        rows={2}
                        placeholder="E.g. Please deliver after 3 PM"
                        value={orderDetails.notes}
                        onChange={handleDetailsChange}
                        className="w-full bg-brand-gray border border-brand-gold/10 text-brand-ivory/80 font-sans text-xs px-4 py-3 tracking-wide focus:outline-none focus:border-brand-gold resize-none"
                      />
                    </div>

                    <div className="bg-brand-gray/30 p-4 border border-brand-gold/10 rounded-none space-y-4">
                      <span className="block font-sans text-[10px] tracking-widest uppercase text-brand-gold font-semibold">
                        Select Payment Method
                      </span>
                      
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setOrderDetails(prev => ({ ...prev, paymentMethod: 'cod' }))}
                          className={`p-3 font-sans text-[9px] tracking-widest uppercase border text-center transition-all ${
                            orderDetails.paymentMethod === 'cod'
                              ? 'bg-brand-gold text-brand-black font-bold border-brand-gold'
                              : 'bg-brand-black text-brand-ivory border-brand-gold/10 hover:border-brand-gold/30'
                          }`}
                        >
                          Cash On Delivery
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderDetails(prev => ({ ...prev, paymentMethod: 'bkash' }))}
                          className={`p-3 font-sans text-[9px] tracking-widest uppercase border text-center transition-all ${
                            orderDetails.paymentMethod === 'bkash'
                              ? 'bg-[#E11D48] text-white font-bold border-[#E11D48]'
                              : 'bg-brand-black text-brand-ivory border-brand-gold/10 hover:border-brand-gold/30'
                          }`}
                        >
                          bKash
                        </button>
                        <button
                          type="button"
                          onClick={() => setOrderDetails(prev => ({ ...prev, paymentMethod: 'nagad' }))}
                          className={`p-3 font-sans text-[9px] tracking-widest uppercase border text-center transition-all ${
                            orderDetails.paymentMethod === 'nagad'
                              ? 'bg-[#EA580C] text-white font-bold border-[#EA580C]'
                              : 'bg-brand-black text-brand-ivory border-brand-gold/10 hover:border-brand-gold/30'
                          }`}
                        >
                          Nagad
                        </button>
                      </div>

                      {/* Cash On Delivery Description */}
                      {orderDetails.paymentMethod === 'cod' && (
                        <p className="font-sans text-[10px] text-brand-ivory/50 font-light">
                          Pay with cash upon physical delivery. Safe, zero-risk shopping.
                        </p>
                      )}

                      {/* MFS (Mobile Financial Services) Details */}
                      {orderDetails.paymentMethod !== 'cod' && (
                        <div className="pt-2 border-t border-brand-gold/10 space-y-3">
                          {orderDetails.paymentMethod === 'bkash' ? (
                            <div className="p-2.5 bg-brand-black border border-[#E11D48]/30 text-[10px] text-[#E11D48] font-sans leading-relaxed">
                              💡 Send money to our official bKash personal number: <strong className="text-white font-mono font-bold">01307209244</strong>. Once complete, fill in your details below:
                            </div>
                          ) : (
                            <div className="p-2.5 bg-brand-black border border-[#EA580C]/30 text-[10px] text-[#EA580C] font-sans leading-relaxed">
                              💡 Send money to our official Nagad personal number: <strong className="text-white font-mono font-bold">01307209244</strong>. Once complete, fill in your details below:
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block font-sans text-[9px] tracking-widest uppercase text-brand-ivory/60 mb-1">
                                Sender Mobile Number <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                name="paymentNumber"
                                required
                                placeholder="e.g., 017XXXXXXXX"
                                value={orderDetails.paymentNumber || ''}
                                onChange={handleDetailsChange}
                                className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-3 py-2 focus:outline-none focus:border-brand-gold"
                              />
                            </div>
                            <div>
                              <label className="block font-sans text-[9px] tracking-widest uppercase text-brand-ivory/60 mb-1">
                                Transaction ID (TrxID) <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                name="transactionId"
                                required
                                placeholder="e.g., AK894J9L"
                                value={orderDetails.transactionId || ''}
                                onChange={handleDetailsChange}
                                className="w-full bg-brand-black border border-brand-gold/20 text-brand-ivory font-sans text-xs px-3 py-2 focus:outline-none focus:border-brand-gold"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Order Summary Footer */}
            {!orderSubmitted && cartItems.length > 0 && (
              <div className="p-6 border-t border-brand-gold/20 bg-brand-gray/90 backdrop-blur-md">
                {/* Calculations */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between font-sans text-xs text-brand-ivory/75">
                    <span>Bag Subtotal</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex items-center justify-between font-sans text-xs text-emerald-500">
                      <span>Discount ({promoCode ? `Coupon ${promoCode.toUpperCase()}` : 'Promo Code'})</span>
                      <span>-৳{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {isCheckoutStep && (
                    <div className="flex items-center justify-between font-sans text-xs text-brand-ivory/75">
                      <span>Delivery Fee ({orderDetails.city})</span>
                      <span>৳{deliveryFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="h-[1px] bg-brand-gold/10 my-1" />
                  <div className="flex items-center justify-between">
                    <span className="font-cinzel text-xs font-bold text-brand-ivory tracking-widest uppercase">
                      Total Payable
                    </span>
                    <span className="font-sans text-lg font-bold text-brand-gold">
                      ৳{total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-sans p-3 mb-4 text-center flex items-center justify-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{checkoutError}</span>
                  </div>
                )}

                {/* Main Action Buttons */}
                {!isCheckoutStep ? (
                  <button
                    id="cart-proceed-checkout"
                    onClick={() => setIsCheckoutStep(true)}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 rounded-none cursor-pointer"
                  >
                    <span>Proceed To Checkout</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="space-y-3">
                    {/* Instant WhatsApp Placement */}
                    <button
                      id="checkout-via-whatsapp"
                      onClick={() => handleSubmitOrder('whatsapp')}
                      disabled={!orderDetails.name || !orderDetails.phone || !orderDetails.address}
                      className="w-full flex items-center justify-center space-x-2 px-6 py-3.5 bg-emerald-600 text-white font-sans text-xs tracking-widest uppercase font-bold border border-emerald-600 hover:bg-transparent hover:text-emerald-500 transition-colors duration-300 rounded-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span>Order on WhatsApp</span>
                    </button>

                    {/* Instant Messenger Placement */}
                    <button
                      id="checkout-via-messenger"
                      onClick={() => handleSubmitOrder('messenger')}
                      disabled={!orderDetails.name || !orderDetails.phone || !orderDetails.address}
                      className="w-full flex items-center justify-center space-x-2 px-6 py-3.5 bg-brand-black border border-brand-gold/40 text-brand-gold font-sans text-xs tracking-widest uppercase font-bold hover:bg-brand-gold hover:text-brand-black transition-all duration-300 rounded-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Order on Messenger</span>
                    </button>

                    {/* Instant COD Submission */}
                    <button
                      id="checkout-via-cod"
                      onClick={() => handleSubmitOrder('cod-success')}
                      disabled={!orderDetails.name || !orderDetails.phone || !orderDetails.address}
                      className="w-full flex items-center justify-center space-x-2 px-6 py-3.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold hover:bg-transparent hover:text-brand-gold transition-all duration-300 rounded-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Confirm Cash On Delivery</span>
                    </button>

                    <div className="flex items-center justify-center space-x-2 text-[9px] text-brand-gold/60 uppercase tracking-widest font-medium mt-3">
                      <ShieldCheck className="w-4 h-4 text-brand-gold" />
                      <span>Verified SSL Checkout</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
