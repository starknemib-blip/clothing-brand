'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '../components/common/SEO';
import PageTitle from '../components/common/PageTitle';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you. Our private client concierge will respond within 4 business hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <>
      <SEO title="Contact Us" />
      <PageTitle title="Contact Us" breadcrumb="Contact Us" />

      <section className="py-16 bg-white">
        <div className="container-luxury grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-serif text-3xl text-obsidian">Mumbai Flagship Atelier</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Book a private styling appointment, request bespoke measurements, or inquire about an
              online order.
            </p>
            <div className="space-y-4 text-sm text-charcoal pt-2">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-champagne mt-1 shrink-0" />
                18 Kala Ghoda Heritage Precinct, Fort, Mumbai 400001
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-champagne shrink-0" />
                +91 77951 58927
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-champagne shrink-0" />
                Mahyamclothing@gmail.com
              </p>
              <p className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-champagne shrink-0" />
                Monday – Saturday: 10:00 AM – 8:00 PM IST
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-ivory p-8 border border-stoneWarm space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-luxury"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-luxury"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="input-luxury"
            />
            <textarea
              rows={5}
              required
              placeholder="How may our concierge assist you?"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-luxury"
            />
            <button type="submit" className="btn-luxury">
              Send Message
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
