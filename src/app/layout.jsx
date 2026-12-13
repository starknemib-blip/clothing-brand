import { Cabin, Lato } from 'next/font/google';
import Script from 'next/script';
import Providers from '@/components/Providers';
import './globals.css';

const cabin = Cabin({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cabin',
  display: 'swap',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['300', '400', '700', '900'],
  variable: '--font-lato',
  display: 'swap',
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#f53f85',
};

export const metadata = {
  title: {
    default: 'MAHYAM — Fashion Clothing Store',
    template: '%s | MAHYAM',
  },
  description: 'MAHYAM Clothing Brand — Modern fashion e-commerce store for Women, Men, and Kids.',
  manifest: '/manifest.json',
  icons: {
    icon: '/mahyam-logo.png',
    apple: '/mahyam-logo.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'My App',
  },
  openGraph: {
    title: 'MAHYAM | Fashion Clothing Store',
    description: 'Shop latest collections, new arrivals, best sellers, and exclusive seasonal offers at MAHYAM.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${cabin.variable} ${lato.variable}`}>
      <body className="bg-white text-[#000000] font-sans antialiased selection:bg-[#f53f85]/20 selection:text-black overflow-x-clip">
        <Providers>{children}</Providers>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
