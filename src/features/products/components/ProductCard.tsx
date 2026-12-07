import { useState } from 'react';
import type { Product } from '../types';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const fallback = '/images/products/fallback.svg';

export function ProductCard({ product }: { product: Product }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const src = failedImage === product.image ? fallback : product.image;
  return (
    <article className="product-card">
      <img src={src} alt={product.name} onError={() => {
        if (src !== fallback) setFailedImage(product.image);
      }} />
      <div className="product-card__body">
        <p className="product-card__category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-card__price">{usd.format(product.price)}</p>
        <p className="product-card__description">{product.description}</p>
      </div>
    </article>
  );
}
