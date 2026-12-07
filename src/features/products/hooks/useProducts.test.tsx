import { act, renderHook, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useProducts } from './useProducts';

const product = { id: '1', name: 'Mouse', price: 24.99, image: '/mouse.svg', description: 'Mouse', category: 'Electronics' };
const ok = (data: unknown) => new Response(JSON.stringify(data));
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

describe('useProducts', () => {
  it('starts loading and resolves to success', async () => {
    const pending = deferred<Response>();
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(pending.promise));
    const { result } = renderHook(useProducts);
    expect(result.current.state.status).toBe('loading');
    await act(async () => pending.resolve(ok([product])));
    expect(result.current.state).toEqual({ status: 'success', products: [product] });
  });
  it('resolves to empty', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok([])));
    const { result } = renderHook(useProducts);
    await waitFor(() => expect(result.current.state.status).toBe('empty'));
  });
  it('retries a failed request and loads again', async () => {
    const pending = deferred<Response>();
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockReturnValueOnce(pending.promise);
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(useProducts);
    await waitFor(() => expect(result.current.state.status).toBe('error'));
    act(() => result.current.retry());
    expect(result.current.state.status).toBe('loading');
    await act(async () => pending.resolve(ok([product])));
    expect(result.current.state.status).toBe('success');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('aborts on unmount', () => {
    const pending = deferred<Response>();
    const fetchMock = vi.fn().mockReturnValue(pending.promise);
    vi.stubGlobal('fetch', fetchMock);
    const { unmount } = renderHook(useProducts);
    const signal = fetchMock.mock.calls[0][1].signal as AbortSignal;
    unmount();
    expect(signal.aborted).toBe(true);
  });
  it('ignores stale StrictMode responses even if fetch ignores abort', async () => {
    const first = deferred<Response>();
    const second = deferred<Response>();
    const fetchMock = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(useProducts, { wrapper: StrictMode });
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => second.resolve(ok([product])));
    expect(result.current.state.status).toBe('success');
    await act(async () => first.resolve(ok([])));
    expect(result.current.state).toEqual({ status: 'success', products: [product] });
  });
});
