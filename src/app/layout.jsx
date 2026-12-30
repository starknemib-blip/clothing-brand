import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import Providers from '@/components/Providers';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export const metadata = {
  title: {
    default: 'MAHYAM — Luxury • Style • You',
    template: '%s | MAHYAM',
  },
  description: 'MAHYAM Clothing Brand — Minimal, modern luxury fashion for Women, Men, and Kids.',
  manifest: '/manifest.json',
  icons: {
    icon: '/mahyam-logo.png',
    apple: '/mahyam-logo.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MAHYAM',
  },
  openGraph: {
    title: 'MAHYAM | Luxury • Style • You',
    description: 'Discover minimal, modern fashion collections at MAHYAM.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${cormorant.variable} ${jakarta.variable}`}>
      <body className="bg-white text-[#000000] font-sans antialiased selection:bg-[#E8E2D9] selection:text-black overflow-x-clip">
        <Providers>{children}</Providers>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
