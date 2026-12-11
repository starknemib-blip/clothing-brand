'use client';

import { useState } from 'react';
import { Link } from '@/lib/router';
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import BrandLogo from '../common/BrandLogo';
import PaymentBadges from '../common/PaymentBadges';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/newsletter/subscribe', { email });
      toast.success(data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-black text-white pt-20">
      <div className="container-xton">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14">
          {/* Col 1: About The Store */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-[21px] font-bold text-white pb-2 mb-6 border-b border-white/15 relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-[50px] before:h-[2px] before:bg-[#f53f85]">
              About The Store
            </h3>
            <Link to="/" className="inline-block mb-4">
              <BrandLogo variant="light" className="h-20" />
            </Link>
            <p className="text-[14px] text-white/80 font-medium mb-4 leading-relaxed">
              Modern fashion clothing crafted for everyday elegance and effortless comfort.
            </p>
            <ul className="space-y-3 text-[14px]">
              <li className="flex items-start gap-2.5 text-white">
                <MapPin className="w-4 h-4 text-[#f53f85] mt-1 shrink-0" />
                <span>Bengaluru</span>
              </li>
              <li className="flex items-center gap-2.5 text-white">
                <Phone className="w-4 h-4 text-[#f53f85] shrink-0" />
                <a href="tel:+912240908800" className="text-white hover:text-[#f53f85] font-semibold">
                  +91 77951 58927
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-white">
                <Mail className="w-4 h-4 text-[#f53f85] shrink-0" />
                <a
                  href="mailto:Mahyamclothing@gmail.com"
                  className="text-white hover:text-[#f53f85] font-semibold"
                >
                  Mahyamclothing@gmail.com
                </a>
              </li>
            </ul>

            <ul className="flex items-center gap-1.5 mt-5">
              {[
                { icon: Facebook, label: 'Facebook' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Instagram, label: 'Instagram' },
                { icon: Linkedin, label: 'LinkedIn' },
              ].map(({ icon: Icon, label }) => (
                <li key={label}>
                  <a
                    href="#instagram"
                    aria-label={label}
                    className="w-8 h-8 bg-white text-[#f53f85] hover:bg-[#f53f85] hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-3 lg:pl-6">
            <h3 className="font-heading text-[21px] font-bold text-white pb-2 mb-6 border-b border-white/15 relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-[50px] before:h-[2px] before:bg-[#f53f85]">
              Quick Links
            </h3>
            <ul className="space-y-3 text-[14.5px]">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'Shop Now!', to: '/shop' },
                { label: "Women's Fashion", to: '/shop?category=women' },
                { label: "Men's Fashion", to: '/shop?category=men' },
                { label: "Kids' Collection", to: '/shop?category=kids' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-white/85 hover:text-[#f53f85] font-medium transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Customer Support */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-[21px] font-bold text-white pb-2 mb-6 border-b border-white/15 relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-[50px] before:h-[2px] before:bg-[#f53f85]">
              Customer Support
            </h3>
            <ul className="space-y-3 text-[14.5px]">
              {[
                { label: 'My Account', to: '/account' },
                { label: 'Order Tracking', to: '/track-order' },
                { label: 'Shopping Cart', to: '/cart' },
                { label: 'Wishlist', to: '/account?tab=wishlist' },
                { label: 'New Arrivals', to: '/shop?isNewArrival=true' },
                { label: 'Admin Login', to: '/admin/login' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-white/85 hover:text-[#f53f85] font-medium transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-[21px] font-bold text-white pb-2 mb-6 border-b border-white/15 relative before:content-[''] before:absolute before:left-0 before:-bottom-[1px] before:w-[50px] before:h-[2px] before:bg-[#f53f85]">
              Newsletter
            </h3>
            <p className="text-[14px] text-white/80 leading-relaxed mb-4">
              To get the latest news, new arrivals, and exclusive promo codes from MAHYAM.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <label className="block text-xs font-semibold text-white/90">
                Your E-mail Address:
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-11 bg-[#2f2f2f] text-white placeholder:text-white/55 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#f53f85]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#f53f85] hover:bg-white hover:text-black text-white text-sm uppercase font-semibold transition-colors"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="border-t border-white/15 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-white/75">
          <p className="text-white/75 m-0">
            © {new Date().getFullYear()} <strong className="text-[#f53f85]">MAHYAM</strong>. All
            Rights Reserved.
          </p>
          <PaymentBadges />
        </div>
      </div>
    </footer>
  );
}
