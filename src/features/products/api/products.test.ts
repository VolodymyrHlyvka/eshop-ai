import { describe, expect, it, vi } from 'vitest';
import { fetchProducts } from './products';

const product = {
  id: '1', name: 'Mouse', price: 24.99, image: '/mouse.svg',
  description: 'Compact mouse.', category: 'Electronics',
};
const response = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });

describe('fetchProducts', () => {
  it('returns valid products and forwards the abort signal', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response([product]));
    vi.stubGlobal('fetch', fetchMock);
    const signal = new AbortController().signal;
    await expect(fetchProducts(signal)).resolves.toEqual([product]);
    expect(fetchMock).toHaveBeenCalledWith('/api/products', { signal });
  });
  it('accepts an empty catalog', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response([])));
    await expect(fetchProducts()).resolves.toEqual([]);
  });
  it('rejects HTTP failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    await expect(fetchProducts()).rejects.toThrow();
  });
  it('rejects network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(fetchProducts()).rejects.toThrow();
  });
  it('rejects invalid JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('not JSON')));
    await expect(fetchProducts()).rejects.toThrow();
  });
  it.each([null, {}, [null], [{ ...product, id: 1 }], [{ ...product, name: ' ' }], [{ ...product, price: -1 }], [{ ...product, price: '24.99' }], [{ ...product, image: '' }], [{ ...product, description: null }], [{ ...product, category: '' }], [product, product]])('rejects malformed collection %#', async (data) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(data)));
    await expect(fetchProducts()).rejects.toThrow();
  });
});
