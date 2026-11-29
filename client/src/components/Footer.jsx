import { Link } from 'react-router-dom';
import { Sofa } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="bg-brand-espresso text-brand-cream mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-xl text-brand-cream">
            <Sofa className="w-6 h-6 text-brand-caramel" />
            <span>RentEase</span>
          </div>
          <p className="mt-3 text-sm text-brand-cream/80 max-w-xs leading-relaxed">
            Flexible monthly furniture and appliance rentals built for students and urban professionals.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-cream/70">
            Categories
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/catalog?category=furniture" className="hover:text-white transition">
                Furniture Rentals
              </Link>
            </li>
            <li>
              <Link to="/catalog?category=appliances" className="hover:text-white transition">
                Appliance Rentals
              </Link>
            </li>
            <li>
              <Link to="/catalog" className="hover:text-white transition">
                All Products
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-cream/70">
            RentEase Promise
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-brand-cream/85">
            <li>Free delivery &amp; installation within 48–72 hrs</li>
            <li>100% refundable security deposit</li>
            <li>Free relocation &amp; maintenance support</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-cream/15 py-4 text-center text-xs text-brand-cream/65">
        © {CURRENT_YEAR} RentEase. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
