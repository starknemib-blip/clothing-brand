'use client';

import { useEffect, useState } from 'react';
import api from '../api/client';
import { DEMO_BANNERS, DEMO_CATEGORIES, DEMO_PRODUCTS } from '../data/demoFallback';
import SEO from '../components/common/SEO';
import LuxuryLoader from '../components/common/LuxuryLoader';
import HeroSlider from '../components/home/HeroSlider';
import CategorySection from '../components/home/CategorySection';
import ProductShowcaseSection from '../components/home/ProductShowcaseSection';
import PromoCountdownSection from '../components/home/PromoCountdownSection';
import FacilitiesStrip from '../components/home/FacilitiesStrip';
import SeasonalBanners from '../components/home/SeasonalBanners';
import TrendingCollections from '../components/home/TrendingCollections';
import BrandStorySection from '../components/home/BrandStorySection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import InstagramGallery from '../components/home/InstagramGallery';
import NewsletterSection from '../components/home/NewsletterSection';

export default function HomePage() {
  const [data, setData] = useState({
    banners: [],
    categories: [],
    newArrivals: [],
    bestSellers: [],
    trending: [],
    featured: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/banners'),
      api.get('/categories'),
      api.get('/products?isNewArrival=true&limit=8'),
      api.get('/products?isBestSeller=true&limit=8'),
      api.get('/products?isTrending=true&limit=12'),
      api.get('/products?isFeatured=true&limit=8'),
    ])
      .then(([bannersRes, catRes, newRes, bestRes, trendRes, featRes]) => {
        if (!active) return;
        setData({
          banners: bannersRes.data.banners || [],
          categories: catRes.data.categories || [],
          newArrivals: newRes.data.products || [],
          bestSellers: bestRes.data.products || [],
          trending: trendRes.data.products || [],
          featured: featRes.data.products || [],
        });
      })
      .catch(() => {
        if (!active) return;
        setData({
          banners: DEMO_BANNERS,
          categories: DEMO_CATEGORIES,
          newArrivals: DEMO_PRODUCTS.filter((p) => p.isNewArrival),
          bestSellers: DEMO_PRODUCTS.filter((p) => p.isBestSeller),
          trending: DEMO_PRODUCTS.filter((p) => p.isTrending),
          featured: DEMO_PRODUCTS.filter((p) => p.isFeatured),
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const heroBanners = data.banners.filter((b) => b.placement === 'hero');
  const seasonalBanners = data.banners.filter((b) => b.placement === 'seasonal');
  const promoBanner = data.banners.find((b) => b.placement === 'promo');

  return (
    <>
      <SEO
        title="Fashion Clothing Store"
        description="Discover MAHYAM — modern clothing collections for Women, Men, and Kids."
      />

      {/* Exact Xton Homepage Section Order */}
      <HeroSlider banners={heroBanners} />

      {loading ? (
        <LuxuryLoader label="Loading collections..." />
      ) : (
        <>
          <CategorySection categories={data.categories} />

          <ProductShowcaseSection
            eyebrow="See Our Collection"
            title="New Arrivals"
            products={data.newArrivals}
            ctaText="Shop New Arrivals"
            ctaLink="/shop?isNewArrival=true"
            bgClass="bg-white"
          />

          <PromoCountdownSection banner={promoBanner} />

          <ProductShowcaseSection
            eyebrow="Popular Styles"
            title="Best Selling Products"
            products={data.bestSellers}
            ctaText="Shop Best Sellers"
            ctaLink="/shop?isBestSeller=true"
            bgClass="bg-white"
          />

          <FacilitiesStrip />

          <SeasonalBanners banners={seasonalBanners} />

          <TrendingCollections products={data.trending} />

          <ProductShowcaseSection
            eyebrow="Handpicked Favorites"
            title="Featured Products"
            products={data.featured}
            ctaText="View All Featured"
            ctaLink="/shop?isFeatured=true"
            bgClass="bg-white"
          />

          <BrandStorySection />
          <TestimonialsSection />
          <NewsletterSection />
          <InstagramGallery />
        </>
      )}
    </>
  );
}
