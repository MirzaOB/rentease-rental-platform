import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Search, ShoppingBag, User, LogOut, Sofa, ChevronDown, Menu, X } from 'lucide-react';
import useCityStore from '../context/useCityStore';
import useAuthStore from '../context/useAuthStore';
import useCartStore from '../context/useCartStore';

function Navbar() {
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { selectedCity, openCityModal } = useCityStore();
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/catalog?search=${encodeURIComponent(q)}` : '/catalog');
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand + City Selector */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-xl text-brand-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel rounded-lg px-1"
          >
            <Sofa className="w-6 h-6 text-brand-caramel" />
            <span>RentEase</span>
          </Link>

          <button
            type="button"
            onClick={openCityModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-cream text-brand-cocoa border border-brand-border text-sm font-medium hover:border-brand-caramel transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
            aria-label="Select city"
          >
            <MapPin className="w-4 h-4 text-brand-caramel" />
            <span className="hidden sm:inline">{selectedCity.name}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-75" />
          </button>
        </div>

        {/* Desktop Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search beds, sofas, fridges, washing machines..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-brand-border bg-brand-cream/30 text-brand-espresso placeholder:text-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-caramel focus:bg-white"
          />
        </form>

        {/* Nav Links & Actions */}
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/catalog?category=furniture"
            className="hidden lg:inline-block text-sm font-medium text-brand-espresso hover:text-brand-cocoa px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
          >
            Furniture
          </Link>
          <Link
            to="/catalog?category=appliances"
            className="hidden lg:inline-block text-sm font-medium text-brand-espresso hover:text-brand-cocoa px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
          >
            Appliances
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg border border-brand-border text-brand-espresso hover:bg-brand-cream/60 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="ml-1.5 text-xs font-bold px-1.5 py-0.5 rounded-full bg-brand-caramel text-white tabular-nums">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-brand-espresso text-brand-cream hover:bg-brand-cocoa transition"
                >
                  Admin
                </Link>
              )}
              <Link
                to="/my-rentals"
                className="text-sm font-medium text-brand-espresso hover:text-brand-cocoa px-2 py-1 rounded-md"
              >
                My Rentals
              </Link>
              <Link
                to="/kyc"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-espresso px-2.5 py-1.5 rounded-lg bg-brand-cream border border-brand-border hover:border-brand-caramel transition"
                title="KYC Status"
              >
                <User className="w-4 h-4 text-brand-cocoa" />
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg border border-brand-border text-brand-muted hover:text-brand-espresso hover:bg-brand-cream/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] px-2.5 rounded-lg border border-brand-border text-brand-espresso hover:bg-brand-cream/60"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-brand-border bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search furniture & appliances..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-brand-border bg-brand-cream/30"
            />
          </form>

          <div className="flex flex-col gap-1 text-sm font-medium">
            <Link
              to="/catalog?category=furniture"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-brand-cream/50"
            >
              Furniture
            </Link>
            <Link
              to="/catalog?category=appliances"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-brand-cream/50"
            >
              Appliances
            </Link>
            {user ? (
              <>
                <Link
                  to="/my-rentals"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-brand-cream/50"
                >
                  My Rentals
                </Link>
                <Link
                  to="/kyc"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-brand-cream/50"
                >
                  KYC Verification
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg bg-brand-espresso text-brand-cream"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-lg text-red-700 hover:bg-red-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg bg-brand-cocoa text-white text-center font-semibold"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
