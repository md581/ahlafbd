import React, { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, Sparkles, User, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onScrollToSection: (sectionId: string) => void;
  activeSection: string;
  navigateTo?: (path: string) => void;
}

export default function Navbar({ cartCount, onOpenCart, onScrollToSection, activeSection, navigateTo }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);
  const [customerName, setCustomerName] = useState('');

  // Check customer login state
  useEffect(() => {
    const checkCustomer = () => {
      const savedActive = localStorage.getItem('ahlaf_active_customer');
      if (savedActive) {
        try {
          const parsed = JSON.parse(savedActive);
          if (parsed && parsed.customerId) {
            setIsCustomerLoggedIn(true);
            setCustomerName(parsed.name || '');
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      setIsCustomerLoggedIn(false);
      setCustomerName('');
    };

    checkCustomer();
    // Also check on storage and custom events
    window.addEventListener('storage', checkCustomer);
    // Custom event check
    const handleActiveCustomerUpdated = () => checkCustomer();
    window.addEventListener('ahlaf_active_customer_updated', handleActiveCustomerUpdated);
    
    return () => {
      window.removeEventListener('storage', checkCustomer);
      window.removeEventListener('ahlaf_active_customer_updated', handleActiveCustomerUpdated);
    };
  }, []);

  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const checkWishlist = () => {
      const activeSaved = localStorage.getItem('ahlaf_active_customer');
      if (activeSaved) {
        try {
          const parsed = JSON.parse(activeSaved);
          if (parsed && parsed.savedProducts) {
            setWishlistCount(parsed.savedProducts.length);
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      
      // Guest Wishlist
      const guestSaved = localStorage.getItem('ahlaf_guest_wishlist');
      if (guestSaved) {
        try {
          const parsed = JSON.parse(guestSaved);
          if (Array.isArray(parsed)) {
            setWishlistCount(parsed.length);
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      setWishlistCount(0);
    };

    checkWishlist();
    window.addEventListener('storage', checkWishlist);
    window.addEventListener('ahlaf_active_customer_updated', checkWishlist);
    window.addEventListener('ahlaf_guest_wishlist_updated', checkWishlist);

    return () => {
      window.removeEventListener('storage', checkWishlist);
      window.removeEventListener('ahlaf_active_customer_updated', checkWishlist);
      window.removeEventListener('ahlaf_guest_wishlist_updated', checkWishlist);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const menuItems = [
    { name: 'Home', id: 'home' },
    { name: 'Men', id: 'men' },
    { name: 'Women', id: 'women' },
    { name: 'New Arrival', id: 'new-arrivals' },
    { name: 'Best Seller', id: 'best-sellers' },
    { name: 'About', id: 'about' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <>
      <header
        id="navbar-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-brand-black/95 backdrop-blur-md border-b border-brand-gold/25 shadow-2xl'
            : 'bg-brand-black/80 backdrop-blur-xs border-b border-brand-gold/10'
        }`}
      >
        {/* Premium Offer Banner / Announcement Bar */}
        <div className="bg-gradient-to-r from-brand-gold via-brand-gold-light to-brand-gold text-brand-black py-1.5 px-4 text-center overflow-hidden border-b border-brand-black/5">
          <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2 font-sans text-[9px] sm:text-[11px] tracking-[0.25em] font-bold uppercase animate-fade-in">
            <Sparkles className="w-3 h-3 animate-pulse text-brand-black" />
            <span>Free Delivery Above ৳1500</span>
            <span className="hidden md:inline text-brand-black/60 font-light mx-2">|</span>
            <span className="hidden md:inline">Cash On Delivery Nationwide</span>
            <Sparkles className="w-3 h-3 animate-pulse delay-500 text-brand-black" />
          </div>
        </div>

        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
          isScrolled ? 'py-3' : 'py-5'
        }`}>
          <div className="flex items-center justify-between">
            {/* Mobile menu button */}
            <div className="flex md:hidden">
              <button
                id="mobile-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                className="text-brand-ivory hover:text-brand-gold transition-colors focus:outline-none"
                aria-label="Open Menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Logo */}
            <div className="flex items-center">
              <button
                id="nav-logo"
                onClick={() => onScrollToSection('home')}
                className="group flex items-center space-x-3 focus:outline-none"
              >
                <svg className="w-9 h-9 text-brand-gold group-hover:scale-105 transition-transform duration-300 shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                  <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
                  <text x="50" y="73" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="22" fontWeight="bold" fill="currentColor">AH</text>
                </svg>
                <div className="flex flex-col items-start">
                  <span className="font-cinzel text-xl sm:text-2xl font-bold tracking-[0.2em] text-brand-ivory group-hover:text-brand-gold transition-colors duration-300">
                    AHLAF
                  </span>
                  <span className="hidden sm:block font-sans text-[6px] tracking-[0.3em] uppercase text-brand-gold font-medium mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    Luxury Fashion
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop Navigation */}
            <nav id="desktop-nav" className="hidden md:flex space-x-8 lg:space-x-10">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onScrollToSection(item.id)}
                  className={`font-sans text-xs tracking-widest uppercase transition-colors relative py-1 focus:outline-none ${
                    activeSection === item.id
                      ? 'text-brand-gold'
                      : 'text-brand-ivory/80 hover:text-brand-gold'
                  }`}
                >
                  {item.name}
                  {activeSection === item.id && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute bottom-0 left-0 right-0 h-[1px] bg-brand-gold"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </nav>

            {/* Action Buttons */}
            <div className="flex items-center space-x-4 sm:space-x-6">
              {/* Customer Portal Trigger */}
              <button
                id="customer-portal-btn"
                onClick={() => {
                  if (navigateTo) {
                    navigateTo(isCustomerLoggedIn ? '/customer/dashboard' : '/customer/login');
                  }
                }}
                className="relative p-2 text-brand-ivory hover:text-brand-gold transition-colors duration-300 focus:outline-none flex items-center space-x-1 cursor-pointer"
                title={isCustomerLoggedIn ? `Account: ${customerName}` : 'Sign In'}
              >
                <User className="w-5 h-5 sm:w-6 h-6" />
                {isCustomerLoggedIn && (
                  <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-brand-gold rounded-full border border-brand-black" />
                )}
              </button>

              {/* Wishlist Trigger */}
              <button
                id="wishlist-trigger-btn"
                onClick={() => {
                  if (navigateTo) {
                    navigateTo(isCustomerLoggedIn ? '/customer/dashboard/saved' : '/customer/dashboard');
                  }
                }}
                className="relative p-2 text-brand-ivory hover:text-brand-gold transition-colors duration-300 focus:outline-none flex items-center cursor-pointer"
                title="Wishlist / Saved Masterpieces"
              >
                <Heart className="w-5 h-5 sm:w-6 h-6" />
                <AnimatePresence>
                  {wishlistCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-brand-gold text-brand-black text-[10px] font-bold rounded-full flex items-center justify-center border border-brand-black"
                    >
                      {wishlistCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Cart Trigger */}
              <button
                id="cart-trigger-btn"
                onClick={onOpenCart}
                className="relative p-2 text-brand-ivory hover:text-brand-gold transition-colors duration-300 focus:outline-none"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-5 h-5 sm:w-6 h-6" />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-brand-gold text-brand-black text-[10px] font-bold rounded-full flex items-center justify-center border border-brand-black"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Shop Now Button */}
              <button
                id="navbar-shop-now"
                onClick={() => onScrollToSection('shop-collection')}
                className="hidden sm:flex items-center space-x-2 px-5 py-2.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-semibold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 gold-button-glow rounded-none"
              >
                <span>Shop Now</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-brand-black z-50 md:hidden"
            />

            {/* Content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 w-[280px] max-w-sm bg-brand-black/95 border-r border-brand-gold/20 p-6 z-50 flex flex-col justify-between md:hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-brand-gold/10">
                  <div className="flex items-center space-x-2.5">
                    <svg className="w-8 h-8 text-brand-gold shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="2" />
                      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                      <path d="M38 38 L42 43 L50 33 L58 43 L62 38 L65 48 L35 48 Z" fill="currentColor" />
                      <text x="50" y="73" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="22" fontWeight="bold" fill="currentColor">AH</text>
                    </svg>
                    <div className="flex flex-col">
                      <span className="font-cinzel text-lg font-bold tracking-widest text-brand-ivory">AHLAF</span>
                      <span className="font-sans text-[6px] tracking-widest uppercase text-brand-gold font-semibold">Luxury Fashion</span>
                    </div>
                  </div>
                  <button
                    id="close-mobile-menu-btn"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-brand-ivory hover:text-brand-gold transition-colors focus:outline-none"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="mt-8 space-y-6">
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onScrollToSection(item.id);
                      }}
                      className="block w-full text-left font-sans text-sm tracking-widest uppercase text-brand-ivory/80 hover:text-brand-gold py-1.5 transition-colors focus:outline-none"
                    >
                      {item.name}
                    </button>
                  ))}

                  {/* Patron Portal mobile navigation link */}
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (navigateTo) {
                        navigateTo(isCustomerLoggedIn ? '/customer/dashboard' : '/customer/login');
                      }
                    }}
                    className="block w-full text-left font-sans text-sm tracking-widest uppercase text-brand-gold hover:text-brand-gold-light py-1.5 transition-colors focus:outline-none border-t border-brand-gold/10 mt-4 pt-4"
                  >
                    {isCustomerLoggedIn ? `Patron Portal: ${customerName}` : 'Patron Portal / Sign In'}
                  </button>
                </div>
              </div>

              {/* Bottom detail card */}
              <div className="border-t border-brand-gold/10 pt-6 space-y-4">
                <button
                  id="mobile-shop-now"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onScrollToSection('shop-collection');
                  }}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-semibold border border-brand-gold"
                >
                  <Sparkles className="w-4 h-4 text-brand-black" />
                  <span>Shop Collection</span>
                </button>
                <p className="text-center font-sans text-[9px] tracking-widest uppercase text-brand-gold/60">
                  Style That Defines You
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
