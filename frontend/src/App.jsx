import { useState, useRef, useEffect } from 'react';

// ─────────────────────────────────────────────
// PROFESSIONAL PRELOADER
// ─────────────────────────────────────────────
function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const imageSrcs = [
      '/logo.png',
      '/img/action-football.png',
      '/img/closeup-lens.png',
      '/img/closeup-strap.jpg',
      '/img/closeup-foam.png',
    ];
    let loaded = 0;
    const total = imageSrcs.length;

    const tick = () => {
      loaded += 1;
      const pct = Math.min(Math.round((loaded / total) * 100), 100);
      setProgress(pct);
      if (pct >= 100) {
        setTimeout(() => {
          setFadeOut(true);
          setTimeout(onComplete, 600);
        }, 300);
      }
    };

    setProgress(5);
    imageSrcs.forEach((src) => {
      const img = new Image();
      img.onload = tick;
      img.onerror = tick;
      img.src = src;
    });

    const fallback = setTimeout(() => {
      setProgress(100);
      setTimeout(() => { setFadeOut(true); setTimeout(onComplete, 600); }, 300);
    }, 4500);

    return () => clearTimeout(fallback);
  }, [onComplete]);

  return (
    <div className={`preloader-overlay${fadeOut ? ' preloader-fadeout' : ''}`} role="status" aria-label="Loading">
      <div className="preloader-scanlines" />
      <div className="preloader-orb preloader-orb-1" />
      <div className="preloader-orb preloader-orb-2" />
      <div className="preloader-content">
        <div className="preloader-logo-ring">
          <img src="/logo.png" alt="Goggles BD" className="preloader-logo-img" />
        </div>
        <h1 className="preloader-brand-name">GOGGLES BD</h1>
        <p className="preloader-tagline">FOOTBALL OPTICS</p>
        <div className="preloader-bar-track">
          <div className="preloader-bar-fill" style={{ width: `${progress}%` }} />
          <div className="preloader-bar-glow" style={{ left: `${progress}%` }} />
        </div>
        <span className="preloader-pct">{progress}%</span>
        <p className="preloader-status">
          {progress < 40 ? 'Initialising optics…' : progress < 80 ? 'Loading gear assets…' : 'Almost ready…'}
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LAZY IMAGE with blur-up fade
// ─────────────────────────────────────────────
function LazyImg({ src, alt, className = '', style = {}, ...rest }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);
  useEffect(() => { if (imgRef.current?.complete) setLoaded(true); }, []);
  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={className}
      style={{ ...style, transition: 'opacity 0.4s ease', opacity: loaded ? 1 : 0 }}
      {...rest}
    />
  );
}
import { 
  ShoppingBag, 
  Menu, 
  X, 
  Shield, 
  Droplet, 
  Zap, 
  RotateCw, 
  Palette, 
  Eye, 
  Star, 
  ChevronRight,
  Info,
  Check,
  Plus,
  Minus,
  Trash2,
  ArrowUp,
  CheckCircle,
  CreditCard,
  LogIn,
  LogOut,
  Mail,
  User,
  ShoppingBag as BagIcon,
  Tag,
  History
} from 'lucide-react';

// Import Firebase config services
import { 
  auth, 
  db, 
  analytics,
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  addDoc, 
  serverTimestamp 
} from './firebase';

import { logEvent } from 'firebase/analytics';

// Import EmailJS client
import emailjs from '@emailjs/browser';

// Import Order History component
import OrderHistory from './components/OrderHistory';

// Preset colors for the lens customizer
const LENS_COLORS = [
  { name: 'Electric Yellow', hex: '#FFD700', label: 'Gold Shield' },
  { name: 'Electric Cyan', hex: '#00FBFB', label: 'Cyber Ice' },
  { name: 'Smoke Black', hex: '#222222', label: 'Dark Stealth' },
  { name: 'Red Fire', hex: '#FF3333', label: 'Rage Red' },
  { name: 'Crystal Clear', hex: '#FFFFFF', label: 'Clear Vision' }
];

function App() {
  // ── Preloader ──
  const [appReady, setAppReady] = useState(false);
  // Navigation Section View State: 'landing', 'cart', 'checkout'
  const [currentView, setCurrentView] = useState('landing');
  
  // Mobile drawer menu visibility
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Firebase Auth states
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Dynamic Shopping Cart states
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [animateCart, setAnimateCart] = useState(false);
  
  // Coupon Engine states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0); // 0% default
  const [couponError, setCouponError] = useState('');

  // Shipping & Region state
  const [shippingCity, setShippingCity] = useState('Dhaka');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const FLAT_DELIVERY_CHARGE = 150; // Flat ৳150 delivery fee

  // Checkout Billing Form state
  const [billingName, setBillingName] = useState('');
  const [billingPhone, setBillingPhone] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod'); // cod / mobile
  const [transactionId, setTransactionId] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Checkout Success / Simulated Email States
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);
  const [firebaseStatus, setFirebaseStatus] = useState('connected');
  const [emailStatus, setEmailStatus] = useState('idle');
  const [showSimulatedEmail, setShowSimulatedEmail] = useState(false);

  // Gallery main image selection
  const [selectedImage, setSelectedImage] = useState('/img/action-football.png');
  const [activeThumb, setActiveThumb] = useState(0);

  // 3D main product viewer states
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeColorIndex, setActiveColorIndex] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);
  const [gltfLoaded, setGltfLoaded] = useState(false);

  // Scroll visibility states
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  // Reference to the main 3D product viewer model-viewer element
  const mainViewerRef = useRef(null);

  // Calculate dynamic Cart metrics
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const discountAmount = Math.round(cartSubtotal * (discountPercent / 100));
  const grandTotal = cartSubtotal + FLAT_DELIVERY_CHARGE - discountAmount;

  // Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Initialize EmailJS key
  useEffect(() => {
    const key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    if (key && key !== 'your_emailjs_public_key_here') {
      emailjs.init(key);
    }
  }, []);

  // Google Login Popup
  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setShowLoginModal(false);
    } catch (err) {
      console.error("Authentication Error: ", err);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentView('landing');
    } catch (err) {
      console.error("Signout Error: ", err);
    }
  };

  // Add item to cart dynamically
  const handleAddToCart = (id, name, price, image) => {
    setCartItems(prevItems => {
      const existing = prevItems.find(item => item.id === id);
      if (existing) {
        return prevItems.map(item => item.id === id ? { ...item, qty: item.qty + 1 } : item);
      } else {
        return [...prevItems, { id, name, price, qty: 1, image }];
      }
    });
    
    // Toggle cart drawer and dynamic badge pulse
    setIsCartOpen(true);
    setAnimateCart(true);
    setTimeout(() => setAnimateCart(false), 500);
  };

  // Update Cart Quantity
  const updateCartQty = (id, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCartItems(prevItems => prevItems.map(item => item.id === id ? { ...item, qty: newQty } : item));
  };

  // Remove item from Cart
  const handleRemoveItem = (id) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  // Apply Coupon code
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.trim().toUpperCase();

    if (code === 'GOGGLES10') {
      setAppliedCoupon('GOGGLES10');
      setDiscountPercent(10);
      setCouponInput('');
    } else if (code === 'WELCOME20') {
      setAppliedCoupon('WELCOME20');
      setDiscountPercent(20);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code. Try GOGGLES10 or WELCOME20.');
    }
  };

  // Remove Applied Coupon
  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    setDiscountPercent(0);
  };

  // Check out block: Requires authentication
  const handleProceedToCheckout = () => {
    if (!user) {
      setIsCartOpen(false);
      setShowLoginModal(true);
    } else {
      setIsCartOpen(false);
      setBillingName(user.displayName || '');
      setFormErrors({});
      setCurrentView('checkout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Place Order Action: Writes to Firestore & Dispatches EmailJS
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormErrors({});

    // Simple Form Validation
    const errors = {};
    if (!billingName.trim()) errors.name = 'Full Name is required.';
    if (!billingPhone.trim()) errors.phone = 'Phone Number is required.';
    if (!billingAddress.trim()) errors.address = 'Delivery Address is required.';
    if (paymentMethod === 'mobile' && !transactionId.trim()) errors.transactionId = 'Transaction ID is required for Mobile Banking.';
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const orderId = 'GBD-' + Math.floor(100000 + Math.random() * 900000);
    const orderData = {
      orderId,
      userId: user.uid,
      userName: billingName,
      userEmail: user.email,
      phone: billingPhone,
      address: billingAddress,
      city: shippingCity,
      items: cartItems.map(item => ({ id: item.id, name: item.name, price: item.price, qty: item.qty })),
      subtotal: cartSubtotal,
      discount: discountAmount,
      deliveryCharge: FLAT_DELIVERY_CHARGE,
      grandTotal: grandTotal,
      paymentMethod,
      transactionId: paymentMethod === 'mobile' ? transactionId.trim() : 'N/A (Cash on Delivery)',
      orderStatus: 'Processing',
      createdAt: new Date().toISOString()
    };

    setFirebaseStatus('connecting');
    setEmailStatus('sending');

    // 1. Write Order to Firestore
    try {
      // Using standard db collection reference
      await addDoc(collection(db, 'orders'), {
        ...orderData,
        createdAt: serverTimestamp() // Use Firebase Server Timestamp
      });
      setFirebaseStatus('success');
    } catch (err) {
      console.warn("Firestore database write failed (API keys might be placeholder):", err);
      setFirebaseStatus('failed');
      // We log to console so they can verify the exact structure in the terminal
      console.log("Mock Firestore Document Created:", orderData);
    }

    // 2. Dispatch Email Confirmation via EmailJS
    const emailTemplateParams = {
      order_id: orderId,
      customer_name: billingName,
      customer_email: user.email,
      customer_phone: billingPhone,
      delivery_address: `${billingAddress}, ${shippingCity}, Bangladesh`,
      payment_method: paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Mobile Banking (bKash/Nagad)',
      transaction_id: paymentMethod === 'mobile' ? transactionId.trim() : 'N/A',
      subtotal: `৳${cartSubtotal.toLocaleString()} TK`,
      discount: `৳${discountAmount.toLocaleString()} TK`,
      delivery_fee: `৳${FLAT_DELIVERY_CHARGE.toLocaleString()} TK`,
      grand_total: `৳${grandTotal.toLocaleString()} TK`,
      order_items: cartItems.map(item => `${item.name} (x${item.qty}) - ৳${(item.price * item.qty).toLocaleString()} TK`).join('\n')
    };

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

    if (serviceId && templateId && serviceId !== 'your_emailjs_service_id_here') {
      try {
        await emailjs.send(serviceId, templateId, emailTemplateParams);
        setEmailStatus('success');
      } catch (err) {
        console.warn("EmailJS sending failed (template credentials missing):", err);
        setEmailStatus('failed');
      }
    } else {
      console.log("Mock Email Dispatched (Credentials not configured in .env):", emailTemplateParams);
      setEmailStatus('simulated');
    }

    // Finalize states
    setLastPlacedOrder(orderData);
    setCheckoutSuccess(true);
  };

  // Close successful order screen and clear bag
  const confirmOrderSuccessClose = () => {
    setCartItems([]);
    setAppliedCoupon('');
    setDiscountPercent(0);
    setCheckoutSuccess(false);
    setCurrentView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Thumbnail list for the "Action in Sight" gallery
  const galleryThumbnails = [
    { src: '/img/closeup-lens.png', label: 'Aggressive Front Lens' },
    { src: '/img/closeup-strap.jpg', label: 'High-Tension Strap' },
    { src: '/img/closeup-foam.png', label: 'Comfort Foam Padding' },
    { src: '/img/action-football.png', label: 'Field Action Detail' }
  ];

  // Function to change lens colors using the model-viewer Material API
  const applyLensColor = (colorHex, index) => {
    setActiveColorIndex(index);
    const viewer = mainViewerRef.current;
    if (!viewer) return;

    if (viewer.model) {
      const r = parseInt(colorHex.slice(1, 3), 16) / 255;
      const g = parseInt(colorHex.slice(3, 5), 16) / 255;
      const b = parseInt(colorHex.slice(5, 7), 16) / 255;
      const alpha = 0.65; // keep lens transparent/translucent

      let lensFound = false;

      // Scan all materials and target ones that look like glass, lens, visor or transparent shields
      viewer.model.materials.forEach((material) => {
        const matName = material.name.toLowerCase();
        if (
          matName.includes('lens') || 
          matName.includes('glass') || 
          matName.includes('visor') || 
          matName.includes('shield') ||
          matName.includes('transparent') ||
          matName.includes('tint')
        ) {
          material.pbrMetallicRoughness.setBaseColorFactor([r, g, b, alpha]);
          lensFound = true;
        }
      });

      // Fallback: If no material matches standard naming, apply to first material index (or all)
      if (!lensFound && viewer.model.materials.length > 0) {
        viewer.model.materials[0].pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1.0]);
      }
    }
  };

  // Cycle lens colors
  const cycleLensColor = () => {
    const nextIndex = (activeColorIndex + 1) % LENS_COLORS.length;
    applyLensColor(LENS_COLORS[nextIndex].hex, nextIndex);
  };

  // Setup observers and scroll listeners
  useEffect(() => {
    // 3D loader listeners
    const viewer = mainViewerRef.current;
    const handleLoad = () => {
      setGltfLoaded(true);
      applyLensColor(LENS_COLORS[0].hex, 0);
    };
    if (viewer) viewer.addEventListener('load', handleLoad);

    // Scroll to Top visibility logic
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);

    // Scroll spy IntersectionObserver for navbar highlighting
    const sections = ['hero', 'collections', 'features', 'gallery', 'viewer', 'reviews'];
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -50% 0px', // triggers when section is centered
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      if (viewer) viewer.removeEventListener('load', handleLoad);
      window.removeEventListener('scroll', handleScroll);
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
    };
  }, []);

  // Smooth-scroll to a section WITHOUT adding #hash to the URL
  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    setCurrentView('landing');
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Show preloader until assets are ready
  if (!appReady) return <Preloader onComplete={() => setAppReady(true)} />;

  return (
    <div className="relative dot-grid-bg min-h-screen bg-charcoal text-gray-100 flex flex-col">
      
      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Section */}
          <a 
            href="#" 
            onClick={() => setCurrentView('landing')}
            className="flex items-center space-x-3 group"
          >
            <img 
              src="/logo.png" 
              alt="Goggles BD Logo" 
              className="h-16 md:h-18 w-auto transition-transform duration-300 group-hover:scale-105"
              fetchpriority="high"
            />
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-sora font-black tracking-wider text-lg md:text-xl bg-gradient-to-r from-white via-white to-brand-yellow bg-clip-text text-transparent leading-none">
                GOGGLES BD
              </span>
              <span className="font-space text-[9px] md:text-[10px] tracking-[0.22em] text-brand-yellow font-bold uppercase mt-1.5 leading-none">
                FOOTBALL OPTICS
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links (Only active when on landing page) */}
          <nav className="hidden md:flex items-center space-x-8">
            {[
              { id: 'hero',        label: 'HOME' },
              { id: 'collections', label: 'COLLECTIONS' },
              { id: 'features',    label: 'FEATURES' },
              { id: 'gallery',     label: 'GALLERY' },
              { id: 'viewer',      label: '3D VIEWER' },
              { id: 'reviews',     label: 'REVIEWS' },
            ].map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => scrollToSection(e, id)}
                className={`font-space text-xs font-bold tracking-widest transition-all duration-200 relative py-1 ${
                  currentView === 'landing' && activeSection === id
                    ? 'text-brand-yellow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {label}
                {currentView === 'landing' && activeSection === id && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-yellow"></span>
                )}
              </a>
            ))}
          </nav>

          {/* Right Action Icons (Auth + Cart) */}
          <div className="flex items-center space-x-4">
            
            {/* Firebase Auth Button */}
            {user ? (
              <div className="flex items-center space-x-3 bg-white/5 border border-white/5 pl-2.5 pr-4 py-1.5 rounded-full">
                <img 
                  src={user.photoURL || '/img/action-football.png'} 
                  alt={user.displayName || 'Google Athlete'} 
                  className="w-7 h-7 rounded-full border border-brand-yellow/30 object-cover"
                />
                <span className="hidden lg:inline font-space text-xs font-bold uppercase tracking-wider text-gray-300">
                  {user.displayName?.split(' ')[0]}
                </span>
                <button
                  onClick={() => {
                    setCurrentView('history');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`transition-colors p-1 ${currentView === 'history' ? 'text-brand-yellow' : 'text-gray-400 hover:text-brand-yellow'}`}
                  title="Order History"
                >
                  <History className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setShowLoginModal(true)}
                className="font-space font-bold text-xs tracking-widest text-charcoal bg-brand-yellow hover:bg-white px-5 py-2.5 clip-tactical-sm transition-all duration-300 flex items-center space-x-2 shadow-glow-yellow"
              >
                <LogIn className="w-4 h-4" />
                <span>SIGN IN</span>
              </button>
            )}

            {/* Shopping Cart Trigger */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className={`relative p-2.5 rounded-full border border-white/5 hover:border-brand-yellow/30 bg-white/5 text-gray-200 hover:text-brand-yellow transition-all duration-300 ${animateCart ? 'scale-110 shadow-glow-yellow' : ''}`}
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-yellow text-charcoal font-space font-bold text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-charcoal animate-pulse">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md bg-brand-yellow text-charcoal hover:bg-white hover:text-charcoal transition-all duration-300"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-panel border-t border-white/5 animate-slide-up">
            <div className="px-4 pt-4 pb-6 space-y-3 flex flex-col">
              {[
                { id: 'hero',        label: 'HOME' },
                { id: 'collections', label: 'COLLECTIONS' },
                { id: 'features',    label: 'FEATURES' },
                { id: 'gallery',     label: 'GALLERY' },
                { id: 'viewer',      label: '3D VIEWER' },
                { id: 'reviews',     label: 'REVIEWS' },
              ].map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => scrollToSection(e, id)}
                  className="font-space text-sm font-bold tracking-widest p-2 rounded-md text-gray-200 hover:text-brand-yellow transition-colors"
                >
                  {label}
                </a>
              ))}
              {user && (
                <button
                  onClick={() => {
                    setCurrentView('history');
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-space text-sm font-bold tracking-widest p-2 rounded-md text-brand-yellow hover:text-white transition-colors text-left"
                >
                  ORDER HISTORY
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Google Login Required Overlay Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowLoginModal(false)}></div>
          <div className="glass-panel max-w-sm w-full rounded-2xl p-8 border border-white/10 relative z-10 text-center animate-slide-up">
            
            <button 
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 rounded-full bg-brand-yellow/10 border border-brand-yellow/20 flex items-center justify-center text-brand-yellow mb-4">
              <User className="w-6 h-6" />
            </div>

            <h3 className="font-sora font-extrabold uppercase text-lg text-white">
              ATHLETE CHECK-IN
            </h3>
            <p className="font-inter text-gray-400 text-xs leading-relaxed my-4">
              Access Goggles BD database. Complete checkout securely and track shipping updates via your Google account credentials.
            </p>

            <button 
              onClick={handleGoogleLogin}
              className="w-full font-space font-bold text-xs tracking-widest text-charcoal bg-brand-yellow hover:bg-white py-3.5 clip-tactical-sm transition-all duration-300 flex items-center justify-center space-x-2.5 shadow-glow-yellow"
            >
              {/* Custom Google Vector Icon */}
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.29 0-5.975-2.717-5.975-6s2.685-6 5.975-6c1.5 0 2.87.514 3.96 1.372l2.42-2.42C16.91 3.257 14.7 2 12.24 2 6.58 2 2 6.58 2 12s4.58 10 10.24 10c5.786 0 9.77-4.028 9.77-9.77 0-.515-.086-.943-.172-1.372H12.24z"/>
              </svg>
              <span>SIGN IN WITH GOOGLE</span>
            </button>
          </div>
        </div>
      )}

      {/* Shopping Cart Sliding Sidebar Drawer (Screenshot 1 Match) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div 
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 opacity-100"
          ></div>

          <div className="absolute inset-y-0 right-0 max-w-full flex">
            <div className="w-screen sm:max-w-md bg-white text-gray-900 shadow-2xl flex flex-col h-full animate-slide-up relative">
              
              {/* Header */}
              <div className="px-6 py-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-inter font-black text-xl text-gray-900 tracking-tight">
                  Shopping cart
                </h2>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center space-x-1.5 text-gray-500 hover:text-black transition"
                >
                  <X className="w-4 h-4" />
                  <span className="font-inter text-sm font-semibold">Close</span>
                </button>
              </div>

              {/* Scrollable Items list */}
              <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-gray-100">
                {cartItems.length > 0 ? (
                  cartItems.map((item) => (
                    <div key={item.id} className="py-6 flex items-start justify-between space-x-4">
                      
                      {/* Image Thumbnail */}
                      <div className="w-16 h-16 rounded bg-gray-50 border border-gray-100 flex-shrink-0 p-1 flex items-center justify-center">
                        <LazyImg src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                      </div>

                      {/* Title & Price details */}
                      <div className="flex-1 text-left min-w-0">
                        <h4 className="font-inter font-bold text-sm text-gray-900 leading-snug">{item.name}</h4>
                        <div className="font-inter text-xs text-gray-500 font-semibold mt-1">
                          {item.qty} × ৳ {item.price.toLocaleString()}.00
                        </div>
                      </div>

                      {/* Delete cross */}
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-gray-400 hover:text-black transition p-1"
                        aria-label="Remove item"
                      >
                        <X className="w-4 h-4" />
                      </button>

                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-inter font-bold text-gray-900">Your Cart is Empty</p>
                      <p className="font-inter text-gray-500 text-xs mt-1">Add items to view them here.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer Summary Card */}
              {cartItems.length > 0 && (
                <div className="px-6 py-6 border-t border-gray-100 bg-gray-50 flex flex-col space-y-4">
                  <div className="flex justify-between items-baseline">
                    <span className="font-inter text-base font-black text-gray-900">Subtotal:</span>
                    <span className="font-inter text-xl font-black text-gray-900">
                      ৳ {cartSubtotal.toLocaleString()}.00
                    </span>
                  </div>
                  
                  <div className="flex flex-col space-y-2.5 pt-2">
                    {/* View Cart Button */}
                    <button 
                      onClick={() => {
                        setIsCartOpen(false);
                        setCurrentView('cart');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full font-inter font-bold text-sm text-gray-800 bg-[#f4f4f4] hover:bg-gray-200 py-3.5 rounded-full transition duration-200"
                    >
                      View Cart
                    </button>
                    {/* Checkout Button */}
                    <button 
                      onClick={handleProceedToCheckout}
                      className="w-full font-inter font-bold text-sm text-white bg-gray-900 hover:bg-black py-3.5 rounded-full transition duration-200"
                    >
                      Checkout
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Checkout Success Screen with Simulated Email Receipt */}
      {checkoutSuccess && lastPlacedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center bg-black/85 backdrop-blur-md">
          <div className="max-w-2xl w-full glass-panel rounded-2xl border border-brand-yellow/30 p-8 text-center animate-slide-up my-8 max-h-[90vh] overflow-y-auto">
            
            <div className="mx-auto w-14 h-14 rounded-full bg-brand-yellow/10 border border-brand-yellow/20 flex items-center justify-center text-brand-yellow mb-4">
              <CheckCircle className="w-8 h-8 animate-bounce" />
            </div>

            <h2 className="font-sora font-extrabold uppercase text-xl text-white tracking-wide leading-tight">
              Tactical Order Logged
            </h2>
            <p className="font-space text-xs text-brand-yellow tracking-widest font-bold mt-1 uppercase">
              ID: {lastPlacedOrder.orderId}
            </p>

            {/* Simulated Database Status Badges */}
            <div className="flex flex-wrap justify-center gap-3 my-4">
              <span className={`font-space text-[9px] font-bold px-3 py-1 rounded-sm border ${
                firebaseStatus === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}>
                FIRESTORE: {firebaseStatus === 'success' ? 'DOCUMENT COMMITTED' : 'OFFLINE SIMULATED'}
              </span>
              <span className={`font-space text-[9px] font-bold px-3 py-1 rounded-sm border ${
                emailStatus === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-brand-yellow/10 border-brand-yellow/30 text-brand-yellow'
              }`}>
                EMAIL STATUS: {emailStatus === 'success' ? 'DISPATCHED' : emailStatus === 'simulated' ? 'SIMULATION LOADED' : 'OFFLINE LOGGED'}
              </span>
            </div>

            {/* Primary Order Notification Banner */}
            <div className="bg-brand-yellow/10 border border-brand-yellow/20 rounded-xl p-5 my-6 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-yellow/5 rounded-full filter blur-xl pointer-events-none"></div>
              <h4 className="font-sora font-black text-sm text-brand-yellow uppercase tracking-wide flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>your order are processing we will call back after a while</span>
              </h4>
              <p className="font-inter text-xs text-gray-400 mt-2 leading-relaxed">
                We have logged your shipping details into the database. Our warehouse dispatch agent will call you on **{lastPlacedOrder.phone}** shortly to confirm your dispatch before sending.
              </p>
            </div>

            {/* Simulated Email Inspector Tab */}
            <div className="border border-white/10 rounded-xl overflow-hidden text-left bg-black/60 relative">
              <div className="bg-white/5 px-4 py-3 border-b border-white/10 flex items-center justify-between font-space text-[10px] text-gray-400">
                <span>INBOX RECEIPT PREVIEW // GOGGLES BD</span>
                <button 
                  onClick={() => setShowSimulatedEmail(!showSimulatedEmail)}
                  className="text-brand-yellow font-bold uppercase underline hover:text-white"
                >
                  {showSimulatedEmail ? "Hide email template" : "Show email template"}
                </button>
              </div>

              {showSimulatedEmail && (
                <div className="p-6 bg-white text-gray-900 font-inter text-sm max-h-[350px] overflow-y-auto">
                  {/* Email Header */}
                  <div className="flex items-center justify-between border-b-2 border-gray-100 pb-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <img src="/logo.png" alt="Logo" className="h-10 w-auto" />
                      <span className="font-sora font-black text-lg text-black uppercase tracking-wider">Goggles BD</span>
                    </div>
                    <div className="text-right text-xs text-gray-500 font-semibold">
                      Order ID: {lastPlacedOrder.orderId}
                    </div>
                  </div>

                  {/* Email Headline */}
                  <h3 className="font-sora font-black text-base text-gray-900 uppercase tracking-wide mb-2 text-center text-red-600">
                    your order are processing we will call back after a while
                  </h3>
                  <p className="text-xs text-gray-600 text-center mb-6 leading-normal">
                    Dear {lastPlacedOrder.userName}, thank you for choosing Goggles BD. We have received your order request and are verified to process it. Below are the billing details logged into Firestore database.
                  </p>

                  {/* Email Items table */}
                  <table className="w-full text-xs text-left mb-6 border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500">
                        <th className="pb-2">ITEM DESC</th>
                        <th className="pb-2 text-right">QUANTITY</th>
                        <th className="pb-2 text-right">SUBTOTAL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {cartItems.map((item) => (
                        <tr key={item.id} className="text-gray-800">
                          <td className="py-2.5 font-bold uppercase">{item.name}</td>
                          <td className="py-2.5 text-right font-semibold">{item.qty}</td>
                          <td className="py-2.5 text-right font-semibold">৳{(item.price * item.qty).toLocaleString()}.00</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Email Billing details */}
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100 text-[11px] mb-6">
                    <div>
                      <span className="text-gray-400 block uppercase font-bold text-[9px] tracking-wider mb-1">BILLING CLIENT</span>
                      <span className="text-gray-950 font-bold block">{lastPlacedOrder.userName}</span>
                      <span className="text-gray-600 block">{lastPlacedOrder.phone}</span>
                      <span className="text-gray-600 block">{lastPlacedOrder.userEmail}</span>
                      <span className="text-gray-400 block uppercase font-bold text-[9px] tracking-wider mt-2 mb-0.5">PAYMENT</span>
                      <span className="text-gray-800 font-bold block">
                        {lastPlacedOrder.paymentMethod === 'mobile' ? 'Mobile Banking (bKash/Nagad)' : 'Cash on Delivery'}
                      </span>
                      {lastPlacedOrder.paymentMethod === 'mobile' && lastPlacedOrder.transactionId && (
                        <>
                          <span className="text-gray-400 block uppercase font-bold text-[9px] tracking-wider mt-2 mb-0.5">TRANSACTION ID</span>
                          <span className="text-green-700 font-black block tracking-widest">{lastPlacedOrder.transactionId}</span>
                        </>
                      )}
                    </div>
                    <div>
                      <span className="text-gray-400 block uppercase font-bold text-[9px] tracking-wider mb-1">DELIVERY DEPOT</span>
                      <span className="text-gray-950 font-semibold block">{lastPlacedOrder.address}</span>
                      <span className="text-gray-950 font-bold block">{lastPlacedOrder.city}, Bangladesh</span>
                    </div>
                  </div>

                  {/* Email Totals */}
                  <div className="w-1/2 ml-auto text-xs space-y-2 border-t border-gray-200 pt-3 text-right">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subtotal:</span>
                      <span className="font-semibold text-gray-800">৳{lastPlacedOrder.subtotal.toLocaleString()}.00</span>
                    </div>
                    {lastPlacedOrder.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount:</span>
                        <span>- ৳{lastPlacedOrder.discount.toLocaleString()}.00</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">Delivery Fee:</span>
                      <span className="font-semibold text-gray-800">৳{lastPlacedOrder.deliveryCharge.toLocaleString()}.00</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 pt-2 font-black text-gray-950 text-sm">
                      <span>GRAND TOTAL:</span>
                      <span>৳{lastPlacedOrder.grandTotal.toLocaleString()}.00</span>
                    </div>
                  </div>

                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full">
              <button 
                onClick={confirmOrderSuccessClose}
                className="font-space font-bold text-sm tracking-widest text-charcoal bg-brand-yellow hover:bg-white px-8 py-3.5 clip-tactical-sm transition-all duration-300 flex-1"
              >
                FINALIZE LOADOUT
              </button>
              {user && (
                <button 
                  onClick={() => {
                    confirmOrderSuccessClose();
                    setCurrentView('history');
                  }}
                  className="font-space font-bold text-sm tracking-widest text-white bg-white/5 border border-white/10 hover:bg-white hover:text-charcoal px-8 py-3.5 clip-tactical-sm transition-all duration-300 flex-1"
                >
                  VIEW PAST ORDERS
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main viewport area switcher */}
      <main className="flex-grow">
        
        {/* VIEW 1: Main E-Commerce Landing Page */}
        {currentView === 'landing' && (
          <>
            {/* 2. Hero Section */}
            <section id="hero" className="relative pt-10 pb-20 lg:py-32 overflow-hidden flex items-center">
              <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] glow-blue rounded-full filter blur-[80px] pointer-events-none animate-pulse-glow"></div>
              <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] glow-yellow rounded-full filter blur-[60px] pointer-events-none"></div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  
                  {/* Hero Left Content */}
                  <div className="lg:col-span-7 flex flex-col space-y-6 text-left relative z-10">
                    <div className="flex items-center space-x-2">
                      <span className="h-0.5 w-8 bg-brand-yellow inline-block"></span>
                      <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                        PRO-SERIES // INTEL STATION
                      </span>
                    </div>
                    
                    <h1 className="font-sora font-extrabold uppercase text-4xl sm:text-5xl lg:text-7xl tracking-tighter text-white leading-tight">
                      DOMINATE THE FIELD. <br />
                      <span className="bg-gradient-to-r from-brand-yellow via-yellow-300 to-yellow-500 bg-clip-text text-transparent drop-shadow-sm">
                        PROTECT YOUR VISION.
                      </span>
                    </h1>

                    <p className="font-inter text-gray-400 text-base sm:text-lg max-w-xl leading-relaxed">
                      Elite-grade football goggles engineered for high-performance athletes. 
                      Designed to offer uncompromised eye protection, anti-fog military-grade shields, and a secure locked-in fit.
                    </p>

                    {/* Hero Price & Action buttons */}
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 pt-2">
                      <div className="flex flex-col text-left font-space">
                        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">INTRODUCTORY OFFER</span>
                        <div className="flex items-baseline space-x-1.5">
                          <span className="text-3xl font-black text-white">৳1,500</span>
                          <span className="text-xs text-brand-yellow font-extrabold tracking-widest uppercase">TK</span>
                          <span className="text-xs text-gray-500 line-through ml-2">৳2,400</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-4">
                        <button 
                          onClick={() => handleAddToCart(1, 'Stealth Black Pro', 1500, '/img/action-football.png')}
                          className="font-space font-bold text-sm tracking-widest text-charcoal bg-brand-yellow hover:bg-white px-8 py-4 clip-tactical transition-all duration-300 hover:scale-[1.03] hover:shadow-glow-yellow"
                        >
                          SHOP THE COLLECTION
                        </button>
                      </div>
                    </div>

                    {/* Technical stats tickers (HUD vibe) */}
                    <div className="grid grid-cols-3 gap-6 pt-10 border-t border-white/5">
                      <div>
                        <div className="font-space text-2xl font-bold text-white tracking-wider">68G</div>
                        <div className="font-space text-[10px] text-gray-500 uppercase tracking-widest">FEATHERWEIGHT</div>
                      </div>
                      <div>
                        <div className="font-space text-2xl font-bold text-brand-yellow tracking-wider">UV400</div>
                        <div className="font-space text-[10px] text-gray-500 uppercase tracking-widest">SHIELD TECH</div>
                      </div>
                      <div>
                        <div className="font-space text-2xl font-bold text-white tracking-wider">ZERO</div>
                        <div className="font-space text-[10px] text-gray-500 uppercase tracking-widest">FOG LENS</div>
                      </div>
                    </div>
                  </div>

                  {/* Hero Right 3D Viewport Container */}
                  <div className="lg:col-span-5 relative flex justify-center items-center h-[350px] sm:h-[450px]">
                    <div className="absolute inset-0 border border-white/5 rounded-full p-6 pointer-events-none animate-pulse-glow">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-brand-yellow"></div>
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-brand-cyan"></div>
                    </div>

                    {/* Main 3D Model-viewer Wrapper */}
                    <div className="w-full h-full glass-card rounded-2xl relative overflow-hidden p-4">
                      <div className="absolute top-4 left-4 font-space text-[9px] text-brand-yellow opacity-40">AUTO_ROTATION: TRUE</div>
                      <div className="absolute top-4 right-4 font-space text-[9px] text-gray-400 opacity-40">MODEL: WIREFRAME_MESH</div>
                      <div className="absolute bottom-4 left-4 font-space text-[9px] text-gray-400 opacity-40">FOV: 45DEG</div>

                      <model-viewer
                        src="/goggles-hero.glb" 
                        alt="PRO-VISION Goggles Hero 3D Viewport"
                        auto-rotate
                        camera-controls
                        shadow-intensity="1"
                        interaction-prompt="none"
                        aria-label="3D model of elite goggles wireframe"
                      >
                        <div slot="poster" className="absolute inset-0 flex items-center justify-center text-xs font-space text-gray-400 bg-charcoal/80">
                          LOADING ENGINE...
                        </div>
                      </model-viewer>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* 2.5 Goggles BD Collections Section */}
            <section id="collections" className="py-20 bg-charcoal border-t border-white/5 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Section Header */}
                <div className="text-center max-w-xl mx-auto mb-16 flex flex-col items-center">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow"></span>
                    <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                      GOGGLES BD // ACTIVE COLLECTION
                    </span>
                  </div>
                  <h2 className="font-sora font-extrabold uppercase text-3xl sm:text-4xl text-white">
                    CHOOSE YOUR SHIELD
                  </h2>
                  <div className="w-16 h-0.5 bg-brand-yellow mt-4 mb-4"></div>
                  <p className="font-inter text-gray-400 text-sm">
                    Unlock peak performance. We customize our frames and strap backing layout to deliver tactical precision on turf fields.
                  </p>
                </div>

                {/* Collections Grid (2 Columns utilizing the 1st and 2nd images) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                  
                  {/* Product Card 1: Stealth Black Pro */}
                  <div className="glass-card rounded-2xl overflow-hidden relative flex flex-col justify-between group border border-white/5 hover:border-brand-yellow/30 transition-all duration-300">
                    <div className="absolute top-4 left-4 z-10 font-space text-[9px] font-bold text-charcoal bg-brand-yellow px-2.5 py-1 rounded-sm shadow-glow-yellow">
                      BEST SELLER
                    </div>
                    <div className="absolute top-4 right-4 z-10 font-space text-[9px] font-bold text-gray-400 bg-charcoal/80 border border-white/10 px-2.5 py-1 rounded-sm">
                      STOCK: 12 UNIT LEFT
                    </div>

                    <div className="w-full aspect-[4/3] overflow-hidden bg-charcoal relative">
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/10 to-transparent z-10 opacity-70"></div>
                      <img 
                        src="/img/action-football.png" 
                        alt="PRO-VISION Stealth Black Pro Goggles" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-8 text-left flex flex-col flex-grow relative bg-charcoal/40">
                      <div className="flex justify-between items-baseline mb-2">
                        <h3 className="font-sora font-extrabold text-2xl text-white uppercase tracking-wide">
                          Stealth Black Pro
                        </h3>
                        <div className="flex items-baseline space-x-0.5 font-space">
                          <span className="text-brand-yellow font-black text-2xl">৳1,500</span>
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">TK</span>
                        </div>
                      </div>

                      <p className="font-inter text-gray-400 text-sm leading-relaxed mb-6 flex-grow">
                        Designed for maximum night-glare deflection and field floodlights. Outfitted with NXT Polycarbonate lenses and matte tactical carbon composite framing.
                      </p>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex text-brand-yellow space-x-1">
                          {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                        </div>
                        
                        <button 
                          onClick={() => handleAddToCart(1, 'Stealth Black Pro', 1500, '/img/action-football.png')}
                          className="font-space font-bold text-xs tracking-wider text-charcoal bg-brand-yellow hover:bg-white px-5 py-2.5 clip-tactical-sm transition-all duration-300"
                        >
                          ADD TO BAG
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Product Card 2: Cyber Strap Grip */}
                  <div className="glass-card rounded-2xl overflow-hidden relative flex flex-col justify-between group border border-white/5 hover:border-brand-yellow/30 transition-all duration-300">
                    <div className="absolute top-4 left-4 z-10 font-space text-[9px] font-bold text-charcoal bg-brand-cyan px-2.5 py-1 rounded-sm shadow-glow-cyan">
                      NEW BATCH
                    </div>
                    <div className="absolute top-4 right-4 z-10 font-space text-[9px] font-bold text-gray-400 bg-charcoal/80 border border-white/10 px-2.5 py-1 rounded-sm">
                      STOCK: 8 UNIT LEFT
                    </div>

                    <div className="w-full aspect-[4/3] overflow-hidden bg-charcoal relative">
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/10 to-transparent z-10 opacity-70"></div>
                      <img 
                        src="/img/closeup-strap.jpg" 
                        alt="PRO-VISION Cyber Strap Grip Goggles" 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-8 text-left flex flex-col flex-grow relative bg-charcoal/40">
                      <div className="flex justify-between items-baseline mb-2">
                        <h3 className="font-sora font-extrabold text-2xl text-white uppercase tracking-wide">
                          Cyber Strap Grip
                        </h3>
                        <div className="flex items-baseline space-x-0.5 font-space">
                          <span className="text-brand-yellow font-black text-2xl">৳1,500</span>
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">TK</span>
                        </div>
                      </div>

                      <p className="font-inter text-gray-400 text-sm leading-relaxed mb-6 flex-grow">
                        Engineered with dynamic double-tension elastic fibers and interior triple-line non-slip silicone backing to completely lock into helmet pads without movement.
                      </p>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                        <div className="flex text-brand-yellow space-x-1">
                          {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                        </div>
                        
                        <button 
                          onClick={() => handleAddToCart(2, 'Cyber Strap Grip', 1500, '/img/closeup-strap.jpg')}
                          className="font-space font-bold text-xs tracking-wider text-charcoal bg-brand-yellow hover:bg-white px-5 py-2.5 clip-tactical-sm transition-all duration-300"
                        >
                          ADD TO BAG
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* 3. Core Features Grid */}
            <section id="features" className="py-20 bg-matteblack/30 border-y border-white/5 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Section Header */}
                <div className="text-center max-w-xl mx-auto mb-16 flex flex-col items-center">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow"></span>
                    <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                      FEATURES SHOWCASE // TECH DESIGN
                    </span>
                  </div>
                  <h2 className="font-sora font-extrabold uppercase text-3xl sm:text-4xl text-white">
                    ENGINEERED FOR THE GRIDIRON
                  </h2>
                  <div className="w-16 h-0.5 bg-brand-yellow mt-4 mb-4"></div>
                  <p className="font-inter text-gray-400 text-sm">
                    Every component of the PRO-VISION goggles has been crafted, tested, and optimized to meet elite college and professional league requirements.
                  </p>
                </div>

                {/* Feature Cards Grid (3 Columns) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Feature 1 */}
                  <div className="glass-card glass-card-hover rounded-xl p-8 flex flex-col space-y-6 text-left relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 glow-cyan rounded-full filter blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20 p-3.5 rounded-lg w-fit transition-transform duration-300 group-hover:scale-115">
                      <Shield className="w-6 h-6" />
                    </div>
                    <h3 className="font-sora font-bold text-xl text-white">Anti-Scratch Coating</h3>
                    <p className="font-inter text-gray-400 text-sm leading-relaxed flex-grow">
                      Military-grade silica hard-coating prevents fine scratches from turf impacts and sand grit. Keeps your sight lines crystal clear from kickoff to final whistle.
                    </p>
                    <div className="w-full h-40 bg-charcoal/50 rounded-lg border border-white/5 relative overflow-hidden flex items-center justify-center mt-4">
                      <div className="absolute top-2 left-2 font-space text-[8px] text-brand-cyan opacity-40">COMPONENT_VIEW // LENS</div>
                      <model-viewer
                        src="/goggles-hero.glb"
                        alt="Lens Close-up View"
                        camera-orbit="0deg 85deg 1.2m"
                        interaction-prompt="none"
                        auto-rotate
                        rotation-per-second="10deg"
                      ></model-viewer>
                    </div>
                  </div>

                  {/* Feature 2 */}
                  <div className="glass-card glass-card-hover rounded-xl p-8 flex flex-col space-y-6 text-left relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 glow-blue rounded-full filter blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="bg-brand-blue/10 text-brand-blue border border-brand-blue/20 p-3.5 rounded-lg w-fit transition-transform duration-300 group-hover:scale-115">
                      <Droplet className="w-6 h-6" />
                    </div>
                    <h3 className="font-sora font-bold text-xl text-white">Impact Resistance</h3>
                    <p className="font-inter text-gray-400 text-sm leading-relaxed flex-grow">
                      Formulated with ultra-high-density polycarbonate capable of absorbing direct collisions from players or loose helmets without shattering or micro-fracturing.
                    </p>
                    <div className="w-full h-40 bg-charcoal/50 rounded-lg border border-white/5 relative overflow-hidden flex items-center justify-center mt-4">
                      <div className="absolute top-2 left-2 font-space text-[8px] text-brand-blue opacity-40">COMPONENT_VIEW // FRAME</div>
                      <model-viewer
                        src="/goggles-hero.glb"
                        alt="Frame Close-up View"
                        camera-orbit="45deg 75deg 1.4m"
                        interaction-prompt="none"
                        auto-rotate
                        rotation-per-second="-10deg"
                      ></model-viewer>
                    </div>
                  </div>

                  {/* Feature 3 */}
                  <div className="glass-card glass-card-hover rounded-xl p-8 flex flex-col space-y-6 text-left relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 glow-yellow rounded-full filter blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="bg-brand-yellow/10 text-brand-yellow border border-brand-yellow/20 p-3.5 rounded-lg w-fit transition-transform duration-300 group-hover:scale-115">
                      <Zap className="w-6 h-6" />
                    </div>
                    <h3 className="font-sora font-bold text-xl text-white">Comfort Flex Padding</h3>
                    <p className="font-inter text-gray-400 text-sm leading-relaxed flex-grow">
                      Molded thermoformed dual-layer face foam manages sweat absorption and distributes pressure points evenly, securing the goggles perfectly below your football helmet.
                    </p>
                    <div className="w-full h-40 bg-charcoal/50 rounded-lg border border-white/5 relative overflow-hidden flex items-center justify-center mt-4">
                      <div className="absolute top-2 left-2 font-space text-[8px] text-brand-yellow opacity-40">COMPONENT_VIEW // STRAP</div>
                      <model-viewer
                        src="/goggles-hero.glb"
                        alt="Strap Close-up View"
                        camera-orbit="180deg 80deg 1.3m"
                        interaction-prompt="none"
                        auto-rotate
                        rotation-per-second="12deg"
                      ></model-viewer>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* 4. "Action In Sight" Image Gallery */}
            <section id="gallery" className="py-20 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Section Header */}
                <div className="text-left mb-12 flex flex-col">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="h-0.5 w-8 bg-brand-yellow"></span>
                    <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                      ACTION IN SIGHT // PHOTO GALLERY
                    </span>
                  </div>
                  <h2 className="font-sora font-extrabold uppercase text-3xl sm:text-4xl text-white">
                    THE PLAYERS' CHOICE
                  </h2>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  
                  {/* Left Column */}
                  <div className="lg:col-span-7 h-[300px] sm:h-[450px] lg:h-auto min-h-[400px] glass-card rounded-2xl relative overflow-hidden p-2.5">
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-transparent to-transparent z-10"></div>
                    <div className="absolute top-4 left-4 font-space text-[9px] text-brand-yellow z-20 bg-charcoal/80 px-2.5 py-1.5 border border-white/5 rounded-sm">
                      LIVE_FEED: ACTIVE
                    </div>
                    <img 
                      src={selectedImage} 
                      alt="Elite football goggles on the field" 
                      className="w-full h-full object-cover rounded-xl transition-all duration-700 ease-in-out"
                    />
                    <div className="absolute bottom-6 left-6 right-6 z-20 text-left">
                      <p className="font-space text-xs text-brand-yellow tracking-widest font-bold uppercase mb-1">
                        TACTICAL ENHANCEMENT
                      </p>
                      <p className="font-sora font-bold text-lg sm:text-xl text-white uppercase">
                        PRO-VISION LENS UNDER FLOODLIGHTS
                      </p>
                    </div>
                  </div>

                  {/* Right Column (2x2 Grid) */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                    {galleryThumbnails.map((item, idx) => {
                      const isActive = activeThumb === idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setSelectedImage(item.src);
                            setActiveThumb(idx);
                          }}
                          onMouseEnter={() => {
                            setSelectedImage(item.src);
                            setActiveThumb(idx);
                          }}
                          className={`relative rounded-xl overflow-hidden glass-card p-1 text-left transition-all duration-300 outline-none flex flex-col ${
                            isActive 
                              ? 'border-brand-yellow shadow-glow-yellow scale-[1.02] bg-brand-yellow/5' 
                              : 'hover:border-white/20'
                          }`}
                        >
                          <div className="w-full aspect-[4/3] rounded-lg overflow-hidden relative">
                            <img 
                              src={item.src} 
                              alt={item.label}
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                            />
                          </div>
                          <div className="p-3">
                            <span className="font-space text-[9px] text-gray-500 uppercase tracking-widest leading-none block">
                              MODULE {idx + 1}
                            </span>
                            <span className={`font-space text-xs font-bold uppercase block mt-1 transition-colors ${isActive ? 'text-brand-yellow' : 'text-gray-300'}`}>
                              {item.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>
              </div>
            </section>

            {/* 5. Interactive 3D Product Viewer */}
            <section id="viewer" className="py-20 bg-matteblack/40 border-y border-white/5 relative overflow-hidden">
              <div className="absolute -left-64 top-1/2 -translate-y-1/2 w-96 h-96 glow-yellow rounded-full filter blur-[100px] pointer-events-none opacity-40"></div>
              
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto mb-12 flex flex-col items-center">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow"></span>
                    <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                      MESH PRODUCT VIEWER // 3D RENDERING
                    </span>
                  </div>
                  <h2 className="font-sora font-extrabold uppercase text-3xl sm:text-4xl text-white">
                    INTERACT & CUSTOMIZE
                  </h2>
                  <div className="w-16 h-0.5 bg-brand-yellow mt-4 mb-4"></div>
                  <p className="font-inter text-gray-400 text-sm">
                    Manipulate the 3D goggles model, test custom visor color profiles, and view technical manufacturing specifications.
                  </p>
                </div>

                <div className="glass-panel rounded-2xl relative overflow-hidden p-6 sm:p-10 max-w-5xl mx-auto border border-white/10">
                  <div className="absolute inset-0 pointer-events-none scanlines-overlay opacity-[0.03]"></div>
                  
                  <div className="absolute top-6 left-6 font-space text-[10px] text-gray-500 uppercase tracking-widest text-left hidden sm:block">
                    SYS_STATUS: READY <br />
                    BUFFER: 60FPS
                  </div>
                  <div className="absolute top-6 right-6 font-space text-[10px] text-brand-yellow uppercase tracking-widest text-right hidden sm:block">
                    LENS_PROFILE: {LENS_COLORS[activeColorIndex].name.toUpperCase()} <br />
                    ACCENT_HEX: {LENS_COLORS[activeColorIndex].hex}
                  </div>

                  <div className="w-full h-[350px] sm:h-[480px] bg-charcoal/40 rounded-xl border border-white/5 relative">
                    <model-viewer
                      ref={mainViewerRef}
                      id="product-viewer"
                      src="/goggles-main.glb"
                      alt="Interactive Goggles Customizer"
                      camera-controls
                      auto-rotate={autoRotate}
                      shadow-intensity="1.5"
                      interaction-prompt="none"
                      rotation-per-second="18deg"
                      aria-label="Customizable 3D viewer for Pro-Vision Goggles"
                    >
                      <div slot="poster" className="absolute inset-0 flex flex-col items-center justify-center text-sm font-space text-brand-yellow bg-charcoal/95">
                        <RotateCw className="w-8 h-8 animate-spin mb-4" />
                        <span>LOADING INTEL ENGINE...</span>
                      </div>
                    </model-viewer>
                    
                    <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 bg-charcoal/90 border border-white/10 px-3.5 py-2 rounded-lg text-xs font-space flex items-center space-x-2 w-fit mx-auto sm:mx-0 shadow-lg pointer-events-none">
                      <Info className="w-4 h-4 text-brand-yellow" />
                      <span className="text-gray-300">Left-click and drag to rotate. Scroll to zoom.</span>
                    </div>
                  </div>

                  {/* Viewer controls */}
                  <div className="flex flex-wrap justify-center items-center gap-4 mt-8">
                    <button
                      onClick={() => setAutoRotate(!autoRotate)}
                      className={`font-space font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full border flex items-center space-x-2 transition-all duration-300 outline-none ${
                        autoRotate 
                          ? 'border-brand-yellow text-charcoal bg-brand-yellow shadow-glow-yellow' 
                          : 'border-white/10 text-gray-300 bg-white/5 hover:border-brand-yellow hover:text-brand-yellow'
                      }`}
                    >
                      <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} />
                      <span>{autoRotate ? 'Rotation Active' : 'Auto Rotate'}</span>
                    </button>

                    <button
                      onClick={cycleLensColor}
                      className="font-space font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full border border-brand-yellow/40 text-brand-yellow bg-charcoal hover:bg-brand-yellow/15 flex items-center space-x-2 transition-all duration-300 shadow-glow-yellow/10"
                    >
                      <Palette className="w-4 h-4" />
                      <span>Change Lens Color</span>
                    </button>

                    <button
                      onClick={() => setShowSpecs(!showSpecs)}
                      className={`font-space font-bold text-xs tracking-wider uppercase px-5 py-3 rounded-full border flex items-center space-x-2 transition-all duration-300 outline-none ${
                        showSpecs 
                          ? 'border-brand-cyan text-charcoal bg-brand-cyan shadow-glow-cyan' 
                          : 'border-white/10 text-gray-300 bg-white/5 hover:border-brand-cyan hover:text-brand-cyan'
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>{showSpecs ? 'Close Spec Sheet' : 'View Specs'}</span>
                    </button>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/5 flex flex-col items-center">
                    <span className="font-space text-[10px] text-gray-500 uppercase tracking-widest mb-3">SELECT PROFILE SWATCH</span>
                    <div className="flex space-x-4">
                      {LENS_COLORS.map((item, index) => (
                        <button
                          key={index}
                          onClick={() => applyLensColor(item.hex, index)}
                          className={`w-10 h-10 rounded-full border-2 transition-all duration-300 relative flex items-center justify-center ${
                            activeColorIndex === index 
                              ? 'border-brand-yellow scale-110 shadow-glow-yellow' 
                              : 'border-white/10 hover:border-white/40 hover:scale-105'
                          }`}
                          style={{ backgroundColor: item.hex }}
                          title={item.name}
                        >
                          {activeColorIndex === index && (
                            <Check className="w-5 h-5 text-charcoal" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {showSpecs && (
                    <div className="absolute inset-0 bg-charcoal/90 backdrop-blur-md z-30 flex flex-col justify-center items-center p-6 sm:p-10 animate-slide-up text-left">
                      <button 
                        onClick={() => setShowSpecs(false)}
                        className="absolute top-6 right-6 p-2 rounded-full border border-white/10 bg-white/5 hover:border-brand-yellow text-gray-300 hover:text-brand-yellow transition-all duration-300"
                        aria-label="Close Specifications"
                      >
                        <X className="w-5 h-5" />
                      </button>

                      <div className="w-full max-w-2xl flex flex-col space-y-6">
                        <div className="flex items-center space-x-2 border-b border-brand-yellow/20 pb-4">
                          <span className="font-space text-lg font-bold text-brand-yellow">PRO-VISION / TECHNICAL SPECIFICATIONS</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-space text-sm">
                          <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                            <span className="text-brand-yellow text-xs font-bold block mb-1">LENS SYSTEM</span>
                            <span className="text-white block font-medium">NXT Polycarbonate Dual Shield</span>
                            <span className="text-gray-400 text-xs mt-1 block">Full UV400, dual-layer anti-fog ventilation</span>
                          </div>
                          <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                            <span className="text-brand-yellow text-xs font-bold block mb-1">IMPACT PERFORMANCE</span>
                            <span className="text-white block font-medium">MIL-PRF-31013 Ballistic Compliant</span>
                            <span className="text-gray-400 text-xs mt-1 block">Tested to absorb 110 ft/s direct ball strikes</span>
                          </div>
                          <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                            <span className="text-brand-yellow text-xs font-bold block mb-1">FRAME SHAPE</span>
                            <span className="text-white block font-medium">Thermo-molded TR90 Memory Frame</span>
                            <span className="text-gray-400 text-xs mt-1 block">Friction-lock temple brackets fits under helmet</span>
                          </div>
                          <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                            <span className="text-brand-yellow text-xs font-bold block mb-1">STRAP DESIGN</span>
                            <span className="text-white block font-medium">Double-Weave High-Elastic Elasticity</span>
                            <span className="text-gray-400 text-xs mt-1 block">Interleaved with three-rib non-slip silicone traction</span>
                          </div>
                        </div>

                        <div className="pt-4 flex justify-between items-center text-xs text-gray-500 font-space border-t border-white/5">
                          <span>CHASSIS WEIGHT: 68 GRAMS</span>
                          <span>MADE IN BANGLADESH (GOGGLES BD)</span>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </section>

            {/* 6. Reviews & Trust Section */}
            <section id="reviews" className="py-20 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto mb-16 flex flex-col items-center">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow"></span>
                    <span className="font-space text-xs font-bold tracking-[0.25em] text-brand-yellow uppercase">
                      TRUST & CONVERSION // ATHLETE REVIEWS
                    </span>
                  </div>
                  <h2 className="font-sora font-extrabold uppercase text-3xl sm:text-4xl text-white">
                    VETTED BY ATHLETES
                  </h2>
                  <div className="w-16 h-0.5 bg-brand-yellow mt-4 mb-4"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="glass-card rounded-xl p-8 text-left relative overflow-hidden flex flex-col space-y-4">
                    <div className="flex text-brand-yellow space-x-1">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                    </div>
                    <blockquote className="font-inter text-gray-300 text-base italic leading-relaxed flex-grow">
                      "Best football goggles I've ever worn. Clear vision across the entire width of my eyes, and they didn't fog up once, even during rain. A game-changer."
                    </blockquote>
                    <div className="font-space text-xs tracking-wider flex items-center justify-between text-gray-500 mt-4 pt-4 border-t border-white/5">
                      <span className="text-white font-bold">ALEX R. // POSITION: RUNNING BACK</span>
                      <span>VERIFIED PURCHASE</span>
                    </div>
                  </div>

                  <div className="glass-card rounded-xl p-8 text-left relative overflow-hidden flex flex-col space-y-4">
                    <div className="flex text-brand-yellow space-x-1">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                    </div>
                    <blockquote className="font-inter text-gray-300 text-base italic leading-relaxed flex-grow">
                      "Extremely durable and lightweight. They slide right under my speed helmet padding without squeezing my face. Standard visual clarity is excellent."
                    </blockquote>
                    <div className="font-space text-xs tracking-wider flex items-center justify-between text-gray-500 mt-4 pt-4 border-t border-white/5">
                      <span className="text-white font-bold">MARIA K. // POSITION: LINEBACKER</span>
                      <span>VERIFIED PURCHASE</span>
                    </div>
                  </div>
                </div>

                {/* Conversion CTA banner */}
                <div className="mt-16 bg-gradient-to-r from-brand-yellow/10 to-charcoal border border-brand-yellow/20 rounded-xl p-8 sm:p-12 flex flex-col md:flex-row justify-between items-center text-left">
                  <div className="mb-6 md:mb-0 max-w-xl">
                    <h3 className="font-sora font-extrabold uppercase text-xl sm:text-2xl text-white mb-2">
                      UPGRADE YOUR GAME DAY GEAR
                    </h3>
                    <p className="font-inter text-gray-400 text-sm">
                      Order the PRO-VISION goggles bundle today. Receive a tactical hardcase, lens microfiber cleaner, and 2-year warranty card.
                    </p>
                  </div>
                  <button 
                    onClick={() => handleAddToCart(1, 'Stealth Black Pro', 1500, '/img/action-football.png')}
                    className="font-space font-bold text-sm tracking-widest text-charcoal bg-brand-yellow hover:bg-white px-8 py-4 clip-tactical transition-all duration-300 hover:scale-[1.03] hover:shadow-glow-yellow whitespace-nowrap"
                  >
                    ADD TO BAG
                  </button>
                </div>

              </div>
            </section>
          </>
        )}

        {/* VIEW 2: View Cart Page (Screenshot 2 Match) */}
        {currentView === 'cart' && (
          <section id="cart-view-page" className="py-12 md:py-20 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            
            {/* Navigation back */}
            <div className="mb-8">
              <button 
                onClick={() => setCurrentView('landing')}
                className="font-space text-xs font-bold tracking-widest text-brand-yellow hover:text-white transition-colors flex items-center space-x-1"
              >
                <span>&larr; BACK TO SHIELD BAY</span>
              </button>
            </div>

            <h1 className="font-sora font-black text-3xl uppercase text-white mb-10">
              Your Tactical Cart
            </h1>

            {cartItems.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Table of items */}
                <div className="lg:col-span-8 flex flex-col space-y-6">
                  <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left border-collapse min-w-[600px]">
                        <thead>
                          <tr className="border-b border-white/5 font-space text-xs text-gray-500 uppercase tracking-wider">
                            <th className="py-4 px-6"></th>
                            <th className="py-4 px-2"></th>
                            <th className="py-4 px-4">Product</th>
                            <th className="py-4 px-4">Price</th>
                            <th className="py-4 px-4 text-center">Quantity</th>
                            <th className="py-4 px-6 text-right">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {cartItems.map((item) => (
                            <tr key={item.id} className="hover:bg-white/[0.01] transition">
                              {/* Delete Cross */}
                              <td className="py-5 px-6 w-10">
                                <button 
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="text-gray-500 hover:text-red-500 transition p-1"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </td>
                              {/* Image Thumbnail */}
                              <td className="py-5 px-2 w-20">
                                <div className="w-16 h-16 rounded bg-white p-1 flex items-center justify-center border border-white/10">
                                  <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                                </div>
                              </td>
                              {/* Product name */}
                              <td className="py-5 px-4 font-sora font-bold text-white uppercase tracking-wider text-sm">
                                {item.name}
                              </td>
                              {/* Price */}
                              <td className="py-5 px-4 font-space text-gray-300">
                                ৳{item.price.toLocaleString()}.00
                              </td>
                              {/* Quantity adjustments */}
                              <td className="py-5 px-4">
                                <div className="flex items-center justify-center space-x-2 bg-charcoal/50 border border-white/5 px-2.5 py-1.5 rounded-full w-fit mx-auto">
                                  <button 
                                    onClick={() => updateCartQty(item.id, item.qty - 1)}
                                    className="text-gray-400 hover:text-brand-yellow transition"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="font-space font-bold text-xs text-white w-5 text-center">{item.qty}</span>
                                  <button 
                                    onClick={() => updateCartQty(item.id, item.qty + 1)}
                                    className="text-gray-400 hover:text-brand-yellow transition"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                              {/* Subtotal */}
                              <td className="py-5 px-6 text-right font-space font-extrabold text-brand-yellow">
                                ৳{(item.price * item.qty).toLocaleString()}.00
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Coupon Codes forms */}
                  <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-charcoal/30 p-6 rounded-2xl border border-white/5 max-w-lg">
                    <div className="relative flex-grow">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input 
                        type="text" 
                        placeholder="Coupon code" 
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="w-full bg-charcoal border border-white/10 rounded-full pl-11 pr-4 py-3 text-sm text-white focus:border-brand-yellow focus:outline-none placeholder-gray-600 uppercase font-space tracking-wider"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="font-space font-bold text-xs tracking-widest text-white bg-white/5 border border-white/10 hover:bg-brand-yellow hover:text-charcoal px-8 py-3.5 rounded-full transition duration-300"
                    >
                      Apply Coupon
                    </button>
                  </form>
                  {couponError && <p className="text-red-500 text-xs font-space pl-2">{couponError}</p>}
                </div>

                {/* Right side: Cart Totals card (Screenshot 2 Match) */}
                <div className="lg:col-span-4 glass-card rounded-2xl p-6 border border-white/5">
                  <h3 className="font-sora font-extrabold text-lg uppercase text-white tracking-wider border-b border-white/5 pb-4 mb-6">
                    Cart totals
                  </h3>

                  <div className="space-y-4 font-space text-sm">
                    {/* Subtotal */}
                    <div className="flex justify-between items-baseline border-b border-white/5 pb-3">
                      <span className="text-gray-400 uppercase text-xs tracking-wider">Subtotal</span>
                      <span className="text-white font-bold">৳{cartSubtotal.toLocaleString()}.00</span>
                    </div>

                    {/* Applied Coupon Discount */}
                    {appliedCoupon && (
                      <div className="flex justify-between items-baseline border-b border-white/5 pb-3 text-red-400">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-xs uppercase tracking-wider">Discount ({appliedCoupon})</span>
                          <button onClick={handleRemoveCoupon} className="text-red-500 hover:text-white text-[10px] underline">(Remove)</button>
                        </div>
                        <span className="font-bold">- ৳{discountAmount.toLocaleString()}.00</span>
                      </div>
                    )}

                    {/* Shipment flat rate */}
                    <div className="flex justify-between items-start border-b border-white/5 pb-4">
                      <span className="text-gray-400 uppercase text-xs tracking-wider mt-0.5">Shipment</span>
                      <div className="text-right">
                        <div className="text-white font-bold">Flat rate: ৳{FLAT_DELIVERY_CHARGE.toLocaleString()}.00</div>
                        <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Shipping to {shippingCity}.</div>
                        
                        {/* Change Address toggle */}
                        <div className="mt-2">
                          {isEditingAddress ? (
                            <select 
                              value={shippingCity} 
                              onChange={(e) => {
                                setShippingCity(e.target.value);
                                setIsEditingAddress(false);
                              }}
                              className="bg-charcoal border border-white/10 text-white rounded px-2.5 py-1 text-xs focus:outline-none"
                            >
                              <option value="Dhaka">Dhaka</option>
                              <option value="Chittagong">Chittagong</option>
                              <option value="Sylhet">Sylhet</option>
                              <option value="Rajshahi">Rajshahi</option>
                              <option value="Khulna">Khulna</option>
                            </select>
                          ) : (
                            <button 
                              onClick={() => setIsEditingAddress(true)}
                              className="text-brand-yellow hover:text-white text-xs underline font-bold"
                            >
                              Change address
                            </button>
                          )}
                        </div>

                      </div>
                    </div>

                    {/* Grand Total */}
                    <div className="flex justify-between items-baseline pt-2 pb-6">
                      <span className="text-white font-extrabold uppercase text-xs tracking-wider">Total</span>
                      <span className="text-brand-yellow font-black text-2xl">৳{grandTotal.toLocaleString()}.00</span>
                    </div>
                  </div>

                  {/* Proceed to checkout */}
                  <button 
                    onClick={handleProceedToCheckout}
                    className="w-full font-space font-bold text-sm tracking-widest text-charcoal bg-brand-yellow hover:bg-white py-4 clip-tactical transition-all duration-300 flex items-center justify-center space-x-2 shadow-glow-yellow"
                  >
                    <span>Proceed To Checkout</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                </div>

              </div>
            ) : (
              <div className="py-20 glass-card rounded-2xl text-center flex flex-col items-center max-w-xl mx-auto space-y-6">
                <div className="w-16 h-16 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-sora font-extrabold text-xl text-white uppercase tracking-wider">Your bag is empty</h3>
                <p className="font-inter text-gray-400 text-sm max-w-xs leading-relaxed">
                  Go back to our active collection showcase and select your tactical football goggles.
                </p>
                <button 
                  onClick={() => setCurrentView('landing')}
                  className="font-space font-bold text-xs tracking-widest text-charcoal bg-brand-yellow hover:bg-white px-8 py-3.5 clip-tactical-sm transition-all duration-300"
                >
                  RETURN TO SHOP
                </button>
              </div>
            )}
          </section>
        )}

        {/* VIEW 3: Billing Form / Checkout Page (Replicates form details) */}
        {currentView === 'checkout' && user && (
          <section id="checkout-form-page" className="py-12 md:py-20 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            
            {/* Back Button */}
            <div className="mb-8">
              <button 
                onClick={() => setCurrentView('cart')}
                className="font-space text-xs font-bold tracking-widest text-brand-yellow hover:text-white transition-colors flex items-center space-x-1"
              >
                <span>&larr; BACK TO SHOPPING CART</span>
              </button>
            </div>

            <h1 className="font-sora font-black text-3xl uppercase text-white mb-10">
              Billing & Delivery Details
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form Details */}
              <div className="lg:col-span-7">
                <form onSubmit={handlePlaceOrder} className="glass-card rounded-2xl p-8 border border-white/5 space-y-6">
                  
                  <div className="flex items-center space-x-3 border-b border-white/5 pb-4 mb-4">
                    <span className="font-sora font-black text-sm uppercase text-white tracking-wider">1. SHIPPING ADDRESS</span>
                  </div>

                  {/* Name field */}
                  <div className="flex flex-col space-y-2">
                    <label className="font-space text-xs font-bold uppercase tracking-wider text-gray-400">Full Name *</label>
                    <input 
                      type="text" 
                      placeholder="Receiver name"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      className={`w-full bg-charcoal border rounded-lg px-4 py-3 text-sm text-white focus:outline-none ${formErrors.name ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-brand-yellow'}`}
                    />
                    {formErrors.name && <span className="text-red-500 text-xs font-space">{formErrors.name}</span>}
                  </div>

                  {/* Phone field */}
                  <div className="flex flex-col space-y-2">
                    <label className="font-space text-xs font-bold uppercase tracking-wider text-gray-400">Phone Number *</label>
                    <input 
                      type="tel" 
                      placeholder="Active phone number (e.g. 017xxxxxxxx)"
                      value={billingPhone}
                      onChange={(e) => setBillingPhone(e.target.value)}
                      className={`w-full bg-charcoal border rounded-lg px-4 py-3 text-sm text-white focus:outline-none ${formErrors.phone ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-brand-yellow'}`}
                    />
                    {formErrors.phone && <span className="text-red-500 text-xs font-space">{formErrors.phone}</span>}
                  </div>

                  {/* Delivery address field */}
                  <div className="flex flex-col space-y-2">
                    <label className="font-space text-xs font-bold uppercase tracking-wider text-gray-400">Delivery Address *</label>
                    <textarea 
                      rows="3"
                      placeholder="House number, road number, area detail..."
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      className={`w-full bg-charcoal border rounded-lg px-4 py-3 text-sm text-white focus:outline-none ${formErrors.address ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-brand-yellow'}`}
                    />
                    {formErrors.address && <span className="text-red-500 text-xs font-space">{formErrors.address}</span>}
                  </div>

                  {/* District selection */}
                  <div className="flex flex-col space-y-2">
                    <label className="font-space text-xs font-bold uppercase tracking-wider text-gray-400">District / City *</label>
                    <select 
                      value={shippingCity} 
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="w-full bg-charcoal border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-brand-yellow focus:outline-none"
                    >
                      <option value="Dhaka">Dhaka (flat rate ৳150)</option>
                      <option value="Chittagong">Chittagong (flat rate ৳150)</option>
                      <option value="Sylhet">Sylhet (flat rate ৳150)</option>
                      <option value="Rajshahi">Rajshahi (flat rate ৳150)</option>
                      <option value="Khulna">Khulna (flat rate ৳150)</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-3 border-b border-white/5 pb-4 pt-4 mb-4">
                    <span className="font-sora font-black text-sm uppercase text-white tracking-wider">2. PAYMENT METHOD</span>
                  </div>

                  {/* Payment selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className={`border p-4 rounded-xl flex items-center space-x-3 cursor-pointer transition ${paymentMethod === 'cod' ? 'border-brand-yellow bg-brand-yellow/[0.03]' : 'border-white/10 bg-charcoal/20 hover:border-white/20'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        value="cod" 
                        checked={paymentMethod === 'cod'} 
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-brand-yellow"
                      />
                      <div className="text-left">
                        <span className="font-sora font-bold text-sm text-white block uppercase">Cash on Delivery</span>
                        <span className="font-inter text-xs text-gray-500">Pay ৳{grandTotal.toLocaleString()} at door</span>
                      </div>
                    </label>

                    <label className={`border p-4 rounded-xl flex items-center space-x-3 cursor-pointer transition ${paymentMethod === 'mobile' ? 'border-brand-yellow bg-brand-yellow/[0.03]' : 'border-white/10 bg-charcoal/20 hover:border-white/20'}`}>
                      <input 
                        type="radio" 
                        name="payment" 
                        value="mobile" 
                        checked={paymentMethod === 'mobile'} 
                        onChange={() => setPaymentMethod('mobile')}
                        className="accent-brand-yellow"
                      />
                      <div className="text-left">
                        <span className="font-sora font-bold text-sm text-white block uppercase">Mobile Banking</span>
                        <span className="font-inter text-xs text-gray-500">bKash / Nagad payment</span>
                      </div>
                    </label>
                  </div>

                  {/* Transaction ID field — only shown for mobile banking */}
                  {paymentMethod === 'mobile' && (
                    <div className="flex flex-col space-y-2 animate-slide-up">
                      <div className="flex items-center space-x-2 p-3 bg-brand-yellow/5 border border-brand-yellow/20 rounded-lg">
                        <svg className="w-4 h-4 text-brand-yellow flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="5" width="20" height="14" rx="2"/>
                          <line x1="2" y1="10" x2="22" y2="10"/>
                        </svg>
                        <p className="font-space text-[10px] text-brand-yellow font-bold uppercase tracking-wider">
                          Send payment to: <span className="text-white">01XXXXXXXXX</span> (bKash/Nagad) then enter your Transaction ID below.
                        </p>
                      </div>
                      <label className="font-space text-xs font-bold uppercase tracking-wider text-gray-400">Transaction ID *</label>
                      <input
                        type="text"
                        placeholder="e.g. 8N7A6B5C4D (from bKash/Nagad SMS)"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className={`w-full bg-charcoal border rounded-lg px-4 py-3 text-sm text-white focus:outline-none font-space tracking-widest uppercase ${
                          formErrors.transactionId
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-brand-yellow/30 focus:border-brand-yellow'
                        }`}
                      />
                      {formErrors.transactionId && (
                        <span className="text-red-500 text-xs font-space">{formErrors.transactionId}</span>
                      )}
                    </div>
                  )}

                  {/* Submission CTA */}
                  <button 
                    type="submit"
                    className="w-full font-space font-bold text-sm tracking-widest text-charcoal bg-brand-yellow hover:bg-white py-4.5 clip-tactical transition-all duration-300 flex items-center justify-center space-x-2 shadow-glow-yellow hover:scale-[1.01] pt-4"
                  >
                    <BagIcon className="w-4 h-4" />
                    <span>CONFIRM TACTICAL ORDER</span>
                  </button>

                </form>
              </div>

              {/* Right Column: Order Items Summary Review */}
              <div className="lg:col-span-5">
                <div className="glass-card rounded-2xl p-6 border border-white/5">
                  <h3 className="font-sora font-extrabold text-lg uppercase text-white tracking-wider border-b border-white/5 pb-4 mb-6">
                    Review Order
                  </h3>

                  {/* Items loop */}
                  <div className="divide-y divide-white/5 mb-6 max-h-[250px] overflow-y-auto pr-2">
                    {cartItems.map((item) => (
                      <div key={item.id} className="py-3.5 flex items-center justify-between space-x-4">
                        <div className="flex items-center space-x-3 min-w-0">
                          <div className="w-12 h-12 rounded overflow-hidden bg-white p-0.5 border border-white/10 flex-shrink-0 flex items-center justify-center">
                            <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                          </div>
                          <div className="text-left min-w-0">
                            <span className="font-sora font-bold text-xs text-white uppercase block truncate">{item.name}</span>
                            <span className="font-space text-[10px] text-gray-500">Qty: {item.qty}</span>
                          </div>
                        </div>
                        <span className="font-space text-sm font-semibold text-gray-300">
                          ৳{(item.price * item.qty).toLocaleString()}.00
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Totals list */}
                  <div className="space-y-3 font-space text-sm border-t border-white/5 pt-4">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>ORDER SUB-TOTAL</span>
                      <span>৳{cartSubtotal.toLocaleString()}.00</span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex justify-between text-xs text-red-400">
                        <span>DISCOUNT ({appliedCoupon})</span>
                        <span>- ৳{discountAmount.toLocaleString()}.00</span>
                      </div>
                    )}

                    <div className="flex justify-between text-xs text-gray-400">
                      <span>DELIVERY CHARGES</span>
                      <span>৳{FLAT_DELIVERY_CHARGE.toLocaleString()}.00</span>
                    </div>

                    <div className="flex justify-between items-baseline border-t border-white/5 pt-3 font-bold">
                      <span className="text-white uppercase text-xs tracking-wider">Total charged</span>
                      <span className="text-brand-yellow text-2xl font-black">৳{grandTotal.toLocaleString()}.00</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </section>
        )}

        {/* VIEW 4: Order History Page */}
        {currentView === 'history' && user && (
          <section id="history-view-page" className="py-12 md:py-20 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
            
            {/* Back Button */}
            <div className="mb-8">
              <button 
                onClick={() => setCurrentView('landing')}
                className="font-space text-xs font-bold tracking-widest text-brand-yellow hover:text-white transition-colors flex items-center space-x-1"
              >
                <span>&larr; BACK TO SHIELD BAY</span>
              </button>
            </div>

            <OrderHistory user={user} />

          </section>
        )}

      </main>

      {/* 7. Minimalist Dark Footer */}
      <footer className="bg-matteblack border-t border-white/5 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-left">
            
            {/* Branding Column */}
            <div className="md:col-span-2 flex flex-col space-y-4">
              <div className="flex items-center space-x-3">
                <img 
                  src="/logo.png" 
                  alt="Goggles BD Logo" 
                  className="h-10 w-auto"
                />
                <span className="font-sora font-extrabold tracking-wider text-lg text-white">GOGGLES BD</span>
              </div>
              <p className="font-inter text-gray-500 text-xs max-w-sm">
                Dedicated to providing elite-grade optical sports protection for football athletes. Goggles BD is the premium supplier of high-performance field equipment.
              </p>
            </div>

            {/* Quick Links Column */}
            <div>
              <h4 className="font-space text-xs font-bold tracking-widest text-white uppercase mb-4">TACTICAL LINKS</h4>
              <ul className="space-y-2 font-space text-xs text-gray-500">
                {[
                  { id: 'hero',        label: 'HOME' },
                  { id: 'collections', label: 'COLLECTIONS' },
                  { id: 'features',    label: 'FEATURES' },
                  { id: 'gallery',     label: 'GALLERY' },
                  { id: 'viewer',      label: '3D CUSTOMIZER' },
                ].map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => scrollToSection(e, id)}
                      className="hover:text-brand-yellow transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Column */}
            <div>
              <h4 className="font-space text-xs font-bold tracking-widest text-white uppercase mb-4">SUPPORT & INTEL</h4>
              <ul className="space-y-2 font-space text-xs text-gray-500">
                <li><a href="#" className="hover:text-brand-yellow transition-colors">SHIPPING & DEFENSE</a></li>
                <li><a href="#" className="hover:text-brand-yellow transition-colors">WARRANTY DECK</a></li>
                <li><a href="#" className="hover:text-brand-yellow transition-colors">CONTACT STATION</a></li>
                <li><a href="#" className="hover:text-brand-yellow transition-colors">PRIVACY SHIELD</a></li>
              </ul>
            </div>

          </div>

          {/* Bottom Footer Section */}
          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500 font-space">
            <span>&copy; {new Date().getFullYear()} GOGGLES BD. ALL RIGHTS SHIELDED.</span>
            <span className="mt-4 sm:mt-0 tracking-wider">PROJECT DEPLOYED: VERSION 1.2.0</span>
          </div>

        </div>
      </footer>

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 p-3 bg-brand-yellow text-charcoal rounded-full shadow-glow-yellow hover:bg-white hover:scale-110 active:scale-95 transition-all duration-300 animate-slide-up"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

    </div>
  );
}

export default App;
