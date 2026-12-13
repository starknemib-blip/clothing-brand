import ProductDetailsPage from './ProductDetailsClient';
import { DEMO_PRODUCTS } from '@/data/demoFallback';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const fallback = DEMO_PRODUCTS.find((p) => p.slug === slug);
  try {
    const { connectDB } = await import('@/server/config/db');
    const { default: Product } = await import('@/server/models/Product');
    await connectDB();
    const product = await Product.findOne({ slug: String(slug).toLowerCase() })
      .select('name shortDescription description')
      .lean();
    if (product) {
      return {
        title: product.name,
        description: product.shortDescription || product.description,
      };
    }
  } catch {
    // Fall back to demo catalog metadata when DB is unavailable at build/request time
  }

  if (fallback) {
    return {
      title: fallback.name,
      description: fallback.shortDescription || fallback.description,
    };
  }
  return { title: 'Product' };
}

export default function Page() {
  return <ProductDetailsPage />;
}
