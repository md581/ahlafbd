import React, { useState, useEffect } from 'react';
import { 
  User, 
  ShoppingBag, 
  MapPin, 
  Heart, 
  Settings, 
  LogOut, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  Lock, 
  Mail, 
  Phone, 
  Compass, 
  CheckCircle, 
  Clock, 
  Truck, 
  CreditCard,
  Trash2,
  ChevronRight,
  Sparkles,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order, CartItem } from '../types';

interface CustomerSystemProps {
  currentPath: string;
  navigateTo: (path: string) => void;
  products: Product[];
  onAddCartItem?: (product: Product, size: string) => void;
  onOpenCart?: () => void;
}

interface CustomerProfile {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  password?: string;
  savedProducts: string[]; // array of product IDs
  createdAt: string;
}

export default function CustomerSystem({ 
  currentPath, 
  navigateTo, 
  products, 
  onAddCartItem,
  onOpenCart 
}: CustomerSystemProps) {
  // Notification state
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load registered customers and active customer from localStorage
  const [customers, setCustomers] = useState<CustomerProfile[]>(() => {
    const saved = localStorage.getItem('ahlaf_customers');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing customer records', e);
      }
    }
    return [
      {
        customerId: 'AHLAF-CUS-0001',
        name: 'Sajid Rahman',
        email: 'sajid@example.com',
        phone: '01712345678',
        address: 'Apartment 4B, Concord Tower, Gulshan-2',
        city: 'Dhaka',
        password: 'password123',
        savedProducts: [],
        createdAt: new Date().toISOString()
      }
    ];
  });

  const [activeCustomer, setActiveCustomer] = useState<CustomerProfile | null>(() => {
    const saved = localStorage.getItem('ahlaf_active_customer');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing active customer', e);
      }
    }
    return null;
  });

  // Track global orders list
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const savedOrders = localStorage.getItem('ahlaf_orders');
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error('Error parsing orders', e);
      }
    }
  }, []);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('ahlaf_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    if (activeCustomer) {
      localStorage.setItem('ahlaf_active_customer', JSON.stringify(activeCustomer));
      // Keep customer object updated in main customers list
      setCustomers(prev => 
        prev.map(c => c.customerId === activeCustomer.customerId ? activeCustomer : c)
      );
    } else {
      localStorage.removeItem('ahlaf_active_customer');
    }
    // Instantly synchronize with Navbar and other components
    window.dispatchEvent(new Event('ahlaf_active_customer_updated'));
  }, [activeCustomer]);

  // Show notification helper
  const triggerNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('Dhaka');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Dashboard Tab state
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'tracking' | 'settings' | 'saved'>('orders');

  const [guestWishlist, setGuestWishlist] = useState<string[]>([]);
  useEffect(() => {
    const checkGuestWishlist = () => {
      const stored = localStorage.getItem('ahlaf_guest_wishlist');
      if (stored) {
        try {
          setGuestWishlist(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      } else {
        setGuestWishlist([]);
      }
    };
    checkGuestWishlist();
    window.addEventListener('storage', checkGuestWishlist);
    window.addEventListener('ahlaf_active_customer_updated', checkGuestWishlist);
    window.addEventListener('ahlaf_guest_wishlist_updated', checkGuestWishlist);
    return () => {
      window.removeEventListener('storage', checkGuestWishlist);
      window.removeEventListener('ahlaf_active_customer_updated', checkGuestWishlist);
      window.removeEventListener('ahlaf_guest_wishlist_updated', checkGuestWishlist);
    };
  }, []);

  const handleRemoveGuestSaved = (prodId: string) => {
    const updated = guestWishlist.filter(id => id !== prodId);
    setGuestWishlist(updated);
    localStorage.setItem('ahlaf_guest_wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('ahlaf_guest_wishlist_updated'));
    window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Removed from Wishlist' } }));
  };

  // Sync activeTab with currentPath for sub-routes
  useEffect(() => {
    if (currentPath === '/customer/dashboard/orders') {
      setActiveTab('orders');
    } else if (currentPath === '/customer/dashboard/profile') {
      setActiveTab('profile');
    } else if (currentPath === '/customer/dashboard/tracking') {
      setActiveTab('tracking');
    } else if (currentPath === '/customer/dashboard/saved') {
      setActiveTab('saved');
    } else if (currentPath === '/customer/dashboard/settings') {
      setActiveTab('settings');
    } else if (currentPath === '/customer/dashboard') {
      navigateTo('/customer/dashboard/orders');
    } else if (currentPath === '/customer') {
      if (activeCustomer) {
        navigateTo('/customer/dashboard/orders');
      } else {
        navigateTo('/customer/login');
      }
    }
  }, [currentPath, activeCustomer]);

  // Tracking query state
  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  // Settings modification state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [setNewName, setSetNewName] = useState('');
  const [setNewEmail, setSetNewEmail] = useState('');
  const [setNewPhone, setSetNewPhone] = useState('');
  const [setNewAddress, setSetNewAddress] = useState('');
  const [setNewCity, setSetNewCity] = useState('');
  const [setNewPassword, setSetNewPassword] = useState('');
  const [setNewConfirmPassword, setSetNewConfirmPassword] = useState('');

  // Auto-init settings when active customer changes
  useEffect(() => {
    if (activeCustomer) {
      setSetNewName(activeCustomer.name);
      setSetNewEmail(activeCustomer.email);
      setSetNewPhone(activeCustomer.phone);
      setSetNewAddress(activeCustomer.address);
      setSetNewCity(activeCustomer.city);
    }
  }, [activeCustomer]);

  // Handle Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      triggerNotification('error', 'Please fill in all credentials.');
      return;
    }

    const matched = customers.find(
      c => c.email.toLowerCase().trim() === loginEmail.toLowerCase().trim() && c.password === loginPassword
    );

    if (matched) {
      setActiveCustomer(matched);
      triggerNotification('success', `Welcome back, ${matched.name}!`);
      setTimeout(() => {
        navigateTo('/customer/dashboard');
      }, 1000);
    } else {
      triggerNotification('error', 'Invalid email address or password.');
    }
  };

  // Handle Registration
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regAddress.trim() || !regPassword) {
      triggerNotification('error', 'Please complete all fields.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      triggerNotification('error', 'Passwords do not match.');
      return;
    }

    // Verify uniqueness
    const emailExists = customers.some(c => c.email.toLowerCase().trim() === regEmail.toLowerCase().trim());
    const phoneExists = customers.some(c => c.phone.trim() === regPhone.trim());

    if (emailExists) {
      triggerNotification('error', 'Email address already registered.');
      return;
    }

    if (phoneExists) {
      triggerNotification('error', 'Phone number already registered.');
      return;
    }

    // Generate Customer ID format: AHLAF-CUS-0001
    let maxSeq = 0;
    customers.forEach(c => {
      if (c.customerId && c.customerId.startsWith('AHLAF-CUS-')) {
        const seqNum = parseInt(c.customerId.replace('AHLAF-CUS-', ''), 10);
        if (!isNaN(seqNum) && seqNum > maxSeq) {
          maxSeq = seqNum;
        }
      }
    });
    const newCustomerId = `AHLAF-CUS-${String(maxSeq + 1).padStart(4, '0')}`;

    const newCustomer: CustomerProfile = {
      customerId: newCustomerId,
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      address: regAddress.trim(),
      city: regCity,
      password: regPassword,
      savedProducts: [],
      createdAt: new Date().toISOString()
    };

    setCustomers(prev => [...prev, newCustomer]);
    setActiveCustomer(newCustomer);
    triggerNotification('success', 'Account created successfully! Welcome to AHLAF.');
    
    // Reset fields
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegAddress('');
    setRegPassword('');
    setRegConfirmPassword('');

    setTimeout(() => {
      navigateTo('/customer/dashboard');
    }, 1200);
  };

  // Handle Update Settings
  const handleUpdateSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;

    if (!setNewName.trim() || !setNewEmail.trim() || !setNewPhone.trim() || !setNewAddress.trim()) {
      triggerNotification('error', 'Primary details cannot be empty.');
      return;
    }

    if (setNewPassword && setNewPassword !== setNewConfirmPassword) {
      triggerNotification('error', 'New passwords do not match.');
      return;
    }

    // Verify email uniqueness
    const emailInUse = customers.some(
      c => c.customerId !== activeCustomer.customerId && c.email.toLowerCase().trim() === setNewEmail.toLowerCase().trim()
    );
    if (emailInUse) {
      triggerNotification('error', 'This email is already in use by another patron.');
      return;
    }

    const updated: CustomerProfile = {
      ...activeCustomer,
      name: setNewName.trim(),
      email: setNewEmail.trim(),
      phone: setNewPhone.trim(),
      address: setNewAddress.trim(),
      city: setNewCity,
      password: setNewPassword ? setNewPassword : activeCustomer.password,
    };

    setActiveCustomer(updated);
    triggerNotification('success', 'Patron settings updated successfully.');
    setNewPassword('');
    setNewConfirmPassword('');
  };

  // Handle Save Profile inside My Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;

    if (!setNewName.trim() || !setNewEmail.trim() || !setNewPhone.trim() || !setNewAddress.trim()) {
      triggerNotification('error', 'Profile coordinates cannot be empty.');
      return;
    }

    // Verify email uniqueness
    const emailInUse = customers.some(
      c => c.customerId !== activeCustomer.customerId && c.email.toLowerCase().trim() === setNewEmail.toLowerCase().trim()
    );
    if (emailInUse) {
      triggerNotification('error', 'This email is already in use by another patron.');
      return;
    }

    const updated: CustomerProfile = {
      ...activeCustomer,
      name: setNewName.trim(),
      email: setNewEmail.trim(),
      phone: setNewPhone.trim(),
      address: setNewAddress.trim(),
      city: setNewCity || activeCustomer.city,
    };

    setActiveCustomer(updated);
    
    // Sync with global customers list
    const updatedCustomers = customers.map(c => 
      c.customerId === activeCustomer.customerId ? updated : c
    );
    setCustomers(updatedCustomers);
    localStorage.setItem('ahlaf_customers', JSON.stringify(updatedCustomers));
    localStorage.setItem('ahlaf_active_customer', JSON.stringify(updated));

    triggerNotification('success', 'Profile coordinates updated successfully.');
    setIsEditingProfile(false);
    
    window.dispatchEvent(new Event('ahlaf_active_customer_updated'));
  };

  // Filter orders for the logged in user
  const customerOrders = activeCustomer 
    ? orders.filter(
        o => (o.customerId === activeCustomer.customerId) || 
             (o.customerPhone && o.customerPhone.trim() === activeCustomer.phone.trim())
      )
    : [];

  // Toggle Saved Product Bookmark
  const handleRemoveSaved = (prodId: string) => {
    if (!activeCustomer) return;
    const updatedSaved = activeCustomer.savedProducts.filter(id => id !== prodId);
    setActiveCustomer({
      ...activeCustomer,
      savedProducts: updatedSaved
    });
    triggerNotification('success', 'Product removed from your saved items.');
  };

  const handleAddToCart = (product: Product) => {
    if (onAddCartItem) {
      onAddCartItem(product, 'M'); // Default size M
      if (onOpenCart) {
        onOpenCart();
      }
      triggerNotification('success', `${product.name} added to your bag.`);
    }
  };

  // Logout customer
  const handleLogout = () => {
    setActiveCustomer(null);
    triggerNotification('success', 'Log out successful. Looking forward to your next visit.');
    setTimeout(() => {
      navigateTo('/');
    }, 1000);
  };

  // Handle tracking query submit
  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingIdInput.trim()) {
      triggerNotification('error', 'Please enter a valid Order ID.');
      return;
    }

    const matched = orders.find(
      o => o.id.toLowerCase().trim() === trackingIdInput.toLowerCase().trim()
    );

    if (matched) {
      setTrackedOrder(matched);
    } else {
      triggerNotification('error', 'No orders found matching that tracking code.');
      setTrackedOrder(null);
    }
  };

  // Stepper helper for active tracked order
  const getTrackingStepIndex = (status: string) => {
    switch (status) {
      case 'pending': return 0;
      case 'confirmed': return 1;
      case 'processing': return 2;
      case 'packed': return 3;
      case 'shipped': return 4;
      case 'out_for_delivery': return 5;
      case 'delivered': return 6;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  // Render Login Path
  if (currentPath === '/customer/login') {
    return (
      <div className="min-h-screen bg-brand-black text-brand-ivory font-sans antialiased py-20 px-4 flex flex-col justify-center items-center relative overflow-hidden">
        {/* Glow and artistic design background elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />

        {/* Floating Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className={`fixed top-6 z-50 px-6 py-4 flex items-center space-x-3 border shadow-2xl rounded-none font-sans text-xs tracking-widest uppercase ${
                notification.type === 'success' 
                  ? 'bg-brand-black border-brand-gold text-brand-gold gold-button-glow' 
                  : 'bg-brand-black border-red-500/30 text-red-400'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{notification.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full max-w-md bg-brand-gray/60 border border-brand-gold/15 p-8 relative glass-panel">
          <div className="absolute inset-0 border border-brand-gold/5 pointer-events-none margin-2" />
          
          <button 
            onClick={() => navigateTo('/')}
            className="flex items-center space-x-2 text-brand-gold hover:text-brand-gold-light transition-colors duration-200 text-xs font-sans tracking-widest uppercase mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Boutique</span>
          </button>

          <div className="text-center mb-8">
            <h1 className="font-cinzel text-3xl font-extrabold tracking-[0.2em] mb-2 gold-gradient-text">AHLAF</h1>
            <p className="font-playfair italic text-xs text-brand-gold tracking-widest">Sign in to your private account</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div>
              <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                <input
                  type="email"
                  required
                  placeholder="e.g. patron@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                Security Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-11 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3.5 top-3.5 text-brand-gold/40 hover:text-brand-gold transition-colors focus:outline-none"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 gold-button-glow cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-brand-gold/10 text-center">
            <p className="font-sans text-xs text-brand-ivory/60">
              New to our premium catalog?{' '}
              <button 
                onClick={() => navigateTo('/customer/register')}
                className="text-brand-gold hover:text-brand-gold-light font-bold transition-colors underline focus:outline-none"
              >
                Create an Account
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render Register Path
  if (currentPath === '/customer/register') {
    return (
      <div className="min-h-screen bg-brand-black text-brand-ivory font-sans antialiased py-20 px-4 flex flex-col justify-center items-center relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />

        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className={`fixed top-6 z-50 px-6 py-4 flex items-center space-x-3 border shadow-2xl rounded-none font-sans text-xs tracking-widest uppercase ${
                notification.type === 'success' 
                  ? 'bg-brand-black border-brand-gold text-brand-gold gold-button-glow' 
                  : 'bg-brand-black border-red-500/30 text-red-400'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{notification.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full max-w-lg bg-brand-gray/60 border border-brand-gold/15 p-8 relative glass-panel">
          <div className="absolute inset-0 border border-brand-gold/5 pointer-events-none margin-2" />
          
          <button 
            onClick={() => navigateTo('/customer/login')}
            className="flex items-center space-x-2 text-brand-gold hover:text-brand-gold-light transition-colors duration-200 text-xs font-sans tracking-widest uppercase mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </button>

          <div className="text-center mb-8">
            <h1 className="font-cinzel text-3xl font-extrabold tracking-[0.2em] mb-2 gold-gradient-text">PATRON REGISTRATION</h1>
            <p className="font-playfair italic text-xs text-brand-gold tracking-widest">Register to unlock premium perks & status</p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sajid Rahman"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 01712345678"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                <input
                  type="email"
                  required
                  placeholder="e.g. sajid@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apt 4B, Concord Tower, Gulshan-2"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3.5 focus:outline-none focus:border-brand-gold transition-colors duration-300"
                />
              </div>

              <div>
                <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                  City
                </label>
                <select
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3 py-3.5 focus:outline-none focus:border-brand-gold cursor-pointer"
                >
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chittagong">Chittagong</option>
                  <option value="Sylhet">Sylhet</option>
                  <option value="Rajshahi">Rajshahi</option>
                  <option value="Khulna">Khulna</option>
                  <option value="Barisal">Barisal</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                id="show-reg-pass-chk"
                checked={showRegPassword}
                onChange={() => setShowRegPassword(!showRegPassword)}
                className="rounded border-brand-gold/30 text-brand-gold focus:ring-brand-gold/50 bg-brand-black h-4 w-4"
              />
              <label htmlFor="show-reg-pass-chk" className="text-xs font-sans text-brand-ivory/70 cursor-pointer">
                Reveal security password
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-4 mt-4 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 gold-button-glow cursor-pointer"
            >
              Initialize Profile & Continue
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-brand-gold/10 text-center">
            <p className="font-sans text-xs text-brand-ivory/60">
              Already registered in our catalog?{' '}
              <button 
                onClick={() => navigateTo('/customer/login')}
                className="text-brand-gold hover:text-brand-gold-light font-bold transition-colors underline focus:outline-none"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render Dashboard Path (or redirect to Login if not logged in)
  if (!activeCustomer) {
    return (
      <div className="min-h-screen bg-brand-black text-brand-ivory font-sans antialiased py-32 px-4 flex flex-col justify-center items-center">
        <div className="w-full max-w-md bg-brand-gray/60 border border-brand-gold/15 p-8 text-center glass-panel">
          <User className="w-12 h-12 text-brand-gold/50 mx-auto mb-6" />
          <h2 className="font-cinzel text-xl font-bold tracking-widest mb-2 uppercase">PATRON PORTAL REQUISITE</h2>
          <p className="font-sans text-xs text-brand-ivory/70 leading-relaxed mb-8">
            You must be signed in as a registered patron to access premium order histories, coordinates, and custom tracking dashboards.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigateTo('/customer/login')}
              className="flex-1 py-3 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => navigateTo('/customer/register')}
              className="flex-1 py-3 border border-brand-gold text-brand-gold font-sans text-xs tracking-widest uppercase hover:bg-brand-gold hover:text-brand-black transition-colors cursor-pointer"
            >
              Register Account
            </button>
          </div>
          <button
            onClick={() => navigateTo('/')}
            className="mt-6 text-xs text-brand-gold/60 hover:text-brand-gold transition-colors uppercase font-sans tracking-widest block mx-auto underline"
          >
            Back to Home
          </button>
        </div>

        {/* Guest Wishlist Section */}
        {guestWishlist.length > 0 && (
          <div className="w-full max-w-4xl mt-12 bg-brand-gray/40 border border-brand-gold/15 p-6 sm:p-8 glass-panel">
            <div className="border-b border-brand-gold/10 pb-4 mb-6 text-center sm:text-left">
              <h3 className="font-cinzel text-base font-bold text-brand-gold tracking-widest uppercase">YOUR GUEST WISHLIST</h3>
              <p className="font-sans text-[10px] text-brand-ivory/50 uppercase tracking-widest mt-1">Saved items on this device. Sign in to sync across your devices.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {guestWishlist.map(prodId => {
                const product = products.find(p => p.id === prodId);
                if (!product) return null;

                return (
                  <div key={product.id} className="bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/45 transition-all flex flex-col justify-between group relative">
                    <div 
                      onClick={() => {
                        navigateTo('/');
                        setTimeout(() => {
                          window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product } }));
                        }, 200);
                      }}
                      className="relative aspect-[3/4] overflow-hidden mb-3 bg-brand-gray cursor-pointer"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveGuestSaved(product.id);
                        }}
                        className="absolute top-2 right-2 p-1.5 bg-brand-black/85 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer z-10"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <span className="text-[8px] tracking-widest text-brand-gold font-bold uppercase font-sans block mb-1">
                        {product.category}
                      </span>
                      <h4 
                        onClick={() => {
                          navigateTo('/');
                          setTimeout(() => {
                            window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product } }));
                          }, 200);
                        }}
                        className="font-cinzel text-xs font-semibold text-brand-ivory hover:text-brand-gold transition-colors tracking-wide truncate mb-1 cursor-pointer"
                      >
                        {product.name}
                      </h4>
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="font-sans text-xs text-brand-gold font-bold">
                          ৳{product.price.toLocaleString()}
                        </span>
                        {product.originalPrice > product.price && (
                          <span className="font-sans text-[10px] text-brand-ivory/40 line-through">
                            ৳{product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          if (onAddCartItem) {
                            onAddCartItem(product, product.sizes[0] || 'Free Size');
                            window.dispatchEvent(new CustomEvent('ahlaf_toast', { detail: { message: 'Product Added to Bag!' } }));
                            if (onOpenCart) onOpenCart();
                          }
                        }}
                        className="w-full py-2 bg-brand-gold/10 hover:bg-brand-gold border border-brand-gold/30 hover:border-brand-gold text-brand-gold hover:text-brand-black transition-all font-sans text-[10px] tracking-widest uppercase font-bold cursor-pointer"
                      >
                        Add To Bag
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-black text-brand-ivory font-sans antialiased py-16 px-4 md:px-8 relative overflow-hidden">
      {/* Glow and artistic design background elements */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Floating Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 z-50 px-6 py-4 flex items-center space-x-3 border shadow-2xl rounded-none font-sans text-xs tracking-widest uppercase ${
              notification.type === 'success' 
                ? 'bg-brand-black border-brand-gold text-brand-gold gold-button-glow' 
                : 'bg-brand-black border-red-500/30 text-red-400'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto">
        {/* Header & Logo bar */}
        <div className="flex flex-col md:flex-row items-center justify-between border-b border-brand-gold/15 pb-8 mb-12 gap-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateTo('/')}
              className="p-2.5 bg-brand-gray border border-brand-gold/15 text-brand-gold hover:text-brand-black hover:bg-brand-gold transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="font-sans text-[9px] tracking-widest text-brand-gold uppercase font-bold">Patron Experience</span>
              <h1 className="font-cinzel text-2xl font-extrabold tracking-widest text-brand-ivory uppercase">AHLAF PATRON PORTAL</h1>
            </div>
          </div>

          <div className="bg-brand-gray/50 border border-brand-gold/15 px-6 py-4 flex items-center space-x-4 glass-panel">
            <div className="w-10 h-10 rounded-full bg-brand-gold/10 border border-brand-gold/30 flex items-center justify-center text-brand-gold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <p className="font-sans text-xs font-bold text-brand-ivory">{activeCustomer.name}</p>
              <p className="font-mono text-[9px] text-brand-gold font-bold tracking-widest">{activeCustomer.customerId}</p>
            </div>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar / Navigation */}
          <div className="space-y-4">
            <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 glass-panel">
              <p className="font-cinzel text-[10px] tracking-[0.2em] text-brand-gold uppercase font-bold mb-6 border-b border-brand-gold/10 pb-2">Navigation Console</p>
              
              <nav className="space-y-2">
                <button
                  onClick={() => navigateTo('/customer/dashboard/orders')}
                  className={`w-full flex items-center justify-between px-4 py-3 font-sans text-xs tracking-wider uppercase transition-all duration-300 ${
                    activeTab === 'orders'
                      ? 'bg-brand-gold text-brand-black font-bold font-semibold gold-button-glow'
                      : 'text-brand-ivory/70 hover:text-brand-gold hover:bg-brand-gold/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <ShoppingBag className="w-4 h-4" />
                    <span>My Orders</span>
                  </div>
                  <span className="font-mono text-[10px]">{customerOrders.length}</span>
                </button>

                <button
                  onClick={() => navigateTo('/customer/dashboard/profile')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 font-sans text-xs tracking-wider uppercase transition-all duration-300 ${
                    activeTab === 'profile'
                      ? 'bg-brand-gold text-brand-black font-bold font-semibold gold-button-glow'
                      : 'text-brand-ivory/70 hover:text-brand-gold hover:bg-brand-gold/5'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>My Profile</span>
                </button>

                <button
                  onClick={() => navigateTo('/customer/dashboard/tracking')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 font-sans text-xs tracking-wider uppercase transition-all duration-300 ${
                    activeTab === 'tracking'
                      ? 'bg-brand-gold text-brand-black font-bold font-semibold gold-button-glow'
                      : 'text-brand-ivory/70 hover:text-brand-gold hover:bg-brand-gold/5'
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Order Tracking</span>
                </button>

                <button
                  onClick={() => navigateTo('/customer/dashboard/saved')}
                  className={`w-full flex items-center justify-between px-4 py-3 font-sans text-xs tracking-wider uppercase transition-all duration-300 ${
                    activeTab === 'saved'
                      ? 'bg-brand-gold text-brand-black font-bold font-semibold gold-button-glow'
                      : 'text-brand-ivory/70 hover:text-brand-gold hover:bg-brand-gold/5'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Heart className="w-4 h-4" />
                    <span>Saved Products</span>
                  </div>
                  <span className="font-mono text-[10px]">{activeCustomer.savedProducts?.length || 0}</span>
                </button>

                <button
                  onClick={() => navigateTo('/customer/dashboard/settings')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 font-sans text-xs tracking-wider uppercase transition-all duration-300 ${
                    activeTab === 'settings'
                      ? 'bg-brand-gold text-brand-black font-bold font-semibold gold-button-glow'
                      : 'text-brand-ivory/70 hover:text-brand-gold hover:bg-brand-gold/5'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </button>
              </nav>

              <div className="mt-8 pt-6 border-t border-brand-gold/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 py-3 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 text-xs font-sans tracking-widest uppercase font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Core Content Area */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* SECTION: ORDERS */}
            {activeTab === 'orders' && (
              <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 md:p-8 glass-panel min-h-[400px]">
                <div className="flex items-center justify-between border-b border-brand-gold/10 pb-4 mb-6">
                  <div>
                    <h2 className="font-cinzel text-lg font-bold tracking-widest text-brand-gold uppercase">PATRON PURCHASE HISTORY</h2>
                    <p className="font-sans text-[11px] text-brand-ivory/50">Comprehensive ledger of current and historic transactions</p>
                  </div>
                  <span className="bg-brand-gold/10 border border-brand-gold/20 px-3 py-1 font-mono text-[10px] text-brand-gold font-bold uppercase tracking-widest">
                    {customerOrders.length} Orders
                  </span>
                </div>

                {customerOrders.length === 0 ? (
                  <div className="text-center py-16">
                    <ShoppingBag className="w-12 h-12 text-brand-gold/30 mx-auto mb-4" />
                    <p className="font-playfair italic text-brand-ivory/80 text-sm mb-4">No historic purchases have been initiated yet</p>
                    <button
                      onClick={() => navigateTo('/')}
                      className="px-6 py-2.5 border border-brand-gold text-brand-gold font-sans text-xs tracking-widest uppercase hover:bg-brand-gold hover:text-brand-black transition-all"
                    >
                      Browse Catalogue
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-sans text-xs">
                      <thead>
                        <tr className="border-b border-brand-gold/20 text-brand-gold text-[9px] tracking-widest uppercase font-bold">
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Product Name</th>
                          <th className="py-3 px-2">Order Date</th>
                          <th className="py-3 px-2">Payment Status</th>
                          <th className="py-3 px-2">Order Status</th>
                          <th className="py-3 px-2 text-right">Total Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-gold/5">
                        {customerOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-brand-gold/5 transition-colors">
                            <td className="py-4 px-2 font-mono text-brand-gold font-bold">
                              <button
                                onClick={() => {
                                  setTrackingIdInput(ord.id);
                                  setTrackedOrder(ord);
                                  navigateTo('/customer/dashboard/tracking');
                                }}
                                className="hover:underline text-left cursor-pointer focus:outline-none"
                              >
                                {ord.id}
                              </button>
                            </td>
                            <td className="py-4 px-2 text-brand-ivory">
                              <div className="space-y-1">
                                {ord.items.map((item, idx) => (
                                  <div key={idx} className="text-[11px] leading-tight">
                                    {item.name} <span className="text-brand-gold/70">({item.selectedSize})</span> <span className="text-brand-ivory/50 font-mono">x{item.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="py-4 px-2 text-brand-ivory/60 font-mono text-[10px]">
                              {new Date(ord.date).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </td>
                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase border ${
                                ord.paymentStatus === 'paid'
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                                  : 'bg-amber-950/40 text-amber-400 border-amber-500/30'
                              }`}>
                                {ord.paymentStatus}
                              </span>
                            </td>
                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase border ${
                                ord.status === 'delivered'
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                                  : ord.status === 'pending'
                                  ? 'bg-amber-950/40 text-amber-400 border-amber-500/30'
                                  : ord.status === 'cancelled'
                                  ? 'bg-red-950/40 text-red-400 border-red-500/30'
                                  : 'bg-blue-950/40 text-blue-400 border-blue-500/30'
                              }`}>
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-4 px-2 text-right font-mono font-semibold text-brand-gold">
                              ৳{ord.total.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* SECTION: PROFILE */}
            {activeTab === 'profile' && (
              <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 md:p-8 glass-panel min-h-[400px]">
                <div className="border-b border-brand-gold/10 pb-4 mb-6 flex justify-between items-center">
                  <div>
                    <h2 className="font-cinzel text-lg font-bold tracking-widest text-brand-gold uppercase">
                      {isEditingProfile ? "EDIT PATRON LEDGER" : "OFFICIAL PATRON LEDGER"}
                    </h2>
                    <p className="font-sans text-[11px] text-brand-ivory/50">
                      {isEditingProfile ? "Update your personal credentials and delivery coordinate files" : "Verified status credentials and billing coordinates"}
                    </p>
                  </div>
                  {isEditingProfile && (
                    <button
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-1.5 border border-brand-gold/30 hover:border-brand-gold text-brand-gold text-[10px] tracking-widest uppercase font-bold transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {isEditingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-2">Patron Name</label>
                        <input
                          type="text"
                          required
                          value={setNewName}
                          onChange={(e) => setSetNewName(e.target.value)}
                          className="w-full bg-brand-black/60 border border-brand-gold/20 focus:border-brand-gold px-4 py-3 text-xs text-brand-ivory tracking-wide focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-2">Phone Contact</label>
                        <input
                          type="text"
                          required
                          value={setNewPhone}
                          onChange={(e) => setSetNewPhone(e.target.value)}
                          className="w-full bg-brand-black/60 border border-brand-gold/20 focus:border-brand-gold px-4 py-3 text-xs text-brand-ivory tracking-wide focus:outline-none transition-colors font-mono"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-2">Primary Email Address</label>
                        <input
                          type="email"
                          required
                          value={setNewEmail}
                          onChange={(e) => setSetNewEmail(e.target.value)}
                          className="w-full bg-brand-black/60 border border-brand-gold/20 focus:border-brand-gold px-4 py-3 text-xs text-brand-ivory tracking-wide focus:outline-none transition-colors"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-2">Registered Delivery Address</label>
                        <textarea
                          required
                          rows={3}
                          value={setNewAddress}
                          onChange={(e) => setSetNewAddress(e.target.value)}
                          className="w-full bg-brand-black/60 border border-brand-gold/20 focus:border-brand-gold px-4 py-3 text-xs text-brand-ivory tracking-wide focus:outline-none transition-colors leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-2">City Jurisdiction</label>
                        <select
                          value={setNewCity}
                          onChange={(e) => setSetNewCity(e.target.value)}
                          className="w-full bg-brand-black/60 border border-brand-gold/20 focus:border-brand-gold px-4 py-3 text-xs text-brand-ivory tracking-wide focus:outline-none transition-colors"
                        >
                          <option value="Dhaka">Dhaka</option>
                          <option value="Chittagong">Chittagong</option>
                          <option value="Sylhet">Sylhet</option>
                          <option value="Rajshahi">Rajshahi</option>
                          <option value="Khulna">Khulna</option>
                          <option value="Barisal">Barisal</option>
                          <option value="Rangpur">Rangpur</option>
                          <option value="Mymensingh">Mymensingh</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-brand-gold/10 flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold hover:bg-transparent hover:text-brand-gold border border-brand-gold transition-all duration-300"
                      >
                        Save Profile Coordinates
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div>
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Patron Identity</span>
                          <p className="font-cinzel text-lg font-extrabold text-brand-ivory tracking-wide">{activeCustomer.name}</p>
                        </div>

                        <div>
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Patron Number / ID</span>
                          <p className="font-mono text-sm text-brand-gold font-bold tracking-wider">{activeCustomer.customerId}</p>
                        </div>

                        <div>
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Primary Email</span>
                          <p className="font-sans text-xs text-brand-ivory/80 font-semibold">{activeCustomer.email}</p>
                        </div>

                        <div>
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Phone Contact</span>
                          <p className="font-mono text-xs text-brand-gold">{activeCustomer.phone}</p>
                        </div>
                      </div>

                      <div className="space-y-6 bg-brand-black/40 border border-brand-gold/10 p-6">
                        <div className="flex items-start space-x-3">
                          <MapPin className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                          <div>
                            <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Registered Address</span>
                            <p className="font-sans text-xs text-brand-ivory/80 leading-relaxed font-medium">{activeCustomer.address}</p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-brand-gold/10">
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">City Jurisdiction</span>
                          <p className="font-sans text-xs text-brand-gold font-bold">{activeCustomer.city}</p>
                        </div>

                        <div className="pt-4 border-t border-brand-gold/10">
                          <span className="block text-[10px] text-brand-gold tracking-widest uppercase font-bold mb-1">Affiliated Date</span>
                          <p className="font-mono text-[10px] text-brand-ivory/50">
                            {new Date(activeCustomer.createdAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-brand-gold/10 flex justify-end space-x-4">
                      <button
                        onClick={() => {
                          setSetNewName(activeCustomer.name);
                          setSetNewEmail(activeCustomer.email);
                          setSetNewPhone(activeCustomer.phone);
                          setSetNewAddress(activeCustomer.address);
                          setSetNewCity(activeCustomer.city);
                          setIsEditingProfile(true);
                        }}
                        className="px-6 py-2.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold hover:bg-transparent hover:text-brand-gold border border-brand-gold transition-all duration-300"
                      >
                        Edit Profile
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* SECTION: ORDER TRACKING */}
            {activeTab === 'tracking' && (
              <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 md:p-8 glass-panel min-h-[400px]">
                <div className="border-b border-brand-gold/10 pb-4 mb-6">
                  <h2 className="font-cinzel text-lg font-bold tracking-widest text-brand-gold uppercase">CONSIGNMENT TRACKING</h2>
                  <p className="font-sans text-[11px] text-brand-ivory/50">Real-time status tracking of active orders</p>
                </div>

                {/* Tracking Query form */}
                <form onSubmit={handleTrackSubmit} className="flex gap-4 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-brand-gold/40" />
                    <input
                      type="text"
                      placeholder="Enter Order ID (e.g. AHLAF-ORD-0001)"
                      value={trackingIdInput}
                      onChange={(e) => setTrackingIdInput(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs pl-11 pr-4 py-3.5 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold hover:bg-transparent hover:text-brand-gold border border-brand-gold transition-colors duration-300 cursor-pointer"
                  >
                    Track
                  </button>
                </form>

                {trackedOrder ? (
                  <div className="space-y-8 animate-fade-in">
                    <div className="bg-brand-black/40 border border-brand-gold/10 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-[10px] text-brand-gold font-bold block">{trackedOrder.id}</span>
                        <h3 className="font-cinzel text-sm font-bold text-brand-ivory uppercase">
                          Patron: {trackedOrder.customerName}
                        </h3>
                      </div>

                      <div className="text-right sm:text-right text-left">
                        <span className="font-sans text-[9px] text-brand-gold tracking-widest block uppercase font-bold">Estimated Cost</span>
                        <span className="font-mono text-lg font-bold text-brand-gold">৳{trackedOrder.total}</span>
                      </div>
                    </div>

                    {/* Step Tracker Visual Stepper */}
                    <div>
                      <div className="relative">
                        {/* Connecting Line */}
                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-brand-gold/10 -translate-y-1/2 z-0" />
                        
                        {getTrackingStepIndex(trackedOrder.status) !== -1 && (
                          <div 
                            className="absolute top-1/2 left-0 h-0.5 bg-brand-gold -translate-y-1/2 z-0 transition-all duration-1000"
                            style={{ 
                              width: `${(getTrackingStepIndex(trackedOrder.status) / 6) * 100}%` 
                            }}
                          />
                        )}

                        {/* Step Points */}
                        <div className="relative z-10 flex justify-between gap-1 sm:gap-2">
                          {[
                            { label: 'Pending', icon: Clock },
                            { label: 'Confirmed', icon: Sparkles },
                            { label: 'Processing', icon: Settings },
                            { label: 'Packed', icon: ShoppingBag },
                            { label: 'Shipped', icon: Truck },
                            { label: 'Out For Delivery', icon: MapPin },
                            { label: 'Delivered', icon: CheckCircle }
                          ].map((step, idx) => {
                            const isCompleted = getTrackingStepIndex(trackedOrder.status) >= idx;
                            const isActive = getTrackingStepIndex(trackedOrder.status) === idx;
                            const StepIcon = step.icon;

                            return (
                              <div key={idx} className="flex flex-col items-center">
                                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all duration-500 ${
                                  isActive
                                    ? 'bg-brand-gold border-brand-gold text-brand-black scale-110 shadow-[0_0_15px_rgba(200,169,106,0.3)]'
                                    : isCompleted
                                    ? 'bg-brand-black border-brand-gold text-brand-gold'
                                    : 'bg-brand-black border-brand-gold/15 text-brand-ivory/30'
                                }`}>
                                  <StepIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </div>
                                <span className={`mt-2 font-sans text-[8px] sm:text-[9px] tracking-wider uppercase text-center font-bold max-w-[60px] sm:max-w-[80px] ${
                                  isActive ? 'text-brand-gold' : isCompleted ? 'text-brand-ivory' : 'text-brand-ivory/30'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {trackedOrder.status === 'cancelled' && (
                        <div className="bg-red-950/20 border border-red-500/30 p-4 text-center mt-8">
                          <p className="text-red-400 font-sans text-xs uppercase tracking-wider font-bold">
                            ⚠️ This consignment has been cancelled. Please contact official customer care.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Order Details list */}
                    <div className="pt-6 border-t border-brand-gold/10 space-y-4">
                      <h4 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase">CONSIGNMENT DETAILS</h4>
                      
                      <div className="bg-brand-black/20 p-4 space-y-2.5">
                        {trackedOrder.items.map((item, index) => (
                          <div key={index} className="flex justify-between items-center text-xs font-sans">
                            <span className="text-brand-ivory">
                              {item.name} <strong className="text-brand-gold">({item.selectedSize})</strong> <span className="text-brand-ivory/50">x{item.quantity}</span>
                            </span>
                            <span className="font-mono text-brand-gold/80">৳{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-brand-ivory/40">
                    <Compass className="w-12 h-12 text-brand-gold/20 mx-auto mb-4" />
                    <p className="font-playfair italic text-sm">
                      Select any Order ID from the Purchase list or enter one above to track
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SECTION: SAVED PRODUCTS */}
            {activeTab === 'saved' && (
              <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 md:p-8 glass-panel min-h-[400px]">
                <div className="border-b border-brand-gold/10 pb-4 mb-6">
                  <h2 className="font-cinzel text-lg font-bold tracking-widest text-brand-gold uppercase">FAVORITES & SAVED BOUTIQUE</h2>
                  <p className="font-sans text-[11px] text-brand-ivory/50">Curated boutique items flagged for immediate future viewing</p>
                </div>

                {!activeCustomer.savedProducts || activeCustomer.savedProducts.length === 0 ? (
                  <div className="text-center py-16">
                    <Heart className="w-12 h-12 text-brand-gold/30 mx-auto mb-4" />
                    <p className="font-playfair italic text-brand-ivory/80 text-sm mb-4">You have not marked any items as favorites yet</p>
                    <button
                      onClick={() => navigateTo('/')}
                      className="px-6 py-2.5 border border-brand-gold text-brand-gold font-sans text-xs tracking-widest uppercase hover:bg-brand-gold hover:text-brand-black transition-all"
                    >
                      Explore Catalogue
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {activeCustomer.savedProducts.map(prodId => {
                      const product = products.find(p => p.id === prodId);
                      if (!product) return null;

                      return (
                        <div key={product.id} className="bg-brand-black/40 border border-brand-gold/10 p-3 hover:border-brand-gold/45 transition-all flex flex-col justify-between group relative">
                          <div 
                            onClick={() => {
                              navigateTo('/');
                              setTimeout(() => {
                                window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product } }));
                              }, 200);
                            }}
                            className="relative aspect-[3/4] overflow-hidden mb-3 bg-brand-gray cursor-pointer"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveSaved(product.id);
                              }}
                              className="absolute top-2 right-2 p-1.5 bg-brand-black/85 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors z-10"
                              title="Remove Favorite"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div>
                            <span className="text-[8px] tracking-widest text-brand-gold font-bold uppercase font-sans block mb-1">
                              {product.category}
                            </span>
                            <h4 
                              onClick={() => {
                                navigateTo('/');
                                setTimeout(() => {
                                  window.dispatchEvent(new CustomEvent('ahlaf_select_product', { detail: { product } }));
                                }, 200);
                              }}
                              className="font-cinzel text-xs font-bold text-brand-ivory hover:text-brand-gold transition-colors mb-1 line-clamp-1 cursor-pointer"
                            >
                              {product.name}
                            </h4>
                            <p className="font-mono text-xs text-brand-gold font-semibold mb-3">
                              ৳{product.price}
                            </p>

                            <button
                              onClick={() => handleAddToCart(product)}
                              className="w-full py-2 bg-brand-gold text-brand-black font-sans text-[10px] tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-colors duration-300 rounded-none cursor-pointer"
                            >
                              Add to Bag
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SECTION: SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-brand-gray/60 border border-brand-gold/15 p-6 md:p-8 glass-panel min-h-[400px]">
                <div className="border-b border-brand-gold/10 pb-4 mb-6">
                  <h2 className="font-cinzel text-lg font-bold tracking-widest text-brand-gold uppercase">PATRON LEDGER COORDINATES</h2>
                  <p className="font-sans text-[11px] text-brand-ivory/50">Modify security secrets and delivery addresses below</p>
                </div>

                <form onSubmit={handleUpdateSettings} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                        Patron Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={setNewName}
                        onChange={(e) => setSetNewName(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                        Phone Contact
                      </label>
                      <input
                        type="tel"
                        required
                        value={setNewPhone}
                        onChange={(e) => setSetNewPhone(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="sm:col-span-2">
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                        Primary Delivery Destination
                      </label>
                      <input
                        type="text"
                        required
                        value={setNewAddress}
                        onChange={(e) => setSetNewAddress(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                        City Zone
                      </label>
                      <select
                        value={setNewCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-3 py-3 focus:outline-none focus:border-brand-gold cursor-pointer"
                      >
                        <option value="Dhaka">Dhaka</option>
                        <option value="Chittagong">Chittagong</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Khulna">Khulna</option>
                        <option value="Barisal">Barisal</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                      Primary Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={setNewEmail}
                      onChange={(e) => setSetNewEmail(e.target.value)}
                      className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div className="pt-6 border-t border-brand-gold/10">
                    <h3 className="font-cinzel text-xs font-bold text-brand-gold tracking-widest uppercase mb-4">Update Security Password</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                          New Password (optional)
                        </label>
                        <input
                          type="password"
                          placeholder="Leave blank to keep current"
                          value={setNewPassword}
                          onChange={(e) => setSetNewPassword(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-brand-gold text-[10px] tracking-widest uppercase font-bold mb-2">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          placeholder="Leave blank to keep current"
                          value={setNewConfirmPassword}
                          onChange={(e) => setNewConfirmPassword(e.target.value)}
                          className="w-full bg-brand-black border border-brand-gold/15 text-brand-ivory font-sans text-xs px-4 py-3 focus:outline-none focus:border-brand-gold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      className="px-8 py-3.5 bg-brand-gold text-brand-black font-sans text-xs tracking-widest uppercase font-bold border border-brand-gold hover:bg-transparent hover:text-brand-gold transition-all duration-300 gold-button-glow cursor-pointer"
                    >
                      Update Patron Ledger
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
