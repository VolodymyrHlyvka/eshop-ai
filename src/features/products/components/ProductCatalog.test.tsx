import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProductCatalog } from './ProductCatalog';

const products = Array.from({ length: 10 }, (_, i) => ({
  id: String(i + 1), name: 'Product ' + (i + 1), price: 24.99,
  image: '/product.svg', description: 'Description ' + (i + 1), category: 'Electronics',
}));
const response = (data: unknown) => new Response(JSON.stringify(data));
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}
describe('ProductCatalog', () => {
  it('renders ten products with fields and no purchase controls', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(products)));
    render(<ProductCatalog />);
    const cards = await screen.findAllByRole('article');
    expect(cards).toHaveLength(10);
    const first = within(cards[0]);
    expect(first.getByRole('heading', { name: 'Product 1' })).toBeInTheDocument();
    expect(first.getByText('$24.99')).toBeInTheDocument();
    expect(first.getByText('Description 1')).toBeInTheDocument();
    expect(first.getByText('Electronics')).toBeInTheDocument();
    expect(first.getByRole('img', { name: 'Product 1' })).toHaveAttribute('src', '/product.svg');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
  it('shows loading while the request is pending', async () => {
    const pending = deferred<Response>();
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(pending.promise));
    render(<ProductCatalog />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading products');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    await act(async () => pending.resolve(response(products)));
    expect(await screen.findAllByRole('article')).toHaveLength(10);
  });
  it('shows an empty state', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response([])));
    render(<ProductCatalog />);
    expect(await screen.findByText('No products available.')).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('shows error and retry for a non-2xx response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503 })));
    render(<ProductCatalog />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load products');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
  it.each(['success', 'empty', 'error'] as const)('retries a network failure and reaches %s', async (outcome) => {
    const pending = deferred<Response>();
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockReturnValueOnce(pending.promise);
    vi.stubGlobal('fetch', fetchMock);
    render(<ProductCatalog />);
    await screen.findByRole('alert');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading products');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await act(async () => pending.resolve(outcome === 'error' ? new Response('', { status: 503 }) : response(outcome === 'empty' ? [] : products)));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    if (outcome === 'success') expect(await screen.findAllByRole('article')).toHaveLength(10);
    if (outcome === 'empty') expect(await screen.findByText('No products available.')).toBeInTheDocument();
    if (outcome === 'error') expect(await screen.findByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
