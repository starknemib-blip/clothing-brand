import Script from 'next/script';
import Providers from '@/components/Providers';
import './globals.css';

export const metadata = {
  title: {
    default: 'MAHYAM — Fashion Clothing Store',
    template: '%s | MAHYAM',
  },
  description: 'MAHYAM Clothing Brand — Modern fashion e-commerce store for Women, Men, and Kids.',
  icons: { icon: '/mahyam-logo.png' },
  openGraph: {
    title: 'MAHYAM | Fashion Clothing Store',
    description: 'Shop latest collections, new arrivals, best sellers, and exclusive seasonal offers at MAHYAM.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cabin:ital,wght@0,400;0,500;0,600;0,700;1,400;1,700&family=Lato:ital,wght@0,300;0,400;0,700;0,900;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#000000] font-sans antialiased selection:bg-[#f53f85]/20 selection:text-black">
        <Providers>{children}</Providers>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
