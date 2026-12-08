import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  User,
  LogOut,
  Sofa,
  ChevronDown,
  Menu,
  X,
  Package,
  ShieldCheck,
  BarChart3,
  Layers,
  Sparkles,
} from 'lucide-react';
import useCityStore from '../context/useCityStore';
import useAuthStore from '../context/useAuthStore';
import useCartStore from '../context/useCartStore';

function Navbar() {
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const navigate = useNavigate();
  const { selectedCity, openCityModal } = useCityStore();
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  // Close dropdown on outside click or Esc
  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  };

  const isKycApproved = user?.kycStatus === 'APPROVED';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-brand-border/70 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Logo + City Selector */}
        <div className="flex items-center gap-1.5 sm:gap-4 min-w-0 flex-1 sm:flex-initial">
          <Link
            to="/"
            className="group flex items-center gap-1.5 sm:gap-2 font-bold text-base sm:text-xl text-brand-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel rounded-xl py-1 px-0.5 sm:px-1 transition shrink-0"
            aria-label="RentEase Home"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand-cream border border-brand-border/80 flex items-center justify-center text-brand-cocoa group-hover:scale-105 group-hover:bg-brand-cocoa group-hover:text-white transition shadow-sm">
              <Sofa className="w-4 h-4 sm:w-5 sm:h-5 transition-colors" />
            </div>
            <span className="tracking-tight text-base sm:text-xl font-bold">
              Rent<span className="text-brand-cocoa">Ease</span>
            </span>
          </Link>

          {/* Compact, clean City Selector */}
          <button
            type="button"
            onClick={openCityModal}
            className="min-w-0 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-brand-cream/60 hover:bg-brand-cream text-brand-espresso border border-brand-border text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel shadow-xs"
            title="Switch Delivery City"
            aria-label={`Current city: ${selectedCity.name}. Click to change.`}
          >
            <MapPin className="w-3.5 h-3.5 text-brand-caramel shrink-0" />
            <span className="font-semibold max-w-[76px] sm:max-w-[140px] truncate">{selectedCity.name}</span>
            <ChevronDown className="w-3 h-3 text-brand-muted opacity-75 shrink-0" />
          </button>
        </div>

        {/* Center: Search Bar (Desktop) */}
        {user && (
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-2 relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search beds, sofas, fridges, smart TVs..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-brand-border bg-brand-cream/30 text-brand-espresso placeholder:text-brand-muted hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-cocoa/20 focus:border-brand-cocoa transition"
            />
          </form>
        )}

        {/* Right: Category Links + Cart + Account Menu */}
        <nav className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {user && (
            <>
              {/* Quick Category Navigation */}
              <div className="hidden lg:flex items-center gap-1 text-sm font-medium">
                <Link
                  to="/catalog"
                  className="px-3 py-1.5 rounded-lg text-brand-espresso/85 hover:text-brand-cocoa hover:bg-brand-cream/50 transition"
                >
                  All Items
                </Link>
                <Link
                  to="/catalog?category=furniture"
                  className="px-3 py-1.5 rounded-lg text-brand-espresso/85 hover:text-brand-cocoa hover:bg-brand-cream/50 transition"
                >
                  Furniture
                </Link>
                <Link
                  to="/catalog?category=appliances"
                  className="px-3 py-1.5 rounded-lg text-brand-espresso/85 hover:text-brand-cocoa hover:bg-brand-cream/50 transition"
                >
                  Appliances
                </Link>
              </div>

              {/* Cart Button */}
              <Link
                to="/cart"
                className="relative inline-flex items-center justify-center min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-full border border-brand-border bg-white hover:bg-brand-cream/60 text-brand-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel shadow-xs"
                aria-label={`Shopping cart, ${cartCount} items`}
              >
                <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-brand-espresso" />
                <span className="hidden sm:inline text-xs font-semibold ml-1.5">Cart</span>
                {cartCount > 0 && (
                  <span className="ml-1.5 text-xs font-bold px-1.5 py-0.2 rounded-full bg-brand-cocoa text-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {/* Logged In: User Profile Menu */}
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 sm:gap-2 min-h-[38px] sm:min-h-[40px] px-1.5 sm:px-3 py-1.5 rounded-full border border-brand-border bg-brand-cream/40 hover:bg-brand-cream text-brand-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel shadow-xs"
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                aria-label="User account menu"
              >
                <div className="w-7 h-7 rounded-full bg-brand-cocoa text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                  {user.name ? user.name.charAt(0) : 'U'}
                </div>
                <span className="hidden sm:inline text-xs font-semibold max-w-[90px] truncate">
                  {user.name ? user.name.split(' ')[0] : 'Account'}
                </span>
                <ChevronDown className="hidden sm:block w-3 h-3 text-brand-muted opacity-80" />
              </button>

              {/* Floating Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-brand-border shadow-xl p-2 z-50 text-sm animate-in fade-in slide-in-from-top-1">
                  {/* User Info Header */}
                  <div className="px-3 py-2.5 bg-brand-cream/45 rounded-xl border border-brand-border/60 mb-1.5">
                    <p className="font-semibold text-brand-espresso truncate">{user.name}</p>
                    <p className="text-xs text-brand-muted truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          isKycApproved
                            ? 'bg-green-50 text-green-800 border-green-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {isKycApproved ? 'KYC Verified' : 'KYC Pending'}
                      </span>
                      {user.role === 'ADMIN' && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-espresso text-brand-cream">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Menu Links */}
                  <div className="space-y-0.5">
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-brand-espresso hover:bg-brand-cream/60 font-medium transition"
                      >
                        <BarChart3 className="w-4 h-4 text-brand-caramel" />
                        <span>Admin Operations</span>
                      </Link>
                    )}

                    <Link
                      to="/my-rentals"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-brand-espresso hover:bg-brand-cream/60 font-medium transition"
                    >
                      <Package className="w-4 h-4 text-brand-cocoa" />
                      <span>My Rentals &amp; Returns</span>
                    </Link>

                    <Link
                      to="/kyc"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-brand-espresso hover:bg-brand-cream/60 font-medium transition"
                    >
                      <ShieldCheck className="w-4 h-4 text-brand-caramel" />
                      <span>KYC Verification</span>
                    </Link>

                    <div className="pt-1 border-t border-brand-border/60 my-1">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-700 hover:bg-red-50 font-medium transition text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-1.5 rounded-full bg-brand-cocoa text-white text-xs sm:text-sm font-semibold hover:bg-brand-espresso transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
            >
              Sign In
            </Link>
          )}

          {/* Mobile Hamburger Toggle */}
          {user && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center min-h-[38px] w-9 sm:w-10 rounded-full border border-brand-border bg-white text-brand-espresso hover:bg-brand-cream/60 transition"
              aria-label={mobileMenuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </nav>
      </div>

      {/* Mobile Drawer (Accessible, Full-width accordion) */}
      {user && mobileMenuOpen && (
        <div className="md:hidden border-t border-brand-border bg-white px-4 py-4 space-y-4 shadow-xl">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search furniture & appliances..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-brand-border bg-brand-cream/30 text-brand-espresso placeholder:text-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-cocoa"
            />
          </form>

          {/* City selection banner in drawer */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-brand-cream/50 border border-brand-border">
            <div className="flex items-center gap-2 text-xs text-brand-espresso">
              <MapPin className="w-4 h-4 text-brand-caramel" />
              <span>Delivering in: <strong>{selectedCity.name}</strong> ({selectedCity.deliverySlaHours}h SLA)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openCityModal();
              }}
              className="text-xs font-bold text-brand-cocoa underline"
            >
              Change
            </button>
          </div>

          {/* Category Navigation Links */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted px-2 block">
              Explore Catalog
            </span>
            <Link
              to="/catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-brand-espresso hover:bg-brand-cream/50"
            >
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-cocoa" />
                <span>All Products</span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-brand-muted" />
            </Link>
            <Link
              to="/catalog?category=furniture"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-espresso hover:bg-brand-cream/50"
            >
              <Sofa className="w-4 h-4 text-brand-caramel" />
              <span>Furniture Rentals</span>
            </Link>
            <Link
              to="/catalog?category=appliances"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-espresso hover:bg-brand-cream/50"
            >
              <Package className="w-4 h-4 text-brand-caramel" />
              <span>Appliance Rentals</span>
            </Link>
          </div>

          {/* Account Section in Drawer */}
          <div className="pt-2 border-t border-brand-border space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted px-2 block">
              My Account
            </span>
            {user ? (
              <>
                <div className="px-3 py-2 rounded-xl bg-brand-cream/30 border border-brand-border/60 mb-2">
                  <p className="font-semibold text-sm text-brand-espresso">{user.name}</p>
                  <p className="text-xs text-brand-muted">{user.email}</p>
                </div>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold bg-brand-espresso text-brand-cream"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Admin Operations</span>
                  </Link>
                )}
                <Link
                  to="/my-rentals"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-espresso hover:bg-brand-cream/50"
                >
                  <Package className="w-4 h-4 text-brand-cocoa" />
                  <span>My Rentals &amp; Returns</span>
                </Link>
                <Link
                  to="/kyc"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-espresso hover:bg-brand-cream/50"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-caramel" />
                  <span>KYC Verification ({user.kycStatus || 'PENDING'})</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <div className="pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-espresso transition shadow-sm"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Create Account</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
