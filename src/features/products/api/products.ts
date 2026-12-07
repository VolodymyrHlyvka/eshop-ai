import type { Product } from '../types';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return ['id', 'name', 'image', 'description', 'category'].every(
    (key) => typeof p[key] === 'string' && (p[key] as string).trim().length > 0,
  ) && typeof p.price === 'number' && Number.isFinite(p.price) && p.price >= 0;
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch('/api/products', { signal });
  if (!response.ok) throw new Error('Product request failed: ' + response.status);
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isProduct)) {
    throw new Error('Invalid product collection');
  }
  if (new Set(data.map((p) => p.id)).size !== data.length) {
    throw new Error('Duplicate product IDs');
  }
  return data;
}
